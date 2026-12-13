# Butter Bean Café ☕

เว็บสั่งเครื่องดื่มและจัดคิวรับของร้านกาแฟในมหาวิทยาลัย

ชื่อ-นามสกุล: (ใส่ชื่อของคุณ)  
รหัสนักศึกษา: (ใส่รหัสของคุณ)
วิชา DTI201 Full-Stack Software Development Skills
มหาวิทยาลัยธรรมศาสตร์ ศูนย์ลำปาง

## ความสามารถ
- ดูเมนู เลือกความหวาน และสั่งเครื่องดื่ม
- รับเลขคิวและติดตามสถานะ
- หน้าพนักงานสำหรับเลื่อนสถานะออเดอร์

## โครงสร้างโปรเจกต์
- `frontend/` หน้าเว็บ (HTML, CSS, JavaScript)
- `backend/` เซิร์ฟเวอร์และ REST API (Node.js, Express)
- `docs/` เอกสารโปรเจกต์

ข้อมูลออเดอร์เก็บในไฟล์ `backend/data.json`

## วิธีรัน
ต้องติดตั้ง Node.js ก่อน

    cd backend
    npm install
    npm start

เปิด http://localhost:3000 (หน้าพนักงาน: /staff.html)

## รันด้วย Docker

    docker build -t butter-bean-cafe .
    docker run -p 3000:3000 butter-bean-cafe

## ข้อจำกัด
หน้าพนักงานยังไม่มีระบบล็อกอิน
