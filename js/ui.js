/* Sports Life Centre - shared UI helpers: toasts, modals, avatar and product drawings. */
window.UI = (function () {
  const D = window.SLC_DATA;
  const esc = s => SLC.esc(s);

  /* ---------- toasts ---------- */
  function toast(msg, type, icon) {
    let stack = document.querySelector('.toast-stack');
    if (!stack) { stack = document.createElement('div'); stack.className = 'toast-stack'; stack.setAttribute('aria-live', 'polite'); document.body.appendChild(stack); }
    const t = document.createElement('div');
    t.className = 'toast-slc ' + (type || '');
    const ic = icon || { success: 'fa-circle-check', error: 'fa-circle-exclamation', reward: 'fa-gift' }[type] || 'fa-circle-info';
    t.innerHTML = '<i class="fa-solid ' + ic + '"></i><div>' + msg + '</div>';
    stack.appendChild(t);
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, type === 'error' ? 4200 : 3200);
  }

  /* ---------- modal ---------- */
  let modalEl, modalObj;
  function ensureModal() {
    if (modalEl) return;
    modalEl = document.createElement('div');
    modalEl.className = 'modal fade'; modalEl.id = 'appModal'; modalEl.tabIndex = -1;
    modalEl.innerHTML = '<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable"><div class="modal-content">' +
      '<div class="modal-header"><h5 class="modal-title"></h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>' +
      '<div class="modal-body"></div><div class="modal-footer"></div></div></div>';
    document.body.appendChild(modalEl);
    modalObj = new bootstrap.Modal(modalEl);
    modalEl.addEventListener('hide.bs.modal', () => { hiding = true; });
    modalEl.addEventListener('hidden.bs.modal', () => {
      hiding = false;
      if (pendingShow) { const f = pendingShow; pendingShow = null; f(); return; }
      appOpen = false; lastClosed = Date.now();
    });
  }
  let hiding = false, pendingShow = null;
  function modal(o) {
    ensureModal();
    appOpen = true;
    if (celObj && celEl.classList.contains('show')) celObj.hide();
    const handle = { el: modalEl, hide: () => modalObj.hide() };
    const fill = () => {
      const dlg = modalEl.querySelector('.modal-dialog');
      dlg.className = 'modal-dialog modal-dialog-centered modal-dialog-scrollable' + (o.size ? ' modal-' + o.size : '');
      modalEl.querySelector('.modal-title').innerHTML = o.title || '';
      modalEl.querySelector('.modal-body').innerHTML = o.body || '';
      const f = modalEl.querySelector('.modal-footer');
      f.innerHTML = o.footer || ''; f.style.display = o.footer ? '' : 'none';
    };
    // If the previous pop-up is still closing, wait for it, otherwise Bootstrap ignores the new one.
    if (hiding) { fill(); pendingShow = () => { modalObj.show(); if (o.onShow) setTimeout(() => o.onShow(modalEl), 0); }; return handle; }
    const already = modalEl.classList.contains('show');
    fill();
    modalObj.show();
    if (already) modalEl.focus(); // content was swapped inside an open pop-up: keep keyboard focus (Esc, Tab) inside it
    if (o.onShow) setTimeout(() => o.onShow(modalEl), 0);
    return handle;
  }
  function hideModal() { if (modalObj) modalObj.hide(); }
  function confirmBox(title, msg, okLabel, danger) {
    return new Promise(resolve => {
      let answered = false;
      const m = modal({ title, body: '<p class="mb-0">' + msg + '</p>',
        footer: '<button class="btn btn-soft" data-bs-dismiss="modal">Cancel</button><button class="btn ' + (danger ? 'btn-danger' : 'btn-pink') + '" id="cfOk">' + (okLabel || 'Confirm') + '</button>' });
      m.el.querySelector('#cfOk').onclick = () => { answered = true; m.hide(); resolve(true); };
      // listen for "closed" only once this dialog is actually on screen
      m.el.addEventListener('shown.bs.modal', function s() {
        m.el.removeEventListener('shown.bs.modal', s);
        m.el.addEventListener('hidden.bs.modal', function h() { m.el.removeEventListener('hidden.bs.modal', h); if (!answered) resolve(false); });
      });
    });
  }

  /* ---------- reward celebrations ----------
     Celebrations use their own modal and wait until any normal modal (checkout, confirm, receipt)
     has been closed for a moment, so two pop-ups never fight over the screen. */
  const queue = [];
  let showing = false, celEl = null, celObj = null, appOpen = false, lastClosed = 0;
  function celebrate(title, html, icon) {
    queue.push({ title, html, icon });
    if (!showing) next();
  }
  function next() {
    if (!queue.length) { showing = false; return; }
    showing = true;
    if (appOpen || Date.now() - lastClosed < 700) { setTimeout(next, 300); return; }
    const c = queue.shift();
    if (!celEl) {
      celEl = document.createElement('div'); celEl.className = 'modal fade'; celEl.tabIndex = -1;
      celEl.innerHTML = '<div class="modal-dialog modal-dialog-centered"><div class="modal-content"><div class="modal-body"></div></div></div>';
      document.body.appendChild(celEl); celObj = new bootstrap.Modal(celEl);
      celEl.addEventListener('hidden.bs.modal', () => setTimeout(next, 150));
    }
    celEl.querySelector('.modal-body').innerHTML = '<div class="celebrate"><div class="burst"><i class="fa-solid ' + (c.icon || 'fa-trophy') + '"></i></div><h3 class="mt-2">' + c.title + '</h3><div class="text-muted2">' + c.html + '</div><button class="btn btn-pink mt-3 px-4" data-bs-dismiss="modal">Awesome!</button></div>';
    celObj.show();
  }
  SLC.on(ev => {
    if (ev.type === 'badge') toast('Badge unlocked: <b>' + esc(ev.badge.name) + '</b>', 'reward', 'fa-medal');
    if (ev.type === 'levelup') celebrate('Level ' + ev.level + ' reached!', 'You are now a <b>' + esc(ev.title) + '</b>. Keep playing and shopping to climb the leaderboard.', 'fa-arrow-up-right-dots');
    if (ev.type === 'milestone') toast('Milestone reward: ' + esc(ev.milestone.label), 'reward', 'fa-flag-checkered');
  });

  /* ---------- drawings ---------- */
  function jersey(id) { return D.JERSEYS.find(j => j.id === id) || D.JERSEYS[0]; }
  function racketColor(id) { return (D.RACKETS.find(r => r.id === id) || D.RACKETS[0]).color; }
  function hairPath(style, color) {
    const base = '<path d="M37 62 Q36 34 60 34 Q84 34 83 62 Q77 45 60 45 Q43 45 37 62Z" fill="' + color + '"/>';
    if (style === 'spiky') return '<path d="M37 63 L39 44 L46 50 L49 34 L56 45 L61 29 L66 45 L72 34 L75 50 L81 44 L83 63 Q75 47 60 47 Q45 47 37 63Z" fill="' + color + '"/>';
    if (style === 'pony') return '<ellipse cx="85" cy="66" rx="7" ry="15" fill="' + color + '"/>' + base + '<circle cx="82" cy="52" r="4" fill="#e8457a"/>';
    if (style === 'bun') return '<circle cx="60" cy="31" r="10" fill="' + color + '"/>' + base;
    return base;
  }
  // Returns an SVG of the 2D athlete avatar. a = { hair, hairColor, skin, jersey, racket }
  function avatar(a, opts) {
    a = Object.assign({ hair: 'short', hairColor: '#1e2a44', skin: '#f6d5b8', jersey: 'pink', racket: 'std' }, a || {});
    const j = jersey(a.jersey); const rc = racketColor(a.racket);
    const head = opts && opts.head;
    const vb = head ? '22 18 76 76' : '0 0 120 140';
    const golden = a.racket === 'golden' ? '<circle cx="104" cy="44" r="24" fill="#f1c40f" opacity=".25"/>' : '';
    return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Athlete avatar">' +
      (head ? '' : golden +
      // racket
      '<g transform="rotate(14 104 50)"><rect x="101.5" y="66" width="5" height="44" rx="2" fill="#333"/><rect x="100.5" y="96" width="7" height="20" rx="3" fill="' + (a.racket === 'golden' ? '#b8860b' : '#1e2a44') + '"/>' +
      '<ellipse cx="104" cy="46" rx="14" ry="20" fill="rgba(255,255,255,.35)" stroke="' + rc + '" stroke-width="4"/>' +
      '<path d="M96 36 H112 M94 44 H114 M94 52 H114 M96 60 H112 M100 28 V64 M104 26 V66 M108 28 V64" stroke="#fff" stroke-width=".8" opacity=".8"/></g>') +
      // body
      '<path d="M28 140 L32 104 Q60 88 88 104 L92 140Z" fill="' + j.a + '"/>' +
      '<path d="M50 94 L60 108 L70 94" fill="none" stroke="' + j.b + '" stroke-width="4"/>' +
      '<rect x="56" y="112" width="8" height="18" rx="2" fill="' + j.b + '" opacity=".85"/>' +
      '<path d="M88 104 Q98 108 100 112" stroke="' + a.skin + '" stroke-width="8" stroke-linecap="round" fill="none"/>' +
      '<path d="M32 104 Q22 116 24 132" stroke="' + a.skin + '" stroke-width="8" stroke-linecap="round" fill="none"/>' +
      '<rect x="54" y="80" width="12" height="14" rx="4" fill="' + a.skin + '"/>' +
      // head
      '<circle cx="60" cy="62" r="23" fill="' + a.skin + '"/>' +
      '<circle cx="51" cy="64" r="2.6" fill="#1e2a44"/><circle cx="69" cy="64" r="2.6" fill="#1e2a44"/>' +
      '<path d="M52 73 Q60 79 68 73" stroke="#1e2a44" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="46" cy="71" r="3" fill="#ff9bb8" opacity=".55"/><circle cx="74" cy="71" r="3" fill="#ff9bb8" opacity=".55"/>' +
      hairPath(a.hair, a.hairColor) +
      '</svg>';
  }

  function shade(hex, amt) {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt)), b = Math.max(0, Math.min(255, (n & 255) + amt));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  // Simple vector drawing for each product category (no photos needed)
  function productArt(p) {
    const c = p.color || '#e8457a', d = shade(c, -40);
    let g = '';
    if (p.category === 'racket') {
      g = '<ellipse cx="60" cy="40" rx="26" ry="32" fill="rgba(255,255,255,.6)" stroke="' + c + '" stroke-width="6"/>' +
        '<g stroke="#bbb" stroke-width="1">' + [20, 28, 36, 44, 52, 60].map(y => '<line x1="36" y1="' + y + '" x2="84" y2="' + y + '"/>').join('') +
        [44, 52, 60, 68, 76].map(x => '<line x1="' + x + '" y1="10" x2="' + x + '" y2="70"/>').join('') + '</g>' +
        '<rect x="57" y="72" width="6" height="26" fill="' + d + '"/><rect x="54" y="96" width="12" height="22" rx="4" fill="#1e2a44"/>' +
        '<path d="M54 100 L66 104 M54 106 L66 110 M54 112 L66 116" stroke="' + c + '" stroke-width="1.5"/>';
    } else if (p.category === 'shuttle') {
      g = '<path d="M44 88 L28 24 Q60 14 92 24 L76 88Z" fill="#fff" stroke="#d8d2c0" stroke-width="2"/>' +
        '<path d="M50 88 L42 22 M60 88 L60 18 M70 88 L78 22" stroke="#d8d2c0" stroke-width="1.5"/>' +
        '<path d="M36 52 Q60 46 84 52" stroke="' + (c === '#f1c40f' ? '#e1b307' : '#e8457a') + '" stroke-width="3" fill="none"/>' +
        '<path d="M44 88 Q60 84 76 88 L74 100 Q60 112 46 100Z" fill="' + (c === '#f1c40f' ? '#f1c40f' : '#f4ead2') + '" stroke="#c9b98d" stroke-width="2"/>';
    } else if (p.category === 'shoes') {
      g = '<path d="M14 82 Q14 56 30 50 L48 48 Q56 60 72 64 L100 72 Q110 76 108 88 L14 88Z" fill="' + c + '"/>' +
        '<path d="M14 88 L108 88 Q108 98 98 98 L20 98 Q14 98 14 88Z" fill="#fff" stroke="#ddd"/>' +
        '<path d="M44 56 L52 70 M52 54 L60 68 M60 58 L66 68" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M70 72 Q86 70 100 80" stroke="' + d + '" stroke-width="4" fill="none"/>';
    } else if (p.category === 'apparel') {
      g = '<path d="M38 20 L22 30 L10 52 L26 60 L32 50 L32 104 L88 104 L88 50 L94 60 L110 52 L98 30 L82 20 Q60 34 38 20Z" fill="' + c + '"/>' +
        '<path d="M44 21 Q60 32 76 21" stroke="' + shade(c, 60) + '" stroke-width="4" fill="none"/>' +
        '<path d="M32 64 L88 64" stroke="' + shade(c, 50) + '" stroke-width="5"/>' +
        '<text x="60" y="88" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="Outfit, sans-serif">SLC</text>';
    } else if (p.category === 'bag') {
      g = '<rect x="12" y="38" width="96" height="52" rx="22" fill="' + c + '"/>' +
        '<rect x="22" y="48" width="76" height="32" rx="14" fill="' + shade(c, 30) + '"/>' +
        '<path d="M30 38 Q60 6 90 38" stroke="#1e2a44" stroke-width="5" fill="none"/>' +
        '<path d="M28 64 H92" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/>';
    } else {
      g = '<rect x="20" y="44" width="80" height="34" rx="17" fill="' + c + '"/>' +
        '<path d="M34 44 L46 78 M50 44 L62 78 M66 44 L78 78 M82 44 L92 70" stroke="' + shade(c, -35) + '" stroke-width="3"/>' +
        '<circle cx="60" cy="61" r="7" fill="#fff" opacity=".7"/>';
    }
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(p.name) + '">' + g + '</svg>';
  }

  /* Product photo: uses a photo when one exists, otherwise the vector drawing.
     Photos come from (1) an upload by the admin (saved in this browser) or
     (2) a file in the images/ folder named after the product id, e.g. images/r1.jpg. */
  let missing; try { missing = new Set(JSON.parse(sessionStorage.getItem('slc_nophoto') || '[]')); } catch (e) { missing = new Set(); }
  window.__slcNoPhoto = function (img) {
    const id = img.getAttribute('data-pid'); missing.add(id);
    try { sessionStorage.setItem('slc_nophoto', JSON.stringify([...missing])); } catch (e) { }
    img.remove();
  };
  function productPic(p, svgStyle) {
    let art = productArt(p); if (svgStyle) art = art.replace('<svg ', '<svg style="' + svgStyle + '" ');
    const src = p.imgData || (missing.has(p.id) ? '' : 'images/' + encodeURIComponent(p.id) + '.jpg');
    return art + (src ? '<img class="p-photo" src="' + esc(src) + '" alt="' + esc(p.name) + '" loading="lazy" data-pid="' + esc(p.id) + '" onerror="__slcNoPhoto(this)">' : '');
  }
  async function shrinkImage(file, max) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.82);
    } finally { URL.revokeObjectURL(url); }
  }

  function countdownText(ms) {
    if (ms <= 0) return '00h : 00m : 00s';
    const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    const pad = n => String(n).padStart(2, '0');
    return (h >= 24 ? Math.floor(h / 24) + 'd ' + pad(h % 24) : pad(h)) + 'h : ' + pad(m) + 'm : ' + pad(sec) + 's';
  }
  function statusChip(s) { return '<span class="status st-' + esc(String(s).replace(/\s+/g, '-')) + '">' + esc(s) + '</span>'; }
  function starsRO(n) { return '<span class="stars-ro" aria-label="' + n + ' of 5 stars">' + '★'.repeat(n) + '<span style="color:#e2d3a3">' + '★'.repeat(5 - n) + '</span></span>'; }

  return { toast, modal, hideModal, confirm: confirmBox, celebrate, avatar, productArt, productPic, shrinkImage, countdownText, statusChip, starsRO, shade };
})();
