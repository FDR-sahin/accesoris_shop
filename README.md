# AURA Luxe Accessories & Retail ERP

দোকান, সুপারশপ ও অ্যাক্সেসরিজ ব্যবসার জন্য সম্পূর্ণ **POS + Inventory + Accounting ERP** সিস্টেম।

## মূল মডিউলসমূহ
- **POS Cashier Terminal (বিক্রয় কাউন্টার)**: মোবাইল ক্যামেরা ও USB/ওয়্যারলেস বারকোড গান স্ক্যানিং, ডিসকাউন্ট, ভ্যাট, ক্যাশ ফেরত হিসাব ও থার্মাল ক্যাশ মেমো প্রিন্ট।
- **Product Catalog & Barcode**: প্যাকেটের গায়ের আসল বারকোড স্ক্যান করে পণ্য যোগ, অনলাইন বারকোড লুকআপ এবং প্রয়োজনে Code128 বারকোড স্টিকার প্রিন্ট।
- **Inventory & Stock Movement Ledger**: স্টক অ্যাডজাস্টমেন্ট ও প্রতিটি পণ্যের ইন/আউট লেজার।
- **Purchases & Suppliers (মহাজন খাতা)**: ক্রয় চালান (PO), মাসভিত্তিক ফিল্টার, ইমেইল/হোয়াটসঅ্যাপ রিকুইজিশন ও মহাজনের বকেয়া পরিশোধ।
- **Customers & Receivables (গ্রাহক খাতা)**: বাকি বিক্রি ট্র্যাকিং, বকেয়া আদায় ও Gmail রিমাইন্ডার।
- **Expenses & Profit/Loss (P&L)**: দোকানের খরচ ও নিট লাভ-ক্ষতির হিসাব।

---

## চালু করার নিয়ম

```bash
npm install
npm run dev -- --host
```

চালু হওয়ার পর ব্রাউজারে ওপেন করুন:
- **ERP ড্যাশবোর্ড (পিসি):** `http://localhost:3000` অথবা `http://localhost:5000`
- **মোবাইল থেকে (লাইভ ক্যামেরা স্ক্যানারের জন্য):** `https://<আপনার-WiFi-IP>:5443`

---

## অ্যাডমিন লগইন অ্যাকাউন্ট

| পদবি (Role) | ইমেইল (Email) | পাসওয়ার্ড (Password) |
|---|---|---|
| **Super Admin (Owner)** | `owner@auraluxe.com` | `admin123` |
| **Store Manager** | `manager@auraluxe.com` | `manager123` |
| **Front Cashier** | `cashier@auraluxe.com` | `cashier123` |
| **Storekeeper** | `store@auraluxe.com` | `store123` |
