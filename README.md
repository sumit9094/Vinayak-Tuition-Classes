# Vinayak Tuition Classes

A mobile-first, bilingual (English / Gujarati) coaching institute management platform and Progressive Web App (PWA) for **Vinayak Tuition Classes, Kalol**.

[![Next.js](https://img.shields.io/badge/Next.js-16.2.7-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.1-38BDF8?logo=tailwindcss)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9.7.4-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel)](https://vinayak-tuition.vercel.app)

**Live Site:** [https://vinayak-tuition.vercel.app](https://vinayak-tuition.vercel.app)

---

## 📖 Overview

Vinayak Tuition Classes digitizes daily academic operations across **Primary, Secondary, and Higher Secondary (Std. 1–12, English & Gujarati Medium, Commerce)** batches in Kalol, Gujarat. It provides a public institute website, role-based portals for Students, Teachers, and Administrators, PDF fee receipts, UPI fee claim workflows, Web Push alerts, and read-only offline PWA support.

| Role | Access | Capabilities |
| :--- | :--- | :--- |
| **Public Visitor** | Open (`/`, `/gallery`, `/login-select`) | View courses, toppers, gallery, approved reviews, and submit admission enquiries or reviews |
| **Student** | `/student/dashboard` | View attendance, test marks & trend chart, fee status, pay via UPI & submit claim, download PDF receipts, manage push alerts |
| **Teacher** | `/teacher/dashboard` | Filter students by branch/standard/subject, mark bulk attendance, enter test marks, manage push alerts |
| **Admin** | `/admin/dashboard` | Full management of students, teachers, admissions, reviews, attendance, marks, fees, payment claims, gallery, UPI settings, CSV export, WhatsApp/push fee reminders |

---

## ✨ Features by Role

### 🌐 Public Website
- Bilingual **English / Gujarati** toggle and **Light / Dark** theme across all pages.
- Hero, Why Choose Us, About Us, Toppers showcase (Std. 10 & Std. 12), Courses (Primary, Secondary, Higher Secondary Commerce), Mediums, and Branches/Contact with Maps & WhatsApp links.
- Public **Admission Enquiry** form (`POST /api/admission-enquiry`) and **Student Review** submission (`POST /api/reviews`) with instant response and background admin notifications.
- Public **Gallery** (`/gallery`) backed by Cloudinary-hosted images.

### 🎓 Student Portal (`/student/dashboard`)
- **Home**: 2×2 summary cards (Attendance rate, Latest test score, Tuition fees pending/paid, Student profile) with subject filter chips.
- **Attendance**: Subject-wise present/absent history with attendance percentage.
- **Marks**: Test score history and score trend visualization (`TrendChart`).
- **Fees & Receipts**: Monthly fee status, UPI QR / intent payment modal, transaction ID (UTR) claim submission (`POST /api/fees/notify-payment`), and PDF fee receipt download (`GET /api/fees/receipt/[paymentId]`).
- **Profile**: Student details, subjects, and Web Push notification toggle.

### 👩‍🏫 Teacher Portal (`/teacher/dashboard`)
- Branch, standard, and subject selectors persisted in URL query & `sessionStorage` across refreshes.
- Bulk **Attendance** marking (`POST /api/attendance`) with **Mark All Present / Absent** and automatic student push notifications.
- Bulk **Test Marks** entry (`POST /api/marks`) with automatic student push notifications.
- **Profile**: Assigned branches, standards, and Web Push notification toggle.

### 🛡️ Admin Portal (`/admin/dashboard`)
- Overview tiles with **Needs Attention** counters (unread admission enquiries, pending UPI payment claims, pending reviews).
- **Students & Teachers**: Create, view, search, and delete student/faculty accounts; **CSV export** for student records.
- **Fees & Claims**: Record cash/online payments, approve or reject student UPI payment claims (`PUT /api/fees/claims/[id]`), send **WhatsApp** or **Web Push** fee reminders (`POST /api/fees/remind`), and configure UPI ID / payee name with OTP verification.
- **Admissions, Reviews & Gallery**: Review/delete enquiries, approve/delete student reviews, and upload/delete gallery photos.
- **Attendance & Marks Logs**: Inspect attendance and marks records by branch, standard, subject, and date.

---

## 🛠️ Tech Stack

| Layer | Technology | Version (`package.json`) |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | `^16.2.7` |
| **Language** | TypeScript | `^5` |
| **UI & Styling** | React / Tailwind CSS / Lucide Icons / Framer Motion | `^18.2.0` / `^3.4.1` / `^0.300.0` / `^11.0.0` |
| **Database** | MongoDB + Mongoose | `^9.7.4` |
| **Auth & Security** | `jsonwebtoken` + `bcryptjs` | `^9.0.3` / `^3.0.3` |
| **PWA & Push** | `@ducanh2912/next-pwa` + `web-push` | `^10.2.9` / `^3.6.7` |
| **PDF & QR** | `pdfkit` / `@react-pdf/renderer` + `qrcode` | `^0.19.1` / `^3.4.5` / `^1.5.4` |
| **Media & Email** | `cloudinary` + `resend` | `^2.10.0` / `^6.17.2` |

---

## 📁 Project Structure

```text
├── public/                 # Static assets, manifest.json, icons, and compiled sw.js
├── scripts/                # Utility scripts (admin seeding, VAPID check, DB/PDF tests)
├── src/
│   ├── app/                # Next.js App Router pages and /api/* route handlers
│   ├── components/         # Shared UI, home sections, PDF, and push/offline components
│   ├── context/            # AuthContext, ThemeContext, LanguageContext
│   ├── hooks/              # Custom hooks (usePushSubscription)
│   ├── lib/                # DB connection, auth/JWT helpers, push sender, offline guard
│   └── models/             # Mongoose schemas
├── worker/                 # Custom Service Worker source (worker/sw.ts)
├── middleware.ts           # Route protection and role checks
├── next.config.mjs         # Next.js, PWA InjectManifest, and SW cache headers config
└── vercel.json             # Vercel project configuration
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ and npm
- A MongoDB Atlas (or local MongoDB) database

### Installation & Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
3. (Optional) Seed the initial admin user:
   ```bash
   npm run seed:admin
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Build, start production server, or lint:
   ```bash
   npm run build
   npm run start
   npm run lint
   ```

> **Note:** Real `.env*` files are gitignored in `.gitignore`. Never commit `.env.local` or secrets.

---

## 🔔 Push Notifications

- **Generate VAPID Keys:**
  ```bash
  npx web-push generate-vapid-keys
  ```
- **Required Environment Variables:** `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` (`mailto:...` or `https://...`). You can verify key consistency locally with `node scripts/check-vapid.mjs`.
- **Enabling Notifications:** Logged-in users can enable or disable notifications from the dashboard home banner or the **Notifications** toggle in Profile / More.
- **Delivery Behaviour:** Messages are sent with `TTL: 259200` (3 days) and `urgency: 'high'`. Expired (`404`/`410`) or mismatched-key subscriptions are automatically removed.
- **Phone Tips (Android):** For best background delivery when the app is closed, install the app to the Home Screen, set Battery usage to **Unrestricted / Don't optimize** for Chrome and the installed app, enable **Autostart** if available, and avoid Force-stopping the app.

---

## 📴 PWA & Offline Mode (Read-Only)

- **Works Offline (Read-Only):**
  - Public pages (`/`, `/gallery`, `/login-select`, `/offline`) and hashed `/_next/static/*` assets + images.
  - Previously loaded student/teacher read data (`/api/attendance`, `/api/marks`, `/api/students`, `/api/fees/<studentId>`), served with `X-Served-From: cache` and an amber offline indicator banner.
  - Uncached routes fall back to `/offline`.
- **Requires Internet:**
  - All write actions (marking attendance/marks, submitting enquiries/reviews, fee claims, payments, deletes, uploads, login/logout, and notification toggles) check `navigator.onLine` and ask the user to reconnect without queuing writes.
- **Privacy:** The runtime API cache (`vtc-api-v2`) is cleared automatically on logout, on login, and whenever the active user ID changes.

---

## 🗄️ Database

Mongoose models in `src/models/`:
- `User` — Staff accounts (`admin` and `teacher`) with assigned branches/standards/subject.
- `Student` — Student profiles, standard, branch, medium, and enrolled subjects.
- `Attendance` — Daily per-student subject attendance records.
- `TestMark` — Student exam/unit test scores.
- `FeePayment` — Monthly fee payment records and receipt numbers.
- `PaymentClaim` — Student-submitted UPI transaction claims awaiting admin verification.
- `AdmissionEnquiry` — Public admission enquiry submissions.
- `Review` — Public student testimonials with admin approval flag.
- `GalleryImage` — Cloudinary-backed gallery photo metadata.
- `PushSubscription` — Per-device Web Push endpoints, keys, role, and `applicationServerKeyHash`.
- `AppSettings` — Institute settings (such as UPI ID and payee name).
- `PasswordResetToken` — Hashed, expiring tokens for password reset / UPI verification flows.

**Recommendations:** Host MongoDB Atlas in **Mumbai (`ap-south-1`)** to match Vercel's Mumbai function region, and always take a database backup before running migrations or cleanup scripts.

---

## ☁️ Deployment

- Hosted on **Vercel** (`vinayak-tuition.vercel.app`) connected to GitHub `main` (pushes to `main` auto-deploy).
- Configure all variables from `.env.example` in **Vercel Project Settings → Environment Variables** before deploying.
- **Rollback:** In the Vercel Dashboard, open **Deployments**, select a previous healthy production deployment, and click **Promote to Production**.

---

## 🔒 Security

- Passwords are hashed with `bcryptjs` (`User` and `Student` models).
- Sessions use signed JWTs stored in HTTP-only cookies (`auth_token`).
- Route access and API endpoints enforce role checks (`student`, `teacher`, `admin`) via `middleware.ts` and server handlers.
- Request payloads are validated on the server; no secrets, private keys, or credentials are stored in the repository.

---

## 🧰 Scripts (`scripts/`)

| Script | Purpose |
| :--- | :--- |
| `check-vapid.mjs` | Validates VAPID key formats, client/server key match, and signing round-trip without printing values |
| `cleanup-test-data.ts` | Cleans up test records from MongoDB |
| `create-admin.ts` | Seeds an admin user using `ADMIN_EMAIL` and `ADMIN_PASSWORD` |
| `download-fonts.js` | Downloads font files into `src/fonts` |
| `generate-vapid-keys.ts` | Generates a fresh VAPID keypair via `web-push` |
| `test-db.ts` | Tests MongoDB connectivity using `.env.local` |
| `test-pdf-render.ts` | Tests `@react-pdf/renderer` fee receipt generation |
| `test-pdfkit.ts` | Tests `pdfkit` PDF buffer generation |

---

## 🗺️ Roadmap & License

- **Ideas:** Admin-authored notices/announcements with push alerts, teacher-targeted push alerts, and optional attendance summary exports.
- **License:** Private project for Vinayak Tuition Classes. All rights reserved.

Built by Sumit for Vinayak Tuition Classes, Kalol.
