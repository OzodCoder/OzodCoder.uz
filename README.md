# OzodCoder.uz

IT va SMM xizmatlari uchun professional veb-sayt + to'liq admin panel. Buyurtmalar bazaga saqlanadi va Telegram'ga xabar yuboriladi.

## ✨ Xususiyatlar

### 🌐 Foydalanuvchi sayti
- 6 sahifa: Bosh sahifa, Xizmatlar, Paketlar, Portfolio, Blog, Aloqa
- Buyurtma forma → MongoDB'ga saqlanadi + Telegram'ga yuboriladi
- To'liq mobile responsive, dark + ko'k gradient SaaS dizayni
- Form validatsiya, toast bildirishnomalar
- SEO meta teglar (Open Graph)
- Floating WhatsApp tugmasi
- Rate limit (1 daqiqada 5 ta buyurtma)

### 🔐 Admin panel (`/admin`)
- **JWT login** — 7 kunlik sessiya
- **Dashboard** — 6 ta stat card + 3 ta Chart.js grafik (30-kunlik chiziq, xizmatlar doughnut, status bar) + faollik feed
- **Buyurtmalar** — qidirish, status filter, paginatsiya, modal detail, status/izoh/daromad tahrirlash, tel/WhatsApp linklar, CSV export
- **Mijozlar** — auto-create (har buyurtma = mijoz), doimiy mijoz belgisi, izohlar, taglar, buyurtma tarixi
- **Xizmatlar** — IT/SMM/Paket kategoriyalar, CRUD, active/hidden
- **Portfolio** — rasm URL yoki initials+gradient, visible/hidden, metrika
- **Blog** — slug auto-generate, publish/hide, SEO tags, ko'rishlar counter
- **Sozlamalar** — parol o'zgartirish, tizim haqida
- 📱 Mobile responsive (sidebar collapse)
- 🔔 Sidebar'da yangi buyurtmalar counter (60 sek'da yangilanadi)
- 📋 Activity log — har bir admin amali yoziladi

## 🛠 Texnologiyalar

- **Backend:** Node.js 18+ + Express
- **Database:** MongoDB + Mongoose
- **Auth:** JWT + bcryptjs
- **Frontend:** HTML + CSS + Vanilla JS (build kerak emas!)
- **Charts:** Chart.js 4 (CDN)
- **Fonts:** Space Grotesk + Manrope (Google Fonts)

## 🚀 Lokal ishga tushirish

```bash
# 1. Loyihani oching va bog'liqliklarni o'rnating
npm install

# 2. .env faylni yarating
cp .env.example .env

# 3. .env ni tahrirlang (MongoDB URI va admin parolini kiriting)
#    MongoDB localda ishlasa: mongodb://localhost:27017/ozodcoder
#    MongoDB Atlas: mongodb+srv://user:pass@cluster.mongodb.net/ozodcoder

# 4. Ishga tushiring
npm start
# yoki dev rejimda:
npm run dev
```

Sayt: http://localhost:3000
Admin panel: http://localhost:3000/admin

## 🔐 Admin panelga kirish

Server birinchi marta ishga tushganda `.env`'dagi `ADMIN_EMAIL` va `ADMIN_PASSWORD` bilan admin yaratiladi.

```
Email:  admin@ozodcoder.uz
Parol:  Admin123!
```

**Parolni o'zgartirish:**
- Variant 1: Admin panel → Sozlamalar → Parolni o'zgartirish
- Variant 2: `.env`'da `ADMIN_PASSWORD` ni o'zgartiring va serverni qayta ishga tushiring (auto-seed yangi parolni yozadi)

## 🤖 Telegram bot sozlash (ixtiyoriy, 5 daqiqa)

Har buyurtma kelganda Telegram'ga xabar olmoqchi bo'lsangiz:

**1. Bot yaratish:**
- Telegramda [@BotFather](https://t.me/BotFather) ga yozing
- `/newbot` → bot nomi va username bering
- Sizga **token** beradi

**2. Chat ID olish:**
- [@userinfobot](https://t.me/userinfobot) ga yozing
- Sizga **ID** yuboradi

**3. `.env`'ga yozing:**
```
TELEGRAM_BOT_TOKEN=1234567890:ABCdef...
TELEGRAM_CHAT_ID=123456789
```

**4. Botingiz bilan `/start` bosing** — bu shart!

Endi har buyurtma `id` bilan birga Telegram'ingizga keladi.

## ☁️ Railway'ga deploy

### 1. GitHub'ga push
```bash
git init
git add .
git commit -m "OzodCoder.uz v2 + admin panel"
git remote add origin https://github.com/OzodCoder/ozodcoder-uz.git
git push -u origin main
```

### 2. Railway'da yangi loyiha
- [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
- `ozodcoder-uz` ni tanlang

### 3. MongoDB qo'shish
Railway'da **Add Service** → **Database** → **MongoDB**
Yoki MongoDB Atlas'dan bepul cluster oling: https://cloud.mongodb.com

### 4. Environment Variables qo'shing

Railway → loyiha → **Variables**:

```
MONGO_URI=<MongoDB'dan olingan URI>
JWT_SECRET=<tasodifiy uzun string>
ADMIN_EMAIL=admin@ozodcoder.uz
ADMIN_PASSWORD=<kuchli parol>
TELEGRAM_BOT_TOKEN=<token>
TELEGRAM_CHAT_ID=<chat id>
CONTACT_TELEGRAM=https://t.me/ozod_Zoirov
CONTACT_INSTAGRAM=https://instagram.com/ozodcoder.uz
CONTACT_WHATSAPP=998901234567
CONTACT_PHONE=+998901234567
```

`PORT` ni qo'shmang — Railway o'zi beradi.

### 5. Custom domen
Railway → **Settings** → **Domains** → **Custom Domain** → `www.ozodcoder.uz`
CNAME'ni Ahost.uz DNS paneliga qo'shing. SSL avtomatik.

Naked domain (`ozodcoder.uz`) → Ahost'da forwarder: `→ www.ozodcoder.uz`.

## 📁 Loyiha tuzilmasi

```
ozodcoder/
├── server.js                  ← Express + MongoDB ulanish + auto-seed admin
├── package.json
├── .env.example
├── .gitignore
├── README.md
│
├── models/                    ← MongoDB modellari
│   ├── Admin.js
│   ├── Order.js
│   ├── Client.js
│   ├── Service.js
│   ├── Portfolio.js
│   ├── Post.js
│   └── Activity.js            ← Admin amallar jurnali
│
├── controllers/               ← Biznes logika
│   ├── authController.js      ← login, me, change-password
│   ├── orderController.js     ← CRUD + CSV + Telegram notify
│   ├── dashboardController.js ← stats + charts ma'lumoti
│   ├── clientController.js
│   ├── serviceController.js
│   ├── portfolioController.js
│   └── postController.js
│
├── middleware/
│   ├── auth.js                ← JWT tekshirish
│   └── logActivity.js         ← Admin amallarni yozish
│
├── routes/
│   ├── public.js              ← /api/* (order, config, public data)
│   └── admin.js               ← /api/admin/* (protected)
│
└── public/                    ← Statik fayllar
    ├── index.html             ← Foydalanuvchi sayti (SPA)
    ├── admin.html             ← Admin panel (SPA)
    ├── robots.txt
    └── sitemap.xml
```

## 🔗 API Endpoints

### Public (auth kerak emas)
- `GET  /api/config` — aloqa ma'lumotlari
- `POST /api/order` — buyurtma yaratish (rate-limited)
- `GET  /api/services` — aktiv xizmatlar
- `GET  /api/portfolio` — ko'rinadigan loyihalar
- `GET  /api/posts` — chop etilgan maqolalar
- `GET  /api/posts/:slug` — bitta maqola

### Admin (JWT talab qiladi)
- `POST   /api/admin/auth/login` — login
- `GET    /api/admin/auth/me` — joriy admin
- `POST   /api/admin/auth/change-password`
- `GET    /api/admin/dashboard/stats` — dashboard uchun
- `GET    /api/admin/orders` — `?status=&search=&page=&limit=`
- `GET    /api/admin/orders/export` — CSV yuklab olish
- `GET    /api/admin/orders/:id`
- `PATCH  /api/admin/orders/:id` — status/izoh
- `DELETE /api/admin/orders/:id`
- `GET    /api/admin/clients` — `?search=&page=`
- `GET    /api/admin/clients/:id` — mijoz + buyurtmalar
- `PATCH  /api/admin/clients/:id`
- `DELETE /api/admin/clients/:id`
- `GET    /api/admin/services`
- `POST   /api/admin/services`
- `PATCH  /api/admin/services/:id`
- `DELETE /api/admin/services/:id`
- `GET    /api/admin/portfolio`
- `POST   /api/admin/portfolio`
- `PATCH  /api/admin/portfolio/:id`
- `DELETE /api/admin/portfolio/:id`
- `GET    /api/admin/posts`
- `GET    /api/admin/posts/:id`
- `POST   /api/admin/posts`
- `PATCH  /api/admin/posts/:id`
- `POST   /api/admin/posts/:id/toggle` — publish/hide
- `DELETE /api/admin/posts/:id`
- `GET    /api/admin/activity` — admin amallar jurnali
- `GET    /api/admin/system` — tizim info

## 🗄 Ma'lumotlar bazasi modellari

### Admin
```js
{ email, passwordHash, name, lastLogin, createdAt }
```

### Order
```js
{ name, phone, service, budget, message,
  status: 'new'|'in_progress'|'done'|'cancelled',
  adminNotes, estimatedRevenue, createdAt }
```

### Client (avtomatik yaratiladi)
```js
{ phone (unique), name, notes, tags[],
  totalOrders, lastOrderAt }
```

### Service
```js
{ title, slug, description, category: 'it'|'smm'|'package'|'other',
  price, icon, active, order }
```

### Portfolio
```js
{ title, description, tag, imageUrl, initials, gradient,
  metric, duration, link, visible, order }
```

### Post
```js
{ title, slug (unique), excerpt, content, category,
  seoTags[], published, views }
```

### Activity (admin amallar jurnali)
```js
{ adminEmail, action, targetType, targetId, details, createdAt }
```

## 🔒 Xavfsizlik

- JWT token'lar `localStorage`'da saqlanadi
- Parollar `bcryptjs` bilan (12 rounds) hash qilinadi
- `/api/order` rate-limited (1 daq/5 ta)
- Barcha admin endpoint'lar JWT middleware orqali himoyalangan
- Input validatsiya (telefon format, uzunlik, enum)
- Telefon raqam O'zbekiston formatida tekshiriladi: `+998XXXXXXXXX`
- MongoDB injection'dan Mongoose himoyalaydi
- Har admin amali `Activity` kolleksiyasiga yoziladi

## 🎨 Dizayn

**Ranglar:**
- Background: `#060818` (qora)
- Surface: `#0f1535` (to'q ko'k)
- Primary: `#4f7dff` (ko'k)
- Secondary: `#7c5cff` (binafsha)
- Accent: `#00d4ff` (siyan)
- Success: `#00d68f` | Warning: `#ffb547` | Danger: `#ff4d6d`

**Gradient:** `linear-gradient(135deg, #4f7dff 0%, #7c5cff 50%, #00d4ff 100%)`

**Fontlar:** Space Grotesk (sarlavhalar) + Manrope (matn)

## 📧 Aloqa

Savol bo'lsa: [@ozod_Zoirov](https://t.me/ozod_Zoirov)
#   O z o d C o d e r . u z  
 