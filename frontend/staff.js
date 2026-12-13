const queue = document.getElementById('queue');

async function loadQueue() {
  const orders = await (await fetch('/api/orders')).json();
  const waiting = orders.filter((o) => o.status !== 'รับแล้ว');
  queue.innerHTML = waiting.length ? '' : '<li>ยังไม่มีออเดอร์ ลองสั่งจากหน้าร้านดู</li>';

  waiting.forEach((o) => {
    const li = document.createElement('li');
    const text = document.createElement('span');
    // ใช้ textContent เพื่อกันคนพิมพ์โค้ดใส่ช่องชื่อ
    text.textContent = `คิว ${o.id} | ${o.name} | ${o.drink} (${o.sweet}) | ${o.status}`;
    const button = document.createElement('button');
    button.textContent = 'ขั้นถัดไป';
    button.onclick = async () => {
      await fetch(`/api/orders/${o.id}`, { method: 'PATCH' });
      loadQueue();
    };
    li.append(text, button);
    queue.appendChild(li);
  });
}

loadQueue();
setInterval(loadQueue, 3000);
