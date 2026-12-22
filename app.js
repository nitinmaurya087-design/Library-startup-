/**
 * Campus Club Membership Management System - Netlify-Ready Universal Frontend
 * Seamlessly works on Netlify Drop (localStorage Database) & Python Backend!
 */

// Initialize Database Seed for Netlify Drop
function initLocalStorageDB() {
  if (localStorage.getItem('studyvibe_db_initialized')) return;

  const today = new Date();
  const curMonth = today.getMonth() + 1;
  const curYear = today.getFullYear();
  const todayStr = today.toISOString().split('T')[0];

  const dueTodayStr = todayStr;
  const overdueDate = new Date(today);
  overdueDate.setDate(today.getDate() - 3);
  const overdueStr = overdueDate.toISOString().split('T')[0];

  const dueSoonDate = new Date(today);
  dueSoonDate.setDate(today.getDate() + 5);
  const dueSoonStr = dueSoonDate.toISOString().split('T')[0];

  const dueLaterDate = new Date(today);
  dueLaterDate.setDate(today.getDate() + 20);
  const dueLaterStr = dueLaterDate.toISOString().split('T')[0];

  // 1. Initial Active Students (60 seats total)
  const students = [
    { id: 1, name: 'Aarav Patel', whatsapp: '9876500001', phone: '9876500001', seat_number: 1, shift: 'Full Day', monthly_fee: 900, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueTodayStr, joining_date: '2024-01-10', status: 'active', notes: 'Locker #4' },
    { id: 2, name: 'Priya Sharma', whatsapp: '9876500002', phone: '9876500002', seat_number: 2, shift: 'Morning (6 AM - 2 PM)', monthly_fee: 600, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueSoonStr, joining_date: '2024-02-15', status: 'active', notes: '' },
    { id: 3, name: 'Rohan Verma', whatsapp: '9876500003', phone: '9876500003', seat_number: 3, shift: 'Evening (2 PM - 10 PM)', monthly_fee: 650, security_fee_paid: 1, security_fee_amount: 500, next_due_date: overdueStr, joining_date: '2023-11-01', status: 'active', notes: 'Preparing for UPSC' },
    { id: 4, name: 'Ananya Iyer', whatsapp: '9876500004', phone: '9876500004', seat_number: 5, shift: 'Full Day', monthly_fee: 900, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueTodayStr, joining_date: '2024-03-01', status: 'active', notes: '' },
    { id: 5, name: 'Deepak Kumar', whatsapp: '9876500005', phone: '9876500005', seat_number: 6, shift: 'Full Day', monthly_fee: 850, security_fee_paid: 0, security_fee_amount: 0, next_due_date: overdueStr, joining_date: '2024-02-20', status: 'active', notes: '' },
    { id: 6, name: 'Neha Gupta', whatsapp: '9876500006', phone: '9876500006', seat_number: 7, shift: 'Morning (6 AM - 2 PM)', monthly_fee: 600, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueLaterStr, joining_date: '2023-10-15', status: 'active', notes: '' },
    { id: 7, name: 'Kabir Singh', whatsapp: '9876500007', phone: '9876500007', seat_number: 9, shift: 'Full Day', monthly_fee: 900, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueLaterStr, joining_date: '2024-03-10', status: 'active', notes: '' },
    { id: 8, name: 'Simran Kaur', whatsapp: '9876500008', phone: '9876500008', seat_number: 12, shift: 'Evening (2 PM - 10 PM)', monthly_fee: 650, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueTodayStr, joining_date: '2024-01-25', status: 'active', notes: '' },
    { id: 9, name: 'Aditya Joshi', whatsapp: '9876500009', phone: '9876500009', seat_number: 14, shift: 'Full Day', monthly_fee: 950, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueSoonStr, joining_date: '2024-02-01', status: 'active', notes: '' },
    { id: 10, name: 'Kavya Nair', whatsapp: '9876500010', phone: '9876500010', seat_number: 15, shift: 'Morning (6 AM - 2 PM)', monthly_fee: 600, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueLaterStr, joining_date: '2024-02-18', status: 'active', notes: '' },
    { id: 11, name: 'Manish Meena', whatsapp: '9876500011', phone: '9876500011', seat_number: 18, shift: 'Full Day', monthly_fee: 900, security_fee_paid: 0, security_fee_amount: 0, next_due_date: overdueStr, joining_date: '2023-12-05', status: 'active', notes: '' },
    { id: 12, name: 'Pooja Yadav', whatsapp: '9876500012', phone: '9876500012', seat_number: 20, shift: 'Full Day', monthly_fee: 900, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueSoonStr, joining_date: '2024-03-12', status: 'active', notes: '' },
    { id: 13, name: 'Sneha Reddy', whatsapp: '9876500014', phone: '9876500014', seat_number: 25, shift: 'Full Day', monthly_fee: 900, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueTodayStr, joining_date: '2024-02-05', status: 'active', notes: '' },
    { id: 14, name: 'Vikas Pandey', whatsapp: '9876500015', phone: '9876500015', seat_number: 28, shift: 'Morning (6 AM - 2 PM)', monthly_fee: 600, security_fee_paid: 1, security_fee_amount: 500, next_due_date: overdueStr, joining_date: '2023-11-20', status: 'active', notes: '' },
    { id: 15, name: 'Tanvi Shah', whatsapp: '9876500016', phone: '9876500016', seat_number: 30, shift: 'Full Day', monthly_fee: 950, security_fee_paid: 1, security_fee_amount: 500, next_due_date: dueLaterStr, joining_date: '2024-03-25', status: 'active', notes: '' }
  ];

  // 2. Initial Payments
  const payments = [];
  students.forEach((s, idx) => {
    payments.push({
      id: idx + 1,
      student_id: s.id,
      amount: s.monthly_fee,
      payment_date: todayStr,
      for_month: curMonth,
      for_year: curYear,
      payment_mode: 'UPI',
      receipt_number: `REC-${s.id}-001`,
      remarks: 'Monthly Seat Fee'
    });
  });

  // 3. Past / Left Students (History Section at the bottom)
  const historyStudents = [
    { id: 101, name: 'Karan Malhotra', whatsapp: '9876599901', phone: '9876599901', seat_number: null, shift: 'Full Day', monthly_fee: 900, security_fee_paid: 1, security_fee_amount: 500, joining_date: '2023-09-01', status: 'left', left_date: '2024-03-10', left_reason: 'Cleared UPSC Prelims & relocated to Delhi', notes: '₹500 security deposit refunded via UPI', total_paid_lifetime: 5400 },
    { id: 102, name: 'Divya Agarwal', whatsapp: '9876599902', phone: '9876599902', seat_number: null, shift: 'Evening (2 PM - 10 PM)', monthly_fee: 650, security_fee_paid: 1, security_fee_amount: 500, joining_date: '2023-11-15', status: 'left', left_date: '2024-02-28', left_reason: 'Completed CA Final Exam prep', notes: 'All dues settled amicably', total_paid_lifetime: 2600 },
    { id: 103, name: 'Mohit Bansal', whatsapp: '9876599903', phone: '9876599903', seat_number: null, shift: 'Morning (6 AM - 2 PM)', monthly_fee: 600, security_fee_paid: 0, security_fee_amount: 0, joining_date: '2023-10-01', status: 'left', left_date: '2024-01-25', left_reason: 'Shifted back to hometown', notes: 'No pending dues', total_paid_lifetime: 2400 },
    { id: 104, name: 'Shweta Mishra', whatsapp: '9876599904', phone: '9876599904', seat_number: null, shift: 'Full Day', monthly_fee: 900, security_fee_paid: 1, security_fee_amount: 500, joining_date: '2023-12-01', status: 'left', left_date: '2024-04-12', left_reason: 'Joined software job at TCS', notes: 'Deposit adjusted with final dues', total_paid_lifetime: 3600 }
  ];

  // 4. Staff Directory
  const staff = [
    { id: 1, name: 'Rajesh Kumar', role: 'Chief Librarian', phone: '9822334455', salary_amount: 18000, joining_date: '2023-01-15', status: 'active' },
    { id: 2, name: 'Anita Saxena', role: 'Assistant Librarian & Ops', phone: '9833445566', salary_amount: 14000, joining_date: '2023-06-01', status: 'active' },
    { id: 3, name: 'Ramu Yadav', role: 'Facility & Cleanliness Incharge', phone: '9844556677', salary_amount: 9500, joining_date: '2023-02-10', status: 'active' },
    { id: 4, name: 'Suresh Singh', role: 'Night Security Guard', phone: '9855667788', salary_amount: 11000, joining_date: '2023-04-20', status: 'active' }
  ];

  // 5. Staff Payroll
  const payroll = [
    { id: 1, staff_id: 1, month: curMonth, year: curYear, amount_paid: 18000, payment_date: `${curYear}-${String(curMonth).padStart(2,'0')}-01`, status: 'Paid', payment_mode: 'Bank Transfer' },
    { id: 2, staff_id: 2, month: curMonth, year: curYear, amount_paid: 14000, payment_date: `${curYear}-${String(curMonth).padStart(2,'0')}-01`, status: 'Paid', payment_mode: 'Bank Transfer' },
    { id: 3, staff_id: 3, month: curMonth, year: curYear, amount_paid: 9500, payment_date: `${curYear}-${String(curMonth).padStart(2,'0')}-01`, status: 'Paid', payment_mode: 'Cash' },
    { id: 4, staff_id: 4, month: curMonth, year: curYear, amount_paid: 0, payment_date: null, status: 'Pending', payment_mode: 'Bank Transfer' }
  ];

  // 6. Expenses & Utilities (WiFi, Water, Electricity, Rent, Subscriptions, Inventory)
  const expenses = [
    { id: 1, category: 'Rent', title: 'Library Commercial Hall Rent', amount: 28000, month: curMonth, year: curYear, expense_date: `${curYear}-${String(curMonth).padStart(2,'0')}-02`, paid_to: 'Sunil Landlord', payment_mode: 'Bank Transfer' },
    { id: 2, category: 'Electricity', title: 'Commercial AC & Light Power Bill', amount: 8450, month: curMonth, year: curYear, expense_date: `${curYear}-${String(curMonth).padStart(2,'0')}-05`, paid_to: 'Electricity Board', payment_mode: 'UPI' },
    { id: 3, category: 'WiFi', title: 'Dual 300 Mbps Leased Fiber Line', amount: 2399, month: curMonth, year: curYear, expense_date: `${curYear}-${String(curMonth).padStart(2,'0')}-03`, paid_to: 'Airtel Broadband', payment_mode: 'UPI' },
    { id: 4, category: 'Water', title: 'RO Water Chiller Supply & Cans', amount: 1200, month: curMonth, year: curYear, expense_date: `${curYear}-${String(curMonth).padStart(2,'0')}-07`, paid_to: 'PureDrop Water', payment_mode: 'Cash' },
    { id: 5, category: 'Subscriptions', title: 'Newspapers & Monthly Magazines', amount: 1150, month: curMonth, year: curYear, expense_date: `${curYear}-${String(curMonth).padStart(2,'0')}-01`, paid_to: 'City News Agency', payment_mode: 'UPI' },
    { id: 6, category: 'Inventory', title: 'Desk sanitizers, tissue rolls & bulbs', amount: 1850, month: curMonth, year: curYear, expense_date: `${curYear}-${String(curMonth).padStart(2,'0')}-04`, paid_to: 'Apex Mart', payment_mode: 'UPI' }
  ];

  // 7. Notification Logs
  const notifLogs = [
    { id: 1, recipient_name: 'Aarav Patel', recipient_phone: '9876500001', channel: 'WhatsApp & SMS', message_type: 'due_reminder', message_body: 'Namaste Aarav Patel, Aaj aapka library monthly fee ka due date hai (Seat #1). Please submit your fees as soon as possible.', created_at: todayStr + ' 09:30:00' },
    { id: 2, recipient_name: 'Simran Kaur', recipient_phone: '9876500008', channel: 'WhatsApp & SMS', message_type: 'due_reminder', message_body: 'Namaste Simran Kaur, Aaj aapka library monthly fee ka due date hai (Seat #12). Please submit your fees as soon as possible.', created_at: todayStr + ' 09:31:00' }
  ];

  localStorage.setItem('studyvibe_students', JSON.stringify(students));
  localStorage.setItem('studyvibe_history', JSON.stringify(historyStudents));
  localStorage.setItem('studyvibe_payments', JSON.stringify(payments));
  localStorage.setItem('studyvibe_staff', JSON.stringify(staff));
  localStorage.setItem('studyvibe_payroll', JSON.stringify(payroll));
  localStorage.setItem('studyvibe_expenses', JSON.stringify(expenses));
  localStorage.setItem('studyvibe_logs', JSON.stringify(notifLogs));
  localStorage.setItem('studyvibe_total_seats', '60');
  // Seed Initial Audit Activity Log
  const initialAuditLogs = [
    {
      id: 1,
      action: 'REGISTER',
      student_name: 'Aarav Patel',
      seat_number: 1,
      details: 'Initial registration assigned to Seat #1 (Full Day, ₹900/mo)',
      performed_by: 'Head Admin',
      timestamp: todayStr + ' 10:15:20'
    },
    {
      id: 2,
      action: 'EDIT',
      student_name: 'Priya Sharma',
      seat_number: 2,
      details: 'Shift updated: Evening ➔ Morning (6 AM - 2 PM) | Monthly fee adjusted to ₹600',
      performed_by: 'Vikram Sharma (Manager)',
      timestamp: todayStr + ' 11:30:45'
    },
    {
      id: 3,
      action: 'LEFT',
      student_name: 'Karan Malhotra',
      seat_number: null,
      details: 'Marked as Left (Exited Seat #4). Reason: Cleared UPSC Prelims & relocated to Delhi. Security deposit refunded.',
      performed_by: 'Head Admin',
      timestamp: todayStr + ' 14:05:12'
    }
  ];
  localStorage.setItem('studyvibe_audit_logs', JSON.stringify(initialAuditLogs));

  localStorage.setItem('studyvibe_db_initialized', 'true');
}

// Global App State
let currentUser = null;
let currentTab = 'seats';
let currentSeatFilter = 'all';
let isLocalMode = true; // Auto-active for Netlify Drop!

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast-msg px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 ${
    type === 'success' ? 'bg-emerald-600 text-white border-emerald-500' :
    type === 'error' ? 'bg-rose-600 text-white border-rose-500' :
    'bg-indigo-600 text-white border-indigo-500'
  }`;
  const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-triangle' : 'info';
  toast.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
  container.appendChild(toast);
  refreshIcons();

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// =========================================================
// AUTHENTICATION & MULTI-CHANNEL OTP (SMS & WHATSAPP)
// =========================================================

function checkAuthSession() {
  const saved = localStorage.getItem('studyvibe_admin');
  if (saved) {
    try {
      currentUser = JSON.parse(saved);
      updateAdminNav();
      document.getElementById('auth-modal').classList.add('hidden');
      initDashboard();
      return;
    } catch (e) {
      localStorage.removeItem('studyvibe_admin');
    }
  }
  document.getElementById('auth-modal').classList.remove('hidden');
}

function updateAdminNav() {
  if (currentUser) {
    document.getElementById('nav-admin-name').textContent = currentUser.name || 'Staff Admin';
    document.getElementById('nav-admin-role').textContent = currentUser.role || 'Management';
  }
}

function switchAuthTab(tab) {
  const btnOtp = document.getElementById('tab-btn-otp');
  const btnPwd = document.getElementById('tab-btn-pwd');
  const btnSignup = document.getElementById('tab-btn-signup');
  const tabOtp = document.getElementById('auth-tab-otp');
  const tabPwd = document.getElementById('auth-tab-pwd');
  const tabSignup = document.getElementById('auth-tab-signup');

  // Reset all
  [btnOtp, btnPwd, btnSignup].forEach(b => {
    if (b) b.className = 'flex-1 py-3 text-center text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1 text-xs font-semibold';
  });
  if (tabOtp) tabOtp.classList.add('hidden');
  if (tabPwd) tabPwd.classList.add('hidden');
  if (tabSignup) tabSignup.classList.add('hidden');

  if (tab === 'otp') {
    btnOtp.className = 'flex-1 py-3 text-center text-indigo-600 border-b-2 border-indigo-600 font-bold flex items-center justify-center gap-1 text-xs';
    if (tabOtp) tabOtp.classList.remove('hidden');
  } else if (tab === 'pwd') {
    btnPwd.className = 'flex-1 py-3 text-center text-indigo-600 border-b-2 border-indigo-600 font-bold flex items-center justify-center gap-1 text-xs';
    if (tabPwd) tabPwd.classList.remove('hidden');
  } else if (tab === 'signup') {
    btnSignup.className = 'flex-1 py-3 text-center text-emerald-600 border-b-2 border-emerald-600 font-bold flex items-center justify-center gap-1 text-xs';
    if (tabSignup) tabSignup.classList.remove('hidden');
  }
  refreshIcons();
}

// Sign Up via Email & OTP Verification
function requestSignupEmailOTP() {
  const name = document.getElementById('signup-name')?.value.trim();
  const role = document.getElementById('signup-role')?.value;
  const phone = document.getElementById('signup-phone')?.value.trim() || '9876543210';
  const email = document.getElementById('signup-email')?.value.trim();
  const password = document.getElementById('signup-password')?.value.trim();

  if (!name || !email || !password) {
    showToast('Please fill in Name, Email, and Password', 'error');
    return;
  }

  // Generate 6-digit email verification OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const pendingUser = { name, role, phone, email, password, otp };
  sessionStorage.setItem('pending_signup_user', JSON.stringify(pendingUser));

  // Log simulation notification
  addNotificationLog(name, email, 'Email', 'email_verification_otp', );

  // Transition to step 2
  document.getElementById('signup-step-1').classList.add('hidden');
  document.getElementById('signup-step-2').classList.remove('hidden');
  document.getElementById('signup-email-display').textContent = email;
  document.getElementById('signup-otp-preview').textContent = otp;
  document.getElementById('signup-otp-input').value = otp; // Pre-filled for effortless testing

  showToast();
  refreshIcons();
}

function backToSignupStep1() {
  document.getElementById('signup-step-2').classList.add('hidden');
  document.getElementById('signup-step-1').classList.remove('hidden');
}

function verifySignupEmailOTP() {
  const enteredOtp = document.getElementById('signup-otp-input')?.value.trim();
  const pendingData = sessionStorage.getItem('pending_signup_user');

  if (!pendingData) {
    showToast('Session expired. Please request OTP again.', 'error');
    backToSignupStep1();
    return;
  }

  const user = JSON.parse(pendingData);
  if (enteredOtp !== user.otp) {
    showToast('Invalid Email OTP code. Please enter the correct code.', 'error');
    return;
  }

  // Create new registered admin
  currentUser = {
    id: Date.now(),
    name: user.name,
    role: user.role,
    email: user.email,
    phone: user.phone,
    whatsapp: user.phone
  };

  // Persist admin session
  localStorage.setItem('studyvibe_admin', JSON.stringify(currentUser));

  // Save to registered staff list if present
  const staffList = getStaff();
  if (!staffList.some(s => s.phone === user.phone)) {
    staffList.push({
      id: Date.now(),
      name: user.name,
      role: user.role,
      phone: user.phone,
      salary_amount: 15000,
      joining_date: new Date().toISOString().split('T')[0],
      status: 'active'
    });
    saveStaff(staffList);
  }

  document.getElementById('auth-modal').classList.add('hidden');
  updateAdminNav();
  showToast();
  initDashboard();
}

function requestLoginOTP() {
  const phone = document.getElementById('login-phone').value.trim();
  if (!phone) {
    showToast('Please enter your Phone or WhatsApp number', 'error');
    return;
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  sessionStorage.setItem('temp_login_otp', otp);
  sessionStorage.setItem('temp_login_phone', phone);

  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  const waMsg = encodeURIComponent(`🔐 *Library Management Security OTP*\nYour verification code is: *${otp}*\nValid for 10 mins.`);
  const waLink = `https://wa.me/91${cleanPhone}?text=${waMsg}`;

  // Log to notifications
  addNotificationLog('Staff Admin', phone, 'WhatsApp & SMS', 'login_otp', `Admin Login OTP: ${otp}`);

  document.getElementById('otp-step-1').classList.add('hidden');
  document.getElementById('otp-step-2').classList.remove('hidden');
  document.getElementById('otp-target-display').textContent = `SMS & WhatsApp: +91 ${phone}`;
  document.getElementById('otp-code-preview').textContent = otp;
  document.getElementById('otp-wa-link').href = waLink;
  document.getElementById('login-otp-code').value = otp; // Pre-filled for convenience!

  showToast(`OTP dispatched to SMS & WhatsApp! (Code: ${otp})`);
  refreshIcons();
}

function backToOtpStep1() {
  document.getElementById('otp-step-2').classList.add('hidden');
  document.getElementById('otp-step-1').classList.remove('hidden');
}

function verifyLoginOTP() {
  const entered = document.getElementById('login-otp-code').value.trim();
  const actual = sessionStorage.getItem('temp_login_otp');
  const phone = sessionStorage.getItem('temp_login_phone') || '9876543210';

  if (!entered || entered !== actual) {
    showToast('Invalid or incorrect OTP. Please try again.', 'error');
    return;
  }

  currentUser = {
    id: 1,
    name: 'Staff Admin',
    role: 'Super Admin',
    phone: phone,
    whatsapp: phone
  };
  localStorage.setItem('studyvibe_admin', JSON.stringify(currentUser));
  document.getElementById('auth-modal').classList.add('hidden');
  updateAdminNav();
  showToast(`Verified! Welcome to Library Management Dashboard`);
  initDashboard();
}

function loginWithPassword() {
  const idVal = document.getElementById('login-email').value.trim();
  const pwd = document.getElementById('login-password').value.trim();

  if (!idVal || !pwd) {
    showToast('Enter your login details', 'error');
    return;
  }

  if (pwd === 'admin123') {
    currentUser = {
      id: 1,
      name: 'Vikram Sharma (Manager)',
      role: 'Super Admin',
      phone: '9876543210',
      whatsapp: '9876543210'
    };
    localStorage.setItem('studyvibe_admin', JSON.stringify(currentUser));
    document.getElementById('auth-modal').classList.add('hidden');
    updateAdminNav();
    showToast(`Welcome back, ${currentUser.name}!`);
    initDashboard();
  } else {
    showToast('Invalid password. Default demo password is "admin123"', 'error');
  }
}

function logoutAdmin() {
  if (confirm('Are you sure you want to log out?')) {
    localStorage.removeItem('studyvibe_admin');
    currentUser = null;
    document.getElementById('auth-modal').classList.remove('hidden');
    backToOtpStep1();
    showToast('Logged out');
  }
}

// =========================================================
// DASHBOARD NAVIGATION & INITIALIZATION
// =========================================================

function initDashboard() {
  const now = new Date();
  const curMonth = (now.getMonth() + 1).toString();
  const curYear = now.getFullYear().toString();

  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
  setVal('staff-month-select', curMonth);
  setVal('staff-year-select', curYear);
  setVal('expense-month-select', curMonth);
  setVal('expense-year-select', curYear);

  const todayStr = now.toISOString().split('T')[0];
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()).toISOString().split('T')[0];
  setVal('reg-due-date', nextMonth);
  setVal('exp-date-input', todayStr);
  setVal('staff-joining-date', todayStr);
  setVal('left-date-input', todayStr);

  loadDashboardSummary();
  loadSeats();
  loadStudents();
  loadStaffPayroll();
  loadExpensesAndSummary();
  loadDueReminders();
  loadHistoryStudents();
  loadAuditLogs();
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.section-content').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.nav-tab').forEach(el => {
    el.classList.remove('active-tab', 'bg-indigo-50', 'text-indigo-700', 'font-bold');
    el.classList.add('text-slate-600');
  });

  const sec = document.getElementById(`section-${tab}`);
  const nav = document.getElementById(`nav-tab-${tab}`);
  if (sec) sec.classList.remove('hidden');
  if (nav) {
    nav.classList.add('active-tab', 'bg-indigo-50', 'text-indigo-700', 'font-bold');
    nav.classList.remove('text-slate-600');
  }

  if (tab === 'seats') loadSeats();
  if (tab === 'students') loadStudents();
  if (tab === 'staff') loadStaffPayroll();
  if (tab === 'expenses') loadExpensesAndSummary();
  if (tab === 'reminders') loadDueReminders();

  refreshIcons();
}

function scrollToHistorySection() {
  const el = document.getElementById('section-history-bottom');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
    loadHistoryStudents();
  loadAuditLogs();
  }
}

// =========================================================
// DATA STORAGE REPOSITORIES (localStorage DB Engine)
// =========================================================

function getStudents() {
  return JSON.parse(localStorage.getItem('studyvibe_students') || '[]');
}
function saveStudents(data) {
  localStorage.setItem('studyvibe_students', JSON.stringify(data));
}
function getHistory() {
  return JSON.parse(localStorage.getItem('studyvibe_history') || '[]');
}
function saveHistory(data) {
  localStorage.setItem('studyvibe_history', JSON.stringify(data));
}
function getPayments() {
  return JSON.parse(localStorage.getItem('studyvibe_payments') || '[]');
}
function savePayments(data) {
  localStorage.setItem('studyvibe_payments', JSON.stringify(data));
}
function getStaff() {
  return JSON.parse(localStorage.getItem('studyvibe_staff') || '[]');
}
function saveStaff(data) {
  localStorage.setItem('studyvibe_staff', JSON.stringify(data));
}
function getPayroll() {
  return JSON.parse(localStorage.getItem('studyvibe_payroll') || '[]');
}
function savePayroll(data) {
  localStorage.setItem('studyvibe_payroll', JSON.stringify(data));
}
function getExpenses() {
  return JSON.parse(localStorage.getItem('studyvibe_expenses') || '[]');
}
function saveExpenses(data) {
  localStorage.setItem('studyvibe_expenses', JSON.stringify(data));
}
function getLogs() {
  return JSON.parse(localStorage.getItem('studyvibe_logs') || '[]');
}
function addNotificationLog(name, phone, channel, type, body) {
  const logs = getLogs();
  logs.unshift({
    id: Date.now(),
    recipient_name: name,
    recipient_phone: phone,
    channel: channel,
    message_type: type,
    message_body: body,
    created_at: new Date().toISOString().replace('T', ' ').split('.')[0]
  });
  localStorage.setItem('studyvibe_logs', JSON.stringify(logs.slice(0, 50)));
}

// =========================================================
// KPI SUMMARY
// =========================================================

function loadDashboardSummary() {
  const students = getStudents();
  const past = getHistory();
  const payments = getPayments();
  const totalSeats = parseInt(localStorage.getItem('studyvibe_total_seats') || '60');
  const todayStr = new Date().toISOString().split('T')[0];

  const bookedSeats = students.filter(s => s.seat_number).length;
  const availableSeats = Math.max(0, totalSeats - bookedSeats);
  const dueToday = students.filter(s => s.next_due_date === todayStr).length;
  const overdue = students.filter(s => s.next_due_date < todayStr).length;

  const now = new Date();
  const monthRev = payments
    .filter(p => p.for_month === (now.getMonth() + 1) && p.for_year === now.getFullYear())
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  document.getElementById('kpi-total-seats').textContent = totalSeats;
  document.getElementById('kpi-available-seats').textContent = availableSeats;
  document.getElementById('kpi-due-students').textContent = dueToday + overdue;
  document.getElementById('kpi-overdue-count').textContent = overdue;
  document.getElementById('kpi-monthly-rev').textContent = `₹${monthRev.toLocaleString()}`;

  const occRate = Math.round((bookedSeats / totalSeats) * 100) || 0;
  document.getElementById('kpi-occupancy').textContent = `${occRate}%`;

  document.getElementById('stat-avail-badge').textContent = availableSeats;
  document.getElementById('stat-active-badge').textContent = students.length;
  document.getElementById('stat-due-badge').textContent = dueToday + overdue;

  const dueBadge = document.getElementById('badge-due-count');
  if (dueToday + overdue > 0) {
    dueBadge.textContent = dueToday + overdue;
    dueBadge.classList.remove('hidden');
  } else {
    dueBadge.classList.add('hidden');
  }
}

// =========================================================
// SEAT GRID (AVAILABLE SEATS IN DISTINCT GRAY)
// =========================================================

// Filter Seat Grid Mode (All, Only Vacant, Paid, Due, Overdue)
function filterSeatGrid(filterType) {
  currentSeatFilter = filterType;

  const btns = {
    all: document.getElementById('btn-filter-all'),
    vacant: document.getElementById('btn-filter-vacant'),
    paid: document.getElementById('btn-filter-paid'),
    due: document.getElementById('btn-filter-due'),
    overdue: document.getElementById('btn-filter-overdue')
  };

  Object.keys(btns).forEach(key => {
    const btn = btns[key];
    if (btn) {
      if (key === filterType) {
        btn.className = 'seat-filter-btn px-3 py-1.5 rounded-lg bg-white text-indigo-700 shadow-xs font-bold';
      } else {
        btn.className = 'seat-filter-btn px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 font-medium';
      }
    }
  });

  const labelEl = document.getElementById('active-filter-label');
  if (labelEl) {
    const labels = {
      all: 'All 60 Seats',
      vacant: 'Only Vacant Seats (Gray)',
      paid: 'Only Paid Seats',
      due: 'Only Due Today',
      overdue: 'Only Overdue'
    };
    labelEl.textContent = labels[filterType] || 'Filtered View';
  }

  loadSeats();
}

function bookFirstAvailableSeat() {
  const totalSeats = parseInt(localStorage.getItem('studyvibe_total_seats') || '60');
  const students = getStudents();
  const occupiedSet = new Set(students.filter(s => s.seat_number).map(s => s.seat_number));

  for (let i = 1; i <= totalSeats; i++) {
    if (!occupiedSet.has(i)) {
      openRegisterModalWithSeat(i);
      return;
    }
  }
  showToast('All seats are currently full!', 'error');
}

function loadSeats() {
  const container = document.getElementById('seat-grid-container');
  const chipsContainer = document.getElementById('vacant-seats-chips');
  container.innerHTML = '';
  if (chipsContainer) chipsContainer.innerHTML = '';

  const totalSeats = parseInt(localStorage.getItem('studyvibe_total_seats') || '60');
  const students = getStudents();
  const seatMap = {};
  students.forEach(s => {
    if (s.seat_number) seatMap[s.seat_number] = s;
  });

  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Gather all vacant seats for the Dedicated Hub
  const vacantSeatNumbers = [];
  for (let seatNo = 1; seatNo <= totalSeats; seatNo++) {
    if (!seatMap[seatNo]) {
      vacantSeatNumbers.push(seatNo);
    }
  }

  // 2. Populate Dedicated Vacant Seats Hub Chips
  if (chipsContainer) {
    if (vacantSeatNumbers.length === 0) {
      chipsContainer.innerHTML = '<span class="text-xs text-rose-300">No vacant seats available currently. All 60 seats are occupied.</span>';
    } else {
      vacantSeatNumbers.forEach(seatNo => {
        const chip = document.createElement('button');
        chip.className = 'px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-600 hover:border-emerald-400 font-bold text-xs flex items-center gap-1.5 shadow-xs transition hover:scale-105';
        chip.innerHTML = `
          <span class="w-2 h-2 rounded-full bg-slate-400"></span>
          <span>Seat #${seatNo}</span>
          <span class="text-[10px] text-emerald-400 font-extrabold">+Book</span>
        `;
        chip.title = `Click to book Vacant Seat #${seatNo}`;
        chip.onclick = () => openRegisterModalWithSeat(seatNo);
        chipsContainer.appendChild(chip);
      });
    }
  }

  // Update counters
  const vacantBadge = document.getElementById('vacant-seats-counter-badge');
  if (vacantBadge) vacantBadge.textContent = `${vacantSeatNumbers.length} Available`;

  const filterCountVacant = document.getElementById('filter-count-vacant');
  if (filterCountVacant) filterCountVacant.textContent = vacantSeatNumbers.length;

  // 3. Render the Seat Grid based on active filter
  let renderedCount = 0;

  for (let seatNo = 1; seatNo <= totalSeats; seatNo++) {
    const isOccupied = !!seatMap[seatNo];
    const s = seatMap[seatNo];

    let seatCategory = 'vacant';
    if (isOccupied) {
      if (s.next_due_date < todayStr) seatCategory = 'overdue';
      else if (s.next_due_date === todayStr) seatCategory = 'due';
      else seatCategory = 'paid';
    }

    // Apply Filter: Hide seats that do not match the active filter
    if (currentSeatFilter !== 'all') {
      if (currentSeatFilter === 'vacant' && isOccupied) continue;
      if (currentSeatFilter === 'paid' && seatCategory !== 'paid') continue;
      if (currentSeatFilter === 'due' && seatCategory !== 'due') continue;
      if (currentSeatFilter === 'overdue' && seatCategory !== 'overdue') continue;
    }

    renderedCount++;
    const card = document.createElement('div');
    card.className = 'relative p-3 rounded-xl flex flex-col justify-between items-center text-center cursor-pointer transition-all duration-150 h-28 ';

    if (!isOccupied) {
      // AVAILABLE SEAT: DISTINCT GRAY COLOR AS REQUESTED
      card.classList.add('seat-available');
      card.innerHTML = `
        <div class="flex items-center justify-between w-full text-[11px] font-bold text-slate-400">
          <span>Seat</span>
          <span class="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 font-semibold">Vacant</span>
        </div>
        <div class="my-auto">
          <span class="text-2xl font-black text-slate-500">${seatNo}</span>
          <p class="text-[10px] text-slate-400 font-medium">Available (Gray)</p>
        </div>
        <div class="w-full text-[10px] text-indigo-600 font-semibold border-t border-slate-200/60 pt-1">
          + Book Seat
        </div>
      `;
      card.onclick = () => openRegisterModalWithSeat(seatNo);
    } else {
      // OCCUPIED SEATS
      let statusClass = 'seat-paid';
      let statusBadge = '<span class="text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-800 font-bold">Paid</span>';

      if (seatCategory === 'overdue') {
        statusClass = 'seat-overdue';
        statusBadge = '<span class="text-[9px] uppercase px-1.5 py-0.5 rounded bg-rose-200 text-rose-800 font-bold">Overdue</span>';
      } else if (seatCategory === 'due') {
        statusClass = 'seat-due-today';
        statusBadge = '<span class="text-[9px] uppercase px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 font-bold">Due Today</span>';
      }

      card.classList.add(statusClass);
      card.innerHTML = `
        <div class="flex items-center justify-between w-full text-[11px] font-bold">
          <span>Seat</span>
          ${statusBadge}
        </div>
        <div class="my-auto">
          <span class="text-2xl font-black leading-none">${seatNo}</span>
          <p class="text-[11px] font-bold truncate max-w-[85px] mx-auto mt-1" title="${s.name}">${s.name}</p>
        </div>
        <div class="w-full text-[9px] flex items-center justify-between border-t border-current/15 pt-1">
          <span>Due: ${s.next_due_date.split('-').slice(1).join('/')}</span>
          <span class="font-bold">₹${s.monthly_fee}</span>
        </div>
      `;
      card.onclick = () => openStudentLedger(s.id);
    }

    container.appendChild(card);
  }

  if (renderedCount === 0) {
    container.innerHTML = `
      <div class="col-span-full py-12 text-center text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
        <p class="text-sm font-bold text-slate-700">No seats found matching filter: "${currentSeatFilter}"</p>
        <button onclick="filterSeatGrid('all')" class="mt-2 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-lg hover:bg-indigo-100">
          Show All 60 Seats
        </button>
      </div>
    `;
  }

  refreshIcons();
  loadDashboardSummary();
}


function openRegisterModalWithSeat(seatNo) {
  openRegisterModal();
  document.getElementById('reg-seat-input').value = seatNo;
}

// =========================================================
// ACTIVE STUDENTS TABLE
// =========================================================

function loadStudents() {
  const search = document.getElementById('student-search-input')?.value.trim().toLowerCase() || '';
  const filter = document.getElementById('student-fee-filter')?.value || 'all';
  const tbody = document.getElementById('active-students-tbody');

  let list = getStudents();
  const todayStr = new Date().toISOString().split('T')[0];

  list = list.map(s => {
    let feeStatus = 'Paid';
    if (s.next_due_date < todayStr) feeStatus = 'Overdue';
    else if (s.next_due_date === todayStr) feeStatus = 'Due Today';
    return { ...s, feeStatus };
  });

  if (search) {
    list = list.filter(s =>
      s.name.toLowerCase().includes(search) ||
      s.phone.includes(search) ||
      s.whatsapp.includes(search) ||
      String(s.seat_number || '') === search
    );
  }

  if (filter !== 'all') {
    list = list.filter(s => s.feeStatus.toLowerCase() === filter.toLowerCase());
  }

  tbody.innerHTML = '';
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-6 text-slate-400">No active students found matching criteria.</td></tr>`;
    return;
  }

  list.forEach(s => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition border-b border-slate-100';

    let badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (s.feeStatus === 'Overdue') badgeClass = 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse';
    else if (s.feeStatus === 'Due Today') badgeClass = 'bg-amber-100 text-amber-800 border-amber-300';

    const secBadge = s.security_fee_paid 
      ? `<span class="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">₹${s.security_fee_amount} Paid</span>`
      : `<span class="text-slate-500 bg-slate-100 px-2 py-0.5 rounded text-[10px]">Unpaid</span>`;

    tr.innerHTML = `
      <td class="py-3 px-4 font-black text-indigo-700 text-sm">#${s.seat_number || 'N/A'}</td>
      <td class="py-3 px-4">
        <p class="font-bold text-slate-800 text-xs">${s.name}</p>
        <div class="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
          <span class="flex items-center gap-0.5 text-emerald-700 font-semibold"><i data-lucide="message-circle" class="w-3 h-3"></i> +91 ${s.whatsapp}</span>
          <span>• Ph: ${s.phone}</span>
        </div>
      </td>
      <td class="py-3 px-4 text-slate-600 font-medium">${s.shift || 'Full Day'}</td>
      <td class="py-3 px-4 font-bold text-slate-800">₹${s.monthly_fee}</td>
      <td class="py-3 px-4 font-semibold text-slate-700">${s.next_due_date}</td>
      <td class="py-3 px-4">
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}">${s.feeStatus}</span>
      </td>
      <td class="py-3 px-4">${secBadge}</td>
              <td class="py-3 px-4 text-center">
        <div class="flex items-center justify-center gap-1">
          <!-- Edit details -->
          <button onclick="openEditStudentModal(${s.id})" title="Edit Student Details (Galti theek karein)" class="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition">
            <i data-lucide="edit-3" class="w-4 h-4"></i>
          </button>
          <!-- WhatsApp Alert -->
          <button onclick="sendQuickWhatsAppReminder(${s.id})" title="Send WhatsApp Due Alert" class="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition">
            <i data-lucide="message-square" class="w-4 h-4"></i>
          </button>
          <!-- Ledger -->
          <button onclick="openStudentLedger(${s.id})" title="Payment Ledger & Receipts" class="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition">
            <i data-lucide="receipt" class="w-4 h-4"></i>
          </button>
          <!-- Mark as Left -->
          <button onclick="openMarkLeftModal(${s.id}, '${escapeQuote(s.name)}', ${s.seat_number})" title="Mark Student as Left (Archive)" class="p-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition">
            <i data-lucide="user-x" class="w-4 h-4"></i>
          </button>
          <!-- Delete permanently -->
          <button onclick="deleteStudent(${s.id}, '${escapeQuote(s.name)}', ${s.seat_number})" title="Galti se add hua to Delete karein" class="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  refreshIcons();
}

function escapeQuote(str) {
  return (str || '').replace(/'/g, "\\'");
}

// =========================================================
// STUDENT REGISTRATION
// =========================================================

function openRegisterModal() {
  document.getElementById('form-register-student').reset();
  const today = new Date();
  const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate()).toISOString().split('T')[0];
  document.getElementById('reg-due-date').value = nextMonth;
  document.getElementById('modal-register').classList.remove('hidden');
  refreshIcons();
}

function submitStudentRegistration(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);

  const students = getStudents();
  const seatNo = parseInt(formData.get('seat_number'));

  // Validate seat conflict
  if (seatNo) {
    const conflict = students.find(s => s.seat_number === seatNo);
    if (conflict) {
      showToast(`Seat #${seatNo} is already occupied by ${conflict.name}`, 'error');
      return;
    }
  }

  const newStudent = {
    id: Date.now(),
    name: formData.get('name'),
    seat_number: seatNo,
    whatsapp: formData.get('whatsapp'),
    phone: formData.get('phone') || formData.get('whatsapp'),
    shift: formData.get('shift'),
    monthly_fee: parseFloat(formData.get('monthly_fee')),
    next_due_date: formData.get('next_due_date'),
    security_fee_paid: formData.get('security_fee_paid') ? 1 : 0,
    security_fee_amount: parseFloat(formData.get('security_fee_amount') || 0),
    joining_date: new Date().toISOString().split('T')[0],
    status: 'active',
    notes: formData.get('notes')
  };

  students.push(newStudent);
  saveStudents(students);

  // If initial payment made
  const initPay = parseFloat(formData.get('initial_payment_amount') || 0);
  if (initPay > 0) {
    const payments = getPayments();
    payments.push({
      id: Date.now(),
      student_id: newStudent.id,
      amount: initPay,
      payment_date: new Date().toISOString().split('T')[0],
      for_month: new Date().getMonth() + 1,
      for_year: new Date().getFullYear(),
      payment_mode: formData.get('payment_mode') || 'UPI',
      receipt_number: `REC-${newStudent.id}-001`,
      remarks: 'Initial Registration Fee'
    });
    savePayments(payments);
  }

  showToast(`Student ${newStudent.name} registered to Seat #${seatNo}!`);
  closeModal('modal-register');
  loadSeats();
  loadStudents();
  loadDashboardSummary();
}

// =========================================================
// MARK AS LEFT & ARCHIVE TO HISTORY SECTION AT THE BOTTOM
// =========================================================

function openMarkLeftModal(id, name, seat) {
  document.getElementById('left-student-id').value = id;
  document.getElementById('left-student-name').textContent = name;
  document.getElementById('left-student-seat').textContent = seat ? `#${seat}` : 'None';
  document.getElementById('left-date-input').value = new Date().toISOString().split('T')[0];
  document.getElementById('left-reason-input').value = '';
  document.getElementById('left-notes-input').value = 'Security deposit settled. No outstanding dues.';
  document.getElementById('modal-mark-left').classList.remove('hidden');
  refreshIcons();
}

function submitMarkLeft(e) {
  e.preventDefault();
  const id = parseInt(document.getElementById('left-student-id').value);
  const left_date = document.getElementById('left-date-input').value;
  const left_reason = document.getElementById('left-reason-input').value;
  const notes = document.getElementById('left-notes-input').value;

  const students = getStudents();
  const studentIdx = students.findIndex(s => s.id === id);
  if (studentIdx === -1) return;

  const student = students[studentIdx];
  const prevSeat = student.seat_number;

  // Calculate lifetime payments
  const payments = getPayments().filter(p => p.student_id === id);
  const totalPaidLifetime = payments.reduce((sum, p) => sum + p.amount, 0);

  // Remove from active
  students.splice(studentIdx, 1);
  saveStudents(students);

  // Add to History
  const history = getHistory();
  history.unshift({
    ...student,
    seat_number: null,
    status: 'left',
    left_date: left_date,
    left_reason: left_reason,
    notes: `Previously Seat #${prevSeat}. ${notes}`,
    total_paid_lifetime: totalPaidLifetime
  });
  saveHistory(history);

  showToast(`Student marked as left. Seat #${prevSeat} is now free (Gray) and saved in History section below!`);
  closeModal('modal-mark-left');
  loadSeats();
  loadStudents();
  loadHistoryStudents();
  loadAuditLogs();
  loadDashboardSummary();
}

// =========================================================
// PAST STUDENTS / HISTORY SECTION (BOTTOM OF PAGE)
// =========================================================

function loadHistoryStudents() {
  const search = document.getElementById('history-search-input')?.value.trim().toLowerCase() || '';
  const tbody = document.getElementById('history-students-tbody');

  let list = getHistory();
  if (search) {
    list = list.filter(s =>
      s.name.toLowerCase().includes(search) ||
      s.phone.includes(search) ||
      (s.left_reason && s.left_reason.toLowerCase().includes(search))
    );
  }

  document.getElementById('past-students-counter').textContent = `${list.length} Left`;
  tbody.innerHTML = '';

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-6 text-slate-400">No past student history found.</td></tr>`;
    return;
  }

  list.forEach(s => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition border-b border-slate-100';

    const secStatus = s.security_fee_paid 
      ? `<span class="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-semibold border border-emerald-200">₹${s.security_fee_amount} Deposit Handled</span>`
      : `<span class="text-slate-400 text-[10px]">No deposit</span>`;

    tr.innerHTML = `
      <td class="py-3 px-4">
        <p class="font-bold text-slate-800">${s.name}</p>
        <span class="text-[10px] text-slate-400">${s.notes || ''}</span>
      </td>
      <td class="py-3 px-4 text-slate-600 font-medium">+91 ${s.phone || s.whatsapp}</td>
      <td class="py-3 px-4 text-slate-500">${s.joining_date}</td>
      <td class="py-3 px-4 font-bold text-rose-700">${s.left_date || '--'}</td>
      <td class="py-3 px-4 text-slate-700 font-medium max-w-xs">${s.left_reason || 'Seat vacated'}</td>
      <td class="py-3 px-4">${secStatus}</td>
      <td class="py-3 px-4 font-bold text-emerald-700">₹${(s.total_paid_lifetime || 0).toLocaleString()}</td>
      <td class="py-3 px-4 text-center">
        <button onclick="restoreStudentPrompt(${s.id}, '${escapeQuote(s.name)}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold border border-indigo-200 transition flex items-center gap-1 mx-auto">
          <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Re-Admit
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  refreshIcons();
}

function restoreStudentPrompt(id, name) {
  const newSeat = prompt(`Re-admit "${name}" to an available seat number (1-60):`, '');
  if (!newSeat) return;

  const seatNo = parseInt(newSeat);
  const students = getStudents();
  if (students.find(s => s.seat_number === seatNo)) {
    alert(`Seat #${seatNo} is already occupied! Please choose a Gray (Available) seat.`);
    return;
  }

  const history = getHistory();
  const histIdx = history.findIndex(s => s.id === id);
  if (histIdx === -1) return;

  const student = history[histIdx];
  history.splice(histIdx, 1);
  saveHistory(history);

  const nextDue = new Date();
  nextDue.setDate(nextDue.getDate() + 30);

  students.push({
    ...student,
    status: 'active',
    seat_number: seatNo,
    next_due_date: nextDue.toISOString().split('T')[0],
    left_date: null,
    left_reason: null
  });
  saveStudents(students);

  showToast(`Student ${name} successfully restored to Seat #${seatNo}!`);
  loadSeats();
  loadStudents();
  loadHistoryStudents();
  loadAuditLogs();
  loadDashboardSummary();
}

// =========================================================
// STUDENT LEDGER & FEE PAYMENT
// =========================================================

function openStudentLedger(studentId) {
  const students = getStudents();
  const student = students.find(s => s.id === studentId);
  if (!student) return;

  const payments = getPayments().filter(p => p.student_id === studentId);
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

  document.getElementById('pay-student-id').value = student.id;
  document.getElementById('ledger-student-title').textContent = `${student.name} - Ledger & Payments`;
  document.getElementById('ledger-student-subtitle').textContent = `Seat #${student.seat_number || 'None'} • WhatsApp: +91 ${student.whatsapp}`;
  document.getElementById('ledger-total-paid').textContent = `₹${totalPaid.toLocaleString()}`;
  document.getElementById('ledger-monthly-fee').textContent = `₹${student.monthly_fee}`;
  document.getElementById('ledger-due-date').textContent = student.next_due_date;
  document.getElementById('pay-amount-input').value = student.monthly_fee;

  const tbody = document.getElementById('ledger-history-tbody');
  tbody.innerHTML = '';

  if (payments.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-slate-400">No payment records yet.</td></tr>`;
  } else {
    payments.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="py-2 px-3 font-mono font-bold text-indigo-700">${p.receipt_number || 'REC-GEN'}</td>
        <td class="py-2 px-3 text-slate-600">${p.payment_date}</td>
        <td class="py-2 px-3 font-semibold text-slate-700">Month ${p.for_month}/${p.for_year}</td>
        <td class="py-2 px-3"><span class="px-2 py-0.5 rounded bg-slate-100 font-semibold">${p.payment_mode}</span></td>
        <td class="py-2 px-3 font-black text-emerald-700">₹${p.amount}</td>
        <td class="py-2 px-3 text-slate-500">${p.remarks || ''}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  document.getElementById('modal-ledger').classList.remove('hidden');
  refreshIcons();
}

function submitPayment(e) {
  e.preventDefault();
  const studentId = parseInt(document.getElementById('pay-student-id').value);
  const amount = parseFloat(document.getElementById('pay-amount-input').value);
  const mode = document.getElementById('pay-mode-input').value;
  const month = parseInt(document.getElementById('pay-month-input').value);
  const year = new Date().getFullYear();

  const payments = getPayments();
  const receiptNo = `REC-${studentId}-${Date.now().toString().slice(-6)}`;

  payments.unshift({
    id: Date.now(),
    student_id: studentId,
    amount: amount,
    payment_date: new Date().toISOString().split('T')[0],
    for_month: month,
    for_year: year,
    payment_mode: mode,
    receipt_number: receiptNo,
    remarks: 'Monthly Cycle Fee'
  });
  savePayments(payments);

  // Advance due date by 1 month
  const students = getStudents();
  const s = students.find(x => x.id === studentId);
  if (s) {
    const curDue = new Date(s.next_due_date);
    curDue.setMonth(curDue.getMonth() + 1);
    s.next_due_date = curDue.toISOString().split('T')[0];
    saveStudents(students);
  }

  showToast(`Payment of ₹${amount} recorded! (Receipt: ${receiptNo})`);
  openStudentLedger(studentId);
  loadStudents();
  loadSeats();
  loadDashboardSummary();
}

// =========================================================
// STAFF & PAYROLL
// =========================================================

function loadStaffPayroll() {
  const month = parseInt(document.getElementById('staff-month-select')?.value || new Date().getMonth() + 1);
  const year = parseInt(document.getElementById('staff-year-select')?.value || new Date().getFullYear());
  const tbody = document.getElementById('staff-tbody');

  const staffList = getStaff();
  const payrollList = getPayroll();

  let paidTotal = 0;
  let totalSalary = 0;

  tbody.innerHTML = '';
  staffList.forEach(s => {
    totalSalary += s.salary_amount;
    const p = payrollList.find(x => x.staff_id === s.id && x.month === month && x.year === year);
    const isPaid = p && p.status === 'Paid';
    if (isPaid) paidTotal += s.salary_amount;

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition border-b border-slate-100';

    const statusBadge = isPaid
      ? `<span class="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold">Paid</span>`
      : `<span class="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold">Pending</span>`;

    tr.innerHTML = `
      <td class="py-3 px-4 font-bold text-slate-800">${s.name}</td>
      <td class="py-3 px-4 text-slate-600 font-medium">${s.role}</td>
      <td class="py-3 px-4 text-slate-600">+91 ${s.phone}</td>
      <td class="py-3 px-4 font-black text-slate-800">₹${s.salary_amount.toLocaleString()}</td>
      <td class="py-3 px-4">${statusBadge}</td>
      <td class="py-3 px-4 text-slate-500">${p?.payment_date || '--'}</td>
      <td class="py-3 px-4 text-center">
        ${isPaid ? `
          <button onclick="toggleSalaryStatus(${s.id}, 'Pending')" class="px-2 py-1 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold hover:bg-slate-200">
            Mark Unpaid
          </button>
        ` : `
          <button onclick="toggleSalaryStatus(${s.id}, 'Paid')" class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold shadow-xs">
            Mark Paid
          </button>
        `}
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('payroll-staff-count').textContent = staffList.length;
  document.getElementById('payroll-salary-paid').textContent = `₹${paidTotal.toLocaleString()}`;
  document.getElementById('payroll-salary-pending').textContent = `₹${Math.max(0, totalSalary - paidTotal).toLocaleString()}`;

  refreshIcons();
}

function toggleSalaryStatus(staffId, newStatus) {
  const month = parseInt(document.getElementById('staff-month-select').value);
  const year = parseInt(document.getElementById('staff-year-select').value);
  const payroll = getPayroll();
  const staff = getStaff().find(s => s.id === staffId);

  const idx = payroll.findIndex(p => p.staff_id === staffId && p.month === month && p.year === year);
  if (idx !== -1) {
    payroll[idx].status = newStatus;
    payroll[idx].payment_date = newStatus === 'Paid' ? new Date().toISOString().split('T')[0] : null;
  } else {
    payroll.push({
      id: Date.now(),
      staff_id: staffId,
      month: month,
      year: year,
      amount_paid: staff ? staff.salary_amount : 0,
      payment_date: newStatus === 'Paid' ? new Date().toISOString().split('T')[0] : null,
      status: newStatus,
      payment_mode: 'Bank Transfer'
    });
  }
  savePayroll(payroll);
  showToast(`Staff salary marked as ${newStatus}`);
  loadStaffPayroll();
  loadExpensesAndSummary();
}

function openAddStaffModal() {
  document.getElementById('form-staff').reset();
  document.getElementById('modal-staff').classList.remove('hidden');
  refreshIcons();
}

function submitStaff(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);

  const staff = getStaff();
  staff.push({
    id: Date.now(),
    name: formData.get('name'),
    role: formData.get('role'),
    phone: formData.get('phone'),
    salary_amount: parseFloat(formData.get('salary_amount')),
    joining_date: formData.get('joining_date'),
    status: 'active'
  });
  saveStaff(staff);

  showToast(`Staff member added!`);
  closeModal('modal-staff');
  loadStaffPayroll();
}

// =========================================================
// EXPENSES & AUTOMATED PROFIT/LOSS CALCULATION
// =========================================================

function loadExpensesAndSummary() {
  const month = parseInt(document.getElementById('expense-month-select')?.value || new Date().getMonth() + 1);
  const year = parseInt(document.getElementById('expense-year-select')?.value || new Date().getFullYear());
  const tbody = document.getElementById('expenses-tbody');

  const allExp = getExpenses().filter(e => e.month === month && e.year === year);
  const allPay = getPayments().filter(p => p.for_month === month && p.for_year === year);
  const allStaffPay = getPayroll().filter(p => p.month === month && p.year === year && p.status === 'Paid');

  const feesCollected = allPay.reduce((s, p) => s + p.amount, 0);
  const utilitiesTotal = allExp.reduce((s, e) => s + e.amount, 0);
  const payrollTotal = allStaffPay.reduce((s, p) => s + p.amount_paid, 0);
  const netProfit = feesCollected - (utilitiesTotal + payrollTotal);

  document.getElementById('calc-fees-collected').textContent = `₹${feesCollected.toLocaleString()}`;
  document.getElementById('calc-utilities-total').textContent = `₹${utilitiesTotal.toLocaleString()}`;
  document.getElementById('calc-payroll-total').textContent = `₹${payrollTotal.toLocaleString()}`;

  const profitEl = document.getElementById('calc-net-profit');
  const profitBox = document.getElementById('calc-profit-box');
  profitEl.textContent = `₹${netProfit.toLocaleString()}`;

  if (netProfit >= 0) {
    profitBox.className = 'bg-emerald-50 border border-emerald-200 rounded-2xl p-4';
    profitEl.className = 'text-2xl font-black text-emerald-700 mt-1';
    document.getElementById('calc-profit-subtitle').textContent = 'Positive Operating Surplus';
  } else {
    profitBox.className = 'bg-rose-50 border border-rose-200 rounded-2xl p-4';
    profitEl.className = 'text-2xl font-black text-rose-700 mt-1';
    document.getElementById('calc-profit-subtitle').textContent = 'Operating Deficit';
  }

  // Category breakdowns
  const catTotals = { WiFi: 0, Water: 0, Electricity: 0, Rent: 0, Subscriptions: 0, Inventory: 0 };
  allExp.forEach(e => {
    if (catTotals[e.category] !== undefined) catTotals[e.category] += e.amount;
  });

  document.getElementById('cat-wifi').textContent = `₹${catTotals.WiFi.toLocaleString()}`;
  document.getElementById('cat-water').textContent = `₹${catTotals.Water.toLocaleString()}`;
  document.getElementById('cat-electricity').textContent = `₹${catTotals.Electricity.toLocaleString()}`;
  document.getElementById('cat-rent').textContent = `₹${catTotals.Rent.toLocaleString()}`;
  document.getElementById('cat-subscriptions').textContent = `₹${catTotals.Subscriptions.toLocaleString()}`;
  document.getElementById('cat-inventory').textContent = `₹${catTotals.Inventory.toLocaleString()}`;

  // Populate Table
  tbody.innerHTML = '';
  if (allExp.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-6 text-slate-400">No expenses recorded for this month.</td></tr>`;
    return;
  }

  allExp.forEach(exp => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition border-b border-slate-100';
    tr.innerHTML = `
      <td class="py-3 px-4 text-slate-600">${exp.expense_date}</td>
      <td class="py-3 px-4"><span class="px-2 py-0.5 rounded bg-slate-100 border text-slate-700 font-bold text-[10px]">${exp.category}</span></td>
      <td class="py-3 px-4 font-bold text-slate-800">${exp.title}</td>
      <td class="py-3 px-4 text-slate-600">${exp.paid_to || '--'}</td>
      <td class="py-3 px-4 text-slate-600">${exp.payment_mode || 'UPI'}</td>
      <td class="py-3 px-4 font-black text-rose-700">₹${exp.amount.toLocaleString()}</td>
      <td class="py-3 px-4 text-center">
        <button onclick="deleteExpense(${exp.id})" title="Delete Expense" class="p-1 rounded text-slate-400 hover:text-rose-600">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  refreshIcons();
}

function openAddExpenseModal() {
  document.getElementById('form-expense').reset();
  document.getElementById('exp-date-input').value = new Date().toISOString().split('T')[0];
  document.getElementById('modal-expense').classList.remove('hidden');
  refreshIcons();
}

function submitExpense(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const month = parseInt(document.getElementById('expense-month-select').value);
  const year = parseInt(document.getElementById('expense-year-select').value);

  const expenses = getExpenses();
  expenses.unshift({
    id: Date.now(),
    category: formData.get('category'),
    title: formData.get('title'),
    amount: parseFloat(formData.get('amount')),
    month: month,
    year: year,
    expense_date: formData.get('expense_date'),
    paid_to: formData.get('paid_to'),
    payment_mode: formData.get('payment_mode')
  });
  saveExpenses(expenses);

  showToast('Expense recorded successfully!');
  closeModal('modal-expense');
  loadExpensesAndSummary();
}

function deleteExpense(id) {
  if (confirm('Delete this expense?')) {
    let exp = getExpenses();
    exp = exp.filter(e => e.id !== id);
    saveExpenses(exp);
    showToast('Expense deleted');
    loadExpensesAndSummary();
  }
}

// =========================================================
// AUTOMATED WHATSAPP DUE DATE REMINDERS
// =========================================================

function generateWhatsAppDueMessage(student) {
  return (
    `📚 *Campus Club Membership Management System* - Fee Due Reminder\n\n` +
    `Namaste *${student.name}*,\n` +
    `Aaj aapka library monthly fee ka *due date* hai.\n\n` +
    `🪑 *Assigned Seat:* #${student.seat_number}\n` +
    `💵 *Amount Due:* ₹${student.monthly_fee}\n` +
    `📅 *Due Date:* ${student.next_due_date}\n\n` +
    `⚠️ *Please submit your fees as soon as possible* to keep your seat reserved and avoid deallocation.\n\n` +
    `Kisi bhi query ke liye library desk se contact karein. Dhanyawad!`
  );
}

function loadDueReminders() {
  const tbody = document.getElementById('due-students-tbody');
  const todayStr = new Date().toISOString().split('T')[0];
  const students = getStudents().filter(s => s.next_due_date <= todayStr);

  tbody.innerHTML = '';
  if (students.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-6 text-emerald-600 font-semibold">🎉 All active students are up to date! No pending due dates.</td></tr>`;
  } else {
    students.forEach(s => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition border-b border-slate-100';

      const msg = generateWhatsAppDueMessage(s);
      const cleanPhone = (s.whatsapp || s.phone).replace(/\D/g, '').slice(-10);
      const waLink = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`;

      tr.innerHTML = `
        <td class="py-3 px-4 font-black text-indigo-700">#${s.seat_number || 'N/A'}</td>
        <td class="py-3 px-4 font-bold text-slate-800">${s.name}</td>
        <td class="py-3 px-4 font-semibold text-emerald-700 flex items-center gap-1">
          <i data-lucide="message-circle" class="w-3.5 h-3.5"></i> +91 ${s.whatsapp || s.phone}
        </td>
        <td class="py-3 px-4 font-bold text-amber-800">${s.next_due_date}</td>
        <td class="py-3 px-4 font-black text-slate-800">₹${s.monthly_fee}</td>
        <td class="py-3 px-4">
          <span class="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold">Auto Alert Ready</span>
        </td>
        <td class="py-3 px-4 text-center">
          <div class="flex items-center justify-center gap-2">
            <button onclick="previewAndSendWhatsApp(${s.id})" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs flex items-center gap-1">
              <i data-lucide="send" class="w-3.5 h-3.5"></i> Send Alert
            </button>
            <a href="${waLink}" target="_blank" class="p-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-emerald-700" title="Direct WhatsApp Web">
              <i data-lucide="external-link" class="w-4 h-4"></i>
            </a>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  loadNotificationLogs();
  refreshIcons();
}

function loadNotificationLogs() {
  const tbody = document.getElementById('logs-tbody');
  const logs = getLogs();
  tbody.innerHTML = '';

  if (logs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-3 text-slate-400">No logs yet</td></tr>`;
    return;
  }

  logs.slice(0, 15).forEach(l => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="py-2 px-3 text-slate-500 whitespace-nowrap">${l.created_at}</td>
      <td class="py-2 px-3 font-semibold text-slate-800">${l.recipient_name || 'Admin'}</td>
      <td class="py-2 px-3 text-slate-600">+91 ${l.recipient_phone}</td>
      <td class="py-2 px-3"><span class="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 font-bold">${l.channel}</span></td>
      <td class="py-2 px-3 text-slate-600">${l.message_type}</td>
      <td class="py-2 px-3 text-slate-500 truncate max-w-xs" title="${l.message_body}">${l.message_body}</td>
      <td class="py-2 px-3 text-emerald-700 font-bold">Sent</td>
    `;
    tbody.appendChild(tr);
  });
}

function previewAndSendWhatsApp(studentId) {
  const student = getStudents().find(s => s.id === studentId);
  if (!student) return;

  const msg = generateWhatsAppDueMessage(student);
  const cleanPhone = (student.whatsapp || student.phone).replace(/\D/g, '').slice(-10);
  const waLink = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`;

  addNotificationLog(student.name, student.whatsapp || student.phone, 'WhatsApp & SMS', 'due_reminder', msg);

  document.getElementById('wa-preview-recipient').textContent = `${student.name} (+91 ${student.whatsapp || student.phone})`;
  document.getElementById('wa-preview-text').textContent = msg;
  document.getElementById('wa-preview-open-link').href = waLink;
  document.getElementById('modal-wa-preview').classList.remove('hidden');

  showToast(`WhatsApp reminder dispatched for ${student.name}!`);
  loadDueReminders();
}

function sendQuickWhatsAppReminder(studentId) {
  previewAndSendWhatsApp(studentId);
}

function triggerMassDueReminders() {
  const todayStr = new Date().toISOString().split('T')[0];
  const dueStudents = getStudents().filter(s => s.next_due_date <= todayStr);

  if (dueStudents.length === 0) {
    showToast('No students currently due for fee reminder.');
    return;
  }

  if (confirm(`Send automated WhatsApp & SMS fee due alerts to all ${dueStudents.length} due students?`)) {
    dueStudents.forEach(s => {
      const msg = generateWhatsAppDueMessage(s);
      addNotificationLog(s.name, s.whatsapp || s.phone, 'WhatsApp & SMS', 'due_reminder', msg);
    });

    showToast(`Successfully dispatched WhatsApp due alerts to ${dueStudents.length} students!`);
    loadDueReminders();
  }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

// Initial Boot
window.addEventListener('DOMContentLoaded', () => {
  initLocalStorageDB();
  checkAuthSession();
  refreshIcons();
});


// =========================================================
// AUDIT LOGGING SYSTEM (EDIT & DELETE ACTIVITY HISTORY)
// =========================================================

function getAuditLogs() {
  return JSON.parse(localStorage.getItem('studyvibe_audit_logs') || '[]');
}

function saveAuditLogs(logs) {
  localStorage.setItem('studyvibe_audit_logs', JSON.stringify(logs));
}

function addAuditLog(action, studentName, seatNumber, details, previousData = null) {
  const logs = getAuditLogs();
  const now = new Date();
  const timestamp = now.getFullYear() + '-' + 
                    String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                    String(now.getDate()).padStart(2, '0') + ' ' + 
                    String(now.getHours()).padStart(2, '0') + ':' + 
                    String(now.getMinutes()).padStart(2, '0') + ':' + 
                    String(now.getSeconds()).padStart(2, '0');

  const adminName = (currentUser && currentUser.name) ? currentUser.name : 'Staff Admin';

  const entry = {
    id: Date.now(),
    action: action, // 'EDIT', 'DELETE', 'LEFT', 'REGISTER'
    student_name: studentName,
    seat_number: seatNumber || null,
    details: details,
    previous_data: previousData,
    performed_by: adminName,
    timestamp: timestamp
  };

  logs.unshift(entry);
  saveAuditLogs(logs.slice(0, 100)); // Keep last 100 audit entries
  loadAuditLogs();
}

function loadAuditLogs() {
  const tbody = document.getElementById('audit-logs-tbody');
  const search = document.getElementById('audit-search-input')?.value.trim().toLowerCase() || '';
  const filterType = document.getElementById('audit-filter-type')?.value || 'all';

  if (!tbody) return;

  let logs = getAuditLogs();
  const counterEl = document.getElementById('audit-logs-counter');
  if (counterEl) counterEl.textContent = `${logs.length} Records`;

  if (filterType !== 'all') {
    logs = logs.filter(l => l.action === filterType);
  }

  if (search) {
    logs = logs.filter(l => 
      (l.student_name && l.student_name.toLowerCase().includes(search)) ||
      (l.details && l.details.toLowerCase().includes(search)) ||
      (l.performed_by && l.performed_by.toLowerCase().includes(search)) ||
      String(l.seat_number || '').includes(search)
    );
  }

  tbody.innerHTML = '';
  if (logs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-slate-400">No activity log entries found matching criteria.</td></tr>`;
    return;
  }

  logs.forEach(l => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition border-b border-slate-100';

    let actionBadge = '';
    if (l.action === 'EDIT') {
      actionBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">✏️ EDITED</span>`;
    } else if (l.action === 'DELETE') {
      actionBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">🗑️ DELETED</span>`;
    } else if (l.action === 'LEFT') {
      actionBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">🚪 LEFT</span>`;
    } else {
      actionBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">➕ REGISTERED</span>`;
    }

    const seatDisplay = l.seat_number ? `<span class="font-bold text-indigo-700">#${l.seat_number}</span>` : `<span class="text-slate-400 font-normal">None</span>`;

    let quickActionBtn = '--';
    if (l.action === 'DELETE' && l.previous_data) {
      quickActionBtn = `<button onclick="restoreDeletedStudentAudit(${l.id})" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold border border-indigo-200">Re-Admit</button>`;
    }

    tr.innerHTML = `
      <td class="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">${l.timestamp}</td>
      <td class="py-3 px-4">${actionBadge}</td>
      <td class="py-3 px-4">
        <p class="font-bold text-slate-800">${l.student_name || 'N/A'}</p>
        <p class="text-[10px] text-slate-500">Seat ${seatDisplay}</p>
      </td>
      <td class="py-3 px-4 text-slate-700 font-medium max-w-sm">${l.details}</td>
      <td class="py-3 px-4 text-slate-600 font-semibold">${l.performed_by}</td>
      <td class="py-3 px-4 text-center">${quickActionBtn}</td>
    `;
    tbody.appendChild(tr);
  });

  refreshIcons();
}

function restoreDeletedStudentAudit(logId) {
  const logs = getAuditLogs();
  const entry = logs.find(l => l.id === logId);
  if (!entry || !entry.previous_data) return;

  const data = entry.previous_data;
  const newSeat = prompt(`Student "${data.name}" ko wapas kis available seat (1-60) par restore karna hai?`, data.seat_number || '');
  if (!newSeat) return;

  const seatNo = parseInt(newSeat);
  const students = getStudents();
  if (students.find(s => s.seat_number === seatNo)) {
    alert(`Seat #${seatNo} pehle se occupied hai! Kripya koi Gray (Available) seat chunein.`);
    return;
  }

  const restored = {
    ...data,
    id: Date.now(),
    seat_number: seatNo,
    status: 'active'
  };

  students.push(restored);
  saveStudents(students);

  addAuditLog('REGISTER', restored.name, seatNo, `Restored deleted student back to Seat #${seatNo}`, null);
  showToast(`Student "${restored.name}" restored to Seat #${seatNo}!`);

  loadSeats();
  loadStudents();
  loadDashboardSummary();
}

function clearAuditLogsPrompt() {
  if (confirm('Kya aap saare audit logs clear karna chahte hain?')) {
    saveAuditLogs([]);
    loadAuditLogs();
    showToast('Audit logs cleared');
  }
}

// =========================================================
// STUDENT EDIT & DELETE WITH FULL AUDIT HISTORY LOGGING
// =========================================================

function openEditStudentModal(studentId) {
  const students = getStudents();
  const s = students.find(x => x.id === studentId);
  if (!s) {
    showToast('Student record not found', 'error');
    return;
  }

  document.getElementById('edit-student-id').value = s.id;
  document.getElementById('edit-original-seat').value = s.seat_number || '';
  document.getElementById('edit-student-name').value = s.name || '';
  document.getElementById('edit-student-seat').value = s.seat_number || '';
  document.getElementById('edit-student-whatsapp').value = s.whatsapp || '';
  document.getElementById('edit-student-phone').value = s.phone || s.whatsapp || '';
  document.getElementById('edit-student-shift').value = s.shift || 'Full Day';
  document.getElementById('edit-student-monthly-fee').value = s.monthly_fee || 800;
  document.getElementById('edit-student-due-date').value = s.next_due_date || '';
  document.getElementById('edit-student-sec-paid').checked = !!s.security_fee_paid;
  document.getElementById('edit-student-sec-amount').value = s.security_fee_amount || 0;
  document.getElementById('edit-student-notes').value = s.notes || '';

  document.getElementById('modal-edit-student').classList.remove('hidden');
  refreshIcons();
}

function submitEditStudent(e) {
  e.preventDefault();
  const studentId = parseInt(document.getElementById('edit-student-id').value);
  const newSeat = parseInt(document.getElementById('edit-student-seat').value);
  const origSeat = parseInt(document.getElementById('edit-original-seat').value);

  const students = getStudents();
  const idx = students.findIndex(x => x.id === studentId);
  if (idx === -1) {
    showToast('Student not found', 'error');
    return;
  }

  const old = { ...students[idx] };

  // Validate seat change
  if (newSeat && newSeat !== origSeat) {
    const seatOccupied = students.find(x => x.id !== studentId && x.seat_number === newSeat);
    if (seatOccupied) {
      showToast(`Seat #${newSeat} is already occupied by ${seatOccupied.name}. Please select another seat.`, 'error');
      return;
    }
  }

  const updatedName = document.getElementById('edit-student-name').value.trim();
  const updatedWhatsApp = document.getElementById('edit-student-whatsapp').value.trim();
  const updatedPhone = document.getElementById('edit-student-phone').value.trim() || updatedWhatsApp;
  const updatedShift = document.getElementById('edit-student-shift').value;
  const updatedFee = parseFloat(document.getElementById('edit-student-monthly-fee').value);
  const updatedDueDate = document.getElementById('edit-student-due-date').value;
  const updatedNotes = document.getElementById('edit-student-notes').value.trim();

  // Track differences for audit log
  const diffs = [];
  if (old.name !== updatedName) diffs.push(`Name: "${old.name}" ➔ "${updatedName}"`);
  if (old.seat_number !== newSeat) diffs.push(`Seat: #${old.seat_number} ➔ #${newSeat}`);
  if (old.monthly_fee !== updatedFee) diffs.push(`Fee: ₹${old.monthly_fee} ➔ ₹${updatedFee}`);
  if (old.shift !== updatedShift) diffs.push(`Shift: ${old.shift} ➔ ${updatedShift}`);
  if (old.next_due_date !== updatedDueDate) diffs.push(`Due Date: ${old.next_due_date} ➔ ${updatedDueDate}`);
  if (old.phone !== updatedPhone) diffs.push(`Phone updated to ${updatedPhone}`);

  students[idx].name = updatedName;
  students[idx].seat_number = newSeat;
  students[idx].whatsapp = updatedWhatsApp;
  students[idx].phone = updatedPhone;
  students[idx].shift = updatedShift;
  students[idx].monthly_fee = updatedFee;
  students[idx].next_due_date = updatedDueDate;
  students[idx].security_fee_paid = document.getElementById('edit-student-sec-paid').checked ? 1 : 0;
  students[idx].security_fee_amount = parseFloat(document.getElementById('edit-student-sec-amount').value || 0);
  students[idx].notes = updatedNotes;

  saveStudents(students);

  // Save audit log entry
  const changeSummary = diffs.length > 0 ? diffs.join(' | ') : 'Details reviewed & confirmed';
  addAuditLog('EDIT', updatedName, newSeat, changeSummary, old);

  showToast(`Details for "${updatedName}" updated and logged in History!`);
  closeModal('modal-edit-student');

  loadSeats();
  loadStudents();
  loadDashboardSummary();
}

function triggerDeleteFromEditModal() {
  const studentId = parseInt(document.getElementById('edit-student-id').value);
  const name = document.getElementById('edit-student-name').value;
  const seat = parseInt(document.getElementById('edit-student-seat').value);
  deleteStudent(studentId, name, seat);
}

function deleteStudent(studentId, name, seatNumber) {
  const confirmMsg = `Kya aap student "${name}" (Seat #${seatNumber || 'N/A'}) ko DELETE karna chahte hain?\n\nYeh record niche Activity History me save rahega aur Seat #${seatNumber || ''} turant FREE (Gray) ho jayegi.`;
  if (!confirm(confirmMsg)) return;

  let students = getStudents();
  const targetStudent = students.find(s => s.id === studentId);
  students = students.filter(s => s.id !== studentId);
  saveStudents(students);

  // Clean initial payments
  let payments = getPayments();
  payments = payments.filter(p => p.student_id !== studentId);
  savePayments(payments);

  // Log to Audit History
  addAuditLog('DELETE', name, seatNumber, `Student entry removed (Mistake correction). Seat #${seatNumber || 'N/A'} freed back to Gray.`, targetStudent);

  closeModal('modal-edit-student');
  showToast(`Student "${name}" deleted. Seat #${seatNumber || ''} is now free (Gray) and logged in History!`, 'error');

  loadSeats();
  loadStudents();
  loadDashboardSummary();
}
