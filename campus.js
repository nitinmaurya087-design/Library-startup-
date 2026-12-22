const campusMessage = document.getElementById('campus-message');
const authPanel = document.getElementById('auth-panel');
const dashboardPanel = document.getElementById('dashboard-panel');
const selectedClubIds = new Set();
let clubs = [];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
}

function showCampusMessage(message, type = 'success') {
  campusMessage.textContent = message;
  campusMessage.className = `mb-5 rounded-lg px-4 py-3 text-sm ${type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`;
}

async function campusRequest(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function renderProfile(student) {
  document.getElementById('session-name').textContent = student.studentName;
  document.getElementById('profile').replaceChildren(
    ...[['Name', student.studentName], ['Email', student.email], ['Course', student.course], ['Year', student.yearOfStudy]]
      .map(([label, value]) => { const row = document.createElement('div'); row.innerHTML = `<dt class="text-slate-500">${escapeHtml(label)}</dt><dd class="font-medium">${escapeHtml(value)}</dd>`; return row; })
  );
}

function renderClubs() {
  const list = document.getElementById('club-list');
  list.replaceChildren();
  document.getElementById('club-count').textContent = `${clubs.length} club${clubs.length === 1 ? '' : 's'}`;
  clubs.forEach((club) => {
    const card = document.createElement('article');
    card.className = 'border border-slate-200 rounded-lg p-4';
    const full = club.availableSeats <= 0;
    card.innerHTML = `<div class="flex justify-between gap-3"><h3 class="font-bold">${escapeHtml(club.clubName)}</h3><span class="text-xs px-2 py-1 rounded-full ${full ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}">${full ? 'Full' : `${escapeHtml(club.availableSeats)} seats left`}</span></div><p class="text-xs text-indigo-600 mt-1">${escapeHtml(club.category)}</p><p class="text-sm text-slate-600 mt-2">${escapeHtml(club.description || 'No description provided.')}</p><p class="text-xs text-slate-500 mt-3">Coordinator: ${escapeHtml(club.facultyCoordinator || 'Not specified')}</p>`;
    const button = document.createElement('button');
    button.className = 'campus-secondary mt-3 w-full';
    button.textContent = selectedClubIds.has(club.clubId) ? 'Remove selection' : 'Select club';
    button.disabled = full && !selectedClubIds.has(club.clubId);
    button.onclick = () => toggleSelection(club.clubId);
    card.append(button);
    list.append(card);
  });
}

async function toggleSelection(clubId) {
  if (selectedClubIds.has(clubId)) selectedClubIds.delete(clubId); else selectedClubIds.add(clubId);
  try { await campusRequest('/api/campus/membership/select', { method: 'POST', body: JSON.stringify({ clubIds: [...selectedClubIds] }) }); await loadCampusData(); }
  catch (error) { showCampusMessage(error.message, 'error'); }
}

async function loadCampusData() {
  const [student, clubData, review, myClubs] = await Promise.all([
    campusRequest('/api/campus/me'), campusRequest('/api/campus/clubs'),
    campusRequest('/api/campus/membership/review'), campusRequest('/api/campus/membership/my-clubs')
  ]);
  clubs = clubData;
  review.forEach((club) => selectedClubIds.add(club.clubId));
  renderProfile(student); renderClubs();
  const reviewList = document.getElementById('review-list');
  reviewList.replaceChildren();
  if (!review.length) reviewList.textContent = 'No clubs selected yet.';
  review.forEach((club) => {
    const item = document.createElement('div');
    item.className = 'flex items-center justify-between border-b border-slate-100 py-2';
    item.textContent = `${club.clubName} (${club.availableSeats} seats available)`;
    const remove = document.createElement('button');
    remove.className = 'text-red-600 ml-3'; remove.textContent = 'Remove';
    remove.onclick = () => toggleSelection(club.clubId); item.append(remove); reviewList.append(item);
  });
  const myClubList = document.getElementById('my-clubs');
  myClubList.replaceChildren();
  if (!myClubs.length) myClubList.textContent = 'You have not joined a club yet.';
  myClubs.forEach((club) => { const tag = document.createElement('span'); tag.className = 'bg-indigo-50 text-indigo-700 rounded-full px-3 py-1 text-sm'; tag.textContent = club.clubName; myClubList.append(tag); });
}

async function enterDashboard() {
  authPanel.classList.add('hidden'); dashboardPanel.classList.remove('hidden'); document.getElementById('logout-button').classList.remove('hidden');
  try { await loadCampusData(); } catch (error) { showCampusMessage(error.message, 'error'); }
}

document.getElementById('login-form').onsubmit = async (event) => {
  event.preventDefault();
  try { await campusRequest('/api/campus/auth/login', { method: 'POST', body: JSON.stringify(formData(event.target)) }); await enterDashboard(); }
  catch (error) { showCampusMessage(error.message, 'error'); }
};
document.getElementById('register-form').onsubmit = async (event) => {
  event.preventDefault();
  try { await campusRequest('/api/campus/auth/register', { method: 'POST', body: JSON.stringify(formData(event.target)) }); showCampusMessage('Registration complete. You can now sign in.'); event.target.reset(); }
  catch (error) { showCampusMessage(error.message, 'error'); }
};
document.getElementById('club-form').onsubmit = async (event) => {
  event.preventDefault();
  try { await campusRequest('/api/campus/clubs', { method: 'POST', body: JSON.stringify(formData(event.target)) }); event.target.reset(); await loadCampusData(); showCampusMessage('Club added successfully.'); }
  catch (error) { showCampusMessage(error.message, 'error'); }
};
document.getElementById('confirm-membership').onclick = async () => {
  try { await campusRequest('/api/campus/membership/confirm', { method: 'POST', body: '{}' }); await loadCampusData(); showCampusMessage('Membership confirmed successfully.'); }
  catch (error) { showCampusMessage(error.message, 'error'); }
};
document.getElementById('refresh-button').onclick = () => loadCampusData().catch((error) => showCampusMessage(error.message, 'error'));
document.getElementById('logout-button').onclick = async () => { await campusRequest('/api/campus/auth/logout', { method: 'POST', body: '{}' }); window.location.reload(); };
document.head.insertAdjacentHTML('beforeend', `<style>.campus-input{display:block;width:100%;margin-top:.35rem;border:1px solid #cbd5e1;border-radius:.5rem;padding:.6rem .75rem}.campus-primary,.campus-secondary{border-radius:.5rem;padding:.6rem .9rem;font-size:.875rem;font-weight:600}.campus-primary{background:#4f46e5;color:white}.campus-primary:hover{background:#4338ca}.campus-secondary{border:1px solid #cbd5e1;background:white;color:#334155}.campus-secondary:hover{background:#f8fafc}.campus-secondary:disabled{opacity:.5;cursor:not-allowed}</style>`);
