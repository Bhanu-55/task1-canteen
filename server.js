const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: false }));

const FILE = path.join(__dirname, 'orders.json');
const GST_RATE = 0.05;
const MENU = [
  { id: 'biryani', name: 'Veg biryani', price: 120 },
  { id: 'dosa', name: 'Masala dosa', price: 60 },
  { id: 'tea', name: 'Tea', price: 15 },
];

const load = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : []);
const save = (o) => fs.writeFileSync(FILE, JSON.stringify(o, null, 2));
const money = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const page = (body) => `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Geetanjali canteen</title>
<style>
body{font-family:system-ui,sans-serif;background:#f3f3f3;display:flex;justify-content:center;padding:24px}
.card{background:#fff;border:1px solid #ddd;border-radius:10px;padding:20px;width:340px}
h2{margin:0 0 12px} label{font-size:13px;color:#555} input{width:100%;box-sizing:border-box;padding:8px;border:1px solid #ccc;border-radius:6px;margin:4px 0 12px}
.row{display:flex;justify-content:space-between;align-items:center;margin:8px 0}.row input{width:60px;margin:0}
button{width:100%;padding:10px;border:1px solid #ccc;background:#fff;border-radius:6px;font-size:15px;cursor:pointer}
.err{color:#b00020;font-size:13px;margin-bottom:10px}.ok{color:#1a7f37;font-size:13px}
hr{border:0;border-top:1px solid #ddd}.muted{color:#666}.total{font-weight:700}
</style></head><body><div class="card">${body}</div></body></html>`;

const form = (error = '', name = '') => page(`
<h2>Geetanjali canteen</h2>
${error ? `<div class="err">${esc(error)}</div>` : ''}
<form method="POST" action="/bill">
  <label>Student name</label>
  <input name="student" value="${esc(name)}" required>
  ${MENU.map((m) => `<div class="row"><span>${m.name} ₹${m.price}</span>
    <input type="number" name="${m.id}" min="0" value="0"></div>`).join('')}
  <button type="submit">Generate bill</button>
</form>`);

app.get('/', (req, res) => res.send(form()));

app.post('/bill', (req, res) => {
  const student = (req.body.student || '').trim();
  if (!student) return res.status(400).send(form('Student name is required.'));

  const lines = [];
  for (const m of MENU) {
    const qty = Number(req.body[m.id] || 0);
    if (!Number.isInteger(qty) || qty < 0) return res.status(400).send(form('Quantities must be whole numbers ≥ 0.', student));
    if (qty > 0) lines.push({ item: m.name, qty, amount: qty * m.price });
  }
  if (!lines.length) return res.status(400).send(form('Select at least one item.', student));

  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const gst = +(subtotal * GST_RATE).toFixed(2);
  const total = +(subtotal + gst).toFixed(2);

  const orders = load();
  const orderId = 'ORD-' + (1001 + orders.length);
  orders.push({ orderId, student, lines, subtotal, gst, total, createdAt: new Date().toISOString() });
  save(orders);

  res.send(page(`
<h2>Bill ${orderId}</h2><div class="muted" style="margin-bottom:12px">${esc(student)}</div>
${lines.map((l) => `<div class="row"><span>${l.item} × ${l.qty}</span><span>${money(l.amount)}</span></div>`).join('')}
<hr>
<div class="row muted"><span>Subtotal</span><span>${money(subtotal)}</span></div>
<div class="row muted"><span>GST 5%</span><span>${money(gst)}</span></div>
<hr>
<div class="row total"><span>Total</span><span>${money(total)}</span></div>
<div class="ok">✓ Order saved</div>
<p><a href="/">New order</a></p>`));
});

app.listen(3000, () => console.log('Canteen app: http://localhost:3000'));
