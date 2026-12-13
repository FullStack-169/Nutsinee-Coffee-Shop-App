let selected = null; // เมนูที่เลือก
let myOrderId = null; // เลขคิวของเรา

const $ = (id) => document.getElementById(id);

// 1) ดึงเมนูจาก API แล้วสร้างการ์ด
async function loadMenu() {
  const menu = await (await fetch('/api/menu')).json();
  menu.forEach((item) => {
    const card = document.createElement('button');
    card.className = 'card';
    card.innerHTML = `<span class="cup" style="--drink:${item.color}"></span>
      <strong>${item.name}</strong><span>${item.price} บาท</span>`;
    card.onclick = () => {
      selected = item;
      document.querySelectorAll('.card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      $('picked').textContent = `${item.name} ${item.price} บาท`;
    };
    $('menu').appendChild(card);
  });
}

// 2) ส่งออเดอร์ไปที่ server
$('order-form').onsubmit = async (event) => {
  event.preventDefault(); // ไม่ให้หน้ารีเฟรช
  if (!selected) {
    $('picked').textContent = 'เลือกเมนูก่อนนะ';
    return;
  }
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: $('name').value, menuId: selected.id, sweet: $('sweet').value }),
  });
  const data = await res.json();
  if (!res.ok) {
    $('picked').textContent = data.error;
    return;
  }
  myOrderId = data.id;
  updateTicket();
};

// 3) แสดงบัตรคิวและสถานะล่าสุด
async function updateTicket() {
  if (!myOrderId) return;
  const orders = await (await fetch('/api/orders')).json();
  const mine = orders.find((o) => o.id === myOrderId);
  if (!mine) return;
  const ahead = orders.filter((o) => o.id < mine.id && ['รอคิว', 'กำลังชง'].includes(o.status)).length;

  $('ticket').hidden = false;
  $('ticket').innerHTML = `<span>คิวของคุณ</span><b>${mine.id}</b>
    <span>${mine.drink} (${mine.sweet})</span>
    <strong>${mine.status}</strong><span>ก่อนหน้าคุณ ${ahead} คิว</span>`;
}

loadMenu();
setInterval(updateTicket, 3000); // เช็กสถานะทุก 3 วินาที
