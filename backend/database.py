"""
Database models and schema for Library Management System
Supports SQLite3 with persistent relational data.
"""

import sqlite3
import os
import json
from datetime import datetime, date

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'library.db')

def get_connection():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.execute("PRAGMA foreign_keys = ON")
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    # 1. Admins / Management Staff Login
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        phone TEXT UNIQUE NOT NULL,
        whatsapp TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'Admin',
        password_hash TEXT,
        otp_code TEXT,
        otp_expiry TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 2. Students Table (Active & Past)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        whatsapp TEXT NOT NULL,
        phone TEXT NOT NULL,
        seat_number INTEGER,
        shift TEXT DEFAULT 'Full Day',
        monthly_fee REAL NOT NULL DEFAULT 800.0,
        security_fee_paid INTEGER DEFAULT 0,
        security_fee_amount REAL DEFAULT 0.0,
        next_due_date DATE NOT NULL,
        joining_date DATE NOT NULL,
        status TEXT NOT NULL DEFAULT 'active', -- 'active' or 'left'
        left_date DATE,
        left_reason TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 3. Student Fee Payments / Ledger
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS fee_payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        payment_date DATE NOT NULL,
        for_month INTEGER NOT NULL,
        for_year INTEGER NOT NULL,
        payment_mode TEXT DEFAULT 'UPI', -- 'UPI', 'Cash', 'Card', 'Net Banking'
        receipt_number TEXT UNIQUE,
        remarks TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );
    """)

    # 4. Management & Staff Directory
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS staff (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL, -- 'Manager', 'Librarian', 'Assistant', 'Security/Support'
        phone TEXT NOT NULL,
        salary_amount REAL NOT NULL,
        joining_date DATE NOT NULL,
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 5. Staff Payroll Tracking
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS staff_payroll (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        staff_id INTEGER NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        amount_paid REAL NOT NULL,
        payment_date DATE,
        status TEXT DEFAULT 'Pending', -- 'Paid', 'Pending'
        payment_mode TEXT DEFAULT 'Bank Transfer',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
    );
    """)

    # 6. Expenses & Utilities Record
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL, -- 'WiFi', 'Water', 'Subscriptions', 'Electricity', 'Rent', 'Inventory', 'Other'
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        expense_date DATE NOT NULL,
        paid_to TEXT,
        payment_mode TEXT DEFAULT 'UPI',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 7. WhatsApp & SMS Notification Logs
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS notification_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        recipient_name TEXT,
        recipient_phone TEXT NOT NULL,
        channel TEXT NOT NULL, -- 'WhatsApp', 'SMS', 'WhatsApp & SMS'
        message_type TEXT NOT NULL, -- 'due_reminder', 'login_otp', 'payment_receipt', 'welcome'
        message_body TEXT NOT NULL,
        status TEXT DEFAULT 'sent', -- 'sent', 'queued', 'failed'
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 8. System Settings
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS system_settings (
        key TEXT PRIMARY KEY,
        value TEXT
    );
    """)

    # Campus club management tables are additive so existing library data is
    # preserved when the application is upgraded.
    cursor.execute("PRAGMA table_info(students)")
    student_columns = {row['name'] for row in cursor.fetchall()}
    for column, definition in (
        ('email', 'TEXT'),
        ('password_hash', 'TEXT'),
        ('course', 'TEXT'),
        ('year_of_study', 'INTEGER'),
    ):
        if column not in student_columns:
            cursor.execute(f"ALTER TABLE students ADD COLUMN {column} {definition}")
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_students_email ON students(email) WHERE email IS NOT NULL")
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS clubs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        faculty_coordinator TEXT NOT NULL,
        maximum_members INTEGER NOT NULL CHECK (maximum_members > 0),
        description TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS student_club (
        student_id INTEGER NOT NULL,
        club_id INTEGER NOT NULL,
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (student_id, club_id),
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE
    );
    """)

    conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully at:", DB_PATH)
