# Campus Club Membership Management System

Comprehensive, secure web application designed exclusively for library management/admin staff.

The existing dependency-free Python REST server and single-page library dashboard remain
the primary application. Campus club management is an additive workflow available at
`/campus.html`; it does not replace the library dashboard or its existing data.

---

## 🚀 Quick Start

The backend server is already running! You can open it right away in your web browser:

👉 **[http://localhost:8080](http://localhost:8080)**

To run or restart manually at any time:
```bash
cd /Users/abhinash/.gemini/antigravity/scratch/library-management-system
python3 backend/server.py
```

---

## 🔑 Management Login Credentials

You can sign in using **either method**:

1. **SMS & WhatsApp OTP Login (Recommended)**:
   - Phone / WhatsApp: `9876543210`
   - Click **Send OTP to SMS & WhatsApp**
   - A 6-digit OTP is generated, logged to both SMS & WhatsApp queues, and displayed on screen for testing.
2. **Password Login**:
   - Email / Phone: `admin@library.com` or `9876543210`
   - Password: `admin123`

---

## ✨ Features Implemented

1. **Authentication & Multi-Channel OTP**:
   - Authorized management staff login.
   - Dual-channel OTP dispatch (SMS + WhatsApp) with real-time test preview and `wa.me` links.

2. **Student & Visual Seat Layout Grid**:
   - 60 Library Seats capacity layout.
   - **Unbooked / Available seats are highlighted distinctly in a Gray color** (`seat-available`).
   - One-click seat allocation: Clicking any gray seat pre-fills that seat number in the Student Registration modal.
   - Occupied seats show Paid (Green), Due Today (Amber), or Overdue (Red).

3. **Active Students & Ledger Tracking**:
   - Registration with WhatsApp number, Phone, Assigned Seat, Shift/Slot, Monthly Fee, Next Due Date, and Security Fee Paid status.
   - Search by name, phone, seat number, and filter by fee status.
   - Detailed ledger modal showing lifetime fees paid, cycle months, payment mode (UPI/Cash/Card), and auto-generated receipts.

4. **Automated WhatsApp Due Date Reminders**:
   - Exact message format:
     > *"Namaste {Name}, Aaj aapka library monthly fee ka due date hai (Seat #{Seat}). Please submit your fees as soon as possible to keep your seat reserved."*
   - Auto-scan engine detects due/overdue accounts.
   - 1-Click WhatsApp Web direct send link (`wa.me`) and Mass Dispatch button.

5. **Management & Staff Payroll**:
   - Dedicated Staff section for Librarian, Manager, Helpers, Security Guard.
   - Dynamic Month & Year selector.
   - Salary status tracking (Paid/Pending), salary amount, payment mode, and date.

6. **Expenses & Utilities Tracker**:
   - Categorized accounting for:
     - 📶 **WiFi** & Leased Line
     - 💧 **Water** Supply & Mineral Cans
     - ⚡ **Electricity** & AC Power Bills
     - 🏢 **Library Rent**
     - 📰 **Subscriptions** (Newspapers & Magazines)
     - 📦 **Inventory** & Cleaning Supplies
   - **Automated Net Profit/Loss Calculation**:
     $$\text{Net Profit} = \text{Student Fees Collected} - (\text{Staff Payroll} + \text{Utility Expenses})$$

7. **Past Students & Exit History Archive (Section at the Bottom)**:
   - Positioned prominently at the bottom of the dashboard.
   - When a student is "Marked as Left", their seat is **instantly freed and turns Gray (Available)**.
   - Exit date, reason for leaving, security deposit settlement status, and lifetime payment records are preserved.
   - Includes one-click **Re-Admit** option.

## Campus club workflow

The campus portal supports student registration and login, student details, club
creation/listing, capacity-aware club selection, membership review and confirmation,
and a student's joined-club list. Passwords use PBKDF2-HMAC-SHA256 and are never
returned by the API. Campus sessions are HttpOnly cookies with an eight-hour expiry.

Key routes:

- `GET /campus.html`
- `POST /api/campus/auth/register`
- `POST /api/campus/auth/login`
- `POST /api/campus/auth/logout`
- `GET /api/campus/students` and `/api/campus/students/:id`
- `GET/POST /api/campus/clubs` and `GET/PUT/DELETE /api/campus/clubs/:id`
- `POST /api/campus/membership/select`
- `GET /api/campus/membership/review`
- `POST /api/campus/membership/remove`
- `POST /api/campus/membership/confirm`
- `GET /api/campus/membership/my-clubs`

The `students` table is migrated in place with campus profile columns. The
`clubs` and `student_club` tables are created additively. The join table has a
composite primary key to prevent duplicate memberships, while club deletion is
blocked when members exist. Membership confirmation rechecks capacity inside a
transaction.

## Change log

- `backend/database.py`: added migration-safe campus student fields, clubs, and
  the bidirectional join-table representation; enabled SQLite foreign keys.
- `backend/server.py`: added campus authentication/session APIs, CRUD endpoints,
  transactional membership workflow, capacity and deletion constraints, and
  request timing logs. Existing library routes are unchanged.
- `campus.html`, `campus.js`: added the responsive campus portal without changing
  the existing library dashboard layout.
- `index.html`: added a direct Campus Clubs navigation link.

Verification performed: Python compilation, JavaScript syntax validation, additive
database initialization, HTTP smoke testing of registration/login, duplicate email
rejection, club creation, membership confirmation, and unauthenticated route
protection.

---

## 📂 Project Directory Structure

```text
library-management-system/
├── backend/
│   ├── database.py         # SQLite3 database schema & connection manager
│   ├── seed_data.py        # Realistic initial seed records
│   ├── server.py           # Multi-threaded REST API & static file server
│   └── whatsapp_service.py # WhatsApp & SMS reminder engine + wa.me generator
├── data/
│   └── library.db          # Persistent SQLite database
├── frontend/
│   ├── index.html          # Modern staff dashboard with Tailwind CSS & Lucide icons
│   ├── style.css           # Custom design tokens, seat colors (Gray for available)
│   └── app.js              # Single-page application controller & API connector
└── README.md
```
