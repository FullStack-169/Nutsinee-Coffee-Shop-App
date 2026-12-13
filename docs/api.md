# REST API

| Method | Path | หน้าที่ |
|---|---|---|
| GET | /api/menu | ดูเมนู |
| GET | /api/orders | ดูออเดอร์ทั้งหมด |
| POST | /api/orders | สร้างออเดอร์ ส่ง `name`, `items`, `pay` |
| PATCH | /api/orders/:id | เลื่อนสถานะไปขั้นถัดไป |
| DELETE | /api/orders/:id | ยกเลิกออเดอร์ที่ยังรอคิว |

สถานะ: รอคิว → กำลังชง → พร้อมรับ → รับแล้ว

- GET /api/orders/:id ลูกค้าใช้ดูคิวของตัวเอง
- GET /api/orders, PATCH, DELETE เป็นของพนักงาน ต้องส่ง header `x-pin`
