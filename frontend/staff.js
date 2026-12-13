const columns = [
  { status: 'รอคิว', icon: '⏳', button: 'เริ่มชง' },
  { status: 'กำลังชง', icon: '🫖', button: 'ชงเสร็จแล้ว' },
  { status: 'พร้อมรับ', icon: '🔔', button: 'ลูกค้ารับแล้ว' },
];

// กันคนพิมพ์โค้ดใส่ช่องชื่อ
const safe = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

const $ = (id) => document.getElementById(id);
let pin = sessionStorage.getItem('pin') || ''; // จำรหัสไว้จนกว่าจะปิดแท็บ

$('login').onsubmit = (event) => {
  event.preventDefault();
  pin = $('pin').value;
  loadBoard();
};

$('logout').onclick = () => {
  sessionStorage.removeItem('pin');
  location.reload();
};

async function send(id, method) {
  await fetch(`/api/orders/${id}`, { method, headers: { 'x-pin': pin } });
  loadBoard();
}

async function loadBoard() {
  if (!pin) return;
  const res = await fetch('/api/orders', { headers: { 'x-pin': pin } });
  if (!res.ok) {
    pin = '';
    $('login-message').textContent = 'รหัสไม่ถูกต้อง';
    return;
  }
  sessionStorage.setItem('pin', pin);
  $('login').hidden = true;
  $('board').hidden = false;
  $('logout').hidden = false;
  const orders = await res.json();
  const done = orders.filter((o) => o.status === 'รับแล้ว');
  const sales = done.reduce((sum, o) => sum + o.total, 0);
  document.getElementById('summary').textContent = `เสิร์ฟแล้ว ${done.length} คิว ยอดขาย ${sales} บาท`;

  const board = document.getElementById('board');
  board.innerHTML = '';
  columns.forEach((col) => {
    const list = orders.filter((o) => o.status === col.status);
    const box = document.createElement('section');
    box.className = 'box';
    box.innerHTML = `<h2>${col.icon} ${col.status} (${list.length})</h2>${list.length ? '' : '<p>ว่างอยู่ 😴</p>'}`;

    list.forEach((o) => {
      const card = document.createElement('article');
      card.innerHTML = `<h3>คิว ${o.id} · ${safe(o.name)}</h3>
        ${o.items.map((i) => `<p>${i.name} ${i.temp} x${i.qty}<br><small>${i.sweet}${i.pearl ? ', ไข่มุก' : ''}</small></p>`).join('')}
        <b>${o.total} บาท</b> <small>${o.pay}</small>
        <button class="main-btn">${col.button}</button>`;
      card.querySelector('.main-btn').onclick = () => send(o.id, 'PATCH');
      if (col.status === 'รอคิว') {
        const cancel = document.createElement('button');
        cancel.textContent = 'ยกเลิก';
        cancel.onclick = () => send(o.id, 'DELETE');
        card.appendChild(cancel);
      }
      box.appendChild(card);
    });
    board.appendChild(box);
  });
}

loadBoard();
setInterval(loadBoard, 3000);
