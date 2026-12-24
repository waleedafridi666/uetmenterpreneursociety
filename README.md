# Entrepreneurship Society | UET Mardan

Full-stack responsive Full-HD web application built with **React + Vite + Tailwind CSS** and **Express + Node built-in SQLite (`node:sqlite`)** database.

## Highlights
- **Dark Frosted Glassmorphism Homepage** inspired by the AXOLYT reference layout, re-themed to the **UET Mardan Entrepreneurship Society** logo palette (Midnight Navy `#030E24` & Amber Gold `#F2A900`).
- **Futuristic Blue Ocean Team Interface** (`#team`) inspired by the uploaded Team poster design, featuring **Instagram-post-style glowing profile cards** for the 6 core leaders:
  1. Attaullah Baryal — President
  2. Sudais Shah — Vice President
  3. Mustafa Amin — General Secretary
  4. Waleed Afridi — Head of Coordinators
  5. Syeda Ezma — Designer and Host
  6. Maha Bilal — Media Head
- **Full-Stack Backend & Free Database (SQLite)**:
  - Zero external paid database required — uses Node 24's built-in `node:sqlite` (`server/data/uetm_es.db`) with WAL mode for concurrent reads and reliable writes.
  - Optional PostgreSQL/Supabase cloud schema included in `server/supabase_schema.sql`.
  - Passwords hashed with salted `scrypt` + HMAC-SHA256 signed tokens.
- **Account Creation & Pending Admin Approval**:
  - New student accounts **require `@gmail.com`** and start in **`pending`** status until approved by Admin.
  - Every submission (account signup, membership application, event RSVP, contact message, newsletter) is saved in SQLite, appears in the **Admin Inbox**, and provides instant one-click forwarding links to:
    - **Gmail**: `enterpreneurshipsocietyuetm@gmail.com`
    - **WhatsApp**: `0340 1090266`
- **Admin Command Center**:
  - Default username: `admin`
  - Default password: `UETMBARYAL123` *(change via `.env` before public production deployment!)*
  - Approve/reject/remove users & memberships
  - Schedule events & seminars with uploaded banner images
  - Upload **real photos** for team members, gallery, and the hero section (saved to `server/uploads/`)
  - Live-edit homepage text, stats, partners, email, WhatsApp, TikTok/Instagram/LinkedIn links, news, FAQs, and testimonials inside the webpage!

## Running Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start **both** the Express/SQLite API server (`:5000`) and Vite React frontend (`:5173`):
   ```bash
   npm run dev:all
   ```
3. Or build and serve everything from **one production server**:
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:5000` in your browser.
