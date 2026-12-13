const $ = (id) => document.getElementById(id);
const steps = ['รอคิว', 'กำลังชง', 'พร้อมรับ', 'รับแล้ว'];
let menu = [];
let cart = [];
let current = null; // เมนูที่กำลังเลือก
let myId = Number(localStorage.getItem('myId')); // จำเลขคิวไว้แม้รีเฟรช

async function loadMenu() {
  menu = await (await fetch('/api/menu')).json();
  ['ทั้งหมด', ...new Set(menu.map((d) => d.type))].forEach((type) => {
    const tab = document.createElement('button');
    tab.textContent = type;
    tab.onclick = () => showMenu(type);
    $('tabs').appendChild(tab);
  });
  showMenu('ทั้งหมด');
}

function showMenu(type) {
  [...$('tabs').children].forEach((t) => t.classList.toggle('active', t.textContent === type));
  $('menu').innerHTML = '';
  menu.filter((d) => type === 'ทั้งหมด' || d.type === type).forEach((d) => {
    const card = document.createElement('button');
    card.className = 'card';
    card.innerHTML = `<span class="cup" style="--drink:${d.color}"></span><b>${d.name}</b><span class="price">${d.price} บาท</span>`;
    card.onclick = () => {
      current = d;
      $('drink-name').textContent = d.name;
      $('options').querySelector('form').reset();
      $('options').returnValue = '';
      $('options').showModal();
    };
    $('menu').appendChild(card);
  });
}

// ปิดหน้าต่างตัวเลือกแล้วใส่ตะกร้า
$('options').onclose = () => {
  if ($('options').returnValue !== 'add') return;
  const temp = $('temp').value;
  const pearl = $('pearl').checked;
  cart.push({
    id: current.id, name: current.name, temp, pearl,
    sweet: $('sweet').value, qty: Number($('qty').value),
    price: current.price + (temp === 'เย็น' ? 5 : 0) + (pearl ? 10 : 0),
  });
  $('message').textContent = '';
  showCart();
};

function showCart() {
  $('cart').innerHTML = cart.length ? '' : '<li>ยังไม่มีของในตะกร้า</li>';
  cart.forEach((item, index) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${item.name} ${item.temp} x${item.qty}<br>
      <small>${item.sweet}${item.pearl ? ', ไข่มุก' : ''}</small></span>
      <button type="button">🗑️</button>`;
    li.querySelector('button').onclick = () => {
      cart.splice(index, 1);
      showCart();
    };
    $('cart').appendChild(li);
  });
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  $('total').textContent = `รวม ${total} บาท`;
}

$('order-form').onsubmit = async (event) => {
  event.preventDefault();
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: $('name').value, items: cart, pay: $('pay').value }),
  });
  const data = await res.json();
  if (!res.ok) {
    $('message').textContent = data.error;
    return;
  }
  myId = data.id;
  localStorage.setItem('myId', myId);
  cart = [];
  showCart();
  $('message').textContent = 'สั่งเรียบร้อย ดูบัตรคิวได้เลย 🎉';
  updateTicket();
};

async function updateTicket() {
  if (!myId) return;
  const res = await fetch(`/api/orders/${myId}`);
  const mine = res.ok ? await res.json() : null;
  $('ticket').hidden = !mine || ['รับแล้ว', 'ยกเลิก'].includes(mine.status);
  if ($('ticket').hidden) return;

  const step = steps.indexOf(mine.status);
  $('ticket').innerHTML = `<span>คิวของคุณ</span><strong>${mine.id}</strong>
    <div class="steps">${['⏳', '🫖', '🔔'].map((s, i) => `<span class="${i <= step ? 'on' : ''}">${s}</span>`).join('')}</div>
    <b>${mine.status}</b>
    <span>${step < 2 ? `ก่อนหน้าคุณ ${mine.ahead} คิว` : 'มารับที่เคาน์เตอร์ได้เลย!'}</span>
    <span>${mine.total} บาท (${mine.pay})</span>`;
}

loadMenu();
showCart();
updateTicket();
setInterval(updateTicket, 3000);
