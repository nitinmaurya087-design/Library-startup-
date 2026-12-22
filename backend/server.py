"""
Comprehensive REST API Backend and Static File Server for Library Management Web Application.
Built with Python 3 standard library (no pip dependencies required).
"""

import sys
import os
import json
import random
import string
import urllib.parse
import hashlib
import hmac
import secrets
import time
import sqlite3
from http.server import HTTPServer, SimpleHTTPRequestHandler
from socketserver import ThreadingMixIn
from datetime import datetime, date, timedelta

# Ensure parent directory is in sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.database import get_connection, init_db
from backend.whatsapp_service import (
    send_otp_sms_and_whatsapp,
    check_and_send_due_date_reminders,
    create_due_reminder_message,
    generate_wa_link,
    log_notification
)

STATIC_DIR = os.path.join(BASE_DIR, 'frontend') if os.path.exists(os.path.join(BASE_DIR, 'frontend')) else BASE_DIR
campus_sessions = {}

class ThreadedHTTPServer(ThreadingMixIn, HTTPServer):
    daemon_threads = True

class LibraryRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=STATIC_DIR, **kwargs)

    def handle_one_request(self):
        started = time.perf_counter()
        try:
            return super().handle_one_request()
        finally:
            elapsed_ms = (time.perf_counter() - started) * 1000
            request_uri = getattr(self, 'path', '-')
            method = getattr(self, 'command', '-')
            print(f"[request] {method} {request_uri} {elapsed_ms:.1f}ms")

    def end_headers(self):
        # Enable CORS and disable aggressive caching for API
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def send_json(self, data, status_code=200):
        response_body = json.dumps(data, default=str).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(response_body)))
        if hasattr(self, '_campus_cookie'):
            self.set_campus_cookie(self._campus_cookie)
            del self._campus_cookie
        elif getattr(self, '_clear_campus_cookie', False):
            self.send_header('Set-Cookie', 'campus_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0')
            del self._clear_campus_cookie
        self.end_headers()
        self.wfile.write(response_body)

    def parse_json_body(self):
        try:
            content_length = int(self.headers.get('Content-Length', 0))
            if content_length == 0:
                return {}
            body = self.rfile.read(content_length).decode('utf-8')
            return json.loads(body)
        except Exception:
            return {}

    def parse_query_params(self):
        parsed = urllib.parse.urlparse(self.path)
        return urllib.parse.parse_qs(parsed.query)

    def get_campus_session(self):
        cookie = self.headers.get('Cookie', '')
        for value in cookie.split(';'):
            name, _, token = value.strip().partition('=')
            if name == 'campus_session' and token in campus_sessions:
                session = campus_sessions[token]
                if session['expires_at'] > time.time():
                    return token, session
                del campus_sessions[token]
        return None, None

    def require_campus_session(self):
        _, session = self.get_campus_session()
        if not session:
            self.send_json({"error": "Authentication required"}, 401)
            return None
        return session

    def set_campus_cookie(self, token):
        self.send_header('Set-Cookie', f'campus_session={token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800')

    @staticmethod
    def hash_student_password(password):
        salt = secrets.token_bytes(16)
        digest = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 200_000)
        return f"pbkdf2_sha256$200000${salt.hex()}${digest.hex()}"

    @staticmethod
    def verify_student_password(password, encoded):
        try:
            algorithm, rounds, salt_hex, digest_hex = encoded.split('$')
            if algorithm != 'pbkdf2_sha256':
                return False
            digest = hashlib.pbkdf2_hmac(
                'sha256', password.encode('utf-8'), bytes.fromhex(salt_hex), int(rounds)
            )
            return hmac.compare_digest(digest.hex(), digest_hex)
        except (ValueError, TypeError):
            return False

    # -------------------------------------------------------------
    # GET ROUTING
    # -------------------------------------------------------------
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith('/api/'):
            try:
                self.handle_api_get(path, self.parse_query_params())
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        # Serve Frontend files
        if path == '/' or path == '':
            self.path = '/index.html'
        return super().do_GET()

    def handle_api_get(self, path: str, params: dict):
        if path.startswith('/api/campus/'):
            return self.handle_campus_get(path)
        conn = get_connection()
        cursor = conn.cursor()

        # 1. System Settings & Stats Overview
        if path == '/api/settings':
            cursor.execute("SELECT key, value FROM system_settings")
            settings = {row['key']: row['value'] for row in cursor.fetchall()}
            conn.close()
            return self.send_json(settings)

        # 2. Seats Visual Grid Status
        elif path == '/api/seats':
            cursor.execute("SELECT value FROM system_settings WHERE key = 'total_seats'")
            row = cursor.fetchone()
            total_seats = int(row['value']) if row else 60

            cursor.execute("""
            SELECT id, name, whatsapp, phone, seat_number, shift, monthly_fee, next_due_date, security_fee_paid 
            FROM students 
            WHERE status = 'active' AND seat_number IS NOT NULL
            """)
            occupied_map = {r['seat_number']: dict(r) for r in cursor.fetchall()}

            today = date.today().isoformat()
            seats = []
            booked_count = 0
            available_count = 0

            for seat_no in range(1, total_seats + 1):
                if seat_no in occupied_map:
                    booked_count += 1
                    student = occupied_map[seat_no]
                    due_date = student['next_due_date']
                    
                    if due_date < today:
                        seat_status = 'overdue'
                    elif due_date == today:
                        seat_status = 'due_today'
                    else:
                        seat_status = 'booked'
                        
                    seats.append({
                        "seat_number": seat_no,
                        "is_occupied": True,
                        "status": seat_status,
                        "student": student
                    })
                else:
                    available_count += 1
                    seats.append({
                        "seat_number": seat_no,
                        "is_occupied": False,
                        "status": "available", # Distinct Gray representation
                        "student": None
                    })

            conn.close()
            return self.send_json({
                "total_seats": total_seats,
                "booked_count": booked_count,
                "available_count": available_count,
                "occupancy_rate": round((booked_count / total_seats) * 100, 1) if total_seats > 0 else 0,
                "seats": seats
            })

        # 3. Active Students List
        elif path == '/api/students':
            search = params.get('search', [''])[0].strip().lower()
            fee_filter = params.get('fee_status', ['all'])[0]
            today_str = date.today().isoformat()

            query = """
            SELECT s.*, 
                   COALESCE((SELECT SUM(amount) FROM fee_payments WHERE student_id = s.id), 0) as total_paid
            FROM students s 
            WHERE s.status = 'active'
            ORDER BY s.seat_number ASC, s.name ASC
            """
            cursor.execute(query)
            all_students = [dict(r) for r in cursor.fetchall()]
            
            filtered = []
            for s in all_students:
                due_date = s['next_due_date']
                if due_date < today_str:
                    s['fee_status'] = 'Overdue'
                elif due_date == today_str:
                    s['fee_status'] = 'Due Today'
                else:
                    s['fee_status'] = 'Paid'

                # Search filter
                if search:
                    match_name = search in s['name'].lower()
                    match_phone = search in s['phone'] or search in s['whatsapp']
                    match_seat = str(s['seat_number'] or '') == search
                    if not (match_name or match_phone or match_seat):
                        continue

                # Status filter
                if fee_filter != 'all':
                    if fee_filter.lower() != s['fee_status'].lower():
                        continue

                filtered.append(s)

            conn.close()
            return self.send_json(filtered)

        # 4. Student Details & Ledger
        elif path.startswith('/api/students/') and not path.endswith('/payments') and not path.endswith('/mark-left') and not path.endswith('/history'):
            student_id = int(path.split('/')[-1])
            cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
            student = cursor.fetchone()
            if not student:
                conn.close()
                return self.send_json({"error": "Student not found"}, 404)
            
            student_dict = dict(student)
            cursor.execute("SELECT * FROM fee_payments WHERE student_id = ? ORDER BY payment_date DESC", (student_id,))
            payments = [dict(r) for r in cursor.fetchall()]
            student_dict['payments'] = payments
            student_dict['total_paid'] = sum(p['amount'] for p in payments)
            conn.close()
            return self.send_json(student_dict)

        # 5. Student Payment History
        elif path.endswith('/payments') and '/api/students/' in path:
            student_id = int(path.split('/')[-2])
            cursor.execute("SELECT * FROM fee_payments WHERE student_id = ? ORDER BY payment_date DESC", (student_id,))
            payments = [dict(r) for r in cursor.fetchall()]
            conn.close()
            return self.send_json(payments)

        # 6. Past Students / History (Left Students Section at the bottom)
        elif path == '/api/history' or path == '/api/students/history':
            search = params.get('search', [''])[0].strip().lower()
            query = """
            SELECT s.*, 
                   COALESCE((SELECT SUM(amount) FROM fee_payments WHERE student_id = s.id), 0) as total_paid_lifetime
            FROM students s 
            WHERE s.status = 'left'
            ORDER BY s.left_date DESC, s.id DESC
            """
            cursor.execute(query)
            left_students = [dict(r) for r in cursor.fetchall()]
            if search:
                left_students = [
                    s for s in left_students 
                    if search in s['name'].lower() or search in s['phone'] or (s['left_reason'] and search in s['left_reason'].lower())
                ]
            conn.close()
            return self.send_json(left_students)

        # 7. Management & Staff List
        elif path == '/api/staff':
            cursor.execute("SELECT * FROM staff WHERE status = 'active' ORDER BY id ASC")
            staff_list = [dict(r) for r in cursor.fetchall()]
            conn.close()
            return self.send_json(staff_list)

        # 8. Staff Payroll by Month & Year
        elif path == '/api/staff/payroll':
            today = date.today()
            month = int(params.get('month', [today.month])[0])
            year = int(params.get('year', [today.year])[0])

            cursor.execute("""
            SELECT s.id as staff_id, s.name, s.role, s.phone, s.salary_amount,
                   p.id as payroll_id, p.month, p.year, p.amount_paid, p.payment_date, 
                   COALESCE(p.status, 'Pending') as payment_status,
                   p.payment_mode, p.notes
            FROM staff s
            LEFT JOIN staff_payroll p ON s.id = p.staff_id AND p.month = ? AND p.year = ?
            WHERE s.status = 'active'
            ORDER BY s.id ASC
            """, (month, year))
            
            payroll_items = [dict(r) for r in cursor.fetchall()]
            total_salary = sum(item['salary_amount'] for item in payroll_items)
            paid_salary = sum(item['amount_paid'] or 0 for item in payroll_items if item['payment_status'] == 'Paid')
            pending_salary = total_salary - paid_salary

            conn.close()
            return self.send_json({
                "month": month,
                "year": year,
                "total_staff": len(payroll_items),
                "total_salary_budget": total_salary,
                "total_salary_paid": paid_salary,
                "total_salary_pending": pending_salary,
                "records": payroll_items
            })

        # 9. Expenses & Utilities by Month & Year
        elif path == '/api/expenses':
            today = date.today()
            month = int(params.get('month', [today.month])[0])
            year = int(params.get('year', [today.year])[0])

            cursor.execute("""
            SELECT * FROM expenses 
            WHERE month = ? AND year = ?
            ORDER BY expense_date DESC, id DESC
            """, (month, year))
            expenses = [dict(r) for r in cursor.fetchall()]
            conn.close()
            return self.send_json(expenses)

        # 10. Financial Summary & Net Profit Calculation (Dynamic Month & Year)
        elif path == '/api/expenses/summary':
            today = date.today()
            month = int(params.get('month', [today.month])[0])
            year = int(params.get('year', [today.year])[0])

            # Expenses by Category
            cursor.execute("""
            SELECT category, SUM(amount) as total 
            FROM expenses 
            WHERE month = ? AND year = ?
            GROUP BY category
            """, (month, year))
            cat_rows = cursor.fetchall()
            category_totals = {
                'WiFi': 0.0,
                'Water': 0.0,
                'Subscriptions': 0.0,
                'Electricity': 0.0,
                'Rent': 0.0,
                'Inventory': 0.0,
                'Other': 0.0
            }
            total_utilities = 0.0
            for r in cat_rows:
                category_totals[r['category']] = float(r['total'])
                total_utilities += float(r['total'])

            # Staff Payroll Paid for this month
            cursor.execute("""
            SELECT SUM(amount_paid) as total_payroll 
            FROM staff_payroll 
            WHERE month = ? AND year = ? AND status = 'Paid'
            """, (month, year))
            row = cursor.fetchone()
            total_payroll = float(row['total_payroll'] or 0.0)

            # Student Fees Collected for this month
            cursor.execute("""
            SELECT SUM(amount) as total_fees 
            FROM fee_payments 
            WHERE for_month = ? AND for_year = ?
            """, (month, year))
            fee_row = cursor.fetchone()
            total_fees_collected = float(fee_row['total_fees'] or 0.0)

            total_expenses = total_utilities + total_payroll
            net_profit = total_fees_collected - total_expenses

            conn.close()
            return self.send_json({
                "month": month,
                "year": year,
                "category_breakdown": category_totals,
                "total_utilities": total_utilities,
                "total_payroll": total_payroll,
                "total_expenses": total_expenses,
                "total_fees_collected": total_fees_collected,
                "net_profit": net_profit
            })

        # 11. WhatsApp Due Reminders List (Today & Overdue)
        elif path == '/api/reminders/due':
            today_str = date.today().isoformat()
            cursor.execute("""
            SELECT id, name, whatsapp, phone, seat_number, monthly_fee, next_due_date, shift
            FROM students
            WHERE status = 'active' AND next_due_date <= ?
            ORDER BY next_due_date ASC
            """, (today_str,))
            due_list = [dict(r) for r in cursor.fetchall()]

            for item in due_list:
                msg = create_due_reminder_message(
                    student_name=item['name'],
                    seat_no=item['seat_number'] or 0,
                    amount=item['monthly_fee'],
                    due_date=item['next_due_date']
                )
                item['message_text'] = msg
                item['wa_link'] = generate_wa_link(item['whatsapp'] or item['phone'], msg)
                
                # Check if notification was already sent today
                cursor.execute("""
                SELECT created_at FROM notification_logs 
                WHERE student_id = ? AND message_type = 'due_reminder' AND date(created_at) = date('now')
                """, (item['id'],))
                notif = cursor.fetchone()
                item['sent_today'] = bool(notif)
                item['last_sent_at'] = notif['created_at'] if notif else None

            conn.close()
            return self.send_json(due_list)

        # 12. Notification Logs
        elif path == '/api/reminders/logs':
            cursor.execute("""
            SELECT * FROM notification_logs 
            ORDER BY created_at DESC LIMIT 50
            """)
            logs = [dict(r) for r in cursor.fetchall()]
            conn.close()
            return self.send_json(logs)

        # 13. General Dashboard Overview KPI Counters
        elif path == '/api/dashboard/summary':
            today_str = date.today().isoformat()
            today = date.today()

            cursor.execute("SELECT COUNT(*) as active_students FROM students WHERE status = 'active'")
            active_students = cursor.fetchone()['active_students']

            cursor.execute("SELECT COUNT(*) as past_students FROM students WHERE status = 'left'")
            past_students = cursor.fetchone()['past_students']

            cursor.execute("SELECT value FROM system_settings WHERE key = 'total_seats'")
            total_seats = int(cursor.fetchone()['value'])

            cursor.execute("SELECT COUNT(*) as booked_seats FROM students WHERE status = 'active' AND seat_number IS NOT NULL")
            booked_seats = cursor.fetchone()['booked_seats']
            available_seats = max(0, total_seats - booked_seats)

            cursor.execute("SELECT COUNT(*) as due_today FROM students WHERE status = 'active' AND next_due_date = ?", (today_str,))
            due_today = cursor.fetchone()['due_today']

            cursor.execute("SELECT COUNT(*) as overdue FROM students WHERE status = 'active' AND next_due_date < ?", (today_str,))
            overdue = cursor.fetchone()['overdue']

            # Monthly revenue
            cursor.execute("SELECT SUM(amount) as rev FROM fee_payments WHERE for_month = ? AND for_year = ?", (today.month, today.year))
            month_rev = cursor.fetchone()['rev'] or 0.0

            conn.close()
            return self.send_json({
                "active_students": active_students,
                "past_students": past_students,
                "total_seats": total_seats,
                "booked_seats": booked_seats,
                "available_seats": available_seats,
                "due_today": due_today,
                "overdue": overdue,
                "monthly_revenue": month_rev
            })

        else:
            conn.close()
            return self.send_json({"error": "Endpoint not found"}, 404)

    def handle_campus_get(self, path):
        conn = get_connection()
        cursor = conn.cursor()
        session = self.require_campus_session()
        if path == '/api/campus/me':
            if not session:
                conn.close()
                return
            cursor.execute("SELECT id, name, email, course, year_of_study FROM students WHERE id = ?", (session['student_id'],))
            student = cursor.fetchone()
            conn.close()
            return self.send_json(dict(student) if student else {"error": "Student not found"}, 200 if student else 404)
        if path in ('/api/campus/students', '/api/campus/students/'):
            if not session:
                conn.close()
                return
            cursor.execute("""
                SELECT id AS studentId, name AS studentName, email, course, year_of_study AS yearOfStudy
                FROM students WHERE email IS NOT NULL ORDER BY name
            """)
            rows = [dict(row) for row in cursor.fetchall()]
            conn.close()
            return self.send_json(rows)
        if path.startswith('/api/campus/students/'):
            if not session:
                conn.close()
                return
            student_id = path.rsplit('/', 1)[-1]
            cursor.execute("""
                SELECT id AS studentId, name AS studentName, email, course, year_of_study AS yearOfStudy
                FROM students WHERE id = ? AND email IS NOT NULL
            """, (student_id,))
            student = cursor.fetchone()
            if not student:
                conn.close()
                return self.send_json({"error": "Student not found"}, 404)
            cursor.execute("""
                SELECT c.id AS clubId, c.name AS clubName, c.category,
                       c.faculty_coordinator AS facultyCoordinator,
                       c.maximum_members AS maximumMembers, c.description
                FROM clubs c JOIN student_club sc ON sc.club_id = c.id
                WHERE sc.student_id = ? ORDER BY c.name
            """, (student_id,))
            result = dict(student)
            result['clubs'] = [dict(row) for row in cursor.fetchall()]
            conn.close()
            return self.send_json(result)
        if path in ('/api/campus/clubs', '/api/campus/clubs/'):
            if not session:
                conn.close()
                return
            cursor.execute("""
                SELECT c.id AS clubId, c.name AS clubName, c.category,
                       c.faculty_coordinator AS facultyCoordinator,
                       c.maximum_members AS maximumMembers, c.description,
                       COUNT(sc.student_id) AS memberCount,
                       c.maximum_members - COUNT(sc.student_id) AS availableSeats
                FROM clubs c LEFT JOIN student_club sc ON sc.club_id = c.id
                GROUP BY c.id ORDER BY c.name
            """)
            clubs = [dict(row) for row in cursor.fetchall()]
            conn.close()
            return self.send_json(clubs)
        if path.startswith('/api/campus/clubs/'):
            if not session:
                conn.close()
                return
            club_id = path.rsplit('/', 1)[-1]
            cursor.execute("""
                SELECT c.id AS clubId, c.name AS clubName, c.category,
                       c.faculty_coordinator AS facultyCoordinator,
                       c.maximum_members AS maximumMembers, c.description,
                       COUNT(sc.student_id) AS memberCount,
                       c.maximum_members - COUNT(sc.student_id) AS availableSeats
                FROM clubs c LEFT JOIN student_club sc ON sc.club_id = c.id
                WHERE c.id = ? GROUP BY c.id
            """, (club_id,))
            club = cursor.fetchone()
            if not club:
                conn.close()
                return self.send_json({"error": "Club not found"}, 404)
            cursor.execute("""
                SELECT s.id AS studentId, s.name AS studentName, s.email, s.course,
                       s.year_of_study AS yearOfStudy
                FROM students s JOIN student_club sc ON sc.student_id = s.id
                WHERE sc.club_id = ? ORDER BY s.name
            """, (club_id,))
            result = dict(club)
            result['students'] = [dict(row) for row in cursor.fetchall()]
            conn.close()
            return self.send_json(result)
        if path == '/api/campus/membership/review':
            if not session:
                conn.close()
                return
            selected = session.get('selected_club_ids', [])
            if not selected:
                conn.close()
                return self.send_json([])
            placeholders = ','.join('?' for _ in selected)
            cursor.execute(f"""
                SELECT c.id AS clubId, c.name AS clubName, c.category,
                       c.maximum_members AS maximumMembers, c.description,
                       COUNT(sc.student_id) AS memberCount,
                       c.maximum_members - COUNT(sc.student_id) AS availableSeats
                FROM clubs c LEFT JOIN student_club sc ON sc.club_id = c.id
                WHERE c.id IN ({placeholders}) GROUP BY c.id
            """, selected)
            clubs = [dict(row) for row in cursor.fetchall()]
            conn.close()
            return self.send_json(clubs)
        if path == '/api/campus/membership/my-clubs':
            if not session:
                conn.close()
                return
            cursor.execute("""
                SELECT c.id AS clubId, c.name AS clubName, c.category,
                       c.faculty_coordinator AS facultyCoordinator, c.description
                FROM clubs c JOIN student_club sc ON sc.club_id = c.id
                WHERE sc.student_id = ? ORDER BY c.name
            """, (session['student_id'],))
            clubs = [dict(row) for row in cursor.fetchall()]
            conn.close()
            return self.send_json(clubs)
        conn.close()
        return self.send_json({"error": "Endpoint not found"}, 404)

    # -------------------------------------------------------------
    # POST ROUTING
    # -------------------------------------------------------------
    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self.parse_json_body()

        try:
            self.handle_api_post(path, body)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def handle_api_post(self, path: str, body: dict):
        if path.startswith('/api/campus/'):
            return self.handle_campus_post(path, body)
        conn = get_connection()
        cursor = conn.cursor()

        # 1. Admin Login via Password
        if path == '/api/auth/login':
            identifier = body.get('identifier', '').strip()
            password = body.get('password', '').strip()
            import hashlib
            pw_hash = hashlib.sha256(password.encode('utf-8')).hexdigest()

            cursor.execute("""
            SELECT * FROM admins 
            WHERE (email = ? OR phone = ? OR whatsapp = ?) AND password_hash = ?
            """, (identifier, identifier, identifier, pw_hash))
            admin = cursor.fetchone()

            if admin:
                conn.close()
                return self.send_json({
                    "success": True,
                    "token": f"admin_tok_{admin['id']}_{int(datetime.now().timestamp())}",
                    "admin": {
                        "id": admin['id'],
                        "name": admin['name'],
                        "role": admin['role'],
                        "phone": admin['phone'],
                        "whatsapp": admin['whatsapp'],
                        "email": admin['email']
                    }
                })
            else:
                conn.close()
                return self.send_json({"success": False, "error": "Invalid credentials. Try phone: 9876543210 / password: admin123"}, 401)

        # 2. Request OTP (Sends to BOTH SMS and WhatsApp)
        elif path == '/api/auth/request-otp':
            phone_or_wa = body.get('phone', '').strip()
            if not phone_or_wa:
                conn.close()
                return self.send_json({"error": "Phone or WhatsApp number is required"}, 400)

            # Check admin or create demo staff session
            cursor.execute("SELECT * FROM admins WHERE phone = ? OR whatsapp = ? OR email = ?", (phone_or_wa, phone_or_wa, phone_or_wa))
            admin = cursor.fetchone()

            otp = ''.join(random.choices(string.digits, k=6))
            expiry = (datetime.now() + timedelta(minutes=10)).isoformat()

            admin_name = admin['name'] if admin else "Management Staff"
            phone_target = admin['phone'] if admin else phone_or_wa
            wa_target = admin['whatsapp'] if admin else phone_or_wa

            if admin:
                cursor.execute("UPDATE admins SET otp_code = ?, otp_expiry = ? WHERE id = ?", (otp, expiry, admin['id']))
            else:
                # Insert guest admin record for instant demo convenience
                cursor.execute("""
                INSERT INTO admins (name, phone, whatsapp, role, otp_code, otp_expiry) 
                VALUES (?, ?, ?, 'Staff Manager', ?, ?)
                """, (f"Staff ({phone_or_wa})", phone_target, wa_target, otp, expiry))

            conn.commit()
            conn.close()

            result = send_otp_sms_and_whatsapp(
                phone=phone_target,
                whatsapp_no=wa_target,
                otp=otp,
                admin_name=admin_name
            )
            return self.send_json(result)

        # 3. Verify OTP
        elif path == '/api/auth/verify-otp':
            phone_or_wa = body.get('phone', '').strip()
            otp = body.get('otp', '').strip()

            cursor.execute("""
            SELECT * FROM admins 
            WHERE (phone = ? OR whatsapp = ? OR email = ?) AND otp_code = ?
            """, (phone_or_wa, phone_or_wa, phone_or_wa, otp))
            admin = cursor.fetchone()

            if admin:
                cursor.execute("UPDATE admins SET otp_code = NULL, otp_expiry = NULL WHERE id = ?", (admin['id'],))
                conn.commit()
                conn.close()
                return self.send_json({
                    "success": True,
                    "token": f"admin_tok_{admin['id']}_{int(datetime.now().timestamp())}",
                    "admin": {
                        "id": admin['id'],
                        "name": admin['name'],
                        "role": admin['role'],
                        "phone": admin['phone'],
                        "whatsapp": admin['whatsapp']
                    }
                })
            else:
                conn.close()
                return self.send_json({"success": False, "error": "Invalid OTP code or expired. Please check and retry."}, 400)

        # 4. Student Registration
        elif path == '/api/students':
            name = body.get('name', '').strip()
            whatsapp = body.get('whatsapp', '').strip()
            phone = body.get('phone', '').strip() or whatsapp
            seat_number = body.get('seat_number')
            shift = body.get('shift', 'Full Day')
            monthly_fee = float(body.get('monthly_fee', 800))
            security_fee_paid = 1 if body.get('security_fee_paid') else 0
            security_fee_amount = float(body.get('security_fee_amount', 0))
            next_due_date = body.get('next_due_date', date.today().isoformat())
            joining_date = body.get('joining_date', date.today().isoformat())
            notes = body.get('notes', '')

            if not name or not whatsapp:
                conn.close()
                return self.send_json({"error": "Student Name and WhatsApp number are required"}, 400)

            # Check if seat is already occupied by active student
            if seat_number:
                seat_number = int(seat_number)
                cursor.execute("SELECT id, name FROM students WHERE status = 'active' AND seat_number = ?", (seat_number,))
                occupied = cursor.fetchone()
                if occupied:
                    conn.close()
                    return self.send_json({"error": f"Seat #{seat_number} is already occupied by {occupied['name']}."}, 400)

            cursor.execute("""
            INSERT INTO students (name, whatsapp, phone, seat_number, shift, monthly_fee, security_fee_paid, security_fee_amount, next_due_date, joining_date, status, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)
            """, (name, whatsapp, phone, seat_number, shift, monthly_fee, security_fee_paid, security_fee_amount, next_due_date, joining_date, notes))
            student_id = cursor.lastrowid

            # If advance or initial payment recorded
            initial_pay = float(body.get('initial_payment_amount', 0))
            if initial_pay > 0:
                receipt_no = f"REC-{student_id}-{datetime.now().strftime('%m%d%H%M')}"
                today = date.today()
                cursor.execute("""
                INSERT INTO fee_payments (student_id, amount, payment_date, for_month, for_year, payment_mode, receipt_number, remarks)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """, (student_id, initial_pay, today.isoformat(), today.month, today.year, body.get('payment_mode', 'UPI'), receipt_no, 'Initial registration fee'))

            conn.commit()
            conn.close()
            return self.send_json({"success": True, "student_id": student_id, "message": "Student registered successfully!"}, 201)

        # 5. Student Mark As Left (Archived to History Section)
        elif '/mark-left' in path:
            student_id = int(path.split('/')[-2])
            left_date = body.get('left_date', date.today().isoformat())
            left_reason = body.get('left_reason', 'Requested seat release')
            notes = body.get('notes', '')

            cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
            student = cursor.fetchone()
            if not student:
                conn.close()
                return self.send_json({"error": "Student not found"}, 404)

            # Free up the seat immediately and mark status as 'left'
            prev_seat = student['seat_number']
            cursor.execute("""
            UPDATE students 
            SET status = 'left', seat_number = NULL, left_date = ?, left_reason = ?, notes = ?
            WHERE id = ?
            """, (left_date, left_reason, f"Previously occupied Seat #{prev_seat}. {notes}", student_id))
            conn.commit()
            conn.close()
            return self.send_json({
                "success": True, 
                "message": f"Student marked as left. Seat #{prev_seat} is now free (Gray) and data is saved in History Section."
            })

        # 6. Restore Student from History
        elif '/restore' in path:
            student_id = int(path.split('/')[-2])
            new_seat = body.get('seat_number')
            next_due_date = body.get('next_due_date', (date.today() + timedelta(days=30)).isoformat())

            if new_seat:
                new_seat = int(new_seat)
                cursor.execute("SELECT id, name FROM students WHERE status = 'active' AND seat_number = ?", (new_seat,))
                if cursor.fetchone():
                    conn.close()
                    return self.send_json({"error": f"Seat #{new_seat} is already occupied"}, 400)

            cursor.execute("""
            UPDATE students 
            SET status = 'active', seat_number = ?, next_due_date = ?, left_date = NULL, left_reason = NULL
            WHERE id = ?
            """, (new_seat, next_due_date, student_id))
            conn.commit()
            conn.close()
            return self.send_json({"success": True, "message": "Student reactivated successfully!"})

        # 7. Add Fee Payment to Student Ledger
        elif path.endswith('/payments') and '/api/students/' in path:
            student_id = int(path.split('/')[-2])
            amount = float(body.get('amount', 0))
            pay_date = body.get('payment_date', date.today().isoformat())
            for_month = int(body.get('for_month', date.today().month))
            for_year = int(body.get('for_year', date.today().year))
            payment_mode = body.get('payment_mode', 'UPI')
            remarks = body.get('remarks', 'Monthly Fee Payment')
            next_due_date = body.get('next_due_date')

            receipt_no = f"REC-{student_id}-{datetime.now().strftime('%y%m%d%H%M')}"
            cursor.execute("""
            INSERT INTO fee_payments (student_id, amount, payment_date, for_month, for_year, payment_mode, receipt_number, remarks)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (student_id, amount, pay_date, for_month, for_year, payment_mode, receipt_no, remarks))

            # Automatically advance next_due_date if provided or by +30 days
            if next_due_date:
                cursor.execute("UPDATE students SET next_due_date = ? WHERE id = ?", (next_due_date, student_id))
            else:
                cursor.execute("""
                UPDATE students 
                SET next_due_date = date(next_due_date, '+1 month') 
                WHERE id = ?
                """, (student_id,))

            conn.commit()
            conn.close()
            return self.send_json({
                "success": True, 
                "receipt_number": receipt_no, 
                "message": "Fee payment recorded and ledger updated successfully!"
            }, 201)

        # 8. Staff Registration
        elif path == '/api/staff':
            name = body.get('name', '').strip()
            role = body.get('role', 'Assistant')
            phone = body.get('phone', '').strip()
            salary_amount = float(body.get('salary_amount', 0))
            joining_date = body.get('joining_date', date.today().isoformat())

            cursor.execute("""
            INSERT INTO staff (name, role, phone, salary_amount, joining_date, status)
            VALUES (?, ?, ?, ?, ?, 'active')
            """, (name, role, phone, salary_amount, joining_date))
            conn.commit()
            conn.close()
            return self.send_json({"success": True, "message": "Staff member added successfully!"}, 201)

        # 9. Record Staff Payroll Payout
        elif path == '/api/staff/payroll':
            staff_id = int(body.get('staff_id'))
            month = int(body.get('month', date.today().month))
            year = int(body.get('year', date.today().year))
            amount_paid = float(body.get('amount_paid', 0))
            payment_date = body.get('payment_date', date.today().isoformat())
            status = body.get('status', 'Paid')
            payment_mode = body.get('payment_mode', 'Bank Transfer')
            notes = body.get('notes', '')

            cursor.execute("""
            SELECT id FROM staff_payroll WHERE staff_id = ? AND month = ? AND year = ?
            """, (staff_id, month, year))
            existing = cursor.fetchone()

            if existing:
                cursor.execute("""
                UPDATE staff_payroll 
                SET amount_paid = ?, payment_date = ?, status = ?, payment_mode = ?, notes = ?
                WHERE id = ?
                """, (amount_paid, payment_date, status, payment_mode, notes, existing['id']))
            else:
                cursor.execute("""
                INSERT INTO staff_payroll (staff_id, month, year, amount_paid, payment_date, status, payment_mode, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """, (staff_id, month, year, amount_paid, payment_date, status, payment_mode, notes))

            conn.commit()
            conn.close()
            return self.send_json({"success": True, "message": "Staff payroll updated successfully!"})

        # 10. Record Expense & Utility
        elif path == '/api/expenses':
            category = body.get('category', 'Other')
            title = body.get('title', '').strip()
            amount = float(body.get('amount', 0))
            month = int(body.get('month', date.today().month))
            year = int(body.get('year', date.today().year))
            expense_date = body.get('expense_date', date.today().isoformat())
            paid_to = body.get('paid_to', '')
            payment_mode = body.get('payment_mode', 'UPI')
            notes = body.get('notes', '')

            if not title or amount <= 0:
                conn.close()
                return self.send_json({"error": "Valid title and positive amount required"}, 400)

            cursor.execute("""
            INSERT INTO expenses (category, title, amount, month, year, expense_date, paid_to, payment_mode, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (category, title, amount, month, year, expense_date, paid_to, payment_mode, notes))
            conn.commit()
            conn.close()
            return self.send_json({"success": True, "message": "Expense record saved successfully!"}, 201)

        # 11. Trigger Automatic WhatsApp Due Reminders (Mass)
        elif path == '/api/reminders/send-all-due':
            conn.close()
            dispatched = check_and_send_due_date_reminders()
            return self.send_json({
                "success": True,
                "count": len(dispatched),
                "reminders": dispatched,
                "message": f"Successfully sent WhatsApp due alerts to {len(dispatched)} students!"
            })

        # 12. Trigger Single Student WhatsApp Reminder
        elif path == '/api/reminders/send-single':
            student_id = int(body.get('student_id'))
            cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
            student = cursor.fetchone()
            if not student:
                conn.close()
                return self.send_json({"error": "Student not found"}, 404)

            msg = create_due_reminder_message(
                student_name=student['name'],
                seat_no=student['seat_number'] or 0,
                amount=student['monthly_fee'],
                due_date=student['next_due_date']
            )

            target_phone = student['whatsapp'] or student['phone']
            log_notification(
                recipient_name=student['name'],
                recipient_phone=target_phone,
                channel="WhatsApp & SMS",
                message_type="due_reminder",
                message_body=msg,
                student_id=student['id'],
                status="sent"
            )
            conn.close()

            wa_link = generate_wa_link(target_phone, msg)
            return self.send_json({
                "success": True,
                "student_name": student['name'],
                "phone": target_phone,
                "message": msg,
                "wa_link": wa_link
            })

        # 13. Update System Settings
        elif path == '/api/settings':
            for k, v in body.items():
                cursor.execute("""
                INSERT INTO system_settings (key, value) VALUES (?, ?)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value
                """, (k, str(v)))
            conn.commit()
            conn.close()
            return self.send_json({"success": True, "message": "Settings updated"})

        else:
            conn.close()
            return self.send_json({"error": "Endpoint not found"}, 404)

    def handle_campus_post(self, path, body):
        if path == '/api/campus/auth/register':
            name = str(body.get('studentName', '')).strip()
            email = str(body.get('email', '')).strip().lower()
            password = str(body.get('password', ''))
            course = str(body.get('course', '')).strip()
            year = body.get('yearOfStudy')
            if not name or not email or not password or not course or year in (None, ''):
                return self.send_json({"error": "All student fields are required"}, 400)
            if '@' not in email or '.' not in email.rsplit('@', 1)[-1]:
                return self.send_json({"error": "Enter a valid email address"}, 400)
            if len(password) < 8:
                return self.send_json({"error": "Password must contain at least 8 characters"}, 400)
            try:
                year = int(year)
                if year < 1:
                    raise ValueError
            except (TypeError, ValueError):
                return self.send_json({"error": "Year of study must be a positive number"}, 400)
            conn = get_connection()
            try:
                conn.execute("""
                    INSERT INTO students
                    (name, email, password_hash, course, year_of_study, whatsapp, phone,
                     next_due_date, joining_date, status)
                    VALUES (?, ?, ?, ?, ?, '', '', ?, ?, 'active')
                """, (name, email, self.hash_student_password(password), course, year,
                      date.today().isoformat(), date.today().isoformat()))
                conn.commit()
            except sqlite3.IntegrityError:
                conn.rollback()
                conn.close()
                return self.send_json({"error": "That email is already registered"}, 409)
            conn.close()
            return self.send_json({"success": True, "message": "Student registered successfully"}, 201)

        if path == '/api/campus/auth/login':
            email = str(body.get('email', '')).strip().lower()
            password = str(body.get('password', ''))
            conn = get_connection()
            student = conn.execute("""
                SELECT id, name, email, password_hash, course, year_of_study
                FROM students WHERE email = ?
            """, (email,)).fetchone()
            conn.close()
            if not student or not self.verify_student_password(password, student['password_hash']):
                return self.send_json({"error": "Invalid email or password"}, 401)
            token = secrets.token_urlsafe(32)
            campus_sessions[token] = {
                'student_id': student['id'],
                'student_name': student['name'],
                'selected_club_ids': [],
                'expires_at': time.time() + 8 * 60 * 60,
            }
            self._campus_cookie = token
            return self.send_json({
                "success": True,
                "student": {
                    "studentId": student['id'],
                    "studentName": student['name'],
                    "email": student['email'],
                    "course": student['course'],
                    "yearOfStudy": student['year_of_study'],
                }
            })

        session = self.require_campus_session()
        if not session:
            return
        conn = get_connection()
        try:
            if path == '/api/campus/auth/logout':
                token, _ = self.get_campus_session()
                if token:
                    campus_sessions.pop(token, None)
                self._clear_campus_cookie = True
                conn.close()
                return self.send_json({"success": True})

            if path in ('/api/campus/clubs', '/api/campus/clubs/'):
                name = str(body.get('clubName', '')).strip()
                category = str(body.get('category', '')).strip()
                coordinator = str(body.get('facultyCoordinator', '')).strip()
                description = str(body.get('description', '')).strip()
                maximum = int(body.get('maximumMembers', 0))
                if not name or not category or not coordinator or maximum < 1:
                    conn.close()
                    return self.send_json({"error": "Club name, category, coordinator, and capacity are required"}, 400)
                cursor = conn.execute("""
                    INSERT INTO clubs (name, category, faculty_coordinator, maximum_members, description)
                    VALUES (?, ?, ?, ?, ?)
                """, (name, category, coordinator, maximum, description))
                conn.commit()
                club_id = cursor.lastrowid
                conn.close()
                return self.send_json({"success": True, "clubId": club_id}, 201)

            if path == '/api/campus/membership/select':
                ids = body.get('clubIds', [])
                if not isinstance(ids, list):
                    conn.close()
                    return self.send_json({"error": "clubIds must be an array"}, 400)
                ids = list(dict.fromkeys(int(item) for item in ids))
                if ids:
                    placeholders = ','.join('?' for _ in ids)
                    count = conn.execute(f"SELECT COUNT(*) FROM clubs WHERE id IN ({placeholders})", ids).fetchone()[0]
                    if count != len(ids):
                        conn.close()
                        return self.send_json({"error": "One or more selected clubs do not exist"}, 400)
                session['selected_club_ids'] = ids
                conn.close()
                return self.send_json({"success": True, "clubIds": ids})

            if path == '/api/campus/membership/remove':
                club_id = int(body.get('clubId'))
                session['selected_club_ids'] = [item for item in session.get('selected_club_ids', []) if item != club_id]
                conn.close()
                return self.send_json({"success": True})

            if path == '/api/campus/membership/confirm':
                ids = session.get('selected_club_ids', [])
                if not ids:
                    conn.close()
                    return self.send_json({"error": "Select at least one club before confirming"}, 400)
                conn.execute('BEGIN')
                for club_id in ids:
                    club = conn.execute("""
                        SELECT maximum_members, (SELECT COUNT(*) FROM student_club WHERE club_id = ?) AS member_count
                        FROM clubs WHERE id = ?
                    """, (club_id, club_id)).fetchone()
                    if not club:
                        conn.rollback()
                        conn.close()
                        return self.send_json({"error": "A selected club no longer exists"}, 409)
                    already_joined = conn.execute(
                        "SELECT 1 FROM student_club WHERE student_id = ? AND club_id = ?",
                        (session['student_id'], club_id)
                    ).fetchone()
                    if already_joined:
                        continue
                    if club['member_count'] >= club['maximum_members']:
                        conn.rollback()
                        conn.close()
                        return self.send_json({"error": "A selected club is full. Review your selection and try again."}, 409)
                    conn.execute(
                        "INSERT INTO student_club (student_id, club_id) VALUES (?, ?)",
                        (session['student_id'], club_id)
                    )
                conn.commit()
                session['selected_club_ids'] = []
                conn.close()
                return self.send_json({"success": True, "message": "Membership confirmed"})
        except (TypeError, ValueError):
            conn.rollback()
            conn.close()
            return self.send_json({"error": "Invalid campus membership request"}, 400)
        except sqlite3.IntegrityError:
            conn.rollback()
            conn.close()
            return self.send_json({"error": "Duplicate membership is not allowed"}, 409)
        conn.close()
        return self.send_json({"error": "Endpoint not found"}, 404)

    # -------------------------------------------------------------
    # PUT & DELETE ROUTING
    # -------------------------------------------------------------
    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self.parse_json_body()

        if path.startswith('/api/campus/'):
            return self.handle_campus_put(path, body)

        conn = get_connection()
        cursor = conn.cursor()

        try:
            if path.startswith('/api/students/'):
                student_id = int(path.split('/')[-1])
                fields = ['name', 'whatsapp', 'phone', 'seat_number', 'shift', 'monthly_fee', 
                          'security_fee_paid', 'security_fee_amount', 'next_due_date', 'notes']
                updates = []
                values = []
                for f in fields:
                    if f in body:
                        updates.append(f"{f} = ?")
                        values.append(body[f])
                if updates:
                    values.append(student_id)
                    cursor.execute(f"UPDATE students SET {', '.join(updates)} WHERE id = ?", values)
                    conn.commit()
                conn.close()
                return self.send_json({"success": True, "message": "Student details updated"})

            elif path.startswith('/api/staff/'):
                staff_id = int(path.split('/')[-1])
                fields = ['name', 'role', 'phone', 'salary_amount']
                updates = []
                values = []
                for f in fields:
                    if f in body:
                        updates.append(f"{f} = ?")
                        values.append(body[f])
                if updates:
                    values.append(staff_id)
                    cursor.execute(f"UPDATE staff SET {', '.join(updates)} WHERE id = ?", values)
                    conn.commit()
                conn.close()
                return self.send_json({"success": True, "message": "Staff member updated"})

            else:
                conn.close()
                return self.send_json({"error": "Endpoint not found"}, 404)
        except Exception as e:
            conn.close()
            return self.send_json({"error": str(e)}, 500)

    def handle_campus_put(self, path, body):
        if not self.require_campus_session():
            return
        conn = get_connection()
        try:
            if path.startswith('/api/campus/clubs/'):
                club_id = int(path.rsplit('/', 1)[-1])
                fields = {
                    'clubName': 'name',
                    'category': 'category',
                    'facultyCoordinator': 'faculty_coordinator',
                    'maximumMembers': 'maximum_members',
                    'description': 'description',
                }
                updates = []
                values = []
                for source, target in fields.items():
                    if source in body:
                        value = body[source]
                        if target == 'maximum_members':
                            value = int(value)
                            if value < 1:
                                raise ValueError
                        updates.append(f'{target} = ?')
                        values.append(value)
                if updates:
                    values.append(club_id)
                    cursor = conn.execute(f"UPDATE clubs SET {', '.join(updates)} WHERE id = ?", values)
                    if cursor.rowcount == 0:
                        conn.close()
                        return self.send_json({"error": "Club not found"}, 404)
                    conn.commit()
                conn.close()
                return self.send_json({"success": True})
            if path.startswith('/api/campus/students/'):
                student_id = int(path.rsplit('/', 1)[-1])
                updates = []
                values = []
                for source, target in (('studentName', 'name'), ('course', 'course'), ('yearOfStudy', 'year_of_study')):
                    if source in body:
                        updates.append(f'{target} = ?')
                        values.append(int(body[source]) if target == 'year_of_study' else str(body[source]).strip())
                if updates:
                    values.append(student_id)
                    conn.execute(f"UPDATE students SET {', '.join(updates)} WHERE id = ? AND email IS NOT NULL", values)
                    conn.commit()
                conn.close()
                return self.send_json({"success": True})
            conn.close()
            return self.send_json({"error": "Endpoint not found"}, 404)
        except (TypeError, ValueError):
            conn.rollback()
            conn.close()
            return self.send_json({"error": "Invalid campus update"}, 400)

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith('/api/campus/'):
            return self.handle_campus_delete(path)

        conn = get_connection()
        cursor = conn.cursor()

        try:
            if path.startswith('/api/expenses/'):
                expense_id = int(path.split('/')[-1])
                cursor.execute("DELETE FROM expenses WHERE id = ?", (expense_id,))
                conn.commit()
                conn.close()
                return self.send_json({"success": True, "message": "Expense deleted"})

            elif path.startswith('/api/students/'):
                student_id = int(path.split('/')[-1])
                cursor.execute("DELETE FROM students WHERE id = ?", (student_id,))
                conn.commit()
                conn.close()
                return self.send_json({"success": True, "message": "Student record deleted"})

            elif path.startswith('/api/staff/'):
                staff_id = int(path.split('/')[-1])
                cursor.execute("UPDATE staff SET status = 'inactive' WHERE id = ?", (staff_id,))
                conn.commit()
                conn.close()
                return self.send_json({"success": True, "message": "Staff deactivated"})

            else:
                conn.close()
                return self.send_json({"error": "Endpoint not found"}, 404)
        except Exception as e:
            conn.close()
            return self.send_json({"error": str(e)}, 500)

    def handle_campus_delete(self, path):
        if not self.require_campus_session():
            return
        conn = get_connection()
        try:
            if path.startswith('/api/campus/clubs/'):
                club_id = int(path.rsplit('/', 1)[-1])
                if conn.execute("SELECT 1 FROM student_club WHERE club_id = ?", (club_id,)).fetchone():
                    conn.close()
                    return self.send_json({"error": "Club cannot be deleted while students are members"}, 409)
                cursor = conn.execute("DELETE FROM clubs WHERE id = ?", (club_id,))
                conn.commit()
                conn.close()
                return self.send_json({"success": True} if cursor.rowcount else {"error": "Club not found"}, 200 if cursor.rowcount else 404)
            if path.startswith('/api/campus/students/'):
                student_id = int(path.rsplit('/', 1)[-1])
                cursor = conn.execute("DELETE FROM students WHERE id = ? AND email IS NOT NULL", (student_id,))
                conn.commit()
                conn.close()
                return self.send_json({"success": True} if cursor.rowcount else {"error": "Student not found"}, 200 if cursor.rowcount else 404)
            conn.close()
            return self.send_json({"error": "Endpoint not found"}, 404)
        except ValueError:
            conn.rollback()
            conn.close()
            return self.send_json({"error": "Invalid campus identifier"}, 400)

def run_server(port=8080):
    init_db()
    server_address = ('', port)
    httpd = ThreadedHTTPServer(server_address, LibraryRequestHandler)
    print(f"✨ Campus Club Membership Management System server started on port {port}")
    print(f"👉 Open in browser: http://localhost:{port}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        httpd.server_close()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    run_server(port)
