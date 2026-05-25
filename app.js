/* ══ CONFIG — change password here ══ */
const ADMIN_PW = 'CSSManager2025'; // ← Update to your own password

/* ══ DEPT → TILE CLASS MAP ══ */
const DEPT_TILE = {
  'Radiology/Imaging':    'idea-tile-r',
  'Retained Pathology':   'idea-tile-p',
  'Haematology':          'idea-tile-h',
  'Clinical Measurement': 'idea-tile-c',
};

/* ══════════════════════════════════
   DATA HELPERS
══════════════════════════════════ */
function load() {
  return JSON.parse(localStorage.getItem('css-whnt-ideas') || '[]');
}
function save(data) {
  localStorage.setItem('css-whnt-ideas', JSON.stringify(data));
}

/* ══════════════════════════════════
   PAGE ROUTING
══════════════════════════════════ */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

/* ══════════════════════════════════
   QR CODE
══════════════════════════════════ */
window.addEventListener('load', () => {
  new QRCode(document.getElementById('qrcode'), {
    text: window.location.href,
    width: 160,
    height: 160,
    colorDark: '#003087',
    colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.H
  });
});

function downloadQR() {
  setTimeout(() => {
    const canvas = document.querySelector('#qrcode canvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.download = 'CSS-Innovators-Hub-QR.png';
    a.href = canvas.toDataURL();
    a.click();
  }, 100);
}

/* ══════════════════════════════════
   IDENTITY TOGGLE
══════════════════════════════════ */
let isAnon = false;

function setId(mode) {
  isAnon = mode === 'anon';
  document.getElementById('btn-named').classList.toggle('active', !isAnon);
  document.getElementById('btn-anon').classList.toggle('active', isAnon);
  document.getElementById('named-fields').classList.toggle('hidden', isAnon);
  document.getElementById('anon-callout').classList.toggle('show', isAnon);
}

/* ══════════════════════════════════
   CATEGORY SELECTION
══════════════════════════════════ */
let catVal = '';

function selCat(btn, category) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('sel'));
  btn.classList.add('sel');
  catVal = category;
}

/* ══════════════════════════════════
   SUBMIT IDEA
══════════════════════════════════ */
function submitIdea() {
  const dept  = document.getElementById('f-dept').value;
  const title = document.getElementById('f-title').value.trim();
  const body  = document.getElementById('f-body').value.trim();

  if (!dept)            return toast('Please select your department', 'warn');
  if (!catVal)          return toast('Please select a category', 'warn');
  if (!title)           return toast('Please enter a title for your idea', 'warn');
  if (body.length < 20) return toast('Please describe your idea in a bit more detail', 'warn');

  const idea = {
    id:   Date.now(),
    anon: isAnon,
    name: isAnon ? '' : (document.getElementById('f-name').value.trim() || ''),
    role: isAnon ? '' : (document.getElementById('f-role').value.trim() || ''),
    dept,
    cat:  catVal,
    title,
    body,
    ts:   new Date().toISOString()
  };

  const ideas = load();
  ideas.unshift(idea);
  save(ideas);

  document.getElementById('form-card').style.display = 'none';
  document.getElementById('success-box').classList.add('show');
  window.scrollTo(0, 0);
}

function resetForm() {
  ['f-name', 'f-role', 'f-title', 'f-body'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('f-dept').value = '';
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('sel'));

  catVal = '';
  isAnon = false;

  document.getElementById('btn-named').classList.add('active');
  document.getElementById('btn-anon').classList.remove('active');
  document.getElementById('named-fields').classList.remove('hidden');
  document.getElementById('anon-callout').classList.remove('show');
  document.getElementById('cc').textContent = '0 / 700';
  document.getElementById('form-card').style.display = 'block';
  document.getElementById('success-box').classList.remove('show');
  window.scrollTo(0, 0);
}

/* ══════════════════════════════════
   LOGIN
══════════════════════════════════ */
function doLogin() {
  const pw = document.getElementById('pw-input').value;
  if (pw === ADMIN_PW) {
    document.getElementById('login-error').style.display = 'none';
    document.getElementById('pw-input').value = '';
    showPage('page-admin');
    renderAdmin();
  } else {
    document.getElementById('login-error').style.display = 'block';
    document.getElementById('pw-input').value = '';
  }
}

function togglePw() {
  const input = document.getElementById('pw-input');
  input.type = input.type === 'password' ? 'text' : 'password';
}

function logout() {
  showPage('page-login');
}

/* ══════════════════════════════════
   ADMIN DASHBOARD
══════════════════════════════════ */
let aFilterVal = 'All';

function aFilter(dept, btn) {
  aFilterVal = dept;
  document.querySelectorAll('.fchip').forEach(c => c.classList.remove('on'));
  btn.classList.add('on');
  renderAdmin();
}

function renderAdmin() {
  const all   = load();
  const named = all.filter(i => !i.anon && i.name).length;
  const anon  = all.filter(i => i.anon || !i.name).length;
  const depts = new Set(all.map(i => i.dept)).size;

  // Stats tiles
  document.getElementById('admin-stats').innerHTML = `
    <div class="stat-tile">
      <div class="stat-num">${all.length}</div>
      <div class="stat-lbl">Total Ideas Submitted</div>
    </div>
    <div class="stat-tile g">
      <div class="stat-num">${named}</div>
      <div class="stat-lbl">Named Contributors</div>
    </div>
    <div class="stat-tile t">
      <div class="stat-num">${anon}</div>
      <div class="stat-lbl">Anonymous Submissions</div>
    </div>
    <div class="stat-tile y">
      <div class="stat-num">${depts}</div>
      <div class="stat-lbl">Departments Active</div>
    </div>
  `;

  // Filter & sort
  let ideas = aFilterVal === 'All'
    ? [...all]
    : all.filter(i => i.dept === aFilterVal);

  const sort = document.getElementById('sort-sel').value;
  if      (sort === 'oldest') ideas.sort((a, b) => a.ts.localeCompare(b.ts));
  else if (sort === 'dept')   ideas.sort((a, b) => a.dept.localeCompare(b.dept));
  else if (sort === 'cat')    ideas.sort((a, b) => a.cat.localeCompare(b.cat));

  const list = document.getElementById('admin-list');

  if (!ideas.length) {
    list.innerHTML = `
      <div class="empty-admin">
        <div style="font-size:42px;margin-bottom:4px">💡</div>
        <h3>No ideas yet${aFilterVal !== 'All' ? ' for ' + aFilterVal : ''}</h3>
        <p>Ideas submitted by staff will appear here once received.</p>
      </div>`;
    return;
  }

  list.innerHTML = ideas.map((idea, idx) => {
    const tileClass = DEPT_TILE[idea.dept] || '';
    const d = new Date(idea.ts);
    const dateStr = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                  + ' at '
                  + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    const contrib = (idea.anon || !idea.name)
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8A1538" stroke-width="2">
           <rect x="3" y="11" width="18" height="11" rx="2"/>
           <path d="M7 11V7a5 5 0 0110 0v4"/>
         </svg>
         <span class="contrib-anon">Anonymous submission</span>
         <span class="anon-tag">ANONYMOUS</span>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#005EB8" stroke-width="2">
           <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
           <circle cx="12" cy="7" r="4"/>
         </svg>
         <span class="contrib-name">${esc(idea.name)}</span>
         ${idea.role ? `<span class="contrib-role">— ${esc(idea.role)}</span>` : ''}`;

    return `
      <div class="idea-tile ${tileClass}">
        <div class="idea-title-admin">#${idx + 1} &nbsp;${esc(idea.title)}</div>
        <div class="contrib-strip">${contrib}</div>
        <div class="idea-body-admin">${esc(idea.body)}</div>
        <div class="idea-footer">
          <span class="nhs-tag">${esc(idea.dept)}</span>
          <span class="nhs-tag green">${esc(idea.cat)}</span>
          <span class="idea-date-admin">📅 ${dateStr}</span>
          <button class="del-btn" onclick="askDel(${idea.id})">🗑 Delete</button>
        </div>
      </div>`;
  }).join('');
}

/* ══════════════════════════════════
   DELETE
══════════════════════════════════ */
let pendingDelId = null;

function askDel(id) {
  pendingDelId = id;
  document.getElementById('del-modal').classList.add('show');
}

function closeModal() {
  document.getElementById('del-modal').classList.remove('show');
  pendingDelId = null;
}

function confirmDelete() {
  if (!pendingDelId) return;
  save(load().filter(i => i.id !== pendingDelId));
  closeModal();
  renderAdmin();
  toast('Idea deleted successfully', 'ok');
}

/* ══════════════════════════════════
   EXPORT CSV
══════════════════════════════════ */
function exportCSV() {
  const ideas = load();
  if (!ideas.length) return toast('No ideas to export yet', 'warn');

  const rows = [
    ['#', 'Date & Time', 'Department', 'Category', 'Title', 'Description', 'Name', 'Role', 'Anonymous']
  ];

  ideas.forEach((idea, idx) => {
    rows.push([
      idx + 1,
      new Date(idea.ts).toLocaleString('en-GB'),
      idea.dept,
      idea.cat,
      `"${idea.title.replace(/"/g, '""')}"`,
      `"${idea.body.replace(/"/g, '""')}"`,
      (idea.anon || !idea.name) ? 'Anonymous' : `"${idea.name.replace(/"/g, '""')}"`,
      idea.role ? `"${idea.role.replace(/"/g, '""')}"` : '',
      idea.anon ? 'Yes' : 'No'
    ]);
  });

  const csv  = '\uFEFF' + rows.map(r => r.join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `CSS-Innovators-Hub-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();

  toast('CSV exported successfully', 'ok');
}

/* ══════════════════════════════════
   UTILS
══════════════════════════════════ */
function toast(msg, type = 'ok') {
  const el = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  el.className = `toast t-${type} show`;
  setTimeout(() => el.classList.remove('show'), 3200);
}

function esc(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;');
}