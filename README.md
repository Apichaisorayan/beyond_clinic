# Beyond Clinic - ระบบจัดการนัดหมายคลินิกความงาม

ระบบจัดการนัดหมายสำหรับพนักงานหน้าเคาน์เตอร์คลินิกความงาม สร้างด้วย Next.js + TypeScript

---

## 🚀 วิธีรันโปรเจค

### 1. ติดตั้ง Dependencies
```bash
npm install
```

### 2. รันโหมด Development
```bash
npm run dev
```

เปิดเบราว์เซอร์ที่ **http://localhost:3000** (หรือ port ที่แสดงใน terminal)

### 3. Build สำหรับ Production
```bash
npm run build
```

---

## ✅ สิ่งที่ทำเสร็จ

### 1. หน้ารายการนัด ✅
- **แสดงข้อมูล**: วันเวลา, ชื่อลูกค้า, เบอร์โทร, ทรีตเมนต์, แพทย์, สถานะ
- **เรียงตามเวลา**: จากเก่าสุดไปใหม่สุด
- **ค้นหา**: ด้วยชื่อลูกค้าหรือเบอร์โทรศัพท์
- **กรอง**: ตามวันที่และสถานะ (ทั้งหมด, รอยืนยัน, ยืนยันแล้ว, มาแล้ว, ยกเลิก)
- **Responsive**: Table บนคอมพิวเตอร์ / Cards บนมือถือ

### 2. ฟอร์มเพิ่มนัด ✅
- **ช่องกรอก**: ชื่อลูกค้า, เบอร์โทร, ทรีตเมนต์, แพทย์, วันที่, เวลาเริ่ม, หมายเหตุ
- **คำนวณอัตโนมัติ**: เวลาสิ้นสุดจากระยะเวลาของทรีตเมนต์ (durationMin)
- **Validation ครบถ้วน**:
  - เบอร์โทร 10 หลัก ขึ้นต้นด้วย 0
  - วันเวลาต้องไม่อยู่ในอดีต
  - อยู่ในเวลาเปิดคลินิก 10:30–19:30
  - นัดต้องจบไม่เกิน 19:30
  - แพทย์คนเดียวกันไม่มีนัดทับซ้อน (ไม่นับนัดที่ยกเลิก)
- **แสดง Error**: ข้อความผิดพลาดใต้ช่องที่ผิด
- **Update ทันที**: นัดใหม่แสดงในรายการทันทีหลังบันทึก

### 3. เปลี่ยนสถานะนัด ✅
- **4 สถานะ**: รอยืนยัน → ยืนยันแล้ว → มาแล้ว หรือ ยกเลิก
- **ยืนยันก่อนยกเลิก**: แสดง modal พร้อมรายละเอียดนัด

### 4. สถานะหน้าจอ ✅
- **Loading**: แสดงขณะกำลังโหลดข้อมูล
- **Empty**: แสดงเมื่อไม่มีข้อมูล
- **Error**: แสดงเมื่อ API ผิดพลาด พร้อมปุ่มลองใหม่

### 5. หน้าตารางนัดรายวันแยกตามแพทย์ ✅
- **แกนตั้ง**: เวลา 10:30–19:30 ทุก 30 นาที
- **คอลัมน์**: แต่ละคอลัมน์เป็นแพทย์ 1 คน
- **นัดแสดงเป็นกล่อง**: สูงตามระยะเวลาของทรีตเมนต์
- **คลิกช่องว่าง**: เปิดฟอร์มเพิ่มนัด (กรอกแพทย์และเวลาไว้ให้แล้ว)
- **คลิกกล่องนัด**: แสดงรายละเอียดและเปลี่ยนสถานะได้

### 6. ข้อมูลตัวอย่าง ✅
- 2 แพทย์: พญ.สมมติ ใจดี, นพ.ตัวอย่าง รักงาน
- 5 ทรีตเมนต์: Botox (30 นาที), Filler (45 นาที), HIFU (60 นาที), Laser (30 นาที), Facial Treatment (90 นาที)
- 5 นัดหมายตัวอย่าง (ตามโจทย์)

---

## 🎯 เหตุผลที่เลือกวิธีทำ

### เทคโนโลยี

#### 1. Next.js 16 + TypeScript
**เหตุผล**:
- **Static Export**: รองรับ Cloudflare Pages ได้ดีผ่าน `output: 'export'`
- **Type Safety**: TypeScript ช่วยป้องกัน bug และทำให้โค้ดดูแลรักษาง่าย
- **App Router**: โครงสร้างไฟล์ชัดเจน เข้าใจง่าย
- **Fast Refresh**: Dev experience ดี รีโหลดเร็ว

#### 2. React Context API
**เหตุผล**:
- **เหมาะกับขนาดโปรเจค**: ไม่ซับซ้อนเกินไป ไม่ต้องใช้ Redux หรือ Zustand
- **Built-in**: ไม่ต้องติดตั้ง library เพิ่ม
- **เข้าใจง่าย**: structure ชัดเจน เหมาะกับการอธิบายโค้ด

#### 3. Tailwind CSS
**เหตุผล**:
- **เขียนเร็ว**: ไม่ต้องสร้าง CSS file แยก
- **Responsive ง่าย**: มี breakpoints สำเร็จรูป (`md:`, `sm:`, `lg:`)
- **Consistent**: ใช้ design tokens (colors, spacing) เหมือนกันทั้งโปรเจค
- **File Size เล็ก**: PurgeCSS ลบ class ที่ไม่ใช้ออก

#### 4. Mock Data (ไม่ใช้ Database/API)
**เหตุผล**:
- **ตามโจทย์**: โจทย์ต้องการ mock API
- **Deploy ง่าย**: Static site ไม่ต้องตั้ง backend
- **ทดสอบง่าย**: เปลี่ยนสถานะ API ได้ทันที (ปกติ/โหลด/ผิดพลาด)
- **Demo ได้ทันที**: ไม่ต้องมี database หรือ API endpoint

### การออกแบบ

#### 1. Component-Based Architecture
**โครงสร้าง**:
```
components/
├── Header.tsx          → แถบบนสุด + ปุ่มเพิ่มนัด
├── ViewToolbar.tsx     → สลับ view + เลือกวันที่
├── SummaryStrip.tsx    → สรุปจำนวนนัด
├── ListFilters.tsx     → ค้นหา + กรอง
├── ListView.tsx        → แสดงรายการนัด
├── ScheduleView.tsx    → ตารางแพทย์
└── modals/
    ├── BookingModal.tsx
    ├── CancelConfirmModal.tsx
    └── AppointmentDetailModal.tsx
```

**เหตุผล**:
- **แยกความรับผิดชอบชัดเจน**: แต่ละ component ทำงานเดียว
- **Reusable**: modal ใช้ซ้ำได้
- **ดูแลง่าย**: แก้ไข component ไหนไม่กระทบ component อื่น
- **อธิบายง่าย**: โครงสร้างชัดเจน หาไฟล์ง่าย

#### 2. Validation แบบ Client-side
**เหตุผล**:
- **UX ดี**: แสดง error ทันทีที่กรอกผิด ไม่ต้องรอส่ง API
- **เหมาะกับ Mock**: ไม่มี backend validation
- **ครบถ้วน**: ครอบคลุมทุกกรณีตามโจทย์
  - Format (เบอร์โทร 10 หลัก)
  - Business Logic (เวลาเปิด-ปิด, นัดทับซ้อน)
  - User Input (วันเวลาในอดีต)

#### 3. 2 Views: List + Schedule
**เหตุผล**:
- **List View**: เหมาะกับการดูภาพรวม กรอง ค้นหา
- **Schedule View**: เห็นช่องว่างของแพทย์ชัดเจน เพิ่มนัดได้ง่าย
- **สลับได้**: ใช้งานตามความเหมาะสม

#### 4. Responsive Design
**วิธีทำ**:
- **Desktop**: Table (เห็นข้อมูลหลายคอลัมน์พร้อมกัน)
- **Mobile**: Cards (อ่านง่าย scroll ลื่น)
- **Hidden Classes**: `hidden md:block` / `md:hidden`

**เหตุผล**:
- **ตามโจทย์**: ต้องใช้งานได้ทั้งคอมพิวเตอร์และมือถือ
- **UX เหมาะสม**: แต่ละอุปกรณ์ใช้ layout ที่เหมาะกับขนาดหน้าจอ

---

## 📁 โครงสร้างโปรเจค

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # หน้าหลัก
│   ├── globals.css        # Global styles
│   └── icon.tsx           # Favicon
├── components/            # React Components (แยกตามหน้าที่)
├── contexts/              # State management
├── lib/                   # Utility functions + Mock data
├── types/                 # TypeScript types
└── public/                # Static files (logo)
```

---

## 📚 เอกสารเพิ่มเติม

- **[CODE_DOCUMENTATION.md](./CODE_DOCUMENTATION.md)** - อธิบายโค้ดทุกส่วนอย่างละเอียด
- **[REQUIREMENTS_CHECKLIST.md](./REQUIREMENTS_CHECKLIST.md)** - ตรวจสอบความสมบูรณ์ตามโจทย์

---

## 🛠 เทคโนโลยี

- **Next.js 16** - React Framework
- **TypeScript** - Type Safety  
- **Tailwind CSS** - Utility-first CSS
- **React Context** - State Management

---

## 📄 License

MIT

