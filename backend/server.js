const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'data.json'); // ไฟล์เก็บออเดอร์ (ฐานข้อมูลแบบง่าย)

const menu = [
  { id: 1, name: 'อเมริกาโน่', price: 45, color: '#6b4226' },
  { id: 2, name: 'ลาเต้', price: 55, color: '#c89b6d' },
  { id: 3, name: 'คาปูชิโน่', price: 55, color: '#a9744f' },
  { id: 4, name: 'มัทฉะลาเต้', price: 60, color: '#9bb068' },
  { id: 5, name: 'โกโก้', price: 50, color: '#8a5a44' },
  { id: 6, name: 'ชาไทย', price: 45, color: '#e08a3c' },
];
const sweetLevels = ['ไม่หวาน', 'หวานน้อย', 'หวานปกติ'];
const statuses = ['รอคิว', 'กำลังชง', 'พร้อมรับ', 'รับแล้ว'];

app.use(express.json()); // อ่านข้อมูล JSON ที่หน้าเว็บส่งมา
app.use(express.static(path.join(__dirname, '../frontend'))); // เปิดหน้าเว็บ

const readOrders = () =>
  fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : [];
const saveOrders = (orders) =>
  fs.writeFileSync(DB_FILE, JSON.stringify(orders, null, 2));

// ดูเมนู
app.get('/api/menu', (req, res) => res.json(menu));

// ดูออเดอร์ทั้งหมด
app.get('/api/orders', (req, res) => res.json(readOrders()));

// สั่งเครื่องดื่ม
app.post('/api/orders', (req, res) => {
  const { name, menuId, sweet } = req.body;
  const drink = menu.find((m) => m.id === Number(menuId));
  const customer = String(name || '').trim().slice(0, 30);

  if (!customer || !drink || !sweetLevels.includes(sweet)) {
    return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบ' });
  }

  const orders = readOrders();
  const order = {
    id: orders.length + 1, // เลขคิว
    name: customer,
    drink: drink.name,
    price: drink.price,
    sweet,
    status: statuses[0],
  };
  orders.push(order);
  saveOrders(orders);
  res.status(201).json(order);
});

// เลื่อนสถานะออเดอร์ไปขั้นถัดไป
app.patch('/api/orders/:id', (req, res) => {
  const orders = readOrders();
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'ไม่พบออเดอร์' });

  const next = statuses.indexOf(order.status) + 1;
  if (next < statuses.length) order.status = statuses[next];
  saveOrders(orders);
  res.json(order);
});

app.listen(PORT, () => console.log(`เปิดเว็บที่ http://localhost:${PORT}`));
