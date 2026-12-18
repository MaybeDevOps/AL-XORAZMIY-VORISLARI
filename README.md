# Al-Xorazmiy Vorislari

React + Vite frontend va NestJS + Prisma + PostgreSQL API asosidagi ta’lim platformasi.

## Ishlaydigan qismlar

- O‘zbek, rus va ingliz tillaridagi interfeys
- Qurilma sozlamasiga mos kunduzgi/tungi ko‘rinish, qo‘lda tanlash ham mumkin
- Ochiq bosh sahifa, platforma haqida, kurslar katalogi va tadbirlar
- O‘quvchi va o‘qituvchi uchun alohida ro‘yxatdan o‘tish
- HTTP-only cookie sessiyasi va Argon2id parol xeshlash
- O‘qituvchi kabinetida kurs, modul, dars, narx, taqdimot va trening yaratish/tahrirlash
- O‘qituvchi uchun kurs kesimidagi o‘quvchi progressi
- Faqat ADMIN roliga ruxsat berilgan foydalanuvchi boshqaruvi; admin panel parollarni qaytarmaydi
- UZCARD/HUMO, Google Pay va Apple Pay uchun to‘lov oynasi (provayder ulanmaguncha to‘lov o‘chiq)

## Ishga tushirish

Talab: Node.js 20+, npm va ishlayotgan PostgreSQL.

1. `backend/.env.example` faylidan `backend/.env` yarating. `DATABASE_URL` ni PostgreSQL bazangizga moslang, `JWT_SECRET` va `ADMIN_BOOTSTRAP_TOKEN` uchun kamida 32 belgili tasodifiy qiymat kiriting. Haqiqiy `.env` faylini Git’ga qo‘shmang.
2. Loyiha ildizida frontendni ishga tushiring:

```powershell
npm install
npm run dev
```

Frontend: [http://localhost:5173](http://localhost:5173).

3. Yangi terminalda `backend` papkasida API va bazani tayyorlang:

```powershell
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate:dev
npm run start:dev
```

API holati: [http://localhost:4000/api/health](http://localhost:4000/api/health).

## Birinchi administratorni yaratish

Admin panelga to‘g‘ridan-to‘g‘ri URL bilan kirib bo‘lmaydi: sahifa sessiyadagi ADMIN rolini, API esa har bir admin so‘rovini serverda tekshiradi. Birinchi administrator bir martalik `ADMIN_BOOTSTRAP_TOKEN` orqali yaratiladi. Backend ishlayotgan paytda PowerShell’da quyidagini bajaring; token va parol buyruq matniga yozilmaydi:

```powershell
$bootstrapToken = Read-Host 'backend/.env dagi vaqtinchalik bootstrap token'
$email = Read-Host 'Admin email'
$firstName = Read-Host 'Ism'
$lastName = Read-Host 'Familiya'
$securePassword = Read-Host 'Admin paroli (kamida 12 belgi)' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  $payload = @{
    bootstrapToken = $bootstrapToken
    email = $email
    firstName = $firstName
    lastName = $lastName
    password = $password
  } | ConvertTo-Json
  Invoke-RestMethod -Method Post -Uri 'http://localhost:4000/api/auth/bootstrap-admin' -ContentType 'application/json' -Body $payload
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  Remove-Variable password,payload,securePassword,bootstrapToken -ErrorAction SilentlyContinue
}
```

Yaratilgach, `ADMIN_BOOTSTRAP_TOKEN` ni `backend/.env` dan olib tashlab API’ni qayta ishga tushiring. So‘ng saytga shu admin email va parol bilan kirib, admin panelni oching. Admin va boshqa foydalanuvchilarning parollari ochiq matnda saqlanmaydi va paneldan ko‘rinmaydi.

## To‘lovlar

To‘lov sahifasi UZCARD/HUMO, Google Pay va Apple Pay usullarini ko‘rsatadi, lekin provayderga haqiqiy ulanish o‘rnatilmaguncha buyurtma yakunlanmaydi. Buning uchun merchant hisobi, provayder API kalitlari va serverda to‘lov natijasini tekshiradigan webhook kerak. Platforma karta raqami yoki xavfsizlik kodini yig‘maydi. Pullik kursga yozilish API’da tasdiqlangan to‘lovsiz rad etiladi.

## Build

```powershell
npm run build
cd backend
npm run build
```
