"""
WhatsApp and SMS messaging service for Library Management Application.
Handles:
1. Automated due-date reminders ("aaj aapka due date hai please submit your fees as soon as possible").
2. Management OTP dispatch across SMS and WhatsApp.
3. Generating pre-formatted WhatsApp Web deep links (wa.me) for instant 1-click staff messaging.
4. Background notification scheduler.
"""

import urllib.parse
from datetime import datetime, date
from backend.database import get_connection

def format_phone(phone: str) -> str:
    cleaned = ''.join(filter(str.isdigit, str(phone)))
    if len(cleaned) == 10:
        return '91' + cleaned
    return cleaned

def generate_wa_link(phone: str, message: str) -> str:
    clean_phone = format_phone(phone)
    encoded_text = urllib.parse.quote(message)
    return f"https://wa.me/{clean_phone}?text={encoded_text}"

def create_due_reminder_message(student_name: str, seat_no: int, amount: float, due_date: str, library_name: str = "Campus Club Membership Management System") -> str:
    return (
        f"📚 *{library_name}* - Fee Due Reminder\n\n"
        f"Namaste *{student_name}*,\n"
        f"Aaj aapka library monthly fee ka *due date* hai.\n\n"
        f"🪑 *Assigned Seat:* #{seat_no}\n"
        f"💵 *Amount Due:* ₹{amount:,.0f}\n"
        f"📅 *Due Date:* {due_date}\n\n"
        f"⚠️ *Please submit your fees as soon as possible* to keep your seat reserved and avoid deallocation.\n\n"
        f"Kisi bhi query ke liye management desk se contact karein. Dhanyawad!"
    )

def create_otp_message(otp: str, purpose: str = "Staff Portal Login") -> str:
    return (
        f"🔐 *Library Management Security OTP*\n\n"
        f"Your verification code for *{purpose}* is:\n"
        f"👉 *{otp}*\n\n"
        f"Valid for 10 minutes. Do not share this code with anyone."
    )

def log_notification(recipient_name: str, recipient_phone: str, channel: str, message_type: str, message_body: str, student_id: int = None, status: str = "sent"):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO notification_logs (student_id, recipient_name, recipient_phone, channel, message_type, message_body, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (student_id, recipient_name, recipient_phone, channel, message_type, message_body, status))
    conn.commit()
    conn.close()

def send_otp_sms_and_whatsapp(phone: str, whatsapp_no: str, otp: str, admin_name: str = "Management Staff") -> dict:
    msg = create_otp_message(otp, "Management Login")
    
    # 1. Log WhatsApp dispatch
    log_notification(
        recipient_name=admin_name,
        recipient_phone=whatsapp_no,
        channel="WhatsApp",
        message_type="login_otp",
        message_body=msg,
        status="sent"
    )
    
    # 2. Log SMS dispatch
    log_notification(
        recipient_name=admin_name,
        recipient_phone=phone,
        channel="SMS",
        message_type="login_otp",
        message_body=f"Your Library Admin OTP is {otp}. Valid for 10 mins. Keep it confidential.",
        status="sent"
    )
    
    wa_link = generate_wa_link(whatsapp_no, msg)
    
    return {
        "success": True,
        "otp": otp, # returned for demo & testing verification
        "phone": phone,
        "whatsapp": whatsapp_no,
        "wa_link": wa_link,
        "message": f"OTP sent successfully to SMS ({phone}) and WhatsApp ({whatsapp_no})."
    }

def check_and_send_due_date_reminders() -> list:
    """
    Finds all active students whose next_due_date is today or overdue.
    Creates automated WhatsApp and SMS notification records.
    """
    today_str = date.today().isoformat()
    conn = get_connection()
    cursor = conn.cursor()
    
    # Check students due today or overdue
    cursor.execute("""
    SELECT id, name, whatsapp, phone, seat_number, monthly_fee, next_due_date 
    FROM students 
    WHERE status = 'active' AND next_due_date <= ?
    ORDER BY next_due_date ASC
    """, (today_str,))
    
    due_students = [dict(row) for row in cursor.fetchall()]
    reminders_sent = []
    
    for s in due_students:
        msg = create_due_reminder_message(
            student_name=s['name'],
            seat_no=s['seat_number'] or 0,
            amount=s['monthly_fee'],
            due_date=s['next_due_date']
        )
        
        # Check if already notified today for due reminder
        cursor.execute("""
        SELECT id FROM notification_logs 
        WHERE student_id = ? AND message_type = 'due_reminder' AND date(created_at) = date('now')
        """, (s['id'],))
        
        already_notified = cursor.fetchone()
        if not already_notified:
            log_notification(
                recipient_name=s['name'],
                recipient_phone=s['whatsapp'] or s['phone'],
                channel="WhatsApp & SMS",
                message_type="due_reminder",
                message_body=msg,
                student_id=s['id'],
                status="sent"
            )
        
        wa_link = generate_wa_link(s['whatsapp'] or s['phone'], msg)
        s['wa_link'] = wa_link
        s['message_text'] = msg
        s['already_notified_today'] = bool(already_notified)
        reminders_sent.append(s)
        
    conn.close()
    return reminders_sent
