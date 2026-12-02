# 🎓 CampusFlow: QR-Based Smart Student Leave & On-Duty (OD) Management System

[![Svelte 5](https://img.shields.io/badge/Frontend-Svelte%205%20Runes-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Bundler-Vite%208-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **CampusFlow** is a paperless academic clearance system that replaces manual leave and On-Duty (OD) slips with automated 2-tier digital approvals, scannable cryptographic QR passes, period-level attendance synchronization, and instant gate verification.

---

## 🚨 The Problem It Solves

In most colleges, managing On-Duty (OD) and Leave requests is entirely manual:
1. **Desk-Hunting Friction:** Students spend hours walking between blocks to collect signatures from Class Incharges and HODs.
2. **Attendance Discrepancies:** Paper OD slips take days to reach registers, causing students to be marked absent and risk falling below the **75% attendance cutoff**.
3. **Paper & Administrative Waste:** Thousands of physical forms are printed, lost, or left unfiled every academic year.
4. **Security Vulnerabilities:** Paper gate passes can be forged or altered without instant verification.

---

## 💡 Key Features

- ⚡ **30-Second Application:** Apply using Register Number with event/medical document attachments and AI-assisted form autofill.
- 🏛️ **2-Tier Digital Hierarchy:** Automated routing from **Class Incharge verification (Stage 1)** to **HOD final sanction (Stage 2)** with separated role portals.
- 🔒 **Cryptographic QR Gate Pass & Verifier:** Scannable QR pass with deterministic verification token verifiable in `< 1 second` via the built-in **QR Gate Verifier**.
- 📊 **Period-Level Attendance Sync:** Approved OD and Leave applications automatically reflect across the 5-period attendance register in real time.
- 📈 **AI Shortage Predictor & Analytics:** Interactive attendance cutoff simulator (`75%` threshold), activity category breakdown, and shortage alert notifications.
- 🗂️ **Admin & Bulk Onboarding:** Bulk CSV student roster import, department & faculty management, CSV report export, and academic yearly rollover.

---

## 👥 Demo Roles & Quick Sign-In

Use the **1-Click Demo Login** on the login page to test each separated portal:

| Role | Identifier / Username | Default Password | Key Capabilities |
|---|---|---|---|
| **🎓 Student** | `2503617862221063` *(or `student`)* | `password` | Apply OD/Leave, track approval stages, simulate attendance impact, view scannable QR Pass. |
| **👨‍🏫 Class Incharge** | `STAFF-MCA-01` | `password` | Review section requests, verify proofs, mark period-wise attendance, forward to HOD. |
| **👩‍🏫 Head of Dept (HOD)** | `STAFF-HOD-MCA` | `password` | Final department sanction, issue QR passes, inspect analytics & shortage watchlist. |
| **🏛️ Admin** | `ADMIN-COE-01` *(or `admin`)* | `password` | Bulk CSV student onboarding, faculty & department management, CSV reports, yearly rollover. |

---

## 🛠️ Tech Stack

- **Frontend:** [Svelte 5](https://svelte.dev) (`$state`, `$derived`, `$effect`, `$props` runes)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com)
- **Icons:** [Lucide Svelte](https://lucide.dev)
- **QR Generation:** [qrcode](https://www.npmjs.com/package/qrcode)
- **Animations:** [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)
- **Build Tool:** [Vite 8](https://vitejs.dev) + TypeScript

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm

### Installation & Development
```bash
git clone https://github.com/Prakashraj200/CampusFlow.git
cd CampusFlow
npm --prefix frontend install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

### Production Build & Type Check
```bash
npm --prefix frontend run check
npm run build
```

---

## 📂 Project Structure

```text
├── package.json
└── frontend/
    └── src/
        ├── components/
        │   ├── admin/             # AdminDashboard, BulkUpload, Staff/Student management & YearlyCycle
        │   ├── auth/              # LoginView with separated role tabs & 1-click demo sign-in
        │   ├── landing/           # Public LandingPage & Gate Verifier access
        │   ├── layout/            # Sidebar & TopHeader
        │   ├── staff/             # StaffDashboard, RequestReviewModal, AttendanceMarker & DepartmentTrends
        │   ├── student/           # StudentDashboard, ApplyOD/Leave, ApprovedODPass, AIShortagePredictor
        │   └── PassVerifierView.svelte
        ├── utils/
        │   └── qrCode.ts          # Deterministic pass signature & QR data URL generator
        ├── App.svelte
        ├── mockData.ts
        ├── store.svelte.ts
        └── types.ts
```

---

## 📄 License
This project is licensed under the MIT License.
