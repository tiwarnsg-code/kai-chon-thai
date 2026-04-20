# ไก่ชนไทย 🐓

ตลาดซื้อขายไก่ชนไทยออนไลน์ พร้อมระบบบอร์ดพูดคุยชุมชน

## Tech Stack

- **Frontend/Backend:** Next.js 14 (App Router)
- **Database & Auth:** Supabase (PostgreSQL)
- **Storage:** Supabase Storage
- **Styling:** Tailwind CSS
- **Deployment:** Vercel

## Features

- 🔐 ระบบสมัครและเข้าสู่ระบบด้วยอีเมลหรือเบอร์โทรศัพท์
- 🔑 ลืมรหัสผ่าน / รีเซ็ตรหัสผ่าน
- 🐓 ประกาศขายไก่ พร้อมรูปภาพ ราคา น้ำหนัก พันธุ์ สถานที่
- 🔍 ค้นหาและกรองประกาศ
- 💬 คอมเมนต์และตอบกลับในแต่ละประกาศ
- 📋 บอร์ดพูดคุย ตั้งกระทู้ คอมเมนต์ตอบกลับ
- 👑 ระบบ Admin จัดการผู้ใช้ ประกาศ กระทู้

## Setup

### 1. Clone & Install

```bash
git clone https://github.com/tiwarnza/kai-chon-thai.git
cd kai-chon-thai
npm install
```

### 2. สร้าง Supabase Project

1. ไปที่ [supabase.com](https://supabase.com) และสร้าง project ใหม่
2. ไปที่ **SQL Editor** และรันไฟล์ตามลำดับ:
   - `supabase/migrations/001_init.sql`
   - `supabase/migrations/002_functions.sql`
3. ใน Supabase Dashboard → **Authentication** → **URL Configuration**:
   - Site URL: `http://localhost:3000` (หรือ URL จริงเมื่อ deploy)
   - Redirect URLs: เพิ่ม `http://localhost:3000/api/auth/callback`

### 3. Environment Variables

```bash
cp .env.example .env.local
```

แก้ไข `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_EMAIL=tiwarnsg@gmail.com
```

ค่าเหล่านี้หาได้จาก Supabase Dashboard → **Project Settings** → **API**

### 4. Run Development

```bash
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

### 5. สร้าง Admin Account

1. สมัครสมาชิกด้วยอีเมล `tiwarnsg@gmail.com`
2. บัญชีนี้จะได้รับสิทธิ์ Admin โดยอัตโนมัติ (ตั้งค่าใน trigger)

## Deployment (Vercel)

1. Push code ขึ้น GitHub
2. ไปที่ [vercel.com](https://vercel.com) → Import project จาก GitHub
3. เพิ่ม Environment Variables เดียวกันกับ `.env.local`
4. อัปเดต Supabase URL Configuration ให้เป็น URL จริงของ Vercel

## โครงสร้างโปรเจกต์

```
├── app/
│   ├── auth/           # Login, Register, Forgot/Reset Password
│   ├── listings/       # ประกาศขายไก่
│   ├── forum/          # บอร์ดพูดคุย
│   ├── profile/        # โปรไฟล์ผู้ใช้
│   └── admin/          # จัดการระบบ
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── listings/       # ListingCard
│   └── shared/         # CommentSection, ImageUpload
├── lib/
│   ├── supabase/       # Client & Server clients
│   ├── types.ts        # TypeScript types
│   └── utils.ts        # Helpers
└── supabase/
    └── migrations/     # SQL schema
```
