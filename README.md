# AURA Luxe Accessories - 2-Part Architecture & Deployment Guide

## 🌟 ২-পার্ট আর্কিটেকচার (Two-Part Architecture)

প্রজেক্টটি আপনার সুবিধার জন্য সুনির্দিষ্ট **২টি পার্টে** সাজানো হয়েছে:

```
┌────────────────────────────────────────────────────────┐
│  ১. পাবলিক ওয়েবসাইট (Public Website)                   │
│  • ডিরেক্টরি: client/                                  │
│  • লোকাল পোর্ট: http://localhost:3000                  │
│  • ডিপ্লয়মেন্ট: Vercel / Netlify                       │
│  • বিবরণ: সাধারণ কাস্টমারদের জন্য কেনাকাটার ওয়েবসাইট।  │
└───────────────────────────┬────────────────────────────┘
                            │ API & Orders
┌───────────────────────────▼────────────────────────────┐
│  ২. ব্যাকএন্ড + অ্যাডমিন ERP (Backend & Admin Portal)  │
│  • ডিরেক্টরি: backend/                                 │
│    ├── admin/   (অ্যাডমিন প্যানেল ও POS কোড)           │
│    └── server/  (এক্সপ্রেস API ও ডাটাবেজ)               │
│  • লোকাল পোর্ট: http://localhost:5000                  │
│  • ডিপ্লয়মেন্ট: Render / Railway / VPS                 │
│  • বিবরণ: ব্রাউজারে http://localhost:5000 এ ঢুকলেই    │
│    অ্যাডমিন লগইন স্ক্রিন আসবে এবং /api রুটে API চলবে।  │
└────────────────────────────────────────────────────────┘
```

---

## 🚀 লোকাল রান করার নিয়ম (VS Code)

টার্মিনালে শুধু একটি কমান্ড দিন:
```bash
npm run dev
```
এটি দিলে স্বয়ংক্রিয়ভাবে দুটি সার্ভিস চালু হবে:
- **কাস্টমার ওয়েবসাইট:** [http://localhost:3000](http://localhost:3000)
- **অ্যাডমিন ড্যাশবোর্ড ও ব্যাকএন্ড:** [http://localhost:5000](http://localhost:5000)

---

## 🔑 অ্যাডমিন লগইন ক্রেডেনশিয়াল (URL: http://localhost:5000)

| পদবি (Role) | ইমেইল (Email) | পাসওয়ার্ড (Password) |
|---|---|---|
| **Super Admin (Owner)** | `owner@auraluxe.com` | `admin123` |
| **Store Manager** | `manager@auraluxe.com` | `manager123` |
| **Front Cashier** | `cashier@auraluxe.com` | `cashier123` |
| **Storekeeper** | `store@auraluxe.com` | `store123` |

---

## 🌐 লাইভ ডিপ্লয়মেন্ট গাইড (মাত্র ২টি ডিপ্লয়মেন্ট)

### ১. ব্যাকএন্ড + অ্যাডমিন ডিপ্লয় (Render বা Railway-তে):
1. Render.com এ **New Web Service** তৈরি করুন এবং এই গিট রিপোজিটরি সিলেক্ট করুন।
2. সেটিংস দিন:
   - **Build Command:** `npm install && npm run build:admin`
   - **Start Command:** `npm start`
3. Environment Variables দিন:
   - `MONGO_URI`: `mongodb+srv://sahindev1067_db_user:0p9JstLEZhuO35jB@cluster0.fhwyslr.mongodb.net/accessories`
   - `JWT_SECRET`: `aura_luxe_accessories_secret_key_2026`
   - `PORT`: `5000`
4. ডিপ্লয় শেষে আপনি ১টি লাইভ লিংক পাবেন (যেমন: `https://accessories-backend.onrender.com`):
   - এই লিংকে ব্রাউজারে গেলে **অ্যাডমিন লগইন পোর্টাল** চলে আসবে।
   - এর সাথে `/api` ব্যাকএন্ড সক্রিয় থাকবে।

---

### ২. পাবলিক ওয়েবসাইট ডিপ্লয় (Vercel-এ):
1. Vercel.com এ গিয়ে প্রজেক্ট ইম্পোর্ট করুন।
2. **Root Directory:** সিলেক্ট করুন `client` ফোল্ডার।
3. **Environment Variable:**
   - `VITE_API_URL`: আপনার রেন্ডার ব্যাকএন্ডের লিংক দিন (যেমন: `https://accessories-backend.onrender.com/api`)
4. ডিপ্লয় ক্লিক করুন!
   - কাস্টমাররা আপনার পাবলিক ওয়েবসাইটে ব্রাউজ করে অর্ডার দিতে পারবে, এবং সেই অর্ডার সরাসরি রেন্ডারের ব্যাকএন্ড হয়ে MongoDB-তে জমা হবে।
