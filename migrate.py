"""Import a consistent SQLite snapshot into an empty PostgreSQL database."""
import argparse, json, os, secrets, sqlite3
from pathlib import Path
import psycopg
from psycopg import sql
from argon2 import PasswordHasher

TABLES = ('users','customers','products','stock','orders','payments','movements')
hasher = PasswordHasher()

def credentials(path, emails):
    if not path.exists():
        path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        with os.fdopen(os.open(path,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600),'w') as f:
            json.dump({email:secrets.token_urlsafe(24) for email in emails}, f, indent=2)
    if path.stat().st_mode & 0o077:
        raise RuntimeError('Restrict login file permissions to the owner first.')
    return json.loads(path.read_text())

def migrate(source, destination, accounts, check=False):
    with sqlite3.connect(source.resolve().as_uri()+'?mode=ro',uri=True) as db, psycopg.connect(destination) as pg:
        db.execute('BEGIN')
        if db.execute('PRAGMA integrity_check').fetchone()!=('ok',):
            raise RuntimeError('SQLite integrity check failed')
        logins=credentials(accounts,[r[0] for r in db.execute('SELECT email FROM users')])
        if not check:
            pg.execute(Path(__file__).with_name('schema.sql').read_text())
        for name in TABLES:
            key='email' if name=='users' else 'id'
            cursor=db.execute(f'SELECT * FROM {name} ORDER BY {key}')
            columns=[r[0] for r in cursor.description]
            rows=cursor.fetchall()
            table=sql.Identifier(name)
            fields=sql.SQL(',').join(map(sql.Identifier,columns))
            if name=='users':
                rows=[(email,n,hasher.hash(logins[email]),role) for email,n,_,role in rows]
            if not check:
                with pg.cursor().copy(sql.SQL('COPY {} ({}) FROM STDIN').format(table,fields)) as writer:
                    for row in rows: writer.write_row(row)
                if key=='id':
                    pg.execute("SELECT setval(pg_get_serial_sequence(%s,'id'),%s,false)",(name,max([r[0] for r in rows],default=0)+1))
            saved=pg.execute(sql.SQL('SELECT {} FROM {} ORDER BY {}').format(fields,table,sql.Identifier(key))).fetchall()
            if name=='users':
                for email,_,hashed,_ in saved:hasher.verify(hashed,logins[email])
                rows=sorted((r[0],r[1],r[3]) for r in rows)
                saved=sorted((r[0],r[1],r[3]) for r in saved)
            if rows!=saved:raise RuntimeError('Data mismatch in '+name)
            print(name,len(rows),'verified')
    print('Verification complete' if check else 'Migration committed')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('snapshot',type=Path)
    parser.add_argument('--verify',action='store_true')
    parser.add_argument('--accounts',type=Path,default=Path.home()/'.linen-house'/'logins.json')
    args=parser.parse_args()
    migrate(args.snapshot,os.environ['DATABASE_URL'],args.accounts,args.verify)
