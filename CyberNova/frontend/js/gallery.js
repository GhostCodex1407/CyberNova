/* gallery.js — load gallery items + lightbox */
(async function () {
  const grid    = document.getElementById('gallery-grid');
  const lb      = document.getElementById('lightbox');
  const lbImg   = document.getElementById('lb-img');
  const lbCap   = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  if (!grid) return;

  try {
    const data = await window.apiFetch('/api/gallery');
    if (!data.success || !data.data.length) {
      grid.innerHTML = '<p class="text-muted-custom">No gallery items yet.</p>';
      return;
    }
    grid.innerHTML = data.data.map(item => `
      <div class="g-item fade-in" data-url="${item.image_url}" data-caption="${item.caption || ''}" data-event="${item.event_name || ''}">
        <img src="${item.image_url}" alt="${item.caption || 'Gallery image'}" loading="lazy">
        <div class="g-overlay">
          <div>
            <div style="font-weight:600;font-size:.9rem;">${item.event_name || ''}</div>
            <div style="font-size:.8rem;color:#ccc;">${item.caption || ''}</div>
          </div>
        </div>
      </div>
    `).join('');

    // Re-observe fade-in for newly added items
    document.querySelectorAll('.fade-in').forEach(el => {
      el.style.opacity = '0'; el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity .6s ease, transform .6s ease';
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { el.style.opacity = '1'; el.style.transform = 'translateY(0)'; }
      }, { threshold: 0.1 }).observe(el);
    });

    // Lightbox open
    grid.addEventListener('click', e => {
      const item = e.target.closest('.g-item');
      if (!item) return;
      lbImg.src = item.dataset.url;
      lbCap.textContent = [item.dataset.event, item.dataset.caption].filter(Boolean).join(' — ');
      lb.classList.add('open');
    });
  } catch (err) {
    grid.innerHTML = '<p class="text-muted-custom">Failed to load gallery.</p>';
  }

  // Lightbox close
  if (lbClose) lbClose.addEventListener('click', () => lb.classList.remove('open'));
  if (lb) lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('open'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('open'); });
})();
