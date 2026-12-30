/* Sports Life Centre - app shell: router, sidebar, cart and checkout. */
(async function () {
  await SLC.seed();
  const s = SLC.session();
  if (!s) { location.replace('index.html?auth=required'); return; }
  const $ = id => document.getElementById(id);
  const esc = SLC.esc;
  const D = SLC.D;

  // [route, label, icon, membersOnly] ; ['sep', heading] starts a group
  const MEMBER_NAV = [
    ['sep', 'Shop'],
    ['shop', 'Shop Gear', 'fa-bag-shopping'],
    ['stringing', 'Stringing Service', 'fa-screwdriver-wrench'],
    ['orders', 'My Orders', 'fa-receipt'],
    ['sep', 'Play & Earn'],
    ['quest', 'Quest Dashboard', 'fa-star', true],
    ['play', 'Smash & Trivia', 'fa-gamepad', true],
    ['locker', 'Locker Room', 'fa-door-closed', true],
    ['community', 'Community Arena', 'fa-people-group', true],
    ['sep', 'Account'],
    ['account', 'My Account', 'fa-user-gear', true],
    ['feedback', 'Shop Feedback', 'fa-comment-dots'],
    ['help', 'Help & Store Info', 'fa-circle-question']
  ];
  const ADMIN_NAV = [
    ['admin', 'Admin Dashboard', 'fa-chart-line'],
    ['admin-inventory', 'Inventory', 'fa-boxes-stacked'],
    ['admin-orders', 'Orders', 'fa-receipt'],
    ['admin-stringing', 'Stringing Jobs', 'fa-screwdriver-wrench'],
    ['admin-members', 'Members', 'fa-users'],
    ['admin-feedback', 'Feedback & Polls', 'fa-comments'],
    ['shop', 'View Store', 'fa-store'],
    ['help', 'Help & Store Info', 'fa-circle-question']
  ];

  /* ---------- sidebar ---------- */
  function renderSidebar() {
    const u = SLC.currentUser(); const p = SLC.profile();
    const nav = SLC.isAdmin() ? ADMIN_NAV : MEMBER_NAV;
    const guest = SLC.isGuest();
    const route = currentRoute();
    const badges = {};
    if (SLC.isAdmin()) {
      badges['admin-orders'] = SLC.orders().filter(o => o.status === 'Processing').length;
      badges['admin-inventory'] = SLC.products().filter(p => p.stock <= 5).length;
      badges['admin-stringing'] = SLC.bookings().filter(b => b.status === 'Booked').length;
    }
    $('navSide').innerHTML = (SLC.isAdmin() ? '<li class="nav-sep">Management</li>' : '') + nav.map(n => n[0] === 'sep' ? '<li class="nav-sep">' + n[1] + '</li>' :
      '<li><a href="#' + n[0] + '" class="' + (route === n[0] ? 'active' : '') + '"' + (route === n[0] ? ' aria-current="page"' : '') + '><i class="fa-solid ' + n[2] + '"></i>' + n[1] +
      (guest && n[3] ? '<i class="fa-solid fa-lock lock" title="Members only"></i>' : '') + (badges[n[0]] ? '<span class="chip chip-red ms-auto">' + badges[n[0]] + '</span>' : '') + '</a></li>').join('') +
      '<li class="mt-2"><a href="#" id="logoutLink"><i class="fa-solid fa-right-from-bracket"></i>' + (guest ? 'Exit Guest Mode' : 'Log Out Account') + '</a></li>';
    $('logoutLink').onclick = e => { e.preventDefault(); sessionStorage.removeItem('slc_session'); location.href = 'index.html?bye=1'; };

    if (guest) {
      $('memberMini').innerHTML = '<div class="d-flex align-items-center gap-2 mb-2"><div class="member-mini av d-grid" style="place-items:center;color:#fff"><i class="fa-solid fa-user"></i></div>' +
        '<div><b>Guest Shopper</b><div class="small2 text-muted2">Browse and check out freely</div></div></div>' +
        '<div class="d-flex gap-1"><a class="btn btn-pink btn-sm flex-fill" href="index.html">Log In</a><a class="btn btn-outline-pink btn-sm flex-fill" href="index.html?mode=register">Join Free</a></div>';
      $('topChips').innerHTML = '';
    } else if (SLC.isAdmin()) {
      $('memberMini').innerHTML = '<div class="d-flex align-items-center gap-2"><div class="av d-grid" style="place-items:center;color:#fff;width:46px;height:46px;border-radius:50%;background:var(--navy)"><i class="fa-solid fa-user-shield"></i></div>' +
        '<div><b>' + esc(u.name) + '</b><div class="small2 text-muted2">Store Administrator</div></div></div>';
      $('topChips').innerHTML = '<span class="chip chip-lv"><i class="fa-solid fa-user-shield"></i> Admin</span>';
    } else {
      const lv = SLC.levelInfo(p.xp);
      $('memberMini').innerHTML = '<div class="d-flex align-items-center gap-2 mb-2"><div class="av">' + UI.avatar(p.avatar, { head: true }) + '</div>' +
        '<div class="min-w-0"><b class="text-truncate d-block">' + esc(u.name) + '</b><div class="small2 text-pink fw-bold">' + esc(SLC.displayTitle(p)) + ' Lv ' + lv.level + '</div></div></div>' +
        '<div class="d-flex gap-1 flex-wrap"><span class="chip chip-pts"><i class="fa-solid fa-star"></i>' + p.points + ' pts</span><span class="chip chip-coin"><i class="fa-solid fa-coins"></i>' + p.coins + '</span></div>' +
        '<div class="progress-slc mt-2" title="' + (lv.next ? lv.toNext + ' XP to Level ' + (lv.level + 1) : 'Max level') + '"><div style="width:' + lv.pct + '%"></div></div>';
      $('topChips').innerHTML = '<span class="chip chip-pts"><i class="fa-solid fa-star"></i>' + p.points + '</span><span class="chip chip-coin"><i class="fa-solid fa-coins"></i>' + p.coins + '</span>';
    }
    const bell = $('bellBtn'); const unread = SLC.unreadCount();
    bell.classList.toggle('d-none', !SLC.currentUser() || SLC.isAdmin());
    $('bellDot').textContent = unread; $('bellDot').style.display = unread ? '' : 'none';
    $('cartDot').textContent = SLC.cartCount();
    $('cartDot').style.display = SLC.cartCount() ? '' : 'none';
  }

  /* ---------- router ---------- */
  function currentRoute() { return (location.hash || '').replace('#', '').split('?')[0] || (SLC.isAdmin() ? 'admin' : 'shop'); }
  function render(quiet) {
    let route = currentRoute();
    let view = window.VIEWS[route];
    if (!view) { route = SLC.isAdmin() ? 'admin' : 'shop'; view = window.VIEWS[route]; history.replaceState(null, '', '#' + route); }
    if (view.admin && !SLC.isAdmin()) { location.hash = '#shop'; return; }
    if (SLC.isAdmin() && view.member) { location.hash = '#admin'; return; }
    $('pageTitle').textContent = view.title;
    document.title = view.title + ' - Sports Life Centre';
    const el = $('view');
    if (window.VIEWS._cleanup) { try { window.VIEWS._cleanup(); } catch (e) { } window.VIEWS._cleanup = null; }
    if (view.member && SLC.isGuest()) el.innerHTML = window.VIEWS.lockedHTML(view.title);
    else view.render(el);
    renderSidebar();
    $('sidebar').classList.remove('open'); $('backdrop').classList.remove('show');
    if (!quiet) window.scrollTo(0, 0);
  }
  window.APP = { render, renderSidebar, openCart, checkout, refresh: renderSidebar };
  window.addEventListener('hashchange', () => render());
  // Live sync: when another tab of this browser changes the data, refresh this tab too.
  let syncTimer = null;
  window.addEventListener('storage', e => {
    if (e.key && !e.key.startsWith('slc_')) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      if (!SLC.session()) { location.replace('index.html?auth=required'); return; }
      renderSidebar();
      const a = document.activeElement;
      const busy = document.querySelector('.modal.show') || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || currentRoute() === 'play';
      if (!busy) { const y = window.scrollY; render(true); window.scrollTo(0, y); }
    }, 300);
  });
  // links inside modals / the cart: close the overlay first, then navigate
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault();
    UI.hideModal(); try { bootstrap.Offcanvas.getInstance($('cartCanvas'))?.hide(); } catch (x) { }
    const target = '#' + a.dataset.go;
    if (location.hash === target) render(); else location.hash = target;
  });
  SLC.on(ev => { if (ev.type === 'cart') { renderSidebar(); if ($('cartCanvas').classList.contains('show')) renderCart(); } });

  $('bellBtn').onclick = () => {
    const p = SLC.profile(); if (!p) return;
    const list = p.notifications;
    UI.modal({ title: '<i class="fa-solid fa-bell text-pink me-2"></i>Notifications', body: list.length ? list.map(n =>
      '<div class="d-flex gap-2 py-2 border-bottom" style="border-color:#f1e5c0!important">' + (n.read ? '<span style="width:8px"></span>' : '<span class="mt-2 rounded-circle flex-none" style="width:8px;height:8px;background:var(--pink);flex:none"></span>') +
      '<div class="flex-grow-1"><div class="small' + (n.read ? '' : ' fw-bold') + '">' + esc(n.text) + '</div><div class="small2 text-muted2">' + SLC.fmtDateTime(n.t) + '</div></div>' +
      (n.link ? '<a href="' + esc(n.link) + '" class="btn btn-sm btn-soft align-self-center" data-go="' + esc(n.link.replace('#', '')) + '">View</a>' : '') + '</div>').join('')
      : '<div class="empty"><i class="fa-regular fa-bell d-block"></i>No notifications yet. We\'ll tell you here when your order or racket is ready.</div>' });
    SLC.markNotificationsRead(); renderSidebar();
  };
  $('menuBtn').onclick = () => { $('sidebar').classList.add('open'); $('backdrop').classList.add('show'); };
  $('backdrop').onclick = () => { $('sidebar').classList.remove('open'); $('backdrop').classList.remove('show'); };
  $('waFab').href = 'https://wa.me/' + D.SHOP.whatsapp + '?text=' + encodeURIComponent('Hi Sports Life Centre, I have a question about ');

  // live countdowns: any element with data-countdown="<ISO time>"
  setInterval(() => {
    document.querySelectorAll('[data-countdown]').forEach(n => { n.textContent = UI.countdownText(new Date(n.dataset.countdown) - Date.now()); });
  }, 1000);

  /* ---------- cart ---------- */
  const cartCanvas = new bootstrap.Offcanvas($('cartCanvas'));
  $('cartBtn').onclick = openCart;
  function openCart() { renderCart(); cartCanvas.show(); }
  function renderCart() {
    const c = SLC.cart();
    if (!c.length) {
      $('cartBody').innerHTML = '<div class="empty my-auto"><i class="fa-solid fa-cart-shopping d-block"></i><b>Your cart is empty</b><p class="small">Find your next racket in the Premium Gear Catalog.</p><a href="#shop" class="btn btn-pink btn-sm" data-go="shop">Shop Gear</a></div>';
      return;
    }
    const q = SLC.quote(null, 'pickup');
    $('cartBody').innerHTML = '<div class="flex-grow-1">' + c.map((l, i) => {
      const p = SLC.product(l.pid);
      if (!p || p.hidden) return '<div class="cart-line"><div class="flex-grow-1 small text-muted2">' + esc(p ? p.name : 'An item') + ' is no longer available.</div><button class="btn btn-link btn-sm text-danger p-0" data-rm="' + i + '">Remove</button></div>';
      return '<div class="cart-line"><div class="thumb">' + UI.productPic(p) + '</div><div class="flex-grow-1 min-w-0"><div class="fw-bold small">' + esc(p.name) + '</div>' +
        '<div class="small2 text-muted2">' + (l.size ? 'Size ' + esc(l.size) + ' · ' : '') + SLC.rm(SLC.price(p)) + (SLC.flashPct(p) ? ' <span class="text-pink">(-' + SLC.flashPct(p) + '%)</span>' : '') + '</div>' +
        '<div class="d-flex align-items-center gap-2 mt-1"><div class="qty"><button aria-label="Decrease" data-q="' + i + '" data-d="-1">−</button><span>' + l.qty + '</span><button aria-label="Increase" data-q="' + i + '" data-d="1">+</button></div>' +
        '<button class="btn btn-link btn-sm text-danger p-0" data-rm="' + i + '">Remove</button></div></div><div class="fw-bold small">' + SLC.rm(SLC.price(p) * l.qty) + '</div></div>';
    }).join('') + '</div>' +
      '<div class="pt-3"><div class="summary-row"><span>Subtotal</span><b>' + SLC.rm(q.subtotal) + '</b></div>' +
      (SLC.profile() ? '<div class="summary-row text-pink"><span><i class="fa-solid fa-star"></i> Points you will earn</span><b>+' + q.points + ' pts</b></div>' : '<div class="small text-muted2 mt-1"><i class="fa-solid fa-circle-info"></i> <a href="index.html?mode=register">Join free</a> to earn ' + SLC.pointsFor(q.subtotal) + ' points on this order.</div>') +
      '<button class="btn btn-pink w-100 mt-3 py-2" id="goCheckout">Checkout <i class="fa-solid fa-arrow-right ms-1"></i></button></div>';
    $('cartBody').querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
      const i = +b.dataset.q; const r = SLC.setQty(i, SLC.cart()[i].qty + Number(b.dataset.d));
      if (!r.ok && r.msg) UI.toast(r.msg, 'error');
    });
    $('cartBody').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => SLC.setQty(+b.dataset.rm, 0));
    $('goCheckout').onclick = () => { cartCanvas.hide(); setTimeout(checkout, 250); };
  }

  /* ---------- checkout ---------- */
  const PAYMENTS = [
    ['FPX Online Banking', 'fa-building-columns'], ['Touch \'n Go eWallet', 'fa-wallet'], ['GrabPay', 'fa-mobile-screen'], ['Boost', 'fa-bolt'], ['Cash at store', 'fa-money-bill']
  ];
  function checkout(presetCoupon) {
    if (!SLC.cart().length) return UI.toast('Your cart is empty.', 'error');
    const u = SLC.currentUser(); const p = SLC.profile();
    const coupons = p ? SLC.activeCoupons(p, ['pct', 'grip', 'gb']) : [];
    const body =
      '<div class="row g-4"><div class="col-lg-7">' +
      (u ? '<div class="small text-muted2 mb-2">Ordering as <b>' + esc(u.name) + '</b> (' + esc(u.email) + ')</div>' :
        '<h6 class="fw-bold">Guest details</h6><div class="row g-2 mb-3"><div class="col-6"><input class="form-control" id="coName" placeholder="Full name"></div><div class="col-6"><input class="form-control" id="coPhone" placeholder="Phone (01X-XXXXXXX)"></div><div class="col-12"><input class="form-control" id="coEmail" placeholder="Email for receipt (optional)"></div></div>') +
      (u ? '<div class="mb-3"><label class="form-label small fw-bold" for="coPhone">Phone for order updates</label><input class="form-control" id="coPhone" value="' + esc(u.phone || '') + '" placeholder="01X-XXXXXXX"></div>' : '') +
      '<h6 class="fw-bold">Delivery</h6><div class="row g-2 mb-2">' +
      '<div class="col-6"><label class="pay-opt"><input type="radio" name="dlv" value="pickup" checked><span><b>Store pickup</b><br><small class="text-muted2">Free · Tanah Merah</small></span></label></div>' +
      '<div class="col-6"><label class="pay-opt"><input type="radio" name="dlv" value="delivery"><span><b>Courier delivery</b><br><small class="text-muted2">RM8 · free above RM200</small></span></label></div></div>' +
      '<textarea class="form-control mb-3 d-none" id="coAddr" rows="2" placeholder="Full delivery address with postcode"></textarea>' +
      '<h6 class="fw-bold">Payment method</h6><div class="d-grid gap-2">' + PAYMENTS.map((m, i) => '<label class="pay-opt"><input type="radio" name="pay" value="' + esc(m[0]) + '"' + (i === 0 ? ' checked' : '') + '><i class="fa-solid ' + m[1] + ' text-navy"></i><span class="fw-bold small">' + esc(m[0]) + '</span></label>').join('') + '</div>' +
      '<div class="small text-muted2 mt-2"><i class="fa-solid fa-shield-halved"></i> Demo checkout: no real payment is taken.</div>' +
      '</div><div class="col-lg-5"><div class="card2 flat">' +
      (u ? '<label class="form-label small fw-bold" for="coCoupon">Coupon</label><select class="form-select mb-2" id="coCoupon"><option value="">No coupon</option>' +
        coupons.map(c => '<option value="' + esc(c.code) + '">' + esc(c.code) + ' - ' + esc(c.label) + '</option>').join('') + '</select>' +
        (coupons.length ? '' : '<div class="small2 text-muted2 mb-2">Redeem points for coupons in the <a href="#quest" data-go="quest">Quest Dashboard</a>.</div>') : '') +
      '<div id="coSummary"></div></div></div></div>';
    const m = UI.modal({ title: '<i class="fa-solid fa-lock text-pink me-2"></i>Secure Checkout', body, size: 'lg',
      footer: '<button class="btn btn-soft" data-bs-dismiss="modal">Back</button><button class="btn btn-pink px-4" id="placeBtn">Place Order</button>' });
    const el = m.el;
    const val = sel => { const n = el.querySelector(sel); return n ? n.value : ''; };
    function summary() {
      const dlv = el.querySelector('input[name=dlv]:checked').value;
      el.querySelector('#coAddr').classList.toggle('d-none', dlv !== 'delivery');
      const q = SLC.quote(val('#coCoupon'), dlv);
      el.querySelector('#coSummary').innerHTML = q.lines.map(l => '<div class="summary-row small"><span>' + esc(l.name) + (l.size ? ' (' + esc(l.size) + ')' : '') + ' × ' + l.qty + '</span><span>' + SLC.rm(l.unit * l.qty) + '</span></div>').join('') +
        '<hr class="my-2"><div class="summary-row"><span>Subtotal</span><span>' + SLC.rm(q.subtotal) + '</span></div>' +
        (q.discount ? '<div class="summary-row text-success"><span>Discount</span><span>− ' + SLC.rm(q.discount) + '</span></div>' : '') +
        '<div class="summary-row"><span>Shipping</span><span>' + (q.shipping ? SLC.rm(q.shipping) : 'Free') + '</span></div>' +
        '<div class="summary-row total"><span>Total</span><span>' + SLC.rm(q.total) + '</span></div>' +
        (u ? '<div class="summary-row text-pink small fw-bold"><span>Points earned</span><span>+' + q.points + ' pts</span></div>' : '') +
        (q.note ? '<div class="alert alert-warning py-1 px-2 small mt-2 mb-0">' + esc(q.note) + '</div>' : '');
    }
    if (presetCoupon && el.querySelector('#coCoupon')) el.querySelector('#coCoupon').value = presetCoupon;
    el.querySelectorAll('input[name=dlv]').forEach(r => r.onchange = summary);
    if (el.querySelector('#coCoupon')) el.querySelector('#coCoupon').onchange = summary;
    summary();
    el.querySelector('#placeBtn').onclick = () => {
      const btn = el.querySelector('#placeBtn');
      const f = { coupon: val('#coCoupon'), delivery: el.querySelector('input[name=dlv]:checked').value, address: val('#coAddr'),
        payment: (el.querySelector('input[name=pay]:checked') || {}).value, name: val('#coName'), phone: val('#coPhone'), email: val('#coEmail') };
      btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Processing payment…';
      setTimeout(() => {
        const r = SLC.placeOrder(f);
        btn.disabled = false; btn.textContent = 'Place Order';
        if (!r.ok) return UI.toast(r.msg, 'error');
        m.hide();
        renderSidebar();
        setTimeout(() => orderDone(r), 350);
      }, 900);
    };
  }
  function orderDone(r) {
    const o = r.order;
    if (!o.user) { const ids = JSON.parse(sessionStorage.getItem('slc_guest_orders') || '[]'); ids.unshift(o.id); sessionStorage.setItem('slc_guest_orders', JSON.stringify(ids)); }
    UI.modal({ title: '', body: '<div class="celebrate"><div class="burst text-success"><i class="fa-solid fa-circle-check"></i></div><h3 class="mt-2">Order placed!</h3>' +
      '<p class="mb-1">Order <b>' + esc(o.id) + '</b> · ' + SLC.rm(o.total) + '</p><p class="small text-muted2">' + (o.delivery === 'pickup' ? 'We will WhatsApp you when it is ready for pickup.' : 'We will send the tracking number to your phone.') + '</p>' +
      (r.rewards.points ? '<div class="chip chip-pts fs-6 px-3 py-2 mb-2">+' + r.rewards.points + ' points earned</div>' : '') +
      (r.rewards.spin ? '<p class="small mb-0">You also unlocked a <b>bonus spin</b> on the Spin the Shuttlecock Wheel!</p>' : '') +
      '<div class="d-flex gap-2 justify-content-center mt-3">' + (r.rewards.spin ? '<a href="#play?tab=spin" class="btn btn-pink" data-go="play?tab=spin">Spin now</a>' : '') +
      '<a href="#orders" class="btn btn-soft" data-go="orders">View my orders</a></div></div>' });
    if (location.hash.startsWith('#shop')) render();
  }

  const flash = sessionStorage.getItem('slc_flash');
  if (flash === 'welcome') { sessionStorage.removeItem('slc_flash'); setTimeout(() => UI.celebrate('Welcome to the club!', 'You received <b>100 SLC Coins</b>. Check in daily, play Smash Master and shop to level up.', 'fa-hand-sparkles'), 300); }
  render();
})();
