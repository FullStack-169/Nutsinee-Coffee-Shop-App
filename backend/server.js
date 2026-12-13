const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const DB_FILE = path.join(__dirname, 'data.json');

const m = (id, name, price, type, color) => ({ id, name, price, type, color });
const defaultMenu = [
  m(1, 'อเมริกาโน่', 45, 'กาแฟ', '#6b4226'), m(2, 'ลาเต้', 55, 'กาแฟ', '#c89b6d'),
  m(3, 'คาปูชิโน่', 55, 'กาแฟ', '#a9744f'), m(4, 'มัทฉะลาเต้', 60, 'ชา', '#9bb068'),
  m(5, 'ชาเขียว', 45, 'ชา', '#c5d98b'), m(6, 'ชาไทย', 45, 'ชา', '#e08a3c'),
  m(7, 'โกโก้', 50, 'นมและปั่น', '#8a5a44'), m(8, 'โอวัลติน', 45, 'นมและปั่น', '#b9783f'),
  m(9, 'โอรีโอ้ปั่น', 65, 'นมและปั่น', '#6e625c'),
];
const statuses = ['รอคิว', 'กำลังชง', 'พร้อมรับ', 'รับแล้ว'];

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

const readOrders = () =>
  fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : [];
const saveOrders = (orders) => fs.writeFileSync(DB_FILE, JSON.stringify(orders, null, 2));

const MENU_FILE = path.join(__dirname, 'menu.json');
const readMenu = () =>
  fs.existsSync(MENU_FILE) ? JSON.parse(fs.readFileSync(MENU_FILE, 'utf8')) : defaultMenu;
const saveMenu = (menu) => fs.writeFileSync(MENU_FILE, JSON.stringify(menu, null, 2));

app.get('/api/menu', (req, res) => res.json(readMenu()));
// รหัสพนักงาน
const STAFF_PIN = process.env.STAFF_PIN || '1234';
const staffOnly = (req, res, next) => {
  if (req.get('x-pin') !== STAFF_PIN) return res.status(401).json({ error: 'รหัสไม่ถูกต้อง' });
  next();
};

// พนักงานเท่านั้นที่ดูทุกออเดอร์ได้
app.get('/api/orders', staffOnly, (req, res) => res.json(readOrders()));

// ลูกค้าดูได้เฉพาะคิวที่ถาม (ไม่ส่งชื่อกลับไป)
app.get('/api/orders/:id', (req, res) => {
  const orders = readOrders();
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'ไม่พบออเดอร์' });
  const ahead = orders.filter((o) => o.id < order.id && ['รอคิว', 'กำลังชง'].includes(o.status)).length;
  const { name, ...data } = order;
  res.json({ ...data, ahead });
});

app.post('/api/orders', (req, res) => {
  const { name, items, pay } = req.body;
  const customer = String(name || '').trim().slice(0, 30);
  if (!customer || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'กรุณาใส่ชื่อและเลือกเครื่องดื่ม' });
  }

  // คิดราคาใหม่ที่ server ไม่เชื่อราคาจากหน้าเว็บ
  const list = [];
  for (const item of items) {
    const drink = readMenu().find((d) => d.id === item.id);
    const qty = Number(item.qty);
    const okQty = Number.isInteger(qty) && qty >= 1 && qty <= 10;
    const okOption = ['ร้อน', 'เย็น'].includes(item.temp) &&
      ['ไม่หวาน', 'หวานน้อย', 'หวานปกติ'].includes(item.sweet);
    if (!drink || !okQty || !okOption) {
      return res.status(400).json({ error: 'ข้อมูลเครื่องดื่มไม่ถูกต้อง' });
    }
    const pearl = item.pearl === true;
    const price = drink.price + (item.temp === 'เย็น' ? 5 : 0) + (pearl ? 10 : 0);
    list.push({ name: drink.name, temp: item.temp, sweet: item.sweet, pearl, qty, price });
  }

  const orders = readOrders();
  const order = {
    id: orders.length + 1,
    name: customer,
    items: list,
    total: list.reduce((sum, i) => sum + i.price * i.qty, 0),
    pay: pay === 'สแกน QR ที่เคาน์เตอร์' ? pay : 'เงินสดที่เคาน์เตอร์',
    status: statuses[0],
  };
  orders.push(order);
  saveOrders(orders);
  res.status(201).json(order);
});

// เลื่อนสถานะ
app.patch('/api/orders/:id', staffOnly, (req, res) => {
  const orders = readOrders();
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'ไม่พบออเดอร์' });
  const next = statuses.indexOf(order.status) + 1;
  if (next > 0 && next < statuses.length) order.status = statuses[next];
  saveOrders(orders);
  res.json(order);
});

// ยกเลิกได้เฉพาะตอนที่ยังรอคิว
app.delete('/api/orders/:id', staffOnly, (req, res) => {
  const orders = readOrders();
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order || order.status !== statuses[0]) {
    return res.status(400).json({ error: 'ยกเลิกไม่ได้แล้ว' });
  }
  order.status = 'ยกเลิก';
  saveOrders(orders);
  res.json(order);
});

// ตรวจข้อมูลเมนูก่อนบันทึก
const checkMenu = (body) => {
  const name = String(body.name || '').replace(/[<>&"]/g, '').trim().slice(0, 30);
  const price = Number(body.price);
  const ok = name && price > 0 && price <= 500 &&
    ['กาแฟ', 'ชา', 'นมและปั่น'].includes(body.type) && /^#[0-9a-f]{6}$/i.test(body.color);
  return ok ? { name, price, type: body.type, color: body.color } : null;
};

// เพิ่มเมนู (ไม่มี id) หรือแก้ไขเมนู (มี id)
app.post('/api/menu', staffOnly, (req, res) => {
  const data = checkMenu(req.body);
  if (!data) return res.status(400).json({ error: 'ข้อมูลเมนูไม่ถูกต้อง' });
  const menu = readMenu();
  const old = menu.find((d) => d.id === req.body.id);
  if (old) Object.assign(old, data);
  else menu.push({ id: Math.max(0, ...menu.map((d) => d.id)) + 1, ...data });
  saveMenu(menu);
  res.json(menu);
});

app.delete('/api/menu/:id', staffOnly, (req, res) => {
  const menu = readMenu().filter((d) => d.id !== Number(req.params.id));
  saveMenu(menu);
  res.json(menu);
});

app.listen(3000, () => console.log('เปิดเว็บที่ http://localhost:3000'));
