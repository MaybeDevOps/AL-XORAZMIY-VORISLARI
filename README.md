# Al-Xorazmiy vorislari — MVP

Responsive IT ta'lim platformasining boshlang'ich MVP versiyasi.

## Hozir ishlaydigan imkoniyatlar
- Ommaviy bosh sahifa va kurslar katalogi
- Kurs qidirish va yo'nalish bo'yicha filtrlash
- Kurs tafsilotlari va namunaviy dars oynasi
- Kursga yozilish (brauzer localStorage orqali)
- O'quvchi kabineti
- Administrator paneli
- Demo rejimida yangi kurs qo'shish
- Namunaviy test savoli va javobni tekshirish
- Mobil qurilmalarga mos interfeys

## Ishga tushirish
Talab: Node.js 20+ va npm.

```bash
npm install
npm run dev
```

Production build:
```bash
npm run build
npm run preview
```

## Muhim cheklov
Bu MVP hozircha frontend prototipidir. Ma'lumotlar brauzerning localStorage xotirasida saqlanadi. Haqiqiy foydalanuvchi autentifikatsiyasi, server, PostgreSQL, rollar, to'lovlar, video hosting, email/SMS va xavfsiz administrator ruxsatlari ulanmagan. Haqiqiy o'quvchilar ma'lumotlarini kiritmang.

## Keyingi ishlab chiqish bosqichlari
1. Backend API (Node.js/NestJS yoki FastAPI) va PostgreSQL.
2. Autentifikatsiya va RBAC: admin, teacher, student.
3. Kurs/modul/dars/test uchun server-side CRUD.
4. O'quvchi progressi va baholash.
5. Fayl/video saqlash va kontent ruxsatlari.
6. Audit log, backup, monitoring va rate limit.
7. Testlar va staging muhit.
8. Production deployment.

## Tavsiya etilgan texnologiyalar
- Frontend: React + Vite + TypeScript (ushbu MVP React + Vite JavaScript).
- Backend: NestJS yoki FastAPI.
- Database: PostgreSQL.
- Authentication: server-side session yoki ishonchli auth provider.
- Hosting: Railway (backend/database) va Vercel yoki Railway (frontend).
- Source control: GitHub.

Barcha demo ma'lumotlar `src/App.jsx` ichidagi boshlang'ich massivlarda joylashgan.
