import json, secrets, os, math
from collections import Counter
from decimal import Decimal
from datetime import date

def number(v,minimum=0):
 n=float(v)
 if not math.isfinite(n) or n<minimum:raise ValueError('Enter a valid non-negative number.')
 return n

def paise(v):
 n=Decimal(str(v))
 if not n.is_finite() or n<0 or n!=n.quantize(Decimal('.01')):raise ValueError('Enter a valid amount with at most two decimal places.')
 return int(n*100)

def measures(d):
 if d.get('unit') not in ['cm','in']:raise ValueError('Choose cm or inches.')
 m=d.get('measurements',{})
 if not isinstance(m,dict):raise ValueError('Invalid measurements.')
 for k,v in m.items():number(v)
 return json.dumps(m)

def stock_details(row):
 details=row.get('details',[])
 if not isinstance(details,list) or any(not isinstance(pair,list) or len(pair)!=2 or not all(isinstance(x,str) and x.strip() for x in pair) for pair in details):raise ValueError('Enter field name and value.')
 return json.dumps(details)

def edit_stock(c,d):
 sid=int(d['id'])
 stock=c.execute('SELECT * FROM stock WHERE id=? AND deleted=0',(sid,)).fetchone()
 if not stock or dict(stock)!=d['original']:raise ValueError('Stock changed. Refresh and reopen Edit.')
 name=d['name'].strip()
 sku=d['sku'].strip()
 if not name or not sku:raise ValueError('Enter item and SKU.')
 qty=number(d['quantity'])
 low=number(d['low'])
 if stock['unit']=='pcs' and not (qty.is_integer() and low.is_integer()):raise ValueError('Piece quantities must be whole numbers.')
 rate=paise(d['rate'])
 received=stock['received']
 cost=int((Decimal(str(received or 0))*rate).to_integral_value(rounding='ROUND_HALF_UP'))
 details=stock_details(d)
 c.execute('''UPDATE stock SET name=?,sku=?,quantity=?,low=?,hsn=?,taka=?,rate=?,cost=?,details=? WHERE id=?''',
           (name,sku,qty,low,d['hsn'].strip(),number(d['taka'] or 0),rate,cost,details,sid))
 delta=Decimal(str(qty))-Decimal(str(stock['quantity']))
 if delta:
  reason=d.get('reason','').strip() or 'Stock edit'
  c.execute('INSERT INTO movements(stock_id,change,reason,created) VALUES(?,?,?,?)',(sid,float(delta),reason,str(date.today())))

def add_stock(c,row,header):
 name=row['name'].strip()
 unit=row['unit'].strip()
 if unit.lower() in ('cm','m','pcs'):unit=unit.lower()
 if not name or not unit:raise ValueError('Enter item and unit.')
 sku=row.get('sku','').strip() or 'LH-'+secrets.token_hex(4).upper()
 qty=number(row['quantity'])
 if unit=='pcs' and not (qty.is_integer() and number(row.get('low') or 0).is_integer()):raise ValueError('Piece quantities must be whole numbers.')
 rate=paise(row.get('rate') or 0)
 cost=int((Decimal(str(qty))*rate).to_integral_value(rounding='ROUND_HALF_UP'))
 details=stock_details(row)
 purchased=header.get('purchased') or str(date.today())
 date.fromisoformat(purchased)
 sid=c.execute('''INSERT INTO stock(batch,name,sku,quantity,unit,low,hsn,taka,rate,details,supplier,invoice,purchased,received,cost)
 VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)''',(header['batch'],name,sku,qty,unit,number(row.get('low') or 0),row.get('hsn',''),number(row.get('taka') or 0),rate,details,header.get('supplier',''),header.get('invoice',''),purchased,qty,cost)).lastrowid
 c.execute('INSERT INTO movements(stock_id,change,reason,created) VALUES(?,?,?,?)',(sid,qty,'Opening stock',purchased))
 return sid

def order_line(c,row):
 product=c.execute('SELECT * FROM products WHERE id=? AND deleted=0',(row['product_id'],)).fetchone()
 if not product:raise ValueError('Select a garment.')
 submitted=row.get('measurements',{})
 if not isinstance(submitted,dict) or set(submitted)!=set(json.loads(product['measurement_fields'])):raise ValueError('Enter all measurements required for this garment.')
 for value in submitted.values():
  if number(value)<=0:raise ValueError('Measurements must be greater than zero.')
 qty=number(row.get('quantity',1),1)
 if not qty.is_integer():raise ValueError('Quantity must be a whole number.')
 total=paise(row['rate'])*int(qty) if 'rate' in row else paise(row['amount'])
 sid=int(row['stock_id']) if row.get('stock_id') else None
 fabric=number(row.get('fabric_cm',0))
 return dict(product=product['name'],quantity=int(qty),total=total,unit=row['unit'],measurements=json.loads(measures(row)),stock_id=sid,fabric_cm=fabric)

def create_order(c,d,result):
 customer=c.execute('SELECT name,address,phone,whatsapp FROM customers WHERE id=? AND deleted=0',(d['customer_id'],)).fetchone()
 if not customer:raise ValueError('Select a customer.')
 contact=dict(customer)
 lines=[order_line(c,row) for row in d.get('lines',[d])]
 if not lines:raise ValueError('Select a garment.')
 amount=sum(row['total'] for row in lines)
 if amount!=paise(d['amount']):raise ValueError('Check order total.')
 advance=paise(d.get('advance') or 0)
 if advance>amount:raise ValueError('Payment exceeds the balance due.')
 if d.get('method','Cash') not in ['Cash','UPI','Card']:raise ValueError('Choose a payment method.')
 created=str(date.today())
 date.fromisoformat(d['due'])
 first=lines[0]
 title=first['product'] if len(lines)==1 else ', '.join(r['product'] for r in lines)
 oid=c.execute('''INSERT INTO orders(customer_id,product,due,status,amount,notes,unit,measurements,quantity,stock_id,fabric_cm,created,lines,contact,wa_status)
 VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)''',(d['customer_id'],title,d['due'],'Pending',amount/100,d.get('notes',''),first['unit'],json.dumps(first['measurements']),sum(r['quantity'] for r in lines),first['stock_id'],sum(r['fabric_cm'] for r in lines),created,json.dumps(lines),json.dumps(contact),'pending' if wa_enabled() else 'manual')).lastrowid
 c.execute('UPDATE orders SET advance=? WHERE id=?',(advance,oid))
 for line in lines:
  sid=line['stock_id']
  if not sid:continue
  stock=c.execute('SELECT * FROM stock WHERE id=? AND deleted=0',(sid,)).fetchone()
  if not stock or stock['unit'] not in ('cm','m'):raise ValueError('Choose fabric in m or cm.')
  used=Decimal(str(line['fabric_cm']))/(100 if stock['unit']=='m' else 1)
  remaining=Decimal(str(stock['quantity']))-used
  if used<=0 or remaining<0:raise ValueError('Not enough fabric in stock.')
  c.execute('UPDATE stock SET quantity=? WHERE id=?',(float(remaining),sid))
  c.execute('INSERT INTO movements(stock_id,change,reason,created) VALUES(?,?,?,?)',(sid,-float(used),f'Order LH-{oid:03}',created))
 if advance:result['payment_id']=c.execute('INSERT INTO payments(order_id,paise,method,reference,created) VALUES(?,?,?,?,?)',(oid,advance,d.get('method','Cash'),d.get('reference',''),created)).lastrowid
 result['id']=oid
 piece='नग' if os.getenv('WA_LANGUAGE','').startswith('mr') else 'pcs'
 items=', '.join(f"{r['product']} × {r['quantity']} {piece}" + (f" ({r['fabric_cm']:g} cm)" if r['fabric_cm'] else '') for r in lines)
 return (contact['whatsapp'] or contact['phone'],[contact['name'],contact['address'] or '—',contact['phone'],f'LH-{oid:03}',created,d['due'],items,f'{amount/100:.2f}',f'{advance/100:.2f}',f'{(amount-advance)/100:.2f}'])

def wa_enabled():
 return all(os.getenv('WA_'+k) for k in ('TOKEN','PHONE_ID','VERSION','TEMPLATE','LANGUAGE'))

def send_confirmation(phone,values):
 import urllib.request
 digits=''.join(x for x in phone if x.isdigit())
 if len(digits)==10:digits='91'+digits
 params=[{'type':'text','text':' '.join(v.split()) or '—'} for v in values]
 template={'name':os.environ['WA_TEMPLATE'],'language':{'code':os.environ['WA_LANGUAGE']},'components':[{'type':'body','parameters':params}]}
 payload={'messaging_product':'whatsapp','to':digits,'type':'template','template':template}
 url='https://graph.facebook.com/{}/{}/messages'.format(os.environ['WA_VERSION'],os.environ['WA_PHONE_ID'])
 req=urllib.request.Request(url,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer '+os.environ['WA_TOKEN']})
 try:
  with urllib.request.urlopen(req,timeout=8) as response:
   return 'accepted' if json.load(response)['messages'][0]['id'] else 'unknown'
 except urllib.error.HTTPError:return 'failed'
 except (OSError,ValueError,KeyError,TypeError,IndexError):return 'unknown'

def product_photos(c, pid):
 row=c.execute('SELECT photos FROM products WHERE id=? AND deleted=0',(pid,)).fetchone()
 if not row:raise LookupError('Product not found.')
 return json.loads(row['photos'])

def save_photos(c,pid,photos):
 import base64,io
 from PIL import Image
 if not isinstance(photos,list) or len(photos)>4:raise ValueError('Invalid photos.')
 saved=[]
 previous=product_photos(c,pid)
 for src in photos:
  if not isinstance(src,str) or len(src)>650000 or not src.startswith('data:image/jpeg;base64,'):raise ValueError('Invalid photos.')
  if src in previous:
   saved.append(src)
   continue
  try:
   raw=base64.b64decode(src.split(',',1)[1],validate=True)
   with Image.open(io.BytesIO(raw),formats=['JPEG']) as image:
    if max(image.size)>1200:raise ValueError()
    out=io.BytesIO()
    image.convert('RGB').save(out,'JPEG',quality=84,optimize=True)
    if out.tell()>480000:raise ValueError()
    saved.append('data:image/jpeg;base64,'+base64.b64encode(out.getvalue()).decode())
  except (ValueError,OSError,Image.DecompressionBombError,OverflowError,SyntaxError):
   raise ValueError('Invalid photos.')
 c.execute('UPDATE products SET photos=?,photo_count=? WHERE id=?',(json.dumps(saved),len(saved),pid))

def change_visibility(c,d):
 table=d['kind']
 if table not in ('customers','orders','products','payments','stock','movements','invoice'):raise ValueError('Invalid item.')
 item=int(d['id'])
 restore=d.get('restore') is True
 if table=='invoice':
  row=c.execute('SELECT batch FROM stock WHERE id=? AND deleted=?',(item,int(restore))).fetchone()
  if not row or not row['batch']:raise ValueError('Item changed.')
  if restore:
   ids=d.get('ids')
   if not isinstance(ids,list) or item not in ids:raise ValueError('Item changed.')
   for key in ids:
    if not c.execute('UPDATE stock SET deleted=0 WHERE batch=? AND id=? AND deleted=1',(row['batch'],int(key))).rowcount:raise ValueError('Item changed.')
   return
  ids=[r['id'] for r in c.execute('SELECT id FROM stock WHERE batch=? AND deleted=0',(row['batch'],))]
  c.execute('UPDATE stock SET deleted=1 WHERE batch=? AND deleted=0',(row['batch'],))
  return ids
 if table=='payments' and restore:
  row=c.execute('SELECT p.paise,o.amount,o.deleted,o.id FROM payments p JOIN orders o ON o.id=p.order_id WHERE p.id=?',(item,)).fetchone()
  if not row or row['deleted']:raise ValueError('Restore the order first.')
  paid=c.execute('SELECT COALESCE(SUM(paise),0) AS paid FROM payments WHERE order_id=? AND deleted=0',(row['id'],)).fetchone()['paid']
  if paid+row['paise']>paise(row['amount']):raise ValueError('Payment exceeds the balance due.')
 changed=c.execute('UPDATE '+table+' SET deleted=? WHERE id=? AND deleted=?',(int(not restore),item,int(restore))).rowcount
 if not changed:raise ValueError('Item changed.')

def purge_info(c,kind,item):
 # Stored order lines can reference several lots beyond orders.stock_id.
 if kind=='customers':
  if c.execute('SELECT id FROM orders WHERE customer_id=? LIMIT 1',(item,)).fetchone():
   return 'customer',0
 if kind=='stock':
  for order in c.execute('SELECT stock_id,lines FROM orders'):
   if order['stock_id']==item or any(str(r.get('stock_id'))==str(item) for r in json.loads(order['lines'])):
    return 'stock',0
 if kind=='orders':
  return '',c.execute('SELECT COUNT(*) AS n FROM payments WHERE order_id=?',(item,)).fetchone()['n']
 if kind=='stock':
  return '',c.execute('SELECT COUNT(*) AS n FROM movements WHERE stock_id=?',(item,)).fetchone()['n']
 return '',0

def purge_record(c,d):
 kind=d['kind']
 if kind not in ('customers','products','payments','orders','stock','movements'):
  raise ValueError('Invalid item.')
 item=int(d['id'])
 if d.get('permanent') is not True and d.get('confirm')!='DELETE':raise ValueError('Invalid deletion request.')
 row=c.execute('SELECT * FROM '+kind+' WHERE id=? AND deleted=1',(item,)).fetchone()
 if not row:raise ValueError('Item changed.')
 blocked,count=purge_info(c,kind,item)
 if blocked:raise ValueError('Linked to an order.')
 if count!=d.get('linked'):raise ValueError('Item changed.')
 if kind=='orders':
  c.execute('DELETE FROM payments WHERE order_id=?',(item,))
 elif kind=='stock':
  c.execute('DELETE FROM movements WHERE stock_id=?',(item,))
 elif kind=='payments':
  first=c.execute('SELECT MIN(id) AS first_id FROM payments WHERE order_id=?',(row['order_id'],)).fetchone()
  if first['first_id']==item:
   c.execute('UPDATE orders SET advance=0 WHERE id=?',(row['order_id'],))
 if c.execute('DELETE FROM '+kind+' WHERE id=? AND deleted=1',(item,)).rowcount!=1:
  raise ValueError('Item changed.')

def read_shop(c,u):
 data={t:[dict(r) for r in c.execute('SELECT * FROM '+t+' ORDER BY id')] for t in ['customers','payments','stock','movements']}
 data['products']=[dict(r) for r in c.execute('SELECT id,name,price,unit,measurements,fabric_cm,measurement_fields,deleted,photo_count FROM products ORDER BY id')]
 data['orders']=[dict(r) for r in c.execute('''SELECT orders.*,customers.name,customers.phone,customers.address,customers.whatsapp,
  COALESCE((SELECT CAST(SUM(paise) AS BIGINT) FROM payments WHERE order_id=orders.id AND payments.deleted=0),0) AS paid_paise
  FROM orders JOIN customers ON customers.id=orders.customer_id ORDER BY due,orders.id DESC''')]
 first_payment={}
 for payment in data['payments']:first_payment.setdefault(payment['order_id'],payment)
 for order in data['orders']:
  contact=json.loads(order['contact'])
  if contact:order.update({k:contact[k] for k in ('name','phone','address','whatsapp') if k in contact})
  if first_payment.get(order['id'],{}).get('deleted'):order['advance']=0
 trash=[]
 if u['role']=='Admin':
  # Build dependency summaries without a database round trip per deleted item.
  customer_ids={r['customer_id'] for r in data['orders']}
  lot_ids={r['stock_id'] for r in data['orders']}
  for order in data['orders']:
   lot_ids.update(int(line['stock_id']) for line in json.loads(order['lines']) if line.get('stock_id'))
  counts={'orders':Counter(p['order_id'] for p in data['payments']),
          'stock':Counter(m['stock_id'] for m in data['movements'])}
  for kind,rows in data.items():
   for r in rows:
    if not r['deleted']:continue
    item=r['id']
    blocked=(kind=='customers' and item in customer_ids) or (kind=='stock' and item in lot_ids)
    trash.append(dict(blocked=blocked,linked=counts.get(kind,{}).get(item,0),kind=kind,id=item,
      label=r.get('name') or r.get('reason') or '',order_id=r.get('order_id'),paise=r.get('paise'),
      sku=r.get('sku'),product=r.get('product')))
 data['archivedStock']=[r for r in data['stock'] if r['deleted']]
 for kind in ('customers','products','orders','stock','movements','payments'):
  data[kind]=[r for r in data[kind] if not r['deleted']]
 active={o['id'] for o in data['orders']}
 data['payments']=[p for p in data['payments'] if p['order_id'] in active]
 data['trash']=trash
 data['user']=u
 return data

def write_shop(c,path,d,u):
    result={'ok':True}
    confirmation=None
    if path=='/api/purge':
     if u['role']!='Admin':raise PermissionError('Admin access required')
     purge_record(c,d)
    elif path=='/api/visibility':
     if u['role']!='Admin':raise PermissionError('Admin access required')
     result['ids']=change_visibility(c,d)
    elif path=='/api/customer':
     if not d.get('name','').strip():raise ValueError('Customer name is required.')
     digits=''.join(x for x in d.get('phone','') if x.isdigit())
     if not 10<=len(digits)<=15:raise ValueError('Enter a valid phone number.')
     if d.get('whatsapp') and not 10<=sum(x.isdigit() for x in d['whatsapp'])<=15:raise ValueError('Enter a valid phone number.')
     vals=[d['name'].strip(),d['phone'],d.get('email',''),d.get('address',''),d.get('whatsapp',''),d.get('notes','')]
     if d.get('id'):
      c.execute('UPDATE customers SET name=?,phone=?,email=?,address=?,whatsapp=?,notes=? WHERE id=? AND deleted=0',(*vals,int(d['id'])));result['id']=int(d['id'])
     else:result['id']=c.execute("INSERT INTO customers(name,phone,email,address,whatsapp,notes,measurements,unit,created) VALUES(?,?,?,?,?,?,'{}','cm',?)",(*vals,str(date.today()))).lastrowid
    elif path=='/api/order':
     confirmation=create_order(c,d,result)
    elif path=='/api/status':
     if d['status'] not in ['Pending','In progress','Ready','Delivered']:raise ValueError('Invalid status')
     c.execute('UPDATE orders SET status=? WHERE id=? AND deleted=0',(d['status'],d['id']))
    elif path=='/api/product':
     if u['role']!='Admin':raise PermissionError('Admin access required')
     if not d['name'].strip():raise ValueError('Garment name is required.')
     fields=d.get('measurement_fields')
     if not isinstance(fields,list) or len(fields)>30 or any(not isinstance(k,str) or not k.strip() or len(k)>60 for k in fields):raise ValueError('Choose valid measurement names.')
     fields=list(dict.fromkeys(k.strip() for k in fields))
     vals=(d['name'].strip(),paise(d['price'])/100,json.dumps(fields),number(d['fabric_cm']))
     if d.get('id'):c.execute('UPDATE products SET name=?,price=?,measurement_fields=?,fabric_cm=? WHERE id=? AND deleted=0',(*vals,d['id']))
     else:result['id']=c.execute("INSERT INTO products(name,price,measurement_fields,fabric_cm,unit,measurements) VALUES(?,?,?,?,'cm','{}')",vals).lastrowid
     if 'photos' in d:save_photos(c,int(d.get('id') or result['id']),d['photos'])
    elif path=='/api/delete-product':
     if u['role']!='Admin':raise PermissionError('Admin access required')
     changed=c.execute('UPDATE products SET deleted=1 WHERE id=? AND deleted=0',(int(d['id']),)).rowcount
     if not changed:raise ValueError('Product not found.')
    elif path=='/api/payment':
     order=c.execute('SELECT * FROM orders WHERE id=? AND deleted=0',(d['order_id'],)).fetchone()
     if not order:raise ValueError('Order not found.')
     paid=c.execute('SELECT COALESCE(SUM(paise),0) AS paid FROM payments WHERE order_id=? AND deleted=0',(order['id'],)).fetchone()['paid'];amount=paise(d['amount'])
     if not amount or amount>paise(order['amount'])-paid:raise ValueError('Payment exceeds the balance due or is zero.')
     if d['method'] not in ['Cash','UPI','Card']:raise ValueError('Choose a payment method.')
     result['payment_id']=c.execute('INSERT INTO payments(order_id,paise,method,reference,created) VALUES(?,?,?,?,?)',(order['id'],amount,d['method'],d.get('reference',''),str(date.today()))).lastrowid
    elif path=='/api/stock':
     if u['role']!='Admin':raise PermissionError('Admin access required')
     rows=d.get('rows',[d])
     if not rows:raise ValueError('Enter item and unit.')
     d['batch']=secrets.token_hex(12)
     result['ids']=[add_stock(c,row,d) for row in rows]
    elif path=='/api/edit-stock':
     if u['role']!='Admin':raise PermissionError('Admin access required')
     edit_stock(c,d)
    elif path=='/api/adjust-stock':
     if u['role']!='Admin':raise PermissionError('Admin access required')
     stock=c.execute('SELECT * FROM stock WHERE id=? AND deleted=0',(d['id'],)).fetchone();change=float(d['change'])
     if not stock or not math.isfinite(change) or change==0 or stock['quantity']+change<0:raise ValueError('Invalid stock adjustment.')
     if stock['unit']=='pcs' and not change.is_integer():raise ValueError('Piece quantities must be whole numbers.')
     if not d.get('reason','').strip():raise ValueError('Enter a reason for this adjustment.')
     c.execute('UPDATE stock SET quantity=quantity+? WHERE id=?',(change,d['id']))
     c.execute('INSERT INTO movements(stock_id,change,reason,created) VALUES(?,?,?,?)',(d['id'],change,d['reason'],str(date.today())))
    else:raise LookupError('Not found')
    return result,confirmation
