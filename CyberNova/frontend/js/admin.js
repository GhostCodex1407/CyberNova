/* admin.js — shared admin panel logic */
const TOKEN_KEY = 'cn_token';

// ── Auth guard — redirect to login if no token ──────────────────
(function () {
  const onLoginPage = window.location.pathname.includes('login');
  const token = localStorage.getItem(TOKEN_KEY);
  if (!onLoginPage && !token) {
    window.location.href = '/admin/login.html';
  }
})();

// ── Logout ──────────────────────────────────────────────────────
document.querySelectorAll('.admin-logout').forEach(btn => {
  btn.addEventListener('click', () => {
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = '/admin/login.html';
  });
});

// ── Active nav link ─────────────────────────────────────────────
document.querySelectorAll('.admin-nav a').forEach(link => {
  if (window.location.pathname.endsWith(link.getAttribute('href'))) link.classList.add('active');
});

// ── Status badge helper ─────────────────────────────────────────
function statusBadge(s) {
  const map = { pending:'badge-pending', in_review:'badge-in_review', resolved:'badge-resolved' };
  return `<span class="badge-status ${map[s]||''}">${s.replace('_',' ')}</span>`;
}
function urgencyBadge(u) {
  const map = { low:'badge-low', medium:'badge-medium', high:'badge-high', critical:'badge-critical' };
  return `<span class="badge-status ${map[u]||''}">${u}</span>`;
}
function issueTypeBadge(t) {
  const map = {
    'Threat Assessment': 'badge-threat',
    'Penetration Testing': 'badge-pentest',
    'Incident Response': 'badge-incident',
    'SOC Monitoring': 'badge-soc',
    'Compliance Audit': 'badge-audit',
    'Security Training': 'badge-training'
  };
  return `<span class="tag ${map[t]||'tag-dark'}">${t}</span>`;
}

window.statusBadge  = statusBadge;
window.urgencyBadge = urgencyBadge;
window.issueTypeBadge = issueTypeBadge;

// ── Toast notification ──────────────────────────────────────────
function toast(msg, type='success') {
  const t = document.createElement('div');
  t.style.cssText = `position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);
    background:var(--dark-3);border:1px solid var(--${type==='success'?'success':'primary'});
    color:#fff;padding:.75rem 1.5rem;border-radius:6px;z-index:9999;font-size:.88rem;
    box-shadow:0 8px 30px rgba(0,0,0,.5);transition:opacity .4s;`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity='0'; setTimeout(()=>t.remove(),400); }, 3000);
}
window.toast = toast;
