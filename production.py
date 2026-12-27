"""Render HTTP entry point. Only PostgreSQL is used by this service."""
import os
from datetime import timedelta
from decimal import InvalidOperation
from types import SimpleNamespace
import psycopg
from psycopg.rows import dict_row
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from flask import Flask, request, session, jsonify, send_from_directory, abort
from flask_limiter import Limiter
from shop import product_photos,read_shop,write_shop,send_confirmation,wa_enabled

app=Flask(__name__,static_folder=None)
app.config.update(SECRET_KEY=os.environ['SECRET_KEY'],MAX_CONTENT_LENGTH=3072*1024,
    SESSION_COOKIE_SECURE=True,SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE='Strict',PERMANENT_SESSION_LIFETIME=timedelta(hours=10))
if len(app.secret_key)<32:raise RuntimeError('Set a strong SECRET_KEY')
url=os.environ['DATABASE_URL']
hasher=PasswordHasher()
dummy=hasher.hash(os.urandom(32))
limiter=Limiter(lambda:request.access_route[-1] if request.access_route else request.remote_addr,app=app,storage_uri='memory://')

class Store:
    """Translate the SQLite parameter and generated-key conventions."""
    def __init__(self,connection):
        self.db=connection
    def execute(self,statement,params=()):
        statement=statement.replace('?', '%s')
        if statement.startswith('INSERT INTO'):
            key=self.db.execute(statement+' RETURNING id',params).fetchone()['id']
            return SimpleNamespace(lastrowid=key)
        return self.db.execute(statement,params)

def connect():
    return psycopg.connect(url,row_factory=dict_row,connect_timeout=12)

@app.after_request
def headers(response):
    response.headers['Cache-Control']='no-store'
    response.headers['X-Content-Type-Options']='nosniff'
    response.headers['Referrer-Policy']='no-referrer'
    response.headers['Content-Security-Policy']="default-src 'self'; img-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    return response

@app.get('/')
@app.get('/<asset>')
def public(asset='index.html'):
    if asset not in {'index.html','style.css','app.js','favicon.ico','shop-icon.png','shop-mask.svg'}:
        abort(404)
    return send_from_directory(app.root_path,asset)

@app.get('/healthz')
def health():
    return {'ok': True}

@app.before_request
def check_request():
    if request.method=='POST':
        if not request.is_json or request.headers.get('Sec-Fetch-Site','same-origin')!='same-origin':
            abort(403)
        if not isinstance(request.get_json(),dict):abort(400)

@app.errorhandler(429)
def limited(error):
    return {'error':'Too many attempts. Try again later.'},429

@app.errorhandler(psycopg.Error)
def database_error(error):
    if isinstance(error,psycopg.errors.UniqueViolation):
        return {'error':'This SKU already exists.'},400
    if isinstance(error,psycopg.DataError):
        return {'error':'Invalid data.'},400
    app.logger.error('Database error: %s',type(error).__name__)
    return {'error':'Database unavailable. Please refresh.'},503

@app.post('/api/login')
@limiter.limit('12 per minute')
def login():
    data=request.json
    with connect() as db:
        row=db.execute('SELECT email,name,role,password FROM users WHERE email=%s',(str(data.get('email','')).strip(),)).fetchone()
    try:hasher.verify(row.pop('password') if row else dummy,str(data.get('password','')))
    except VerificationError:return {'error':'Email or password is incorrect.'},401
    if not row:abort(401)
    session.clear()
    session.permanent=True
    session['user']=row
    return row

@app.get('/api/me')
def me():
    user=session.get('user')
    if user:
        with connect() as db:
            current=db.execute('SELECT email,name,role FROM users WHERE email=%s',(user['email'],)).fetchone()
        if not current:
            session.clear()
        elif current!=user:
            session['user']=current
        user=current
    return jsonify(user)

@app.post('/api/logout')
def logout():
    session.clear()
    return {'ok':True}

@app.get('/api/photos/<int:pid>')
def photos(pid):
    if 'user' not in session:abort(401)
    with connect() as db:
        try:return jsonify(product_photos(Store(db),pid))
        except LookupError:abort(404)

@app.get('/api/data')
def data():
    if 'user' not in session:abort(401)
    with connect() as db:
        db.execute('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY')
        return read_shop(Store(db),session['user'])

@app.post('/api/<action>')
def change(action):
    if 'user' not in session:return {'error':'Please sign in'},401
    try:
        with connect() as db:
            # Serialize stock deductions and payment balance checks across requests.
            db.execute('SELECT pg_advisory_xact_lock(7124630)')
            result,confirmation=write_shop(Store(db),request.path,request.json,session['user'])
    except PermissionError as error:return {'error':str(error)},403
    except (ValueError,KeyError,TypeError,InvalidOperation,OverflowError,AttributeError) as error:
        return {'error':str(error)},400
    except LookupError:return {'error':'Not found'},404
    if confirmation and wa_enabled():
        status=send_confirmation(*confirmation)
        try:
            with connect() as db:
                db.execute('UPDATE orders SET wa_status=%s WHERE id=%s',(status,result['id']))
        except psycopg.Error:
            app.logger.error('Could not update confirmation status')
    return result
