const $ = (id) => document.getElementById(id);
const pin = sessionStorage.getItem('pin');
if (!pin) location.href = 'staff.html'; // ยังไม่ล็อกอิน ให้กลับไปล็อกอินก่อน
let editId = null;

function showMenu(menu) {
  $('list').innerHTML = '';
  menu.forEach((d) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${d.name} ${d.price} บาท (${d.type})</span>
      <span><button>แก้ไข</button> <button>ลบ</button></span>`;
    const [editButton, deleteButton] = li.querySelectorAll('button');
    editButton.onclick = () => {
      editId = d.id;
      ['name', 'price', 'type', 'color'].forEach((key) => ($(key).value = d[key]));
      $('form-title').textContent = 'แก้ไขเมนู';
    };
    deleteButton.onclick = async () => {
      const res = await fetch(`/api/menu/${d.id}`, { method: 'DELETE', headers: { 'x-pin': pin } });
      if (res.ok) showMenu(await res.json());
    };
    $('list').appendChild(li);
  });
}

$('menu-form').onreset = () => {
  editId = null;
  $('form-title').textContent = 'เพิ่มเมนู';
};

$('menu-form').onsubmit = async (event) => {
  event.preventDefault();
  const res = await fetch('/api/menu', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-pin': pin },
    body: JSON.stringify({ id: editId, name: $('name').value, price: $('price').value,
      type: $('type').value, color: $('color').value }),
  });
  const data = await res.json();
  $('message').textContent = res.ok ? 'บันทึกแล้ว ✨' : data.error;
  if (!res.ok) return;
  showMenu(data);
  $('menu-form').reset();
};

fetch('/api/menu').then((res) => res.json()).then(showMenu);
