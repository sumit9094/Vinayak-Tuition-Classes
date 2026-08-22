<div align="center">

<img src="public/logo.png" alt="Vinayak Tuition Classes Logo" width="100" height="100" style="border-radius:16px"/>

# 🎓 Vinayak Tuition Classes

### Premium Coaching Institute — Kalol, Gandhinagar, Gujarat

[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-vinayak--tuition.vercel.app-8B5CF6?style=for-the-badge)](https://vinayak-tuition.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com/)

</div>

---

## 📌 Project Overview

**Vinayak Tuition Classes** is a full-stack web platform built for a premium coaching institute in Kalol, Gujarat. It handles everything — from a public-facing website with admission forms to a complete internal management system for students, teachers, and admins.

The platform is a **Progressive Web App (PWA)** — it can be installed on any Android or iPhone like a native app, works offline, and sends push notifications.

---

## 🌐 Live Application

| Portal | URL |
|---|---|
| 🏠 Public Website | [vinayak-tuition.vercel.app](https://vinayak-tuition.vercel.app) |
| 🎓 Student Login | [vinayak-tuition.vercel.app/login](https://vinayak-tuition.vercel.app/login) |
| 👨‍🏫 Teacher Login | [vinayak-tuition.vercel.app/login](https://vinayak-tuition.vercel.app/login) |
| 🛡️ Admin Dashboard | [vinayak-tuition.vercel.app/admin/dashboard](https://vinayak-tuition.vercel.app/admin/dashboard) |

---

## ✨ Features

### 🏠 Public Website
- **Bilingual Support** — Full English & Gujarati (GU) language toggling
- **Online Admission Form** — Students can apply for Std. 1–12 online; admin gets instant notification
- **Student Reviews & Testimonials** — Submit and display reviews (admin approval required)
- **Photo Gallery** — Classroom activities, events, and sessions with Cloudinary image hosting
- **WhatsApp Integration** — Direct quick contact button
- **Dark / Light Mode** — System-aware theme with manual toggle
- **SEO Optimized** — Sitemap, robots.txt, Open Graph meta tags

### 🎓 Student Portal
- Personalized **Dashboard** with profile overview
- **Marks / Results** — Subject-wise marks display with grade calculation
- **Attendance Tracker** — Monthly attendance percentage and calendar view
- **Fee Management** — View fee status (Paid/Pending), submit payment claims
- **Fee Receipt Download** — Auto-generated PDF receipt with QR code
- **Push Notifications** — Real-time alerts for marks, fees, and announcements

### 👨‍🏫 Teacher Portal
- View assigned **student list** and their details
- Mark and update **attendance** for each student
- Add and update **marks** (subject-wise)
- Access **student fee status**

### 🛡️ Admin Dashboard
- **Student Management** — Add, edit, delete students; set class and batch
- **Teacher Management** — Add and manage teachers; assign to classes
- **Fee Management** — Record payments, generate receipts, send reminders
- **Fee Payment Claims** — Approve/reject student-submitted payment claims
- **Marks Management** — Enter marks for all subjects for any student
- **Attendance Management** — Full attendance records with monthly summaries
- **Gallery Management** — Upload/delete gallery images (Cloudinary integration)
- **Admission Enquiries** — View and manage all online admission applications
- **Push Notification System** — Send instant alerts to students or all users
- **Review Moderation** — Approve or reject student/parent reviews before publishing
- **UPI Settings** — Update UPI payment ID shown on student fee payment page

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS 3](https://tailwindcss.com/) |
| **Database** | [MongoDB Atlas](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/) |
| **Authentication** | JWT (JSON Web Tokens) + bcrypt password hashing |
| **Email Service** | [Resend](https://resend.com/) (Forgot password, notifications) |
| **Image Hosting** | [Cloudinary](https://cloudinary.com/) |
| **PDF Generation** | [PDFKit](https://pdfkit.org/) (Fee receipts with QR code) |
| **Push Notifications** | Web Push API + VAPID keys + [web-push](https://www.npmjs.com/package/web-push) |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **PWA** | [@ducanh2912/next-pwa](https://www.npmjs.com/package/@ducanh2912/next-pwa) + Workbox |
| **Deployment** | [Vercel](https://vercel.com/) |

---

## 📂 Project Structure

```
vinayak-tuition-classes/
│
├── public/                        # Static assets
│   ├── manifest.json              # PWA manifest
│   ├── sw.js                      # Compiled Service Worker
│   ├── logo.png                   # App logo
│   ├── badge.png                  # Notification badge icon
│   └── ...                        # Other images
│
├── worker/
│   └── sw.ts                      # Service Worker source (push notifications)
│
├── scripts/
│   └── create-admin.ts            # Script to seed admin user in DB
│
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── page.tsx               # 🏠 Public Homepage
│   │   ├── gallery/               # 📸 Gallery Page
│   │   ├── login/                 # 🔐 Login Page
│   │   ├── login-select/          # Choose Student / Teacher login
│   │   ├── register/              # Student Registration
│   │   ├── forgot-password/       # Forgot Password
│   │   ├── reset-password/        # Reset Password (via email link)
│   │   ├── student/dashboard/     # 🎓 Student Portal
│   │   ├── teacher/dashboard/     # 👨‍🏫 Teacher Portal
│   │   ├── admin/dashboard/       # 🛡️ Admin Dashboard
│   │   ├── privacy-policy/        # Privacy Policy
│   │   ├── terms-of-service/      # Terms of Service
│   │   ├── sitemap.ts             # Auto-generated Sitemap
│   │   └── robots.ts              # Robots.txt
│   │
│   ├── api/                       # Backend API Routes
│   │   ├── auth/                  # Login, Logout, Register, Password Reset
│   │   ├── students/              # Student CRUD
│   │   ├── teachers/              # Teacher CRUD
│   │   ├── fees/                  # Fees, Payments, Receipts, Reminders
│   │   ├── marks/                 # Marks CRUD
│   │   ├── attendance/            # Attendance CRUD
│   │   ├── gallery/               # Gallery Image Upload/Delete
│   │   ├── reviews/               # Reviews (Submit, Approve, Pending)
│   │   ├── admission-enquiry/     # Admission Form Submissions
│   │   ├── push/                  # Push Notification Subscribe/Send/Test
│   │   └── settings/upi/          # UPI Payment Settings
│   │
│   ├── components/
│   │   ├── layout/                # Header & Footer
│   │   ├── sections/              # Homepage Sections (Hero, About, Courses, etc.)
│   │   ├── ui/                    # Reusable UI (GlassCard, CursorGlow, etc.)
│   │   └── NotificationOptIn.tsx  # Push Notification permission banner
│   │
│   ├── context/
│   │   ├── AuthContext.tsx        # Authentication state (logged-in user)
│   │   ├── ThemeContext.tsx       # Dark/Light mode
│   │   └── LanguageContext.tsx    # EN/GU language toggle
│   │
│   ├── lib/
│   │   ├── mongodb.ts             # MongoDB connection
│   │   ├── auth.ts                # JWT utility functions
│   │   ├── pdfGenerator.ts        # PDFKit fee receipt generator
│   │   └── sendPushNotification.ts # Web Push notification sender
│   │
│   └── models/                    # Mongoose DB Schemas
│       ├── Student.ts
│       ├── Teacher.ts
│       ├── Admin.ts
│       ├── Fee.ts
│       ├── Marks.ts
│       ├── Attendance.ts
│       ├── Review.ts
│       ├── Gallery.ts
│       ├── AdmissionEnquiry.ts
│       └── PushSubscription.ts
│
├── next.config.mjs                # Next.js config (PWA, Turbopack)
├── tailwind.config.ts             # Tailwind configuration
└── tsconfig.json                  # TypeScript configuration
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB Atlas** account (free tier works fine)
- **Cloudinary** account (free tier for image uploads)
- **Resend** account (free tier for emails)

### 1. Clone the Repository

```bash
git clone https://github.com/sumit9094/Vinayak-Tuition-Classes.git
cd "Vinayak Tuition Classes"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Create a `.env.local` file in the project root:

```env
# ── Database ──────────────────────────────────────────
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/vinayak-tuition

# ── Authentication ────────────────────────────────────
JWT_SECRET=your_super_secret_jwt_key_here

# ── Email (Resend) ────────────────────────────────────
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=noreply@yourdomain.com

# ── Cloudinary (Image Uploads) ────────────────────────
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ── Web Push Notifications (VAPID) ────────────────────
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_SUBJECT=mailto:your@email.com

# ── App URL ───────────────────────────────────────────
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Generate VAPID Keys:** Run `npx web-push generate-vapid-keys` to generate your VAPID key pair.

### 4. Create Admin User

```bash
npm run seed:admin
```

This seeds the first admin account into the database.

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Build & Deploy

### Production Build (Local)

```bash
npm run build
npm run start
```

### Deploy to Vercel

```bash
npx vercel --prod
```

Make sure to add all the `.env.local` variables in your **Vercel Project Settings → Environment Variables**.

---

## 📱 PWA (Install as App)

This app is a fully functional **Progressive Web App**:

- Open [vinayak-tuition.vercel.app](https://vinayak-tuition.vercel.app) in Chrome on Android
- Tap the **"Add to Home Screen"** banner or use the browser menu
- The app will install like a native app with an icon on your home screen
- Works **offline** for cached pages
- Receives **push notifications** (requires permission)

---

## 🔔 Push Notifications

The system uses **Web Push API** with VAPID keys:

- Students are prompted to enable notifications on login
- Notifications are sent server-side for: fee reminders, marks updates, and announcements
- The Service Worker (`worker/sw.ts`) handles background push events

> **Note:** For background notifications to work reliably on Android, Chrome must be allowed to run in the background in device Battery Settings (set Chrome to "Unrestricted / No restrictions").

---

## 🔐 Authentication & Security

- Passwords are hashed using **bcrypt** (no plain-text storage)
- Sessions managed via **HTTP-only JWT cookies** (XSS-safe)
- Role-based access control: `admin`, `teacher`, `student`
- Password reset via secure email link with expiring tokens
- Protected routes via **Next.js Middleware**

---

## 📜 License

This project is **private and proprietary**. All rights reserved by **Vinayak Tuition Classes**, Kalol, Gujarat.

---

## 👨‍💻 Developer

Built with ❤️ by **Sumit** — for Vinayak Tuition Classes

[![GitHub](https://img.shields.io/badge/GitHub-sumit9094-181717?style=flat-square&logo=github)](https://github.com/sumit9094)

---

<div align="center">
<sub>© 2024–2025 Vinayak Tuition Classes, Kalol, Gujarat. All rights reserved.</sub>
</div>
