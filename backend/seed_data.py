"""
Seed data generator for Library Management System.
Populates admin accounts, active students, unbooked seats, left students,
staff payroll, utility expenses, and fee payments.
"""

import hashlib
from datetime import datetime, date, timedelta
from backend.database import get_connection, init_db

def hash_pw(pw: str) -> str:
    return hashlib.sha256(pw.encode('utf-8')).hexdigest()

def seed():
    init_db()
    conn = get_connection()
    cursor = conn.cursor()

    # Clear existing data for fresh seed if needed
    cursor.execute("DELETE FROM admins")
    cursor.execute("DELETE FROM students")
    cursor.execute("DELETE FROM fee_payments")
    cursor.execute("DELETE FROM staff")
    cursor.execute("DELETE FROM staff_payroll")
    cursor.execute("DELETE FROM expenses")
    cursor.execute("DELETE FROM notification_logs")
    cursor.execute("DELETE FROM system_settings")

    today = date.today()
    cur_month = today.month
    cur_year = today.year

    # 1. System Settings
    settings = [
        ('total_seats', '60'),
        ('library_name', 'Campus Club Membership Management System'),
        ('contact_phone', '+91 98765 43210'),
        ('address', 'Plot 42, Knowledge Park III, Near Metro Station'),
        ('currency', '₹'),
        ('monthly_due_day', '5')
    ]
    cursor.executemany("INSERT INTO system_settings (key, value) VALUES (?, ?)", settings)

    # 2. Admins / Management Staff
    admins = [
        ('Head Admin', 'admin@library.com', '9876543210', '9876543210', 'Super Admin', hash_pw('admin123')),
        ('Vikram Sharma (Branch Manager)', 'manager@library.com', '9811223344', '9811223344', 'Manager', hash_pw('admin123')),
        ('Sunita Verma (Reception Desk)', 'desk@library.com', '9988776655', '9988776655', 'Receptionist', hash_pw('admin123'))
    ]
    cursor.executemany("""
    INSERT INTO admins (name, email, phone, whatsapp, role, password_hash)
    VALUES (?, ?, ?, ?, ?, ?)
    """, admins)

    # 3. Active Students (Diverse seats, fee statuses: paid, due today, overdue)
    # Today, 2 days ago (overdue), 5 days ahead (paid)
    due_today_str = today.isoformat()
    overdue_str = (today - timedelta(days=4)).isoformat()
    due_soon_str = (today + timedelta(days=6)).isoformat()
    due_later_str = (today + timedelta(days=18)).isoformat()

    active_students_data = [
        # (name, whatsapp, phone, seat, shift, monthly_fee, security_paid, sec_amount, due_date, joining_date)
        ('Aarav Patel', '9876500001', '9876500001', 1, 'Full Day', 900.0, 1, 500.0, due_today_str, (today - timedelta(days=60)).isoformat()),
        ('Priya Sharma', '9876500002', '9876500002', 2, 'Morning (6 AM - 2 PM)', 600.0, 1, 500.0, due_soon_str, (today - timedelta(days=45)).isoformat()),
        ('Rohan Verma', '9876500003', '9876500003', 3, 'Evening (2 PM - 10 PM)', 650.0, 1, 500.0, overdue_str, (today - timedelta(days=90)).isoformat()),
        ('Ananya Iyer', '9876500004', '9876500004', 5, 'Full Day', 900.0, 1, 500.0, due_today_str, (today - timedelta(days=30)).isoformat()),
        ('Deepak Kumar', '9876500005', '9876500005', 6, 'Full Day', 850.0, 0, 0.0, overdue_str, (today - timedelta(days=15)).isoformat()),
        ('Neha Gupta', '9876500006', '9876500006', 7, 'Morning (6 AM - 2 PM)', 600.0, 1, 500.0, due_later_str, (today - timedelta(days=120)).isoformat()),
        ('Kabir Singh', '9876500007', '9876500007', 9, 'Full Day', 900.0, 1, 500.0, due_later_str, (today - timedelta(days=10)).isoformat()),
        ('Simran Kaur', '9876500008', '9876500008', 12, 'Evening (2 PM - 10 PM)', 650.0, 1, 500.0, due_today_str, (today - timedelta(days=75)).isoformat()),
        ('Aditya Joshi', '9876500009', '9876500009', 14, 'Full Day', 950.0, 1, 500.0, due_soon_str, (today - timedelta(days=40)).isoformat()),
        ('Kavya Nair', '9876500010', '9876500010', 15, 'Morning (6 AM - 2 PM)', 600.0, 1, 500.0, due_later_str, (today - timedelta(days=50)).isoformat()),
        ('Manish Meena', '9876500011', '9876500011', 18, 'Full Day', 900.0, 0, 0.0, overdue_str, (today - timedelta(days=100)).isoformat()),
        ('Pooja Yadav', '9876500012', '9876500012', 20, 'Full Day', 900.0, 1, 500.0, due_soon_str, (today - timedelta(days=20)).isoformat()),
        ('Rahul Deshmukh', '9876500013', '9876500013', 22, 'Evening (2 PM - 10 PM)', 650.0, 1, 500.0, due_later_str, (today - timedelta(days=80)).isoformat()),
        ('Sneha Reddy', '9876500014', '9876500014', 25, 'Full Day', 900.0, 1, 500.0, due_today_str, (today - timedelta(days=35)).isoformat()),
        ('Vikas Pandey', '9876500015', '9876500015', 28, 'Morning (6 AM - 2 PM)', 600.0, 1, 500.0, overdue_str, (today - timedelta(days=110)).isoformat()),
        ('Tanvi Shah', '9876500016', '9876500016', 30, 'Full Day', 950.0, 1, 500.0, due_later_str, (today - timedelta(days=5)).isoformat()),
        ('Gaurav Tiwari', '9876500017', '9876500017', 35, 'Full Day', 900.0, 1, 500.0, due_soon_str, (today - timedelta(days=65)).isoformat()),
        ('Bhavna Choudhary', '9876500018', '9876500018', 40, 'Evening (2 PM - 10 PM)', 650.0, 1, 500.0, due_later_str, (today - timedelta(days=70)).isoformat()),
        ('Harsh Vardhan', '9876500019', '9876500019', 45, 'Full Day', 900.0, 1, 500.0, overdue_str, (today - timedelta(days=85)).isoformat()),
        ('Ritu Solanki', '9876500020', '9876500020', 50, 'Morning (6 AM - 2 PM)', 600.0, 1, 500.0, due_today_str, (today - timedelta(days=15)).isoformat()),
    ]

    for item in active_students_data:
        cursor.execute("""
        INSERT INTO students (name, whatsapp, phone, seat_number, shift, monthly_fee, security_fee_paid, security_fee_amount, next_due_date, joining_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
        """, item)
        student_id = cursor.lastrowid
        
        # Add initial payment records
        cursor.execute("""
        INSERT INTO fee_payments (student_id, amount, payment_date, for_month, for_year, payment_mode, receipt_number, remarks)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (student_id, item[5], (today - timedelta(days=30)).isoformat(), cur_month - 1 if cur_month > 1 else 12, cur_year if cur_month > 1 else cur_year - 1, 'UPI', f'REC-{student_id}-001', 'Monthly cycle fee paid'))

    # 4. Past / Left Students (History Section)
    past_students = [
        ('Karan Malhotra', '9876599901', '9876599901', None, 'Full Day', 900.0, 1, 500.0, '2024-03-01', '2023-09-01', 'left', '2024-03-10', 'Cleared UPSC Prelims & relocated to Delhi', 'Security fee refunded via UPI'),
        ('Divya Agarwal', '9876599902', '9876599902', None, 'Evening (2 PM - 10 PM)', 650.0, 1, 500.0, '2024-02-15', '2023-11-15', 'left', '2024-02-28', 'Completed CA exam preparation', 'All dues cleared, deposit settled'),
        ('Mohit Bansal', '9876599903', '9876599903', None, 'Morning (6 AM - 2 PM)', 600.0, 0, 0.0, '2024-01-20', '2023-10-01', 'left', '2024-01-25', 'Shifted to hometown', 'No pending dues'),
        ('Shweta Mishra', '9876599904', '9876599904', None, 'Full Day', 900.0, 1, 500.0, '2024-04-05', '2023-12-01', 'left', '2024-04-12', 'Joined job at TCS', 'Deposit adjusted with final dues')
    ]

    for item in past_students:
        cursor.execute("""
        INSERT INTO students (name, whatsapp, phone, seat_number, shift, monthly_fee, security_fee_paid, security_fee_amount, next_due_date, joining_date, status, left_date, left_reason, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, item)

    # 5. Management & Staff Directory
    staff_data = [
        ('Rajesh Kumar', 'Chief Librarian', '9822334455', 18000.0, '2023-01-15'),
        ('Anita Saxena', 'Assistant Librarian & Ops', '9833445566', 14000.0, '2023-06-01'),
        ('Ramu Yadav', 'Facility & Cleanliness Incharge', '9844556677', 9500.0, '2023-02-10'),
        ('Suresh Singh', 'Night Security Guard', '9855667788', 11000.0, '2023-04-20')
    ]

    for s in staff_data:
        cursor.execute("""
        INSERT INTO staff (name, role, phone, salary_amount, joining_date, status)
        VALUES (?, ?, ?, ?, ?, 'active')
        """, s)
        staff_id = cursor.lastrowid

        # Insert payroll records for current and previous month
        cursor.execute("""
        INSERT INTO staff_payroll (staff_id, month, year, amount_paid, payment_date, status, payment_mode, notes)
        VALUES (?, ?, ?, ?, ?, 'Paid', 'Bank Transfer', 'Salary credited on 1st')
        """, (staff_id, cur_month, cur_year, s[3], f"{cur_year}-{cur_month:02d}-01"))

        prev_month = cur_month - 1 if cur_month > 1 else 12
        prev_year = cur_year if cur_month > 1 else cur_year - 1
        cursor.execute("""
        INSERT INTO staff_payroll (staff_id, month, year, amount_paid, payment_date, status, payment_mode, notes)
        VALUES (?, ?, ?, ?, ?, 'Paid', 'Bank Transfer', 'Previous month regular payout')
        """, (staff_id, prev_month, prev_year, s[3], f"{prev_year}-{prev_month:02d}-01"))

    # 6. Expenses & Utilities Records (WiFi, Water, Electricity, Rent, Subscriptions, Inventory)
    expenses_data = [
        # (category, title, amount, month, year, date, paid_to, mode, notes)
        ('Rent', 'Library Commercial Hall Rent', 28000.0, cur_month, cur_year, f"{cur_year}-{cur_month:02d}-02", 'Sunil Agarwal (Landlord)', 'Bank Transfer', 'Monthly commercial lease'),
        ('Electricity', 'Commercial AC & Power Bill', 8450.0, cur_month, cur_year, f"{cur_year}-{cur_month:02d}-05", 'State Electricity Board', 'UPI', 'Meter No: 8847291'),
        ('WiFi', 'Dual 300 Mbps High-Speed Leased Line', 2399.0, cur_month, cur_year, f"{cur_year}-{cur_month:02d}-03", 'Airtel Broadband Ltd', 'UPI', 'Primary Fiber connection'),
        ('Water', 'RO Water Chiller Supply & Cans', 1200.0, cur_month, cur_year, f"{cur_year}-{cur_month:02d}-07", 'PureDrop Mineral Water', 'Cash', '30 cans package'),
        ('Subscriptions', 'Newspapers & Monthly Mag Subscriptions', 1150.0, cur_month, cur_year, f"{cur_year}-{cur_month:02d}-01", 'City News Agency', 'UPI', 'The Hindu, Indian Express, Yojana, Kurukshetra'),
        ('Inventory', 'Desk sanitizers, tissue rolls & lighting bulbs', 1850.0, cur_month, cur_year, f"{cur_year}-{cur_month:02d}-04", 'Apex Stationery Mart', 'UPI', 'Monthly supplies refill'),
        
        # Previous Month for historical filtering
        ('Rent', 'Library Commercial Hall Rent', 28000.0, prev_month, prev_year, f"{prev_year}-{prev_month:02d}-02", 'Sunil Agarwal (Landlord)', 'Bank Transfer', 'Monthly rent'),
        ('Electricity', 'Commercial AC & Power Bill', 7900.0, prev_month, prev_year, f"{prev_year}-{prev_month:02d}-05", 'State Electricity Board', 'UPI', 'Bill paid'),
        ('WiFi', 'Dual 300 Mbps High-Speed Leased Line', 2399.0, prev_month, prev_year, f"{prev_year}-{prev_month:02d}-03", 'Airtel Broadband Ltd', 'UPI', 'Broadband bill'),
        ('Water', 'RO Water Cans & Filter Servicing', 1500.0, prev_month, prev_year, f"{prev_year}-{prev_month:02d}-06", 'PureDrop Mineral Water', 'Cash', 'Water & filter maintenance'),
        ('Subscriptions', 'Magazines & Editorial Periodicals', 1150.0, prev_month, prev_year, f"{prev_year}-{prev_month:02d}-01", 'City News Agency', 'UPI', 'Monthly papers'),
        ('Inventory', 'Reading desk LED lamps & power extension cords', 3200.0, prev_month, prev_year, f"{prev_year}-{prev_month:02d}-11", 'City Electricals', 'Cash', 'Hardware upgrade')
    ]

    cursor.executemany("""
    INSERT INTO expenses (category, title, amount, month, year, expense_date, paid_to, payment_mode, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, expenses_data)

    conn.commit()
    conn.close()
    print("Database seeded with realistic library records successfully!")

if __name__ == '__main__':
    seed()
