/* testimonials.js — load testimonials + star rating submission */
(async function () {
  const list    = document.getElementById('testimonials-list');
  const form    = document.getElementById('testi-form');
  const starsEl = document.getElementById('star-picker');
  let selectedRating = 0;

  // ── Star Picker ──────────────────────────────────────────────
  if (starsEl) {
    starsEl.innerHTML = [1,2,3,4,5].map(i =>
      `<span class="s" data-val="${i}">★</span>`
    ).join('');

    starsEl.querySelectorAll('.s').forEach(star => {
      star.addEventListener('click', () => {
        selectedRating = +star.dataset.val;
        starsEl.querySelectorAll('.s').forEach(s => s.classList.toggle('on', +s.dataset.val <= selectedRating));
      });
      star.addEventListener('mouseenter', () => {
        starsEl.querySelectorAll('.s').forEach(s => s.classList.toggle('on', +s.dataset.val <= +star.dataset.val));
      });
    });
    starsEl.addEventListener('mouseleave', () => {
      starsEl.querySelectorAll('.s').forEach(s => s.classList.toggle('on', +s.dataset.val <= selectedRating));
    });
  }

  // ── Load approved testimonials ───────────────────────────────
  async function loadTestimonials() {
    if (!list) return;
    try {
      const data = await window.apiFetch('/api/testimonials');
      if (!data.success || !data.data.length) {
        list.innerHTML = '<p class="text-muted-custom">No testimonials yet. Be the first!</p>';
        return;
      }
      list.innerHTML = data.data.map(t => `
        <div class="col-md-6 col-lg-4 fade-in">
          <div class="testi-card">
            <div class="quote">"</div>
            <p class="message">${escHtml(t.message)}</p>
            <div class="stars stars-static mb-2">${stars(t.rating)}</div>
            <div class="d-flex align-items-center gap-2 mt-2">
              <div class="testi-avatar">${t.client_name.charAt(0)}</div>
              <div>
                <div style="font-weight:600;font-size:.9rem;">${escHtml(t.client_name)}</div>
                <div style="font-size:.78rem;color:var(--text-muted);">${escHtml(t.company||'')}</div>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    } catch {
      list.innerHTML = '<p class="text-muted-custom">Failed to load testimonials.</p>';
    }
  }

  // ── Submit ───────────────────────────────────────────────────
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!selectedRating) { window.showAlert('testi-alert', 'error', 'Please select a star rating.'); return; }
      const payload = {
        client_name: form.testi_name.value.trim(),
        company:     form.testi_company.value.trim(),
        rating:      selectedRating,
        message:     form.testi_message.value.trim()
      };
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Submitting…';
      const data = await window.apiFetch('/api/testimonials', { method: 'POST', body: JSON.stringify(payload) });
      btn.disabled = false; btn.textContent = 'Submit Testimonial';
      if (data.success) {
        window.showAlert('testi-alert', 'success', data.message);
        form.reset(); selectedRating = 0;
        starsEl && starsEl.querySelectorAll('.s').forEach(s => s.classList.remove('on'));
      } else {
        window.showAlert('testi-alert', 'error', data.message || 'Submission failed.');
      }
    });
  }

  function stars(r) {
    return [1,2,3,4,5].map(i => `<span class="s ${i<=r?'on':''}" style="cursor:default">★</span>`).join('');
  }
  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  await loadTestimonials();
})();
