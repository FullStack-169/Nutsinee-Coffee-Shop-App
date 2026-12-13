# REST API

| Method | Path | หน้าที่ |
|---|---|---|
| GET | /api/menu | ดูเมนู |
| GET | /api/orders | ดูออเดอร์ทั้งหมด |
| POST | /api/orders | สร้างออเดอร์ ส่ง `name`, `menuId`, `sweet` |
| PATCH | /api/orders/:id | เลื่อนสถานะไปขั้นถัดไป |

สถานะ: รอคิว → กำลังชง → พร้อมรับ → รับแล้ว
