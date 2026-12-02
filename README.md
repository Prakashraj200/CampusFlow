# 🎓 CampusFlow: QR-Based Smart Student Leave & On-Duty (OD) Management System

[![Svelte 5](https://img.shields.io/badge/Frontend-Svelte%205%20Runes-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Bundler-Vite%208-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Institution](https://img.shields.io/badge/Institution-Sona%20College%20of%20Technology%20(Autonomous)-1F4D36)](https://www.sonatech.ac.in)
[![Incubation Partner](https://img.shields.io/badge/R%26D%20Partner-Symphozen%20Labs-06B6D4)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **CampusFlow** is a zero-paper, cloud-based academic clearance ecosystem that replaces slow, manual paper slips with automated 2-tier approvals, cryptographic scannable QR passes, instant ERP attendance synchronization, and NAAC/COE compliance reporting.

---

## 📌 Institutional Co-Branding & Project Context

- **Institution:** Sona College of Technology (Autonomous), Salem, Tamil Nadu  
  *(Accredited by NAAC "A++" Grade • Affiliated to Anna University)*
- **Department:** Master of Computer Applications (MCA)
- **R&D Partner:** Symphozen Labs (AI & Digital Campus Incubation Partner)
- **Event:** ZEN CODE ’26 – Annual Innovation & Entrepreneurship Pitchfest
- **Project Lead:** **Prakashraj A V** (Reg No: `2503617862221063`), MCA 2nd Year
- **Faculty Mentor:** **Dr. N. Balakrishnan**, Associate Professor & Class Incharge
- **Head of Department:** **Dr. T. Padma**, Professor & Head, Department of MCA
- **Administrative Cell:** Office of the Controller of Examinations (COE)

---

## 🚨 The Problem It Solves

In most colleges, managing On-Duty (OD) and Medical Leave is entirely manual:
1. **Desk-Hunting Friction:** Students spend 2 to 5 hours physically walking between blocks to collect signatures from Tutors, Incharges, and HODs.
2. **Attendance Discrepancies:** Paper OD slips take days to reach course teachers. Students get marked absent, causing their attendance to drop below the mandatory **75% eligibility cutoff** and leading to exam hall ticket withholdings.
3. **Paper & Administrative Waste:** An average campus of 6,000 students consumes **40,000+ paper slips annually**. Physical forms get lost, damaged, or unfiled.
4. **Security Vulnerabilities:** Paper gate passes are easily forged with fake signatures and rubber stamps, posing campus safety risks.

---

## 💡 The Solution: CampusFlow

CampusFlow provides an end-to-end digital approval and pass verification workflow:
- ⚡ **30-Second Application:** Apply using college Register Number with attached PDF circulars, symposium invites, or medical slips.
- 🏛️ **2-Tier Digital Hierarchy:** Automated routing from **Class Incharge recommendation (Stage 1)** to **HOD final sanction (Stage 2)** with digital timestamps.
- 🔒 **Cryptographic QR Gate Pass:** Dynamic, color-coded, anti-tamper QR pass verifiable in `< 1 second` by security guards or invigilators.
- 📊 **Period-Level Attendance Sync:** Approved OD automatically credits attendance into subject lecture periods in real time.
- 📑 **COE & NAAC Monthly Dossiers:** Automatic PDF audit exports complying with NAAC Criterion 2 (Teaching-Learning) and Criterion 6 (Governance).
- 📲 **Omnichannel Alerts:** 1-Click WhatsApp Web & Gmail notifications dispatched to students and faculty without SMS gateway cost.
- 📽️ **Built-in Pitch Deck Generator:** Built-in interactive 13-slide pitch fest presentation viewer with 1-click native `.pptx` PowerPoint file generation.

---

## 👥 Demo Personas & Fast Login Credentials

You can test all roles directly using the **1-Click Quick Demo Sign-In** on the login page:

| Role | Name | Identifier / Username | Default Password | Key Capabilities |
|---|---|---|---|---|
| **🎓 Student** | Prakashraj A V | `2503617862221063` *(or `student`)* | `password` *(or Reg No)* | Apply OD/Leave, PDF upload, view status timeline, download scannable QR Pass. |
| **👨‍🏫 Class Incharge** | Dr. N. Balakrishnan | `STAFF-MCA-01` | `password` | Review MCA-A requests, audit 75% cutoff threshold, forward recommendation with remarks. |
| **👩‍🏫 Head of Dept (HOD)** | Dr. T. Padma | `STAFF-HOD-MCA` | `password` | Final department-wide sanction, digital seal authorization, leave quota analytics. |
| **🏛️ COE / Admin** | Academic Administrator | `ADMIN-COE-01` | `password` | Central audit, monthly OD/Leave PDF report generation, bulk CSV roster upload, yearly rollover. |

---

## 🛠️ Tech Stack & Architecture

- **Frontend Core:** [Svelte 5](https://svelte.dev) utilizing modern **Runes (`$state`, `$derived`, `$effect`, `$props`)** for ultra-fast, fine-grained reactivity.
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com) with Sona College institutional green & gold palette (`#1F4D36`, `#E0B94F`, `#123022`).
- **Icons:** [Lucide Svelte](https://lucide.dev)
- **Client-Side PDF Generation:** [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/)
- **PowerPoint Presentation Engine:** [PptxGenJS](https://gitbrent.github.io/PptxGenJS/) (Widescreen 16:9 presentation generation in browser)
- **Data Ingestion:** [PapaParse](https://www.papaparse.com/) (High-speed batch CSV streaming)
- **Delight & Animations:** [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)
- **Build Tool:** [Vite 8](https://vitejs.dev)

---

## 🚀 Quick Start / Local Installation

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or pnpm

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/campusflow-od-management.git
cd campusflow-od-management
```

### 2. Install dependencies
```bash
cd frontend
npm install
```

### 3. Run development server
```bash
npm run dev
```
Open your browser at **`http://localhost:5173`** (or the port indicated in terminal).

### 4. Build for production
```bash
npm run build
```

---

## 📂 Project Structure

```text
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/             # COE Admin controls, CSV upload & monthly PDF reports
│   │   │   ├── auth/              # Unified LoginView with 1-click persona demo sign-in
│   │   │   ├── landing/           # Public Institutional Landing Page & Pitch CTA
│   │   │   ├── layout/            # Sidebar, TopHeader & responsive navigation
│   │   │   ├── presentation/      # PptPresentationModal (13-slide interactive deck viewer)
│   │   │   ├── staff/             # Incharge & HOD dashboards, attendance marker
│   │   │   └── student/           # ApplyODModal, ApplyLeaveModal & ApprovedODPassModal
│   │   ├── utils/
│   │   │   ├── logoAssets.ts      # High-res canvas-rendered crest badges (Sona & Symphozen)
│   │   │   ├── pdfGenerator.ts    # Official passes & monthly COE audit PDF documents
│   │   │   └── pptxGenerator.ts   # 13-slide client-side PowerPoint presentation generator
│   │   ├── App.svelte             # Root portal layout & modal orchestration
│   │   ├── store.svelte.ts        # Central Svelte 5 state store with local persistence
│   │   └── types.ts               # Complete TypeScript interface definitions
│   └── public/
│       └── CampusFlow_Smart_OD_Leave_Pitch_Deck.pptx  # 13-Slide Pitch Fest PowerPoint
└── scripts/
    └── generate_pitch_deck.cjs    # Standalone Node.js PPTX generator
```

---

## 📜 Key Highlights for Pitch & Evaluation

- **Zero Database Requirement for Demo:** Fully persistent local storage mock with seamless student auto-provisioning.
- **NAAC / NBA Audit Friendly:** Exports clean, formatted monthly summaries showing student OD hours, reasons, and approving faculty.
- **PWA Ready:** Scannable passes can be validated at security checkpoints even during campus WiFi interruptions.
- **Sustainable Campus Impact:** Direct replacement of 40,000+ paper slips per academic year per institution.

---

## 👨‍💻 Author & Acknowledgements

- **Developer:** [Prakashraj A V](https://github.com/prakashraj-av)
- **Institution:** [Sona College of Technology (Autonomous)](https://www.sonatech.ac.in), Salem, Tamil Nadu
- **R&D Incubation:** [Symphozen Labs](#)
- **Guide:** Dr. N. Balakrishnan & Dr. T. Padma (Department of MCA)

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
