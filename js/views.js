/* Sports Life Centre - member pages (shop, stringing, quest, locker, community, orders, feedback, help). */
window.VIEWS = (function () {
  const D = SLC.D;
  const esc = SLC.esc;
  const V = {};
  const param = name => new URLSearchParams((location.hash.split('?')[1] || '')).get(name);
  const refresh = () => { APP.renderSidebar(); };

  V.lockedHTML = title => '<div class="card2 locked-panel"><div class="ic"><i class="fa-solid fa-lock"></i></div><h3>' + esc(title) + ' is for members</h3>' +
    '<p class="text-muted2 mx-auto" style="max-width:420px">Create a free account to earn points, unlock badges, customise your athlete and compete on the Sports Life Leaderboard. You get 100 SLC Coins when you join.</p>' +
    '<a class="btn btn-pink px-4" href="index.html?mode=register">Join Free</a> <a class="btn btn-soft" href="index.html">Log In</a></div>';

  /* =====================================================================
     SHOP
     ===================================================================== */
  const shopState = { q: '', cat: 'all', skill: 'all', max: 800, sort: 'featured', wish: false };
  V.shop = { title: 'Shop Premium Gear', render(el) {
    const p = SLC.profile();
    const maxPrice = Math.ceil(Math.max(...SLC.products().map(x => x.price)) / 50) * 50;
    if (shopState.max > maxPrice || shopState.max === 800) shopState.max = maxPrice;
    el.innerHTML =
      '<div class="hero mb-4"><i class="fa-solid fa-feather deco" aria-hidden="true"></i>' +
      '<h2>Elevate Your <span>Badminton Game</span></h2>' +
      '<p class="text-muted2 mb-3" style="max-width:560px">Welcome to Sports Life Centre. Explore premium rackets, high-performance shoes and professional stringing. Play our badminton games to earn points and claim exclusive vouchers!</p>' +
      '<a class="btn btn-pink" href="' + (p ? '#play' : 'index.html?mode=register') + '"><i class="fa-solid fa-play me-1"></i> Play &amp; Earn Points</a> ' +
      '<a class="btn btn-soft ms-1" href="#stringing"><i class="fa-solid fa-screwdriver-wrench me-1"></i> Book Stringing</a>' +
      '<div class="flash-bar"><span><i class="fa-solid fa-bolt text-pink"></i> <b>FLASH SALE:</b> 3 new deals every day, up to 20% off.</span><span>Today\'s deals end in: <span class="countdown" data-countdown="' + SLC.flashEndsAt().toISOString() + '">' + UI.countdownText(SLC.flashEndsAt() - Date.now()) + '</span></span></div></div>' +
      '<div class="section-title"><i class="fa-solid fa-store"></i> Premium Gear Catalog</div>' +
      '<div class="card2 flat mb-3 py-3"><div class="filters">' +
      '<div class="input-group" style="max-width:260px"><span class="input-group-text bg-white"><i class="fa-solid fa-magnifying-glass text-muted2"></i></span><input class="form-control" id="fQ" placeholder="Search gear or brand" aria-label="Search"></div>' +
      '<select class="form-select" id="fSkill" style="max-width:190px" aria-label="Skill level"><option value="all">All skill levels</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="pro">Professional</option></select>' +
      '<div class="d-flex align-items-center gap-2" style="min-width:220px"><label class="small fw-bold text-nowrap" for="fMax">Budget ≤ <span id="fMaxV"></span></label><input type="range" class="form-range" id="fMax" min="50" max="' + maxPrice + '" step="10"></div>' +
      '<select class="form-select" id="fSort" style="max-width:190px" aria-label="Sort"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name A-Z</option><option value="flash">Flash deals first</option></select>' +
      (p ? '<div class="form-check form-switch mb-0"><input class="form-check-input" type="checkbox" id="fWish"><label class="form-check-label small fw-bold" for="fWish"><i class="fa-solid fa-heart text-pink"></i> Wishlist</label></div>' : '') +
      '</div><div class="cat-chips mt-3" id="fCats"></div></div>' +
      '<div class="small text-muted2 mb-2" id="fCount"></div><div class="product-grid" id="grid"></div>' +
      '<div class="section-title mt-5"><i class="fa-solid fa-calendar-days"></i> Events &amp; News</div><div class="card2 flat">' +
      D.EVENTS.map(e => { const d = new Date(e.date + 'T00:00'); return '<div class="event"><div class="dt"><b>' + d.getDate() + '</b><small>' + d.toLocaleDateString('en-GB', { month: 'short' }) + ' ' + d.getFullYear() + '</small></div><div><b>' + esc(e.title) + '</b><div class="small text-muted2">' + esc(e.text) + '</div></div></div>'; }).join('') + '</div>';

    const $ = s => el.querySelector(s);
    $('#fQ').value = shopState.q; $('#fSkill').value = shopState.skill; $('#fMax').value = shopState.max; $('#fSort').value = shopState.sort;
    if ($('#fWish')) $('#fWish').checked = shopState.wish;
    $('#fCats').innerHTML = [{ id: 'all', label: 'All Gear', icon: 'fa-border-all' }].concat(D.CATEGORIES).map(c =>
      '<button type="button" data-cat="' + c.id + '" class="' + (shopState.cat === c.id ? 'active' : '') + '"><i class="fa-solid ' + c.icon + ' me-1"></i>' + c.label + '</button>').join('');
    $('#fCats').querySelectorAll('button').forEach(b => b.onclick = () => { shopState.cat = b.dataset.cat; $('#fCats').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); draw(); });
    $('#fQ').oninput = e => { shopState.q = e.target.value; draw(); };
    $('#fSkill').onchange = e => { shopState.skill = e.target.value; draw(); };
    $('#fMax').oninput = e => { shopState.max = +e.target.value; draw(); };
    $('#fSort').onchange = e => { shopState.sort = e.target.value; draw(); };
    if ($('#fWish')) $('#fWish').onchange = e => { shopState.wish = e.target.checked; draw(); };

    function draw() {
      const prof = SLC.profile();
      $('#fMaxV').textContent = 'RM' + shopState.max;
      const q = shopState.q.trim().toLowerCase();
      let list = SLC.products().filter(x => !x.hidden &&
        (shopState.cat === 'all' || x.category === shopState.cat) &&
        (shopState.skill === 'all' || x.skill === shopState.skill || x.skill === 'all') &&
        SLC.price(x) <= shopState.max &&
        (!q || (x.name + ' ' + x.brand + ' ' + x.category).toLowerCase().includes(q)) &&
        (!shopState.wish || (prof && prof.wishlist.includes(x.id))));
      const s = shopState.sort;
      if (s === 'low') list.sort((a, b) => SLC.price(a) - SLC.price(b));
      if (s === 'high') list.sort((a, b) => SLC.price(b) - SLC.price(a));
      if (s === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
      if (s === 'flash') list.sort((a, b) => SLC.flashPct(b) - SLC.flashPct(a));
      $('#fCount').textContent = list.length + ' item' + (list.length === 1 ? '' : 's') + ' found';
      if (!list.length) { $('#grid').innerHTML = '<div class="empty" style="grid-column:1/-1"><i class="fa-solid fa-box-open d-block"></i>No gear matches these filters. Try a higher budget or another category.</div>'; return; }
      $('#grid').innerHTML = list.map(x => {
        const pr = SLC.price(x); const wished = prof && prof.wishlist.includes(x.id);
        return '<div class="p-card"><div class="p-art" data-open="' + x.id + '" role="button" tabindex="0" aria-label="View ' + esc(x.name) + '">' + UI.productPic(x) +
          '<div class="p-tags">' + (SLC.flashPct(x) ? '<span class="tag tag-flash">Flash -' + SLC.flashPct(x) + '%</span>' : '') +
          (x.stock === 0 ? '<span class="tag tag-out">Sold out</span>' : x.stock <= 5 ? '<span class="tag tag-low">Only ' + x.stock + ' left</span>' : '') + '</div>' +
          (prof ? '<button class="wish ' + (wished ? 'on' : '') + '" data-wish="' + x.id + '" aria-label="' + (wished ? 'Remove from' : 'Add to') + ' wishlist"><i class="fa-' + (wished ? 'solid' : 'regular') + ' fa-heart"></i></button>' : '') + '</div>' +
          '<div class="p-body"><div class="p-name" data-open="' + x.id + '" role="button" tabindex="0">' + esc(x.name) + '</div><div class="p-meta">' + esc(x.brand) + ' · ' + D.SKILLS[x.skill] + (SLC.rating(x.id).count ? ' · <span class="stars-ro">★</span> ' + SLC.rating(x.id).avg + ' (' + SLC.rating(x.id).count + ')' : '') + '</div>' +
          '<div class="mt-auto d-flex align-items-end justify-content-between"><div><div class="p-price">' + SLC.rm(pr) + (SLC.flashPct(x) ? '<s>' + SLC.rm(x.price) + '</s>' : '') + '</div><div class="p-pts">+' + SLC.pointsFor(pr) + ' pts</div></div>' +
          '<button class="btn btn-pink btn-sm" data-add="' + x.id + '"' + (x.stock === 0 ? ' disabled' : '') + ' aria-label="Add ' + esc(x.name) + ' to cart"><i class="fa-solid fa-cart-plus"></i></button></div></div></div>';
      }).join('');
      $('#grid').querySelectorAll('[data-open]').forEach(n => { n.onclick = e => { if (!e.target.closest('[data-wish]')) productModal(n.dataset.open); }; n.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === n) { e.preventDefault(); productModal(n.dataset.open); } }; });
      $('#grid').querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
        const pr = SLC.product(b.dataset.add);
        if (pr.sizes) return productModal(pr.id);
        const r = SLC.addToCart(pr.id, 1);
        UI.toast(r.ok ? 'Added <b>' + esc(pr.name) + '</b> to cart' : r.msg, r.ok ? 'success' : 'error');
      });
      $('#grid').querySelectorAll('[data-wish]').forEach(b => b.onclick = e => {
        e.stopPropagation();
        const pp = SLC.profile(); const id = b.dataset.wish; const i = pp.wishlist.indexOf(id);
        if (i >= 0) pp.wishlist.splice(i, 1); else pp.wishlist.push(id);
        SLC.saveProfile(pp); draw();
      });
    }
    draw();
  } };

  function productModal(id) {
    const x = SLC.product(id); const pr = SLC.price(x);
    const sizes = x.sizes ? (x.category === 'shoes' ? D.SHOE_SIZES : D.APPAREL_SIZES) : null;
    let size = '', qty = 1;
    const m = UI.modal({ title: esc(x.name), size: 'lg', body:
      '<div class="row g-4"><div class="col-md-5"><div class="p-art rounded-4" style="height:260px">' + UI.productPic(x, 'width:200px;height:200px') + '</div></div>' +
      '<div class="col-md-7"><div class="d-flex gap-1 flex-wrap mb-2"><span class="chip chip-lv">' + esc(x.brand) + '</span><span class="chip chip-gray">' + D.SKILLS[x.skill] + '</span>' +
      (SLC.flashPct(x) ? '<span class="chip chip-red">Flash -' + SLC.flashPct(x) + '%</span>' : '') + (x.stock <= 5 ? '<span class="chip chip-coin">' + (x.stock ? 'Only ' + x.stock + ' left' : 'Sold out') + '</span>' : '<span class="chip chip-green">In stock</span>') + '</div>' +
      '<p>' + esc(x.desc) + '</p><div class="p-price fs-4">' + SLC.rm(pr) + (SLC.flashPct(x) ? '<s>' + SLC.rm(x.price) + '</s>' : '') + '</div>' +
      '<div class="p-pts mb-3">Earn +' + SLC.pointsFor(pr) + ' points with this item</div>' +
      (sizes ? '<div class="d-flex justify-content-between align-items-center mb-1"><b class="small">Choose size</b><a href="#" class="small" id="sgLink"><i class="fa-solid fa-ruler"></i> Size guide</a></div><div class="size-btns mb-3" id="sizes">' + sizes.map(s => '<button type="button" data-s="' + s + '">' + s + '</button>').join('') + '</div>' : '') +
      '<div class="d-flex align-items-center gap-3"><div class="qty"><button id="qM" aria-label="Decrease">−</button><span id="qV">1</span><button id="qP" aria-label="Increase">+</button></div>' +
      '<button class="btn btn-pink flex-fill" id="addBtn"' + (x.stock ? '' : ' disabled') + '><i class="fa-solid fa-cart-plus me-1"></i> Add to Cart</button></div>' +
      (x.category === 'racket' ? '<div class="small text-muted2 mt-3"><i class="fa-solid fa-screwdriver-wrench text-pink"></i> Need it strung? <a href="#stringing" data-go="stringing">Book our stringing service</a> after you buy.</div>' : '') +
      '</div></div>' + reviewsHTML(x.id) });
    const q = s => m.el.querySelector(s);
    bindReviewForm(m.el, x.id, () => { m.hide(); setTimeout(() => productModal(id), 400); });
    if (sizes) {
      m.el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { size = b.dataset.s; m.el.querySelectorAll('[data-s]').forEach(z => z.classList.toggle('active', z === b)); });
      q('#sgLink').onclick = e => { e.preventDefault(); sizeGuide(x.category); };
    }
    q('#qM').onclick = () => { qty = Math.max(1, qty - 1); q('#qV').textContent = qty; };
    q('#qP').onclick = () => { qty = Math.min(x.stock || 1, qty + 1); q('#qV').textContent = qty; };
    q('#addBtn').onclick = () => {
      const r = SLC.addToCart(x.id, qty, size);
      if (!r.ok) return UI.toast(r.msg, 'error');
      m.hide(); UI.toast('Added <b>' + esc(x.name) + '</b>' + (size ? ' (' + esc(size) + ')' : '') + ' to cart', 'success');
    };
  }

  /* ---------- product reviews ---------- */
  function reviewsHTML(pid) {
    const list = SLC.reviews(pid); const r = SLC.rating(pid); const st = SLC.reviewStatus(pid);
    return '<hr><div class="d-flex justify-content-between align-items-center mb-2"><b>Customer reviews</b>' + (r.count ? '<span>' + UI.starsRO(Math.round(r.avg)) + ' <b>' + r.avg + '</b> <span class="small text-muted2">(' + r.count + ')</span></span>' : '') + '</div>' +
      (list.length ? list.slice(0, 5).map(x => '<div class="py-2 border-bottom" style="border-color:#f1e5c0!important"><div class="d-flex justify-content-between">' + UI.starsRO(x.rating) + '<span class="small2 text-muted2">' + SLC.fmtDate(x.createdAt) + '</span></div><div class="small">' + esc(x.text) + '</div><div class="small2 text-muted2">' + esc(x.name) + ' · Verified purchase</div></div>').join('')
        : '<p class="small text-muted2">No reviews yet.</p>') +
      (st.can ? '<div class="mt-3 p-3 rounded-4" style="background:#f3efe3"><b class="small">Write a review <span class="text-pink">(+5 pts)</span></b><div class="stars d-block my-1" data-revstars>' + [1, 2, 3, 4, 5].map(n => '<button type="button" data-rv="' + n + '" aria-label="' + n + ' stars">★</button>').join('') + '</div>' +
        '<textarea class="form-control form-control-sm" id="rvText" rows="2" maxlength="400" placeholder="How was it on court?"></textarea><button class="btn btn-pink btn-sm mt-2" id="rvSend">Post review</button></div>'
        : st.why === 'buy' ? '<p class="small2 text-muted2 mt-2 mb-0">Only customers whose order for this item is completed can review it.</p>' : '');
  }
  function bindReviewForm(root, pid, after) {
    const box = root.querySelector('[data-revstars]'); if (!box) return;
    let stars = 0;
    box.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => { stars = +b.dataset.rv; box.querySelectorAll('[data-rv]').forEach(z => z.classList.toggle('on', +z.dataset.rv <= stars)); });
    root.querySelector('#rvSend').onclick = () => {
      const r = SLC.addReview(pid, stars, root.querySelector('#rvText').value);
      if (!r.ok) return UI.toast(r.msg, 'error');
      UI.toast('Thanks for your review! <b>+5 points</b>', 'reward'); refresh(); after();
    };
  }
  V.productModal = productModal;

  function sizeGuideHTML(cat) {
    if (cat === 'shoes') return '<table class="table table-sm table-slc"><thead><tr><th>UK</th><th>EU</th><th>Foot length (cm)</th></tr></thead><tbody>' +
      [['5', '38', '23.5'], ['6', '39', '24.5'], ['7', '40.5', '25.0'], ['8', '42', '26.0'], ['9', '43', '27.0'], ['10', '44.5', '28.0']].map(r => '<tr><td>' + r.join('</td><td>') + '</td></tr>').join('') +
      '</tbody></table><p class="small text-muted2 mb-0">Badminton shoes should fit snugly. If you are between sizes, choose the larger one and use thicker socks.</p>';
    return '<table class="table table-sm table-slc"><thead><tr><th>Size</th><th>Chest (cm)</th><th>Length (cm)</th></tr></thead><tbody>' +
      [['XS', '86-90', '64'], ['S', '90-94', '67'], ['M', '94-100', '70'], ['L', '100-106', '72'], ['XL', '106-112', '74'], ['XXL', '112-118', '76']].map(r => '<tr><td>' + r.join('</td><td>') + '</td></tr>').join('') +
      '</tbody></table><p class="small text-muted2 mb-0">Measure around the fullest part of your chest. Our jerseys have an athletic fit.</p>';
  }
  function sizeGuide(cat) { UI.modal({ title: '<i class="fa-solid fa-ruler text-pink me-2"></i>Size Guide: ' + (cat === 'shoes' ? 'Shoes' : 'Apparel'), body: sizeGuideHTML(cat), footer: '<button class="btn btn-pink" data-bs-dismiss="modal">Got it</button>' }); }

  /* =====================================================================
     STRINGING SERVICE
     ===================================================================== */
  V.stringing = { title: 'Stringing Service', render(el) {
    const u = SLC.currentUser(); const p = SLC.profile();
    const coupons = p ? SLC.activeCoupons(p, ['stringing']) : [];
    const mine = u ? SLC.bookings().filter(b => b.user === u.username) : [];
    el.innerHTML = '<div class="row g-4"><div class="col-xl-7"><div class="card2">' +
      '<h3 class="mb-1"><i class="fa-solid fa-screwdriver-wrench text-pink me-2"></i>Book Racket Stringing</h3><p class="small text-muted2">Professional restringing by our technician in Tanah Merah. Labour fee RM' + D.LABOUR_FEE + ' + string price.' + (p ? ' Members earn <b>+20 points</b> per booking.' : '') + '</p>' +
      '<form id="stForm" novalidate><div class="row g-3">' +
      (u ? '' : '<div class="col-sm-6"><label class="form-label small fw-bold" for="stName">Your name</label><input class="form-control" id="stName"></div><div class="col-sm-6"><label class="form-label small fw-bold" for="stPhone">Phone</label><input class="form-control" id="stPhone" placeholder="01X-XXXXXXX"></div>') +
      '<div class="col-sm-7"><label class="form-label small fw-bold" for="stRacket">Racket model</label><input class="form-control" id="stRacket" list="racketList" placeholder="e.g. YONEX Astrox 99 Pro"><datalist id="racketList">' + SLC.products().filter(x => x.category === 'racket').map(x => '<option value="' + esc(x.name) + '">').join('') + '</datalist></div>' +
      '<div class="col-sm-5"><label class="form-label small fw-bold" for="stSkill">Your level</label><select class="form-select" id="stSkill"><option value="beginner">Beginner</option><option value="intermediate" selected>Intermediate</option><option value="pro">Advanced / Pro</option></select></div>' +
      '<div class="col-12"><label class="form-label small fw-bold">String type</label><div class="row g-2">' + D.STRINGS.map((s, i) =>
        '<div class="col-sm-6"><label class="pay-opt h-100"><input type="radio" name="str" value="' + s.id + '"' + (i === 1 ? ' checked' : '') + '><span class="flex-grow-1"><b class="small">' + esc(s.name) + '</b><br><small class="text-muted2">' + esc(s.note) + '</small></span><b class="small">RM' + s.price + '</b></label></div>').join('') + '</div></div>' +
      '<div class="col-12"><div class="d-flex justify-content-between"><label class="form-label small fw-bold" for="stTension">Tension</label><span><b id="stTV" class="text-pink">24</b> lbs · <span class="small text-muted2">recommended <span id="stRec"></span></span></span></div>' +
      '<input type="range" class="form-range" id="stTension" min="18" max="35" step="1" value="24"><div id="stWarn" class="small text-danger"></div></div>' +
      '<div class="col-sm-6"><label class="form-label small fw-bold" for="stDate">Drop-off date</label><input type="date" class="form-control" id="stDate" min="' + SLC.isoDate() + '" value="' + SLC.isoDate() + '"></div>' +
      (p ? '<div class="col-sm-6"><label class="form-label small fw-bold" for="stCoupon">Labour coupon</label><select class="form-select" id="stCoupon"><option value="">None</option>' + coupons.map(c => '<option value="' + esc(c.code) + '">' + esc(c.code) + ' (free labour)</option>').join('') + '</select></div>' : '') +
      '<div class="col-12"><label class="form-label small fw-bold" for="stNotes">Notes <span class="fw-normal text-muted2">(optional)</span></label><input class="form-control" id="stNotes" maxlength="200" placeholder="e.g. 2 knots, replace grip too"></div>' +
      '</div><div class="card2 flat mt-3 py-2" id="stSum"></div><button class="btn btn-pink w-100 mt-3 py-2" type="submit"><i class="fa-solid fa-calendar-check me-1"></i> Confirm Booking</button></form></div></div>' +
      '<div class="col-xl-5"><div class="card2 mb-4"><h4>How it works</h4><ol class="small mb-0 ps-3"><li class="mb-1">Book online and choose string and tension.</li><li class="mb-1">Drop your racket at the store on your chosen date.</li><li class="mb-1">We WhatsApp you when it is ready (usually same day).</li><li>Pay and collect. Use a Free Stringing Labour coupon to save RM15.</li></ol></div>' +
      '<div class="card2"><h4>My stringing bookings</h4>' + (u ? (mine.length ? '<div class="table-responsive"><table class="table table-sm table-slc"><thead><tr><th>Booking</th><th>String</th><th>Date</th><th>Status</th></tr></thead><tbody>' +
        mine.map(b => '<tr><td><b class="small">' + esc(b.id) + '</b><div class="small2 text-muted2">' + esc(b.racket) + '</div></td><td class="small">' + esc(b.stringName) + '<div class="small2 text-muted2">' + b.tension + ' lbs · ' + SLC.rm(b.total) + '</div></td><td class="small">' + SLC.fmtDate(b.date) + '</td><td>' + UI.statusChip(b.status) + (b.status === 'Booked' ? '<div><button class="btn btn-sm btn-link text-danger p-0" data-bkcancel="' + esc(b.id) + '">Cancel</button></div>' : '') + '</td></tr>').join('') + '</tbody></table></div>'
        : '<div class="empty py-3"><i class="fa-solid fa-screwdriver-wrench d-block"></i>No bookings yet.</div>') : '<p class="small text-muted2 mb-0">Log in to see your booking history. Guests receive a booking number on screen.</p>') + '</div></div></div>';

    const $ = s => el.querySelector(s);
    function sum() {
      const s = D.STRINGS.find(x => x.id === (el.querySelector('input[name=str]:checked') || {}).value);
      const t = +$('#stTension').value; $('#stTV').textContent = t;
      const lvl = $('#stSkill').value; $('#stRec').textContent = D.TENSION_GUIDE[lvl];
      $('#stWarn').textContent = (lvl === 'beginner' && t > 24) ? 'High tension for a beginner: shots may feel harder and less forgiving.' : (t >= 30 ? 'Above 30 lbs, check your racket\'s maximum tension first.' : '');
      const waived = $('#stCoupon') && $('#stCoupon').value;
      const labour = waived ? 0 : D.LABOUR_FEE;
      $('#stSum').innerHTML = '<div class="summary-row"><span>' + esc(s.name) + '</span><span>' + SLC.rm(s.price) + '</span></div>' +
        '<div class="summary-row"><span>Labour fee</span><span>' + (waived ? '<s>' + SLC.rm(D.LABOUR_FEE) + '</s> <b class="text-success">FREE</b>' : SLC.rm(labour)) + '</span></div>' +
        '<div class="summary-row total"><span>Pay at store</span><span>' + SLC.rm(s.price + labour) + '</span></div>';
    }
    el.querySelectorAll('[data-bkcancel]').forEach(b => b.onclick = async () => {
      if (!await UI.confirm('Cancel booking?', 'Cancel stringing booking <b>' + esc(b.dataset.bkcancel) + '</b>? The 20 points from this booking will be removed.', 'Cancel booking', true)) return;
      const r = SLC.cancelBooking(b.dataset.bkcancel);
      if (!r.ok) return UI.toast(r.msg, 'error');
      UI.toast('Booking cancelled.', 'success'); V.stringing.render(el); refresh();
    });
    el.querySelectorAll('input[name=str]').forEach(r => r.onchange = sum);
    ['#stTension', '#stSkill', '#stCoupon'].forEach(s => { if ($(s)) $(s).addEventListener('input', sum); });
    sum();
    $('#stForm').onsubmit = e => {
      e.preventDefault();
      const r = SLC.bookStringing({ name: $('#stName') && $('#stName').value, phone: $('#stPhone') ? $('#stPhone').value : '', racket: $('#stRacket').value,
        stringId: (el.querySelector('input[name=str]:checked') || {}).value, tension: $('#stTension').value, date: $('#stDate').value, notes: $('#stNotes').value,
        coupon: $('#stCoupon') ? $('#stCoupon').value : '' });
      if (!r.ok) return UI.toast(r.msg, 'error');
      const b = r.booking;
      UI.modal({ title: '', body: '<div class="celebrate"><div class="burst text-success"><i class="fa-solid fa-calendar-check"></i></div><h3>Booking confirmed!</h3><p class="mb-1">Booking number <b>' + esc(b.id) + '</b></p>' +
        '<p class="small text-muted2">' + esc(b.stringName) + ' at ' + b.tension + ' lbs · drop off on ' + SLC.fmtDate(b.date) + ' · ' + SLC.rm(b.total) + ' payable at store</p>' + (p ? '<span class="chip chip-pts px-3 py-2">+20 points</span>' : '') +
        '<div class="mt-3"><button class="btn btn-pink" data-bs-dismiss="modal">Done</button></div></div>' });
      V.stringing.render(el); refresh();
    };
  } };

  /* =====================================================================
     PLAY (Smash Master, Trivia, Storyline, Spin Wheel) - logic in games.js
     ===================================================================== */
  V.play = { title: 'Smash & Trivia Challenge', member: true, render(el) {
    const tab = param('tab') || 'smash';
    const tabs = [['smash', 'Smash Master', 'fa-bolt'], ['trivia', 'Trivia Challenge', 'fa-brain'], ['story', 'Shuttler Storyline', 'fa-book-open'], ['spin', 'Spin the Wheel', 'fa-dharmachakra']];
    el.innerHTML = '<div class="tabs-slc" role="tablist">' + tabs.map(t => '<button role="tab" data-tab="' + t[0] + '" class="' + (t[0] === tab ? 'active' : '') + '"><i class="fa-solid ' + t[2] + ' me-1"></i>' + t[1] + '</button>').join('') + '</div><div id="gameArea"></div>';
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { location.hash = '#play?tab=' + b.dataset.tab; });
    GAMES[tab in GAMES ? tab : 'smash'](el.querySelector('#gameArea'));
  } };

  /* =====================================================================
     QUEST DASHBOARD
     ===================================================================== */
  // "Getting started" checklist: shows new members (and HR testers) what to try first
  function checklistItems(u, p) {
    return [
      ['Check in today', p.streak.last === SLC.isoDate(), '#quest?tab=overview'],
      ['Customise your athlete in the Locker Room', !!p.badges.style, '#locker'],
      ['Play a round of Smash Master', p.smash.high > 0, '#play'],
      ['Redeem points for a coupon', p.coupons.length > 0, '#quest?tab=rewards'],
      ['Vote in the Community Arena', Object.keys(p.votes).length > 0, '#community'],
      ['Place your first order', SLC.orders().some(o => o.user === u.username), '#shop']
    ];
  }
  function checklistHTML(u, p) {
    if (p.checklistHidden) return '';
    const items = checklistItems(u, p); const done = items.filter(i => i[1]).length;
    return '<div class="card2 mt-4"><div class="d-flex justify-content-between align-items-center mb-1"><h4 class="mb-0"><i class="fa-solid fa-list-check text-pink me-1"></i> Getting started</h4><button class="btn btn-sm btn-link text-muted2" id="hideChecklist">Hide</button></div>' +
      '<p class="small text-muted2 mb-2">New here? Try these to see what Sports Life Centre can do. Finish all 6 for <b>50 bonus SLC Coins</b>.</p>' +
      '<div class="progress-slc gold mb-3"><div style="width:' + Math.round(done / items.length * 100) + '%"></div></div><div class="row g-2">' +
      items.map(i => '<div class="col-md-6"><a href="' + i[2] + '" class="d-flex align-items-center gap-2 p-2 rounded-3 text-decoration-none ' + (i[1] ? 'text-muted2' : 'text-navy') + '" style="background:' + (i[1] ? '#f3efe3' : '#fff') + ';border:1px solid var(--line)"><i class="fa-' + (i[1] ? 'solid fa-circle-check text-success' : 'regular fa-circle text-pink') + '"></i><span class="small fw-bold' + (i[1] ? ' text-decoration-line-through' : '') + '">' + i[0] + '</span></a></div>').join('') +
      '</div>' + (done === items.length ? (p.checklistDone ? '<div class="small text-success fw-bold mt-2"><i class="fa-solid fa-gift"></i> Bonus claimed. You are all set!</div>' : '<button class="btn btn-gold btn-sm mt-3" id="claimChecklist"><i class="fa-solid fa-gift me-1"></i> Claim 50 SLC Coins</button>') : '') + '</div>';
  }
  function bindChecklist(el) {
    const h = el.querySelector('#hideChecklist');
    if (h) h.onclick = () => { const p = SLC.profile(); p.checklistHidden = true; SLC.saveProfile(p); V.quest.render(el); UI.toast('Checklist hidden. You can show it again from My Account.', ''); };
    const c = el.querySelector('#claimChecklist');
    if (c) c.onclick = () => {
      const p = SLC.profile(); const u = SLC.currentUser();
      if (p.checklistDone || checklistItems(u, p).some(i => !i[1])) return;
      p.checklistDone = true; SLC.addCoins(p, 50, 'Getting started bonus'); SLC.saveProfile(p);
      UI.toast('<b>+50 SLC Coins</b>! Welcome to the club.', 'reward'); V.quest.render(el); refresh();
    };
  }
  V.quest = { title: 'Quest Dashboard', member: true, render(el) {
    const u = SLC.currentUser(); const p = SLC.profile(); const lv = SLC.levelInfo(p.xp);
    const st = SLC.streakState(p);
    const cardNo = 'SLC ' + String(Math.abs([...u.username].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7))).padStart(8, '0').slice(0, 8).replace(/(\d{4})(\d{4})/, '$1 $2');
    const coupons = p.coupons.slice(0, 12);
    const board = SLC.leaderboard();
    const tab = ['overview', 'rewards', 'badges', 'leaderboard'].includes(param('tab')) ? param('tab') : 'overview';
    const checklist = checklistHTML(u, p);
    const sections = {
      overview: () => '<div class="row g-4"><div class="col-xl-7"><div class="member-card"><i class="fa-solid fa-feather holo" aria-hidden="true"></i>' +
      '<div class="d-flex justify-content-between align-items-start"><div><div class="lbl">Sports Life Member Card</div><h3 class="mt-1 mb-0 text-white">' + esc(u.name) + '</h3><div class="small" style="opacity:.85">' + esc(SLC.displayTitle(p)) + ' · Athlete Level ' + lv.level + '</div></div>' +
      '<div style="width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.15);overflow:hidden">' + UI.avatar(p.avatar, { head: true }) + '</div></div>' +
      '<div class="d-flex gap-4 my-3"><div><div class="big">' + p.points + '</div><div class="lbl">Points</div></div><div><div class="big">' + p.coins + '</div><div class="lbl">SLC Coins</div></div><div><div class="big">' + Object.keys(p.badges).length + '</div><div class="lbl">Badges</div></div></div>' +
      '<div class="d-flex justify-content-between small mb-1"><span>XP ' + p.xp + '</span><span>' + (lv.next ? lv.toNext + ' XP to Level ' + (lv.level + 1) : 'Max level reached!') + '</span></div><div class="progress-slc"><div style="width:' + lv.pct + '%"></div></div>' +
      '<div class="d-flex justify-content-between mt-3 small" style="opacity:.75"><span style="letter-spacing:.15em">' + cardNo + '</span><span>Member since ' + SLC.fmtDate(u.createdAt) + '</span></div></div></div>' +
      '<div class="col-xl-5"><div class="card2 h-100"><div class="d-flex justify-content-between align-items-center mb-2"><h4 class="mb-0"><i class="fa-solid fa-fire text-pink me-1"></i> 7-Day Login Streak</h4><span class="chip chip-pts">Day ' + (st.done ? st.count : st.count) + '/7</span></div>' +
      '<p class="small text-muted2 mb-3">Check in every day. Missing a day resets your streak! Day 7 opens the <b>Legendary Chest</b>.</p>' +
      '<div class="streak-days mb-3">' + [1, 2, 3, 4, 5, 6, 7].map(d => {
        const done = d <= st.count; const today = !st.done && d === st.nextDay;
        return '<div class="streak-day ' + (done ? 'done ' : '') + (today ? 'today ' : '') + (d === 7 ? 'chest' : '') + '"><i class="fa-solid ' + (d === 7 ? 'fa-box-archive' : done ? 'fa-circle-check' : 'fa-star') + '"></i>D' + d + '<div class="small2">' + (d === 7 ? 'Chest' : '+' + SLC.STREAK_REWARD[d - 1]) + '</div></div>';
      }).join('') + '</div>' +
      (st.broken ? '<div class="small text-danger mb-2"><i class="fa-solid fa-heart-crack"></i> You missed a day, so your streak restarted.</div>' : '') +
      '<button class="btn ' + (st.done ? 'btn-soft' : 'btn-pink') + ' w-100" id="checkIn"' + (st.done ? ' disabled' : '') + '>' + (st.done ? '<i class="fa-solid fa-check me-1"></i> Checked in today. See you tomorrow!' : '<i class="fa-solid fa-hand-pointer me-1"></i> Check in for Day ' + st.nextDay + (st.nextDay === 7 ? ' and open the chest' : ' (+' + SLC.STREAK_REWARD[st.nextDay - 1] + ' pts)')) + '</button></div></div></div>' + checklist + '<div class="section-title"><i class="fa-solid fa-clock-rotate-left"></i> Recent Activity</div><div class="card2 flat"><ul class="activity">' +
      (p.activity.length ? p.activity.map(a => '<li><span>' + esc(a.text) + '<div class="small2 text-muted2">' + SLC.fmtDateTime(a.t) + '</div></span><span class="text-nowrap">' +
        (a.pts ? '<span class="chip ' + (a.pts > 0 ? 'chip-pts' : 'chip-gray') + '">' + (a.pts > 0 ? '+' : '') + a.pts + ' pts</span> ' : '') + (a.coins ? '<span class="chip ' + (a.coins > 0 ? 'chip-coin' : 'chip-gray') + '">' + (a.coins > 0 ? '+' : '') + a.coins + ' coins</span>' : '') + '</span></li>').join('') : '<li>No activity yet.</li>') + '</ul></div>',
      rewards: () => '<div class="section-title"><i class="fa-solid fa-ticket"></i> Point Redemptions Store <span class="chip chip-pts ms-2">You have ' + p.points + ' pts</span></div>' +
      '<div class="row g-3">' + D.REDEMPTIONS.map(r => '<div class="col-sm-6 col-xl-3"><div class="reward-tile"><div class="ic"><i class="fa-solid ' + r.icon + '"></i></div><b>' + esc(r.label) + '</b><div class="small text-muted2 flex-grow-1">' + esc(r.desc) + '</div>' +
        '<button class="btn btn-sm ' + (p.points >= r.cost ? 'btn-pink' : 'btn-soft') + '" data-redeem="' + r.id + '"' + (p.points >= r.cost ? '' : ' disabled') + '>' + r.cost + ' pts' + (p.points >= r.cost ? ' · Redeem' : ' · need ' + (r.cost - p.points) + ' more') + '</button></div></div>').join('') + '</div>' + '<div class="row g-4 mt-1"><div class="col-xl-6"><div class="section-title"><i class="fa-solid fa-wallet"></i> My Coupons</div><div class="d-grid gap-2">' +
      (coupons.length ? coupons.map(c => {
        const valid = SLC.couponValid(c); const expired = !c.used && !valid;
        return '<div class="coupon ' + (valid ? '' : 'used') + '"><div><code>' + esc(c.code) + '</code><div class="small fw-bold mt-1">' + esc(c.label) + '</div><div class="small2 text-muted2">' + (c.used ? 'Used on ' + esc(c.usedOn || '') : expired ? 'Expired ' + SLC.fmtDate(c.expires) : 'Expires ' + SLC.fmtDate(c.expires)) + '</div></div>' +
          (valid ? (c.kind === 'stringing' ? '<a class="btn btn-sm btn-outline-pink" href="#stringing">Use</a>' : '<button class="btn btn-sm btn-outline-pink" data-use="' + esc(c.code) + '">Use</button>') : '') + '</div>';
      }).join('') : '<div class="empty py-3 card2 flat"><i class="fa-solid fa-ticket d-block"></i>No coupons yet. Redeem your points above.</div>') + '</div>' +
      '<div class="section-title"><i class="fa-solid fa-route"></i> Milestone Pathways</div>' +
      D.MILESTONES.map(m => { const done = !!p.milestones[m.level]; return '<div class="milestone ' + (done ? 'done' : '') + '"><div class="lv">Lv ' + m.level + '</div><div class="flex-grow-1"><b class="small">' + esc(m.label) + '</b><div class="small2 text-muted2">' + (done ? 'Unlocked on ' + SLC.fmtDate(p.milestones[m.level]) : 'Reach ' + D.LEVELS[m.level - 1] + ' XP (' + Math.max(0, D.LEVELS[m.level - 1] - p.xp) + ' to go)') + '</div></div>' + (done ? '<i class="fa-solid fa-circle-check text-success fs-4"></i>' : '<i class="fa-solid fa-lock text-muted2"></i>') + '</div>'; }).join('') + '</div></div>',
      badges: () => '<div class="section-title"><i class="fa-solid fa-medal"></i> Your Badge Cabinet <span class="chip chip-coin ms-2">' + Object.keys(p.badges).length + '/' + D.BADGES.length + '</span></div><p class="small text-muted2 mt-n2">Complete tasks to unlock badges and show them on your public profile.</p>' +
      '<div class="badge-grid">' + D.BADGES.map(b => { const on = p.badges[b.id]; return '<div class="badge-tile ' + (on ? 'on' : 'off') + '" title="' + (on ? 'Unlocked ' + SLC.fmtDate(on) : 'Locked') + '"><div class="medal"><i class="fa-solid ' + b.icon + '"></i></div><div class="nm">' + esc(b.name) + '</div><div class="ds">' + esc(b.desc) + '</div></div>'; }).join('') + '</div>',
      leaderboard: () => '<div><div><div class="section-title"><i class="fa-solid fa-ranking-star"></i> Sports Life Leaderboard <span class="small2 text-muted2 ms-auto fw-normal">Click a competitor to inspect gear</span></div><div class="card2 flat p-2"><div class="table-responsive"><table class="table table-slc mb-0"><thead><tr><th>Rank</th><th>Competitor</th><th>Title</th><th class="text-end">Score</th></tr></thead><tbody>' +
      board.slice(0, 10).map(r => '<tr class="lb-row ' + (r.username === u.username ? 'me' : '') + '" data-lb="' + r.rank + '" tabindex="0"><td><span class="rank r' + r.rank + '">' + r.rank + '</span></td><td><span class="lb-av me-2">' + UI.avatar(r.avatar, { head: true }) + '</span><b>' + esc(r.name) + '</b>' + (r.username === u.username ? ' <span class="chip chip-coin">You</span>' : '') + '</td><td class="small text-muted2">' + esc(r.title) + '</td><td class="text-end fw-bold text-pink">' + r.xp + ' pts</td></tr>').join('') +
      (board.findIndex(r => r.username === u.username) >= 10 ? (() => { const r = board.find(r => r.username === u.username); return '<tr class="lb-row me" data-lb="' + r.rank + '"><td><span class="rank">' + r.rank + '</span></td><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.title) + '</td><td class="text-end fw-bold">' + r.xp + ' pts</td></tr>'; })() : '') +
      '</tbody></table></div></div></div></div>'
    };
    const tabs = [['overview', 'Overview', 'fa-id-card'], ['rewards', 'Rewards & Coupons', 'fa-ticket'], ['badges', 'Badges', 'fa-medal'], ['leaderboard', 'Leaderboard', 'fa-ranking-star']];
    el.innerHTML = '<div class="tabs-slc" role="tablist">' + tabs.map(t => '<button role="tab" data-qt="' + t[0] + '" class="' + (t[0] === tab ? 'active' : '') + '"><i class="fa-solid ' + t[2] + ' me-1"></i>' + t[1] + (t[0] === 'rewards' && SLC.activeCoupons(p).length ? ' <span class="chip chip-pts ms-1">' + SLC.activeCoupons(p).length + '</span>' : '') + '</button>').join('') + '</div>' + sections[tab]();
    el.querySelectorAll('[data-qt]').forEach(b => b.onclick = () => { location.hash = b.dataset.qt === 'overview' ? '#quest' : '#quest?tab=' + b.dataset.qt; });
    bindChecklist(el);
    const $ = s => el.querySelector(s);
    if ($('#checkIn')) $('#checkIn').onclick = () => {
      const r = SLC.checkIn();
      if (!r.ok) return UI.toast(r.msg, 'error');
      if (r.chest) UI.celebrate('Legendary Chest opened!', 'Seven days in a row! You received <b>' + r.chest.coins + ' SLC Coins</b> and <b>' + r.chest.points + ' points</b>.', 'fa-box-open');
      else UI.toast('Day ' + r.day + ' check-in: <b>+' + r.pts + ' points</b>', 'reward');
      V.quest.render(el); refresh();
    };
    el.querySelectorAll('[data-redeem]').forEach(b => b.onclick = async () => {
      const r = D.REDEMPTIONS.find(x => x.id === b.dataset.redeem);
      if (!await UI.confirm('Redeem reward?', 'Spend <b>' + r.cost + ' points</b> on <b>' + esc(r.label) + '</b>? The coupon is valid for ' + D.COUPON_DAYS + ' days.', 'Redeem')) return;
      const res = SLC.redeem(r.id);
      if (!res.ok) return UI.toast(res.msg, 'error');
      UI.toast('Coupon <b>' + esc(res.coupon.code) + '</b> added to My Coupons', 'reward');
      V.quest.render(el); refresh();
    });
    el.querySelectorAll('[data-use]').forEach(b => b.onclick = () => {
      if (!SLC.cart().length) { UI.toast('Add some gear to your cart first, then choose this coupon at checkout.', 'error'); location.hash = '#shop'; return; }
      APP.checkout(b.dataset.use);
    });
    el.querySelectorAll('[data-lb]').forEach(row => {
      const open = () => inspect(board.find(r => r.rank === +row.dataset.lb));
      row.onclick = open; row.onkeydown = e => { if (e.key === 'Enter') open(); };
    });
  } };

  function inspect(r) {
    const gear = r.bot ? r.gear : (r.kit || []).map(id => (D.RARE_GEAR.find(g => g.id === id) || {}).name).filter(Boolean);
    UI.modal({ title: '<i class="fa-solid fa-magnifying-glass text-pink me-2"></i>Inspect: ' + esc(r.name), body:
      '<div class="d-flex gap-3 align-items-center"><div style="width:110px;height:130px">' + UI.avatar(r.avatar) + '</div><div><div class="chip chip-lv mb-1">Rank #' + r.rank + '</div><h4 class="mb-0">' + esc(r.name) + '</h4><div class="text-pink fw-bold">' + esc(r.title) + ' · ' + r.xp + ' pts</div>' +
      '<div class="small text-muted2">' + (r.bot ? 'SLC community player' : 'SLC member') + '</div></div></div><hr><b class="small">' + (r.bot ? 'Current gear build' : 'Virtual Kit Bag') + '</b><ul class="small mt-2 mb-0">' +
      (gear.length ? gear.map(g => '<li>' + esc(g) + '</li>').join('') : '<li class="text-muted2">No gear equipped yet.</li>') + '</ul>' +
      (r.bot ? '<p class="small2 text-muted2 mt-3 mb-0">Like this build? Find these items in the Premium Gear Catalog.</p>' : '') });
  }

  /* =====================================================================
     LOCKER ROOM
     ===================================================================== */
  let draft = null; let lockerTab = 'style'; let styleTab = 'hair';
  V.locker = { title: 'Athlete Locker Room', member: true, render(el) {
    const u = SLC.currentUser(); const p = SLC.profile(); const lv = SLC.levelInfo(p.xp);
    if (!draft || draft._u !== u.username) draft = Object.assign({ _u: u.username }, p.avatar);
    const theme = D.LOCKER_THEMES.find(t => t.id === p.locker.theme) || D.LOCKER_THEMES[0];
    const owned = id => p.rare.includes(id);
    el.innerHTML = '<div class="row g-4"><div class="col-xl-5">' +
      '<div class="locker-stage theme-' + theme.id + '"><span class="label">' + esc(theme.label) + ' Locker</span>' +
      '<div class="d-flex align-items-end gap-3 w-100"><div class="avatar-big">' + UI.avatar(draft) + '</div><div class="pb-3"><div class="small2 text-uppercase fw-bold" style="color:' + (theme.id === 'metal' ? '#555' : '#ddd') + '">Active athlete</div>' +
      '<div class="fw-bold fs-5" style="color:' + (theme.id === 'metal' ? '#1e2a44' : '#fff') + '">' + esc(u.name) + '</div><div class="small fw-bold text-pink">' + esc(SLC.displayTitle(p)) + ' Lv ' + lv.level + '</div></div></div></div>' +
      '<div class="card2 mt-3"><div class="d-flex justify-content-between align-items-center"><h4 class="mb-0">Virtual Kit Bag</h4><span class="small text-muted2">' + p.kit.length + '/6 slots</span></div><p class="small text-muted2">Rare gear you collect appears here and on your public profile card.</p>' +
      '<div class="kit-grid">' + [0, 1, 2, 3, 4, 5].map(i => {
        const g = D.RARE_GEAR.find(x => x.id === p.kit[i]);
        return g ? '<div class="kit-slot filled" title="' + esc(g.name) + '"><button class="rm" data-unkit="' + g.id + '" aria-label="Remove ' + esc(g.name) + ' from kit bag">×</button><i class="fa-solid ' + g.icon + '" style="color:' + g.color + '"></i></div>' : '<div class="kit-slot">Empty slot</div>';
      }).join('') + '</div>' +
      (p.rare.filter(id => !p.kit.includes(id)).length ? '<div class="small fw-bold mt-3 mb-1">In storage</div><div class="d-flex flex-wrap gap-2">' + p.rare.filter(id => !p.kit.includes(id)).map(id => { const g = D.RARE_GEAR.find(x => x.id === id); return '<button class="btn btn-soft btn-sm" data-kit="' + id + '"><i class="fa-solid ' + g.icon + ' me-1"></i>' + esc(g.name) + ' <i class="fa-solid fa-plus ms-1"></i></button>'; }).join('') + '</div>' : '') +
      '</div>' +
      (p.titles.length ? '<div class="card2 mt-3"><label class="form-label small fw-bold" for="titleSel">Display title</label><select class="form-select" id="titleSel"><option value="">Level title (' + esc(lv.title) + ')</option>' + p.titles.map(t => '<option' + (p.title === t ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div>' : '') +
      '</div><div class="col-xl-7"><div class="card2"><div class="tabs-slc">' + [['style', 'Style Avatar'], ['locker', 'Locker Customizer'], ['gear', 'Buy Rare Gear']].map(t => '<button data-lt="' + t[0] + '" class="' + (lockerTab === t[0] ? 'active' : '') + '">' + t[1] + '</button>').join('') +
      '<span class="ms-auto chip chip-coin align-self-center"><i class="fa-solid fa-coins"></i> ' + p.coins + ' coins</span></div><div id="lockerPane"></div></div></div></div>';

    const pane = el.querySelector('#lockerPane');
    if (lockerTab === 'style') {
      const sub = [['hair', 'Hair'], ['color', 'Color'], ['skin', 'Skin'], ['jersey', 'Jersey'], ['racket', 'Racket']];
      let inner = '';
      const opt = (key, val, label, extra) => { const a = Object.assign({}, draft, { [key]: val }); return '<div class="opt ' + (draft[key] === val ? 'active ' : '') + (extra && extra.locked ? 'locked' : '') + '" data-k="' + key + '" data-v="' + esc(val) + '"' + (extra && extra.locked ? ' data-locked="' + esc(extra.locked) + '"' : '') + ' tabindex="0" role="button" aria-pressed="' + (draft[key] === val) + '">' + (extra && extra.locked ? '<i class="fa-solid fa-lock lk"></i>' : '') + UI.avatar(a, { head: key === 'hair' || key === 'color' || key === 'skin' }) + '<div>' + esc(label) + '</div></div>'; };
      if (styleTab === 'hair') inner = '<b class="small">Hair Styles</b><div class="opt-grid mt-2">' + D.HAIR_STYLES.map(h => opt('hair', h.id, h.label)).join('') + '</div>';
      if (styleTab === 'color') inner = '<b class="small">Hair Colors</b><div class="swatches mt-2">' + D.HAIR_COLORS.map(c => '<button class="swatch ' + (draft.hairColor === c ? 'active' : '') + '" style="background:' + c + '" data-k="hairColor" data-v="' + c + '" aria-label="Hair colour ' + c + '"></button>').join('') + '</div>';
      if (styleTab === 'skin') inner = '<b class="small">Skin Tone</b><div class="swatches mt-2">' + D.SKIN_TONES.map(c => '<button class="swatch ' + (draft.skin === c ? 'active' : '') + '" style="background:' + c + '" data-k="skin" data-v="' + c + '" aria-label="Skin tone ' + c + '"></button>').join('') + '</div>';
      if (styleTab === 'jersey') inner = '<b class="small">Jerseys</b><div class="opt-grid mt-2">' + D.JERSEYS.map(j => opt('jersey', j.id, j.label, j.level && lv.level < j.level ? { locked: 'Level ' + j.level } : null)).join('') + '</div>';
      if (styleTab === 'racket') inner = '<b class="small">Rackets</b><div class="opt-grid mt-2">' + D.RACKETS.map(r => opt('racket', r.id, r.label, r.rare && !owned(r.rare) ? { locked: r.rare === 'rg0' ? 'Win it on the Spin Wheel' : 'Buy it in Buy Rare Gear' } : null)).join('') + '</div>';
      pane.innerHTML = '<h4 class="mb-2">Style Your Athlete</h4><div class="tabs-slc">' + sub.map(t => '<button data-st="' + t[0] + '" class="' + (styleTab === t[0] ? 'active' : '') + '" style="padding:4px 12px;font-size:.8rem">' + t[1] + '</button>').join('') + '</div>' +
        '<div class="p-3 rounded-4" style="background:#f3efe3">' + inner + '</div>' +
        '<div class="d-flex gap-2 mt-3"><button class="btn btn-soft" id="resetAv">Reset</button><button class="btn btn-gold flex-fill" id="saveAv"><i class="fa-solid fa-floppy-disk me-1"></i> Save Athlete Customization</button></div>' +
        (p.badges.style ? '' : '<div class="small text-muted2 mt-2"><i class="fa-solid fa-medal text-pink"></i> Save your first look to unlock the <b>Style Pioneer</b> badge.</div>');
      pane.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { styleTab = b.dataset.st; V.locker.render(el); });
      pane.querySelectorAll('[data-k]').forEach(b => {
        const pick = () => { if (b.dataset.locked) return UI.toast('Locked: ' + b.dataset.locked + '.', 'error', 'fa-lock'); draft[b.dataset.k] = b.dataset.v; V.locker.render(el); };
        b.onclick = pick; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
      });
      pane.querySelector('#resetAv').onclick = () => { draft = null; V.locker.render(el); };
      pane.querySelector('#saveAv').onclick = () => {
        const pp = SLC.profile(); const a = Object.assign({}, draft); delete a._u;
        const changed = JSON.stringify(a) !== JSON.stringify(pp.avatar);
        pp.avatar = a;
        if (changed) SLC.badge(pp, 'style');
        SLC.saveProfile(pp);
        UI.toast(changed ? 'Athlete look saved!' : 'No changes to save.', changed ? 'success' : '');
        V.locker.render(el); refresh();
      };
    } else if (lockerTab === 'locker') {
      pane.innerHTML = '<h4>Locker Customizer</h4><p class="small text-muted2">Change the background panel behind your athlete.</p><div class="row g-3">' + D.LOCKER_THEMES.map(t => {
        const has = p.locker.themes.includes(t.id); const on = p.locker.theme === t.id; const lockedLv = t.level && !has;
        return '<div class="col-sm-6"><div class="border rounded-4 overflow-hidden" style="border-color:var(--line)!important"><div class="theme-' + t.id + '" style="height:90px"></div><div class="p-2 d-flex align-items-center justify-content-between bg-white"><div><b class="small">' + esc(t.label) + '</b><div class="small2 text-muted2">' + (has ? 'Owned' : esc(t.how)) + '</div></div>' +
          (on ? '<span class="chip chip-green">Equipped</span>' : lockedLv ? '<span class="chip chip-gray"><i class="fa-solid fa-lock"></i> Lv ' + t.level + '</span>' : '<button class="btn btn-sm ' + (has ? 'btn-soft' : 'btn-gold') + '" data-theme="' + t.id + '">' + (has ? 'Equip' : t.cost + ' coins') + '</button>') + '</div></div></div>';
      }).join('') + '</div>';
      pane.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => {
        const r = SLC.buyTheme(b.dataset.theme);
        if (!r.ok) return UI.toast(r.msg, 'error');
        UI.toast(r.bought ? 'Theme unlocked and equipped!' : 'Theme equipped.', 'success');
        V.locker.render(el); refresh();
      });
    } else {
      pane.innerHTML = '<h4>Buy Rare Gear</h4><p class="small text-muted2">Spend SLC Coins on collectible gear for your Virtual Kit Bag. Earn coins from the Spin Wheel, chests, milestones and Smash Master drops.</p><div class="row g-3">' + D.RARE_GEAR.map(g => {
        const has = owned(g.id);
        return '<div class="col-sm-6"><div class="reward-tile"><div class="d-flex gap-3 align-items-center"><div class="ic" style="background:#f3efe3"><i class="fa-solid ' + g.icon + '" style="color:' + g.color + '"></i></div><div><b class="small">' + esc(g.name) + '</b><div class="rarity ' + g.rarity + '">' + g.rarity + '</div></div></div>' +
          (has ? '<span class="chip chip-green align-self-start">Owned</span>' : g.cost == null ? '<span class="small text-muted2">' + esc(g.note) + '</span>' :
            '<button class="btn btn-sm ' + (p.coins >= g.cost ? 'btn-gold' : 'btn-soft') + '" data-buy="' + g.id + '"' + (p.coins >= g.cost ? '' : ' disabled') + '><i class="fa-solid fa-coins me-1"></i>' + g.cost + (p.coins >= g.cost ? ' · Buy' : ' · need ' + (g.cost - p.coins) + ' more') + '</button>') + '</div></div>';
      }).join('') + '</div>';
      pane.querySelectorAll('[data-buy]').forEach(b => b.onclick = async () => {
        const g = D.RARE_GEAR.find(x => x.id === b.dataset.buy);
        if (!await UI.confirm('Buy rare gear?', 'Spend <b>' + g.cost + ' SLC Coins</b> on <b>' + esc(g.name) + '</b>?', 'Buy')) return;
        const r = SLC.buyRare(g.id);
        if (!r.ok) return UI.toast(r.msg, 'error');
        UI.toast(esc(g.name) + ' added to your Kit Bag!', 'reward');
        V.locker.render(el); refresh();
      });
    }
    el.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { lockerTab = b.dataset.lt; V.locker.render(el); });
    el.querySelectorAll('[data-unkit]').forEach(b => b.onclick = () => { const pp = SLC.profile(); pp.kit = pp.kit.filter(x => x !== b.dataset.unkit); SLC.saveProfile(pp); V.locker.render(el); });
    el.querySelectorAll('[data-kit]').forEach(b => b.onclick = () => { const pp = SLC.profile(); if (pp.kit.length >= 6) return UI.toast('Your Kit Bag is full (6 slots). Remove an item first.', 'error'); pp.kit.push(b.dataset.kit); SLC.saveProfile(pp); V.locker.render(el); });
    const ts = el.querySelector('#titleSel');
    if (ts) ts.onchange = () => { const pp = SLC.profile(); pp.title = ts.value || null; SLC.saveProfile(pp); V.locker.render(el); refresh(); };
  } };

  /* =====================================================================
     COMMUNITY ARENA
     ===================================================================== */
  V.community = { title: 'Community Arena', member: true, render(el) {
    const u = SLC.currentUser(); const p = SLC.profile(); const pl = SLC.poll();
    const myVote = p.votes[pl.month];
    const total = Object.values(pl.counts).reduce((a, b) => a + b, 0);
    const lead = Object.keys(pl.counts).sort((a, b) => pl.counts[b] - pl.counts[a])[0];
    const gbs = SLC.groupBuys();
    const monthEnd = new Date(); monthEnd.setMonth(monthEnd.getMonth() + 1, 1); monthEnd.setHours(0, 0, 0, 0);
    el.innerHTML = '<div class="row g-4"><div class="col-xl-6"><div class="card2"><h4 class="mb-1"><i class="fa-solid fa-check-to-slot text-pink me-1"></i> SLC Community Voting</h4>' +
      '<p class="small text-muted2">Help decide next month\'s promotion and earn <b>+' + D.POLL.reward + ' points</b> for voting.</p><p class="fw-bold">' + esc(D.POLL.question) + '</p>' +
      D.POLL.options.map(o => { const pct = total ? Math.round(pl.counts[o.id] / total * 100) : 0; return '<button class="poll-opt ' + (myVote === o.id ? 'mine' : '') + '" data-vote="' + o.id + '"' + (myVote ? ' disabled' : '') + '>' +
        (myVote ? '<span class="fill" style="width:' + pct + '%"></span>' : '') + '<span>' + esc(o.label) + (myVote === o.id ? ' <i class="fa-solid fa-circle-check text-pink"></i>' : '') + '</span>' + (myVote ? '<span class="float-end">' + pct + '% (' + pl.counts[o.id] + ')</span>' : '') + '</button>'; }).join('') +
      '<div class="d-flex justify-content-between small text-muted2 mt-2"><span>Total votes: ' + total + '</span><span>Poll closes in <span data-countdown="' + monthEnd.toISOString() + '">' + UI.countdownText(monthEnd - Date.now()) + '</span></span></div>' +
      (myVote ? '<div class="alert alert-light border small mt-3 mb-0"><i class="fa-solid fa-chart-simple text-pink"></i> Currently leading: <b>' + esc(D.POLL.options.find(o => o.id === lead).label) + '</b>. Thanks for voting!</div>' : '') + '</div></div>' +
      '<div class="col-xl-6"><div class="card2"><h4 class="mb-1"><i class="fa-solid fa-people-group text-pink me-1"></i> Group-Buying Challenges</h4><p class="small text-muted2">Team up with other players. If enough people join before the timer ends, everyone unlocks a flat discount coupon.</p>' +
      gbs.map(g => {
        const pr = SLC.product(g.productId); const done = g.joined >= g.target; const joined = g.members.includes(u.username);
        const now = SLC.price(pr); const deal = SLC.round2(now * (100 - g.pct) / 100);
        const myCoupon = p.coupons.find(c => c.kind === 'gb' && c.productId === g.productId && SLC.couponValid(c));
        return '<div class="gb-card"><div class="d-flex gap-3"><div class="thumb">' + UI.productPic(pr) + '</div><div class="flex-grow-1"><div class="d-flex justify-content-between flex-wrap gap-1"><b>' + esc(pr.name) + '</b><span class="small text-pink fw-bold"><i class="fa-regular fa-clock"></i> <span data-countdown="' + g.deadline + '">' + UI.countdownText(new Date(g.deadline) - Date.now()) + '</span> left</span></div>' +
          '<div class="small text-muted2">Join to unlock ' + g.pct + '% off for everyone.</div><div class="small"><s class="text-muted2">' + SLC.rm(now) + '</s> <b class="text-pink">' + SLC.rm(deal) + ' (' + g.pct + '% OFF)</b></div></div></div>' +
          '<div class="d-flex justify-content-between small mt-2"><span>Target: ' + g.target + ' buyers</span><span>' + g.joined + '/' + g.target + ' committed (' + Math.round(g.joined / g.target * 100) + '%)</span></div>' +
          '<div class="progress-slc my-2"><div style="width:' + Math.min(100, g.joined / g.target * 100) + '%"></div></div>' +
          (myCoupon ? '<div class="coupon mt-2"><div><code>' + esc(myCoupon.code) + '</code><div class="small2 text-muted2">Unlocked! Valid until ' + SLC.fmtDate(myCoupon.expires) + '</div></div><button class="btn btn-sm btn-pink" data-gbuse="' + esc(myCoupon.code) + '" data-pid="' + pr.id + '">Buy now</button></div>' :
            done ? '<div class="small fw-bold text-success"><i class="fa-solid fa-circle-check"></i> Challenge complete!</div>' :
            joined ? '<button class="btn btn-soft w-100 btn-sm" disabled><i class="fa-solid fa-check"></i> You are in! Waiting for ' + (g.target - g.joined) + ' more</button>' :
            '<button class="btn btn-pink w-100 btn-sm" data-join="' + g.id + '">Commit to Buy &amp; Join Challenge</button>') + '</div>';
      }).join('') + '</div></div></div>';

    el.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => {
      const r = SLC.vote(b.dataset.vote);
      if (!r.ok) return UI.toast(r.msg, 'error');
      UI.toast('Vote counted! <b>+' + D.POLL.reward + ' points</b>', 'reward'); V.community.render(el); refresh();
    });
    el.querySelectorAll('[data-join]').forEach(b => b.onclick = () => {
      const r = SLC.joinGroupBuy(b.dataset.join);
      if (!r.ok) return UI.toast(r.msg, 'error');
      if (r.unlocked) UI.celebrate('Challenge unlocked!', 'The group reached its target. Your 30% coupon is ready in this card and in My Coupons.', 'fa-people-group');
      else UI.toast('You joined the challenge!', 'success');
      V.community.render(el); refresh();
    });
    el.querySelectorAll('[data-gbuse]').forEach(b => b.onclick = () => {
      const pr = SLC.product(b.dataset.pid);
      if (!SLC.cart().some(i => i.pid === pr.id)) { const r = SLC.addToCart(pr.id, 1); if (!r.ok) return UI.toast(r.msg, 'error'); }
      APP.checkout(b.dataset.gbuse);
    });
  } };

  /* =====================================================================
     ORDERS
     ===================================================================== */
  V.orders = { title: 'My Recent Orders', render(el) {
    const u = SLC.currentUser();
    const guestIds = JSON.parse(sessionStorage.getItem('slc_guest_orders') || '[]');
    const list = SLC.orders().filter(o => u ? o.user === u.username : guestIds.includes(o.id));
    const bk = u ? SLC.bookings().filter(b => b.user === u.username) : [];
    el.innerHTML = '<div class="card2 mb-4"><div class="d-flex justify-content-between align-items-center mb-2"><h4 class="mb-0">Orders</h4><span class="small text-muted2">' + list.length + ' order' + (list.length === 1 ? '' : 's') + '</span></div>' +
      (list.length ? '<div class="table-responsive"><table class="table table-slc"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Points</th><th>Status</th><th></th></tr></thead><tbody>' +
        list.map(o => '<tr><td class="fw-bold small">' + esc(o.id) + '</td><td class="small">' + SLC.fmtDate(o.createdAt) + '</td><td class="small">' + o.lines.reduce((s, l) => s + l.qty, 0) + ' item(s)<div class="small2 text-muted2 text-truncate" style="max-width:220px">' + esc(o.lines.map(l => l.name).join(', ')) + '</div></td><td class="fw-bold">' + SLC.rm(o.total) + '</td><td>' + (o.points ? '<span class="chip chip-pts">+' + o.points + '</span>' : '-') + '</td><td>' + UI.statusChip(o.status) + '</td><td class="text-nowrap"><button class="btn btn-sm btn-soft" data-od="' + esc(o.id) + '">Details</button>' + (u && o.status === 'Processing' ? ' <button class="btn btn-sm btn-outline-danger" data-cancel="' + esc(o.id) + '">Cancel</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>'
        : '<div class="empty"><i class="fa-solid fa-receipt d-block"></i>No orders yet.<div class="mt-2"><a href="#shop" class="btn btn-pink btn-sm">Start shopping</a></div></div>') +
      (u ? '' : '<p class="small text-muted2 mb-0 mt-2">Guest orders are shown for this browser session only. <a href="index.html?mode=register">Create an account</a> to keep your history and earn points.</p>') + '</div>' +
      (u ? '<div class="card2"><h4>Stringing bookings</h4>' + (bk.length ? '<div class="table-responsive"><table class="table table-slc"><thead><tr><th>Booking</th><th>Racket</th><th>String</th><th>Drop-off</th><th>Total</th><th>Status</th></tr></thead><tbody>' +
        bk.map(b => '<tr><td class="fw-bold small">' + esc(b.id) + '</td><td class="small">' + esc(b.racket) + '</td><td class="small">' + esc(b.stringName) + ' · ' + b.tension + ' lbs</td><td class="small">' + SLC.fmtDate(b.date) + '</td><td>' + SLC.rm(b.total) + (b.waived ? ' <span class="chip chip-green">labour free</span>' : '') + '</td><td>' + UI.statusChip(b.status) + (b.status === 'Booked' ? ' <button class="btn btn-sm btn-link text-danger p-0 ms-1" data-bkcancel="' + esc(b.id) + '">Cancel</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>'
        : '<div class="empty py-3"><i class="fa-solid fa-screwdriver-wrench d-block"></i>No bookings yet. <a href="#stringing">Book stringing</a></div>') + '</div>' : '');
    el.querySelectorAll('[data-od]').forEach(b => b.onclick = () => orderDetail(SLC.orders().find(o => o.id === b.dataset.od)));
    el.querySelectorAll('[data-cancel]').forEach(b => b.onclick = async () => {
      const o = SLC.orders().find(x => x.id === b.dataset.cancel);
      if (!await UI.confirm('Cancel this order?', 'Cancel order <b>' + esc(o.id) + '</b> (' + SLC.rm(o.total) + ')?' + (o.points ? ' The ' + o.points + ' points from this order will be removed.' : '') + (o.coupon ? ' Your coupon will be returned.' : '') + ' Online payments are refunded in 7-14 working days.', 'Cancel order', true)) return;
      const r = SLC.cancelOrder(o.id, 'customer');
      if (!r.ok) return UI.toast(r.msg, 'error');
      UI.toast('Order ' + esc(o.id) + ' cancelled.', 'success'); V.orders.render(el); refresh();
    });
    el.querySelectorAll('[data-bkcancel]').forEach(b => b.onclick = async () => {
      if (!await UI.confirm('Cancel booking?', 'Cancel stringing booking <b>' + esc(b.dataset.bkcancel) + '</b>? The 20 points from this booking will be removed.', 'Cancel booking', true)) return;
      const r = SLC.cancelBooking(b.dataset.bkcancel);
      if (!r.ok) return UI.toast(r.msg, 'error');
      UI.toast('Booking cancelled.', 'success'); V.orders.render(el); refresh();
    });
  } };

  function orderDetail(o, admin) {
    const steps = o.delivery === 'pickup' ? ['Processing', 'Ready for Pickup', 'Completed'] : ['Processing', 'Shipped', 'Completed'];
    const at = steps.indexOf(o.status);
    const m = UI.modal({ title: 'Order ' + esc(o.id), size: 'lg', body:
      (o.status === 'Cancelled' ? '<div class="alert alert-danger py-2 small">This order was cancelled.</div>' :
        '<div class="d-flex justify-content-between mb-3 no-print">' + steps.map((s, i) => '<div class="text-center flex-fill"><div class="mx-auto mb-1 rounded-circle d-grid" style="width:32px;height:32px;place-items:center;background:' + (i <= at ? 'var(--pink)' : '#eee3c2') + ';color:#fff"><i class="fa-solid ' + (i <= at ? 'fa-check' : 'fa-circle') + ' small"></i></div><div class="small2 fw-bold">' + s + '</div></div>').join('') + '</div>') +
      '<div class="d-flex justify-content-between flex-wrap gap-2 small mb-2"><div><b>Sports Life Centre</b><br>' + esc(D.SHOP.address) + '</div><div class="text-end">Date: ' + SLC.fmtDateTime(o.createdAt) + '<br>Payment: ' + esc(o.payment) + '<br>' + (o.delivery === 'pickup' ? 'Store pickup' : 'Delivery to: ' + esc(o.address)) + '</div></div>' +
      (admin ? '<div class="small mb-2">Customer: <b>' + esc(o.name) + '</b> ' + esc(o.phone || '') + ' ' + esc(o.email || '') + (o.user ? ' (@' + esc(o.user) + ')' : ' (guest)') + '</div>' : '') +
      '<table class="table table-sm table-slc"><thead><tr><th>Item</th><th class="text-center">Qty</th><th class="text-end">Unit</th><th class="text-end">Total</th></tr></thead><tbody>' +
      o.lines.map(l => '<tr><td>' + esc(l.name) + (l.size ? ' <span class="text-muted2">(' + esc(l.size) + ')</span>' : '') + (!admin && o.status === 'Completed' && l.unit > 0 && SLC.product(l.pid) && SLC.reviewStatus(l.pid).can ? ' <button class="btn btn-sm btn-outline-pink py-0 ms-1 no-print" data-review="' + esc(l.pid) + '">Review</button>' : '') + '</td><td class="text-center">' + l.qty + '</td><td class="text-end">' + SLC.rm(l.unit) + '</td><td class="text-end">' + SLC.rm(l.unit * l.qty) + '</td></tr>').join('') + '</tbody></table>' +
      '<div class="ms-auto" style="max-width:280px"><div class="summary-row"><span>Subtotal</span><span>' + SLC.rm(o.subtotal) + '</span></div>' + (o.discount ? '<div class="summary-row text-success"><span>Discount ' + esc(o.coupon || '') + '</span><span>− ' + SLC.rm(o.discount) + '</span></div>' : '') +
      '<div class="summary-row"><span>Shipping</span><span>' + (o.shipping ? SLC.rm(o.shipping) : 'Free') + '</span></div><div class="summary-row total"><span>Total</span><span>' + SLC.rm(o.total) + '</span></div>' + (o.points ? '<div class="summary-row text-pink small"><span>Points earned</span><span>+' + o.points + '</span></div>' : '') + '</div>',
      footer: '<button class="btn btn-soft" id="printBtn"><i class="fa-solid fa-print me-1"></i> Print receipt</button><button class="btn btn-pink" data-bs-dismiss="modal">Close</button>' });
    m.el.querySelectorAll('[data-review]').forEach(b => b.onclick = () => { const pid = b.dataset.review; m.hide(); setTimeout(() => productModal(pid), 400); });
    m.el.querySelector('#printBtn').onclick = () => {
      const w = window.open('', '_blank', 'width=720,height=800'); if (!w) return UI.toast('Please allow pop-ups to print.', 'error');
      w.document.write('<html><head><title>Receipt ' + esc(o.id) + '</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#222}table{width:100%;border-collapse:collapse}td,th{padding:6px;border-bottom:1px solid #ddd;text-align:left}.r{text-align:right}h2{margin:0}</style></head><body>' +
        '<h2>Sports Life Centre</h2><div>' + esc(D.SHOP.address) + '<br>Tel: ' + esc(D.SHOP.phone) + '</div><hr><b>Receipt ' + esc(o.id) + '</b><br>' + SLC.fmtDateTime(o.createdAt) + '<br>Payment: ' + esc(o.payment) + '<br><br><table><tr><th>Item</th><th>Qty</th><th class="r">Total</th></tr>' +
        o.lines.map(l => '<tr><td>' + esc(l.name) + (l.size ? ' (' + esc(l.size) + ')' : '') + '</td><td>' + l.qty + '</td><td class="r">' + SLC.rm(l.unit * l.qty) + '</td></tr>').join('') +
        '<tr><td colspan="2">Subtotal</td><td class="r">' + SLC.rm(o.subtotal) + '</td></tr>' + (o.discount ? '<tr><td colspan="2">Discount</td><td class="r">-' + SLC.rm(o.discount) + '</td></tr>' : '') + '<tr><td colspan="2">Shipping</td><td class="r">' + SLC.rm(o.shipping) + '</td></tr><tr><th colspan="2">TOTAL</th><th class="r">' + SLC.rm(o.total) + '</th></tr></table><p>Thank you for shopping with us!</p></body></html>');
      w.document.close(); w.focus(); w.print();
    };
  }
  V.orderDetail = orderDetail;

  /* =====================================================================
     SHOP FEEDBACK
     ===================================================================== */
  V.feedback = { title: 'Customer Shop Feedback', render(el) {
    const u = SLC.currentUser();
    const mine = u ? SLC.feedback().filter(f => f.user === u.username) : [];
    let rating = 0;
    el.innerHTML = '<div class="hero mb-4" style="background:linear-gradient(115deg,#fbe2d0,#f6d9c6 60%,#fbefc4)"><h2>Your Voice <span>Shapes Our Court</span></h2><p class="text-muted2 mb-0">We constantly strive to improve your Sports Life Centre experience. Share your feedback, suggestions or thoughts with our team.</p></div>' +
      '<div class="row g-4"><div class="col-xl-7"><div class="card2"><h4><i class="fa-regular fa-message text-pink me-1"></i> Submit Shop Feedback</h4><form id="fbForm" novalidate><div class="row g-3">' +
      '<div class="col-sm-6"><label class="form-label small fw-bold" for="fbName">Your Name</label><input class="form-control" id="fbName" value="' + esc(u ? u.name : '') + '"' + (u ? ' readonly' : '') + '></div>' +
      '<div class="col-sm-6"><label class="form-label small fw-bold" for="fbEmail">Email Address</label><input class="form-control" id="fbEmail" value="' + esc(u ? u.email : '') + '"' + (u ? ' readonly' : '') + ' placeholder="Optional for guests"></div>' +
      '<div class="col-12"><label class="form-label small fw-bold d-block">Overall Rating</label><div class="stars" id="stars" role="radiogroup" aria-label="Rating">' + [1, 2, 3, 4, 5].map(n => '<button type="button" data-r="' + n + '" role="radio" aria-checked="false" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '">★</button>').join('') + '</div></div>' +
      '<div class="col-12"><label class="form-label small fw-bold" for="fbTopic">Topic</label><select class="form-select" id="fbTopic"><option>General</option><option>Products and stock</option><option>Stringing service</option><option>Website and games</option><option>Delivery and pickup</option><option>Staff and service</option></select></div>' +
      '<div class="col-12"><label class="form-label small fw-bold" for="fbMsg">Suggestions</label><textarea class="form-control" id="fbMsg" rows="4" maxlength="600" placeholder="Tell us what you love or what we can do better"></textarea></div>' +
      '</div><button class="btn btn-pink mt-3 px-4" type="submit"><i class="fa-solid fa-paper-plane me-1"></i> Send Feedback</button>' + (u ? '<span class="small text-muted2 ms-2">+10 points</span>' : '') + '</form></div></div>' +
      '<div class="col-xl-5"><div class="card2"><h4>' + (u ? 'My feedback' : 'Why it matters') + '</h4>' + (u ? (mine.length ? mine.map(f => '<div class="border-bottom py-2" style="border-color:#f1e5c0!important"><div class="d-flex justify-content-between">' + UI.starsRO(f.rating) + '<span class="small2 text-muted2">' + SLC.fmtDate(f.createdAt) + '</span></div><div class="small fw-bold">' + esc(f.topic) + '</div><div class="small">' + esc(f.message) + '</div></div>').join('') : '<p class="small text-muted2 mb-0">You have not sent any feedback yet.</p>')
        : '<p class="small text-muted2 mb-0">Every message is read by the shop management team. Your suggestions help us choose new products, improve stringing turnaround and plan events.</p>') + '</div></div></div>';
    const $ = s => el.querySelector(s);
    const paint = () => $('#stars').querySelectorAll('button').forEach(b => { const on = +b.dataset.r <= rating; b.classList.toggle('on', on); b.setAttribute('aria-checked', +b.dataset.r === rating); });
    $('#stars').querySelectorAll('button').forEach(b => b.onclick = () => { rating = +b.dataset.r; paint(); });
    $('#fbForm').onsubmit = e => {
      e.preventDefault();
      const r = SLC.sendFeedback({ name: $('#fbName').value, email: $('#fbEmail').value, rating, topic: $('#fbTopic').value, message: $('#fbMsg').value });
      if (!r.ok) return UI.toast(r.msg, 'error');
      UI.toast('Thank you! Your feedback was sent to our team.' + (u ? ' <b>+10 points</b>' : ''), 'success');
      V.feedback.render(el); refresh();
    };
  } };

  /* =====================================================================
     HELP & STORE INFO
     ===================================================================== */
  V.help = { title: 'Help & Store Info', render(el) {
    const S = D.SHOP;
    const q = encodeURIComponent('Sports Life Centre Tanah Merah');
    el.innerHTML = '<div class="row g-4"><div class="col-xl-7"><div class="card2"><h4><i class="fa-solid fa-circle-question text-pink me-1"></i> Frequently Asked Questions</h4><div class="accordion" id="faq">' +
      D.FAQ.map((f, i) => '<div class="accordion-item" style="background:transparent;border-color:var(--line)"><h2 class="accordion-header"><button class="accordion-button ' + (i ? 'collapsed' : '') + ' fw-bold small" style="background:transparent" type="button" data-bs-toggle="collapse" data-bs-target="#faq' + i + '" aria-expanded="' + !i + '">' + esc(f.q) + '</button></h2><div id="faq' + i + '" class="accordion-collapse collapse ' + (i ? '' : 'show') + '" data-bs-parent="#faq"><div class="accordion-body small">' + esc(f.a) + '</div></div></div>').join('') + '</div></div>' +
      '<div class="card2 mt-4"><h4><i class="fa-solid fa-ruler text-pink me-1"></i> Size Guides</h4><div class="row g-3"><div class="col-md-6"><b class="small">Badminton shoes</b>' + sizeGuideHTML('shoes') + '</div><div class="col-md-6"><b class="small">Jerseys and shirts</b>' + sizeGuideHTML('apparel') + '</div></div></div></div>' +
      '<div class="col-xl-5"><div class="card2"><h4><i class="fa-solid fa-location-dot text-pink me-1"></i> Visit Our Store</h4><p class="small mb-2">' + esc(S.address) + '</p>' +
      '<iframe class="map-frame mb-3" title="Map to Sports Life Centre" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(S.mapQuery) + '&z=15&output=embed"></iframe>' +
      '<div class="d-grid gap-2"><a class="btn btn-success" target="_blank" rel="noopener" href="https://wa.me/' + S.whatsapp + '"><i class="fa-brands fa-whatsapp me-1"></i> WhatsApp ' + esc(S.phone) + '</a>' +
      '<a class="btn btn-soft" href="tel:+' + S.whatsapp + '"><i class="fa-solid fa-phone me-1"></i> Call the store</a>' +
      '<a class="btn btn-soft" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(S.mapQuery) + '"><i class="fa-solid fa-diamond-turn-right me-1"></i> Get directions</a></div>' +
      '<hr><b class="small">Find us on social media</b><div class="d-flex gap-2 mt-2"><a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="https://www.facebook.com/search/top?q=' + q + '"><i class="fa-brands fa-facebook"></i> Facebook</a><a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="https://www.tiktok.com/search?q=' + q + '"><i class="fa-brands fa-tiktok"></i> TikTok</a><a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="https://www.instagram.com/"><i class="fa-brands fa-instagram"></i> Instagram</a></div></div>' +
      '<div class="card2 mt-4"><h4><i class="fa-solid fa-scale-balanced text-pink me-1"></i> Policies</h4><div class="d-grid gap-2"><button class="btn btn-soft text-start" data-legal="terms"><i class="fa-solid fa-file-contract me-2"></i>Terms and Conditions</button><button class="btn btn-soft text-start" data-legal="privacy"><i class="fa-solid fa-user-shield me-2"></i>Privacy Notice (PDPA 2010)</button><button class="btn btn-soft text-start" data-legal="returns"><i class="fa-solid fa-rotate-left me-2"></i>Return and Exchange Policy</button></div></div>' +
      '<div class="card2 mt-4"><h4><i class="fa-solid fa-circle-info text-pink me-1"></i> About this prototype</h4><p class="small mb-2">Data is saved in this browser only (localStorage). Payments are simulated.</p>' + (SLC.profile() ? '<button class="btn btn-outline-danger btn-sm" id="resetMine"><i class="fa-solid fa-rotate-left me-1"></i> Reset my progress</button>' : '') + '</div></div></div>';
    const rb = el.querySelector('#resetMine');
    if (rb) rb.onclick = async () => {
      if (!await UI.confirm('Reset your progress?', 'This clears your points, coins, badges, coupons, avatar and kit bag in this browser. Orders stay in the order history. This cannot be undone.', 'Reset', true)) return;
      const u = SLC.currentUser();
      const fresh = SLC.defaultProfile(); fresh.coins = 100;
      if (u.username === 'jay') { fresh.points = 150; fresh.xp = 150; fresh.coins = 200; }
      SLC.saveProfile(fresh); UI.toast('Your progress was reset.', 'success'); refresh();
    };
  } };


  /* =====================================================================
     MY ACCOUNT (profile, password, PDPA data rights)
     ===================================================================== */
  V.account = { title: 'My Account', member: true, render(el) {
    const u = SLC.currentUser();
    el.innerHTML = '<div class="row g-4"><div class="col-xl-6"><div class="card2"><h4><i class="fa-solid fa-id-card text-pink me-1"></i> Profile details</h4><form id="acForm" novalidate><div class="row g-3">' +
      '<div class="col-sm-6"><label class="form-label small fw-bold">Username</label><input class="form-control" value="' + esc(u.username) + '" disabled></div>' +
      '<div class="col-sm-6"><label class="form-label small fw-bold" for="acName">Display name</label><input class="form-control" id="acName" maxlength="30" value="' + esc(u.name) + '"></div>' +
      '<div class="col-sm-6"><label class="form-label small fw-bold" for="acEmail">Email</label><input type="email" class="form-control" id="acEmail" value="' + esc(u.email) + '"></div>' +
      '<div class="col-sm-6"><label class="form-label small fw-bold" for="acPhone">Phone</label><input class="form-control" id="acPhone" value="' + esc(u.phone || '') + '" placeholder="01X-XXX XXXX"></div>' +
      '<div class="col-12"><div class="form-check form-switch"><input class="form-check-input" type="checkbox" id="acNews"' + (u.newsletter ? ' checked' : '') + '><label class="form-check-label small" for="acNews">Send me promotions and tournament news</label></div></div>' +
      '</div><button class="btn btn-pink mt-3" type="submit"><i class="fa-solid fa-floppy-disk me-1"></i> Save changes</button>' + (SLC.profile().checklistHidden ? ' <button type="button" class="btn btn-soft mt-3" id="showChecklist">Show "Getting started" checklist</button>' : '') + '</form></div>' +
      '<div class="card2 mt-4"><h4><i class="fa-solid fa-key text-pink me-1"></i> Change password</h4><form id="pwForm" novalidate><div class="row g-3">' +
      '<div class="col-12"><label class="form-label small fw-bold" for="pwCur">Current password</label><input type="password" class="form-control" id="pwCur" autocomplete="current-password"></div>' +
      '<div class="col-sm-6"><label class="form-label small fw-bold" for="pwNew">New password</label><input type="password" class="form-control" id="pwNew" autocomplete="new-password" placeholder="Min. 6 characters"></div>' +
      '<div class="col-sm-6"><label class="form-label small fw-bold" for="pwConf">Confirm new password</label><input type="password" class="form-control" id="pwConf" autocomplete="new-password"></div>' +
      '</div><button class="btn btn-navy mt-3" type="submit">Update password</button></form></div></div>' +
      '<div class="col-xl-6"><div class="card2"><h4><i class="fa-solid fa-user-shield text-pink me-1"></i> Your data (PDPA 2010)</h4><p class="small text-muted2">You have the right to access a copy of your personal data and to ask for it to be deleted. <a href="#" data-legal="privacy">Read the Privacy Notice</a>.</p>' +
      '<div class="small mb-3">Member since <b>' + SLC.fmtDate(u.createdAt) + '</b>' + (u.consentAt ? ' · PDPA consent given on <b>' + SLC.fmtDate(u.consentAt) + '</b>' : '') + '</div>' +
      '<button class="btn btn-soft w-100 mb-2" id="exportBtn"><i class="fa-solid fa-download me-1"></i> Download my data (JSON)</button>' +
      '<button class="btn btn-outline-danger w-100" id="deleteBtn"><i class="fa-solid fa-user-xmark me-1"></i> Delete my account</button>' +
      '<p class="small2 text-muted2 mt-2 mb-0">Deleting removes your account, points, coins, badges and avatar. Past orders stay in the shop\'s records without your name, email or phone.</p></div></div></div>';
    const $ = s => el.querySelector(s);
    $('#acForm').onsubmit = e => {
      e.preventDefault();
      const r = SLC.updateAccount({ name: $('#acName').value, email: $('#acEmail').value, phone: $('#acPhone').value, newsletter: $('#acNews').checked });
      if (!r.ok) return UI.toast(r.msg, 'error');
      UI.toast('Profile updated.', 'success'); refresh();
    };
    if ($('#showChecklist')) $('#showChecklist').onclick = () => { const p = SLC.profile(); p.checklistHidden = false; SLC.saveProfile(p); location.hash = '#quest'; };
    $('#pwForm').onsubmit = async e => {
      e.preventDefault();
      const r = await SLC.changePassword($('#pwCur').value, $('#pwNew').value, $('#pwConf').value);
      if (!r.ok) return UI.toast(r.msg, 'error');
      $('#pwForm').reset(); UI.toast('Password changed.', 'success');
    };
    $('#exportBtn').onclick = () => {
      const blob = new Blob([JSON.stringify(SLC.exportMyData(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'slc-my-data-' + u.username + '.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      UI.toast('Your data file was downloaded.', 'success');
    };
    $('#deleteBtn').onclick = () => {
      const m = UI.modal({ title: '<i class="fa-solid fa-triangle-exclamation text-danger me-2"></i>Delete account', body:
        '<p>This permanently deletes <b>' + esc(u.username) + '</b> and all your points, coins, badges, coupons and avatar in this browser. It cannot be undone.</p><label class="form-label small fw-bold" for="delPw">Enter your password to confirm</label><input type="password" class="form-control" id="delPw" autocomplete="current-password">',
        footer: '<button class="btn btn-soft" data-bs-dismiss="modal">Cancel</button><button class="btn btn-danger" id="delOk">Delete my account</button>' });
      m.el.querySelector('#delOk').onclick = async () => {
        const r = await SLC.deleteAccount(m.el.querySelector('#delPw').value);
        if (!r.ok) return UI.toast(r.msg, 'error');
        location.href = 'index.html?deleted=1';
      };
    };
  } };

  return V;
})();
