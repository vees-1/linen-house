# Linen House · लिनन हाऊस
Tailoring, orders and inventory in English and Marathi.

## PostgreSQL and Render

Use Python 3.13 and install the pinned packages in requirements.txt.
Set DATABASE_URL in the environment to a dedicated empty PostgreSQL database with TLS enabled for remote access.
Pause SQLite writes during the final copy. Keep a SQLite backup off the web host.
Run `python migrate.py /path/to/snapshot.sqlite` once. It creates tables, preserves IDs, verifies all business rows and replaces the old passwords with Argon2 hashes. New login credentials are saved locally in ~/.linen-house/logins.json with owner-only permissions. Keep this file private.
Run `python migrate.py /path/to/tailor.db --verify` before cutover to compare the current source against the new database. Do not run two independent writable copies.

Use the Render Blueprint in render.yaml. Enter DATABASE_URL as a secret. The Blueprint generates the session key. The service runs production.py with Gunicorn. No SQLite file, login file or external credentials are required in the repository.
Check /healthz and sign in to verify customer, order, payment and stock totals before taking new orders.
The health endpoint checks the web process only. Back up PostgreSQL separately after cutover.

## Features

- Full Marathi and English interface, including forms, status labels and receipts. Marathi is the default; the language selection is remembered in the browser. Customer-entered names and notes stay as entered.
- Customer name, phone, WhatsApp number, email, address, fit preferences. Measurement values are entered only on orders. Search by name, phone, WhatsApp, customer ID, email or address.
- Admin garment catalogue: price per piece, a checklist of required measurement names (including custom names), and fabric length per piece in cm. No body measurement values are entered on products.
- Orders: customer lookup, quantity, due date, per-piece price, fabric source, total fabric usage, editable measurements and advance payment. Only the selected product’s measurement fields are shown, and each requires a positive value. The cm/inches switch converts entered values. Each order stores a separate measurement snapshot.
- Payments: record cash, UPI or card payments already received; advances and later payments update the balance and each generates a numbered printable receipt. Use Print / save PDF and select Save as PDF in the browser print dialog. This records payments; it is not an online payment gateway.
- Order confirmations use WhatsApp Cloud API when configured. Otherwise open the bilingual WhatsApp link in order details and press Send.
- Stock: multi-row invoices with supplier, date, HSN, taka, custom fields, rate, subtotal and automatic or manual SKU. Each row is its own lot. Use m or cm for order fabric, pcs for whole pieces or type a custom unit. Includes SKU search, low-stock indicators, admin adjustments and a movement history. Saving an order using shop fabric deducts its entered total usage atomically. Customer fabric does not affect stock. Supplies can be adjusted manually.
- Owner and staff can manage customers, orders and payment records. Catalogue and stock mutations require admin access on the server.

## WhatsApp order confirmations

Set WA_TOKEN, WA_PHONE_ID (the Meta sender phone number ID), WA_VERSION (your Graph API version including v), WA_TEMPLATE (approved template name) and WA_LANGUAGE (matching template locale, e.g. mr or en_US) in the server environment before starting Python. Keep the token out of source files. The configured template controls automatic message language. Manual messages follow the screen language. Use a customer-approved number, including the country code for numbers outside India. A 10-digit number defaults to India.

Use a body-only template with ten positional parameters, in this order.

> Thank you, {{1}}! Linen House has received your order. Address {{2}}. Contact {{3}}. Order {{4}} placed on {{5}}. Delivery {{6}}. Items {{7}}. Total ₹{{8}}, advance ₹{{9}}, balance ₹{{10}}. Please bring your slip on collection.

> धन्यवाद, {{1}}! लिनन हाऊसमध्ये तुमची ऑर्डर नोंदवली आहे. पत्ता {{2}}. संपर्क क्र. {{3}}. ऑर्डर नं. {{4}}. दिनांक {{5}}. डिलिव्हरी दि. {{6}}. तपशील {{7}}. एकूण ₹{{8}}, आगाऊ ₹{{9}}, बाकी ₹{{10}}. कपडे घेताना पावती सोबत आणा.

Each new order makes one submission after the database transaction commits. Accepted means the provider returned a message ID. Delivery is unconfirmed. For pending or unknown submissions, check the provider before sending manually. Existing orders are never sent on startup. Keep credentials disabled for demo data.

## Product photos and deleted items

For an existing PostgreSQL installation apply photos_and_trash.sql before releasing the new server. New installations already have the fields in schema.sql. Product images are uploaded as JPEG previews, validated and re-encoded by the server and stored in PostgreSQL. Photo endpoints require a signed-in session.

Only admins can delete or restore records. Deleted items retains records and allows recovery. An order hides its receipts from active totals. Removing a payment changes the balance without refunding money. Archived customers and stock stay linked to past orders. Deleting a purchase archives its active lots, which can be restored separately. Hiding an order or stock movement never changes on-hand stock.

## Permanent deletion

The web database role requires DELETE on customers, products, orders, payments, stock and movements. Keep user credentials outside this grant. Admins confirm deletion before a record moves to Deleted items. They can undo or restore it. Permanent deletion requires confirmation and cannot be undone. Removing an order also erases its payments. Removing a stock lot erases its movement history. Customers and stock lots referenced by active or deleted orders are protected. Permanent removal does not change historical backups.
