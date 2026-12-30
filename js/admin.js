/* Sports Life Centre - admin pages: dashboard, inventory, orders, stringing jobs, feedback & polls. */
(function () {
  const V = window.VIEWS; const D = SLC.D; const esc = SLC.esc;
  const LOW = 5;
  // Live search box: re-render after the user stops typing, then put the cursor back in the box.
  let refocusId = null, searchTimer = null;
  function liveSearch(input, apply, rerender) {
    input.oninput = () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { apply(input.value); refocusId = input.id; rerender(); }, 250); };
    if (refocusId === input.id) { refocusId = null; input.focus(); const n = input.value.length; input.setSelectionRange(n, n); }
  }
  let chart = null;

  V.admin = { title: 'Admin Dashboard', admin: true, render(el) {
    const orders = SLC.orders(); const live = orders.filter(o => o.status !== 'Cancelled');
    const prods = SLC.products(); const users = SLC.users();
    const today = SLC.isoDate();
    const revenue = live.reduce((s, o) => s + o.total, 0);
    const todayRev = live.filter(o => o.createdAt.slice(0, 10) === today || SLC.isoDate(new Date(o.createdAt)) === today).reduce((s, o) => s + o.total, 0);
    const low = prods.filter(p => p.stock <= LOW);
    const members = Object.values(users).filter(u => u.role !== 'admin').length;
    const pending = SLC.bookings().filter(b => b.status !== 'Collected').length;
    const open = orders.filter(o => o.status === 'Processing').length;
    // sales per product
    const sold = {}; live.forEach(o => o.lines.forEach(l => { sold[l.name] = (sold[l.name] || 0) + l.qty; }));
    const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
    el.innerHTML = '<div class="row g-3 mb-4">' +
      [['Total revenue', SLC.rm(revenue), 'fa-sack-dollar'], ['Today\'s sales', SLC.rm(todayRev), 'fa-calendar-day'], ['Orders to process', open, 'fa-box'], ['Low-stock items', low.length, 'fa-triangle-exclamation'], ['Stringing jobs open', pending, 'fa-screwdriver-wrench'], ['Members', members, 'fa-users']]
        .map(k => '<div class="col-6 col-md-4 col-xxl-2"><div class="kpi h-100"><div class="l"><i class="fa-solid ' + k[2] + ' text-pink me-1"></i>' + k[0] + '</div><div class="v">' + k[1] + '</div></div></div>').join('') + '</div>' +
      '<div class="row g-4"><div class="col-xl-8"><div class="card2"><h4>Sales - last 7 days</h4><div style="height:280px"><canvas id="salesChart" aria-label="Sales chart"></canvas></div></div></div>' +
      '<div class="col-xl-4"><div class="card2 h-100"><h4>Best sellers</h4>' + (top.length ? top.map((t, i) => '<div class="d-flex justify-content-between py-2 border-bottom small" style="border-color:#f1e5c0!important"><span><span class="rank r' + (i + 1) + ' me-2">' + (i + 1) + '</span>' + esc(t[0]) + '</span><b>' + t[1] + ' sold</b></div>').join('') : '<p class="small text-muted2">No sales yet.</p>') + '</div></div></div>' +
      '<div class="row g-4 mt-1"><div class="col-xl-6"><div class="card2"><div class="d-flex justify-content-between"><h4>Low-stock alerts</h4><a href="#admin-inventory" class="small">Manage inventory</a></div>' +
      (low.length ? low.map(p => '<div class="d-flex justify-content-between py-2 border-bottom small" style="border-color:#f1e5c0!important"><span>' + esc(p.name) + '</span>' + (p.stock === 0 ? '<span class="chip chip-red">Out of stock</span>' : '<span class="chip chip-coin">' + p.stock + ' left</span>') + '</div>').join('') : '<p class="small text-muted2 mb-0">All items are well stocked.</p>') + '</div></div>' +
      '<div class="col-xl-6"><div class="card2"><div class="d-flex justify-content-between"><h4>Latest orders</h4><a href="#admin-orders" class="small">All orders</a></div>' +
      orders.slice(0, 6).map(o => '<div class="d-flex justify-content-between align-items-center py-2 border-bottom small" style="border-color:#f1e5c0!important"><span><b>' + esc(o.id) + '</b><br><span class="text-muted2">' + esc(o.name) + ' · ' + SLC.fmtDateTime(o.createdAt) + '</span></span><span class="text-end">' + SLC.rm(o.total) + '<br>' + UI.statusChip(o.status) + '</span></div>').join('') + '</div></div></div>';

    // chart
    const days = [...Array(7)].map((_, i) => SLC.addDays(today, i - 6));
    const totals = days.map(d => SLC.round2(live.filter(o => SLC.isoDate(new Date(o.createdAt)) === d).reduce((s, o) => s + o.total, 0)));
    if (chart) { chart.destroy(); chart = null; }
    if (window.Chart) {
      chart = new Chart(el.querySelector('#salesChart'), { type: 'bar', data: { labels: days.map(d => SLC.fmtDate(d).replace(/ \d{4}$/, '')), datasets: [{ label: 'Sales (RM)', data: totals, backgroundColor: days.map(d => d === today ? '#e8457a' : '#f3b6ca'), borderRadius: 8 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => SLC.rm(c.raw) } } }, scales: { y: { beginAtZero: true, ticks: { callback: v => 'RM' + v } }, x: { grid: { display: false } } } } });
    }
    V._cleanup = () => { if (chart) { chart.destroy(); chart = null; } };
  } };

  /* ---------- inventory ---------- */
  let invFilter = 'all', invQ = '';
  V['admin-inventory'] = { title: 'Inventory Management', admin: true, render(el) {
    const prods = SLC.products();
    const list = prods.filter(p => (invFilter === 'all' || (invFilter === 'low' ? p.stock <= LOW : p.category === invFilter)) && (!invQ || p.name.toLowerCase().includes(invQ.toLowerCase())));
    el.innerHTML = '<div class="card2"><div class="d-flex flex-wrap gap-2 align-items-center mb-3"><input class="form-control" style="max-width:240px" id="invQ" placeholder="Search products" value="' + esc(invQ) + '">' +
      '<select class="form-select" style="max-width:200px" id="invF"><option value="all">All categories</option><option value="low">Low stock (≤' + LOW + ')</option>' + D.CATEGORIES.map(c => '<option value="' + c.id + '">' + c.label + '</option>').join('') + '</select>' +
      '<button class="btn btn-pink ms-auto" id="addProd"><i class="fa-solid fa-plus me-1"></i> Add product</button></div>' +
      '<div class="table-responsive"><table class="table table-slc"><thead><tr><th>Product</th><th>Category</th><th>Price (RM)</th><th title="0 = use the automatic daily flash deal">Fixed sale %</th><th>Stock</th><th></th></tr></thead><tbody>' +
      list.map(p => '<tr data-id="' + p.id + '"><td><div class="d-flex gap-2 align-items-center"><div class="admin-thumb">' + UI.productPic(p) + '</div><div><b class="small">' + esc(p.name) + '</b><div class="small2 text-muted2">' + esc(p.brand) + ' · ' + D.SKILLS[p.skill] + ' · ID <code>' + esc(p.id) + '</code>' + (p.hidden ? ' <span class="chip chip-gray">Hidden</span>' : '') + '</div></div></div></td><td class="small">' + (D.CATEGORIES.find(c => c.id === p.category) || {}).label + '</td>' +
        '<td><input type="number" class="form-control form-control-sm" style="width:96px" min="1" step="0.01" data-f="price" value="' + p.price + '" aria-label="Price"></td>' +
        '<td><input type="number" class="form-control form-control-sm" style="width:76px" min="0" max="70" step="1" data-f="flash" value="' + (p.flash || 0) + '" aria-label="Fixed sale percent">' + (!p.flash && SLC.dailyDeals()[p.id] ? '<div class="small2 text-pink fw-bold mt-1">Today\'s deal -' + SLC.dailyDeals()[p.id] + '%</div>' : '') + '</td>' +
        '<td><div class="d-flex align-items-center gap-1"><input type="number" class="form-control form-control-sm" style="width:76px" min="0" step="1" data-f="stock" value="' + p.stock + '" aria-label="Stock">' + (p.stock === 0 ? '<span class="chip chip-red">Out</span>' : p.stock <= LOW ? '<span class="chip chip-coin">Low</span>' : '') + '</div></td>' +
        '<td class="text-nowrap"><label class="btn btn-sm btn-soft mb-0" title="Upload a product photo"><i class="fa-solid fa-camera"></i><input type="file" accept="image/*" class="d-none" data-photo="' + p.id + '"></label> ' +
        (p.imgData ? '<button class="btn btn-sm btn-soft" data-nophoto="' + p.id + '" title="Remove uploaded photo"><i class="fa-solid fa-image text-danger"></i>×</button> ' : '') +
        '<button class="btn btn-sm btn-soft" data-edit="' + p.id + '" title="Edit details"><i class="fa-solid fa-pen"></i></button> ' +
        '<button class="btn btn-sm btn-soft" data-hide="' + p.id + '" title="' + (p.hidden ? 'Show in shop' : 'Hide from shop') + '"><i class="fa-solid ' + (p.hidden ? 'fa-eye' : 'fa-eye-slash') + '"></i></button> ' +
        '<button class="btn btn-sm btn-soft" data-restock="' + p.id + '" title="Add 10 units">+10</button> <button class="btn btn-sm btn-pink" data-save="' + p.id + '">Save</button></td></tr>').join('') +
      '</tbody></table></div>' + (list.length ? '' : '<div class="empty">No products match.</div>') + '</div>';
    const $ = s => el.querySelector(s);
    $('#invF').value = invFilter;
    $('#invF').onchange = e => { invFilter = e.target.value; V['admin-inventory'].render(el); };
    liveSearch($('#invQ'), v => { invQ = v; }, () => V['admin-inventory'].render(el));
    el.querySelectorAll('[data-save]').forEach(b => b.onclick = () => {
      const row = b.closest('tr'); const all = SLC.products(); const p = all.find(x => x.id === b.dataset.save);
      const price = Number(row.querySelector('[data-f=price]').value), flash = Number(row.querySelector('[data-f=flash]').value), stock = Number(row.querySelector('[data-f=stock]').value);
      if (!(price > 0) || !(flash >= 0 && flash <= 70) || !(stock >= 0) || !Number.isInteger(stock)) return UI.toast('Check the values: price > 0, sale 0-70%, stock a whole number ≥ 0.', 'error');
      p.price = SLC.round2(price); p.flash = flash || 0; p.stock = stock;
      SLC.saveProducts(all); UI.toast('Saved ' + esc(p.name), 'success'); V['admin-inventory'].render(el);
    });
    el.querySelectorAll('[data-restock]').forEach(b => b.onclick = () => {
      const all = SLC.products(); const p = all.find(x => x.id === b.dataset.restock); p.stock += 10; SLC.saveProducts(all);
      UI.toast('Restocked ' + esc(p.name) + ' (+10)', 'success'); V['admin-inventory'].render(el);
    });
    el.querySelectorAll('[data-photo]').forEach(inp => inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) return UI.toast('Please choose an image file.', 'error');
      try {
        const data = await UI.shrinkImage(f, 600);
        const all = SLC.products(); const p = all.find(x => x.id === inp.dataset.photo); p.imgData = data;
        try { SLC.saveProducts(all); } catch (e) { return UI.toast('Browser storage is full. Remove some uploaded photos first.', 'error'); }
        UI.toast('Photo saved for ' + esc(p.name) + ' (this browser only). For the live site, put the file in images/' + esc(p.id) + '.jpg.', 'success');
        V['admin-inventory'].render(el);
      } catch (e) { UI.toast('Could not read that image.', 'error'); }
    });
    el.querySelectorAll('[data-nophoto]').forEach(b => b.onclick = () => {
      const all = SLC.products(); const p = all.find(x => x.id === b.dataset.nophoto); delete p.imgData; SLC.saveProducts(all);
      UI.toast('Uploaded photo removed.', 'success'); V['admin-inventory'].render(el);
    });
    $('#addProd').onclick = () => productForm(null, () => V['admin-inventory'].render(el));
    el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => productForm(SLC.product(b.dataset.edit), () => V['admin-inventory'].render(el)));
    el.querySelectorAll('[data-hide]').forEach(b => b.onclick = () => {
      const all = SLC.products(); const p = all.find(x => x.id === b.dataset.hide); p.hidden = !p.hidden; SLC.saveProducts(all);
      UI.toast(esc(p.name) + (p.hidden ? ' is now hidden from the shop.' : ' is visible in the shop again.'), 'success'); V['admin-inventory'].render(el);
    });
  } };


  // Add / edit product form (shared)
  function productForm(p, done) {
    const isNew = !p; p = p || { name: '', brand: '', category: 'racket', skill: 'all', price: '', stock: 10, color: '#e8457a', desc: '' };
    const m = UI.modal({ title: isNew ? 'Add product' : 'Edit product', body: '<div class="row g-2"><div class="col-12"><label class="form-label small fw-bold" for="npName">Name</label><input class="form-control" id="npName" maxlength="60" value="' + esc(p.name) + '"></div>' +
      '<div class="col-6"><label class="form-label small fw-bold" for="npBrand">Brand</label><input class="form-control" id="npBrand" maxlength="20" value="' + esc(p.brand) + '"></div>' +
      '<div class="col-6"><label class="form-label small fw-bold" for="npCat">Category</label><select class="form-select" id="npCat">' + D.CATEGORIES.map(c => '<option value="' + c.id + '"' + (c.id === p.category ? ' selected' : '') + '>' + c.label + '</option>').join('') + '</select></div>' +
      '<div class="col-6"><label class="form-label small fw-bold" for="npSkill">Skill level</label><select class="form-select" id="npSkill">' + [['all', 'All levels'], ['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['pro', 'Professional']].map(s => '<option value="' + s[0] + '"' + (s[0] === p.skill ? ' selected' : '') + '>' + s[1] + '</option>').join('') + '</select></div>' +
      '<div class="col-3"><label class="form-label small fw-bold" for="npPrice">Price</label><input type="number" class="form-control" id="npPrice" min="1" step="0.01" value="' + esc(p.price) + '"></div>' +
      '<div class="col-3"><label class="form-label small fw-bold" for="npStock">Stock</label><input type="number" class="form-control" id="npStock" min="0" step="1" value="' + esc(p.stock) + '"></div>' +
      '<div class="col-6"><label class="form-label small fw-bold" for="npColor">Drawing colour</label><input type="color" class="form-control form-control-color" id="npColor" value="' + esc(p.color || '#e8457a') + '"></div>' +
      '<div class="col-12"><label class="form-label small fw-bold" for="npDesc">Description</label><textarea class="form-control" id="npDesc" rows="2" maxlength="200">' + esc(p.desc) + '</textarea></div></div>',
      footer: '<button class="btn btn-soft" data-bs-dismiss="modal">Cancel</button><button class="btn btn-pink" id="npSave">' + (isNew ? 'Add product' : 'Save changes') + '</button>' });
    m.el.querySelector('#npSave').onclick = () => {
      const g = id => m.el.querySelector(id).value.trim();
      const price = Number(g('#npPrice')), stock = Number(g('#npStock'));
      if (!g('#npName') || !(price > 0) || !(stock >= 0) || !Number.isInteger(stock)) return UI.toast('Please fill in the name, a price above 0 and a whole-number stock.', 'error');
      const cat = g('#npCat');
      const all = SLC.products();
      const fields = { name: g('#npName'), brand: g('#npBrand') || 'SLC', category: cat, skill: g('#npSkill'), price: SLC.round2(price), stock, color: g('#npColor'), desc: g('#npDesc') || 'New arrival at Sports Life Centre.', sizes: cat === 'shoes' || cat === 'apparel' };
      if (isNew) all.push(Object.assign({ id: 'p' + Date.now().toString(36) }, fields));
      else Object.assign(all.find(x => x.id === p.id), fields);
      SLC.saveProducts(all); m.hide(); UI.toast(isNew ? 'Product added to the catalogue.' : 'Product updated.', 'success'); done();
    };
  }

  /* ---------- orders ---------- */
  let ordFilter = 'all', ordQ = '';
  const ORDER_STATUSES = ['Processing', 'Ready for Pickup', 'Shipped', 'Completed', 'Cancelled'];
  V['admin-orders'] = { title: 'Order Management', admin: true, render(el) {
    const q = ordQ.trim().toLowerCase();
    const orders = SLC.orders().filter(o => (ordFilter === 'all' || o.status === ordFilter) && (!q || (o.id + ' ' + o.name + ' ' + (o.phone || '') + ' ' + (o.user || '')).toLowerCase().includes(q)));
    el.innerHTML = '<div class="card2"><div class="d-flex flex-wrap gap-2 mb-3"><input class="form-control" style="max-width:320px" id="ordQ" placeholder="Search order no., customer or phone" value="' + esc(ordQ) + '" aria-label="Search orders"><button class="btn btn-soft ms-auto" id="csvBtn"><i class="fa-solid fa-file-csv me-1"></i> Export CSV</button></div><div class="tabs-slc">' + ['all'].concat(ORDER_STATUSES).map(s => '<button data-of="' + s + '" class="' + (ordFilter === s ? 'active' : '') + '">' + (s === 'all' ? 'All' : s) + '</button>').join('') + '</div>' +
      '<div class="table-responsive"><table class="table table-slc"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead><tbody>' +
      orders.map(o => '<tr><td><b class="small">' + esc(o.id) + '</b><div class="small2 text-muted2">' + SLC.fmtDateTime(o.createdAt) + '</div></td><td class="small">' + esc(o.name) + (o.user ? '' : ' <span class="chip chip-gray">guest</span>') + '<div class="small2 text-muted2">' + (o.delivery === 'pickup' ? 'Pickup' : 'Delivery') + '</div></td>' +
        '<td class="small">' + o.lines.reduce((s, l) => s + l.qty, 0) + '</td><td class="fw-bold">' + SLC.rm(o.total) + '</td><td class="small">' + esc(o.payment) + '</td>' +
        '<td>' + (o.status === 'Cancelled' || o.status === 'Completed' ? UI.statusChip(o.status) : '<select class="form-select form-select-sm" style="min-width:150px" data-st="' + esc(o.id) + '">' + ORDER_STATUSES.filter(s => o.delivery === 'pickup' ? s !== 'Shipped' : s !== 'Ready for Pickup').map(s => '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select>') + '</td>' +
        '<td><button class="btn btn-sm btn-soft" data-view="' + esc(o.id) + '">View</button></td></tr>').join('') +
      '</tbody></table></div>' + (orders.length ? '' : '<div class="empty">No orders in this status.</div>') + '</div>';
    el.querySelectorAll('[data-of]').forEach(b => b.onclick = () => { ordFilter = b.dataset.of; V['admin-orders'].render(el); });
    liveSearch(el.querySelector('#ordQ'), v => { ordQ = v; }, () => V['admin-orders'].render(el));
    el.querySelectorAll('[data-view]').forEach(b => b.onclick = () => V.orderDetail(SLC.orders().find(o => o.id === b.dataset.view), true));
    el.querySelectorAll('[data-st]').forEach(s => s.onchange = async () => {
      const o = SLC.orders().find(x => x.id === s.dataset.st); const next = s.value;
      if (next === 'Cancelled' && !await UI.confirm('Cancel order?', 'Cancel <b>' + esc(o.id) + '</b>? Items go back into stock' + (o.points ? ', the customer\'s ' + o.points + ' points are removed' : '') + (o.coupon ? ' and their coupon is returned' : '') + '. The customer is notified.', 'Cancel order', true)) { s.value = o.status; return; }
      const r = SLC.setOrderStatus(o.id, next);
      if (!r.ok) { s.value = o.status; return UI.toast(r.msg, 'error'); }
      UI.toast('Order ' + esc(o.id) + ' → ' + esc(next) + (o.user ? '. Customer notified.' : ''), 'success'); V['admin-orders'].render(el); APP.renderSidebar();
    });
    el.querySelector('#csvBtn').onclick = () => {
      const cell = v => { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
      const rows = [['Order', 'Date', 'Customer', 'Username', 'Phone', 'Items', 'Subtotal', 'Discount', 'Shipping', 'Total', 'Payment', 'Delivery', 'Status']]
        .concat(orders.map(o => [o.id, SLC.fmtDateTime(o.createdAt), o.name, o.user || 'guest', o.phone, o.lines.map(l => l.qty + 'x ' + l.name + (l.size ? ' (' + l.size + ')' : '')).join('; '), o.subtotal.toFixed(2), o.discount.toFixed(2), o.shipping.toFixed(2), o.total.toFixed(2), o.payment, o.delivery, o.status]));
      const blob = new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'slc-orders-' + SLC.isoDate() + '.csv';
      document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      UI.toast('Exported ' + orders.length + ' order(s) to CSV.', 'success');
    };
  } };

  /* ---------- stringing ---------- */
  const JOB_STATUSES = ['Booked', 'In Progress', 'Ready to Collect', 'Collected'];
  V['admin-stringing'] = { title: 'Stringing Jobs', admin: true, render(el) {
    const list = SLC.bookings();
    el.innerHTML = '<div class="card2"><div class="table-responsive"><table class="table table-slc"><thead><tr><th>Booking</th><th>Customer</th><th>Racket</th><th>String / Tension</th><th>Drop-off</th><th>Total</th><th>Status</th></tr></thead><tbody>' +
      list.map(b => '<tr><td class="small fw-bold">' + esc(b.id) + '</td><td class="small">' + esc(b.name) + '<div class="small2 text-muted2">' + esc(b.phone) + '</div></td><td class="small">' + esc(b.racket) + (b.notes ? '<div class="small2 text-muted2">' + esc(b.notes) + '</div>' : '') + '</td>' +
        '<td class="small">' + esc(b.stringName) + ' · <b>' + b.tension + ' lbs</b></td><td class="small">' + SLC.fmtDate(b.date) + '</td><td class="small">' + SLC.rm(b.total) + (b.waived ? ' <span class="chip chip-green">free labour</span>' : '') + '</td>' +
        '<td>' + (b.status === 'Cancelled' ? UI.statusChip('Cancelled') : '<select class="form-select form-select-sm" style="min-width:150px" data-job="' + esc(b.id) + '">' + JOB_STATUSES.map(s => '<option' + (s === b.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select>') + '</td></tr>').join('') +
      '</tbody></table></div>' + (list.length ? '' : '<div class="empty">No bookings yet.</div>') + '</div>';
    el.querySelectorAll('[data-job]').forEach(s => s.onchange = () => {
      const r = SLC.setBookingStatus(s.dataset.job, s.value);
      if (!r.ok) return UI.toast(r.msg, 'error');
      const b = r.booking;
      UI.toast(esc(b.id) + ' → ' + esc(b.status) + (b.user ? '. Customer notified.' : b.status === 'Ready to Collect' ? '. Remember to WhatsApp ' + esc(b.name) + '.' : ''), 'success');
      APP.renderSidebar();
    });
  } };


  /* ---------- members ---------- */
  let memQ = '';
  V['admin-members'] = { title: 'Members', admin: true, render(el) {
    const all = SLC.users(); const orders = SLC.orders();
    const rows = Object.values(all).filter(u => u.role !== 'admin').map(u => {
      const pr = Object.assign(SLC.defaultProfile(), SLC.get('slc_profile_' + u.username, {}));
      const mine = orders.filter(o => o.user === u.username && o.status !== 'Cancelled');
      return { u, pr, lv: SLC.levelInfo(pr.xp), count: mine.length, spent: mine.reduce((s, o) => s + o.total, 0) };
    }).filter(r => !memQ || (r.u.username + ' ' + r.u.name + ' ' + r.u.email).toLowerCase().includes(memQ.toLowerCase()))
      .sort((a, b) => b.spent - a.spent);
    el.innerHTML = '<div class="card2"><div class="d-flex flex-wrap gap-2 align-items-center mb-3"><input class="form-control" style="max-width:300px" id="memQ" placeholder="Search name, username or email" value="' + esc(memQ) + '"><span class="ms-auto small text-muted2">' + rows.length + ' member(s) · sorted by total spent</span></div>' +
      '<div class="table-responsive"><table class="table table-slc"><thead><tr><th>Member</th><th>Contact</th><th>Joined</th><th>Level</th><th>Points</th><th>Coins</th><th>Badges</th><th>Orders</th><th>Total spent</th></tr></thead><tbody>' +
      rows.map(r => '<tr><td><span class="lb-av me-2">' + UI.avatar(r.pr.avatar, { head: true }) + '</span><b class="small">' + esc(r.u.name) + '</b><div class="small2 text-muted2">@' + esc(r.u.username) + '</div></td>' +
        '<td class="small">' + esc(r.u.email) + '<div class="small2 text-muted2">' + esc(r.u.phone || '-') + (r.u.newsletter ? ' · <i class="fa-solid fa-envelope-open-text" title="Newsletter opt-in"></i>' : '') + '</div></td>' +
        '<td class="small">' + SLC.fmtDate(r.u.createdAt) + '</td><td class="small">Lv ' + r.lv.level + '<div class="small2 text-muted2">' + esc(r.pr.title || r.lv.title) + '</div></td>' +
        '<td><span class="chip chip-pts">' + r.pr.points + '</span></td><td><span class="chip chip-coin">' + r.pr.coins + '</span></td><td>' + Object.keys(r.pr.badges).length + '</td><td>' + r.count + '</td><td class="fw-bold">' + SLC.rm(r.spent) + '</td></tr>').join('') +
      '</tbody></table></div>' + (rows.length ? '' : '<div class="empty">No members found.</div>') + '</div>';
    liveSearch(el.querySelector('#memQ'), v => { memQ = v; }, () => V['admin-members'].render(el));
  } };

  /* ---------- feedback & polls ---------- */
  V['admin-feedback'] = { title: 'Feedback & Polls', admin: true, render(el) {
    const fb = SLC.feedback(); const pl = SLC.poll();
    const avg = fb.length ? (fb.reduce((s, f) => s + f.rating, 0) / fb.length).toFixed(1) : '-';
    const total = Object.values(pl.counts).reduce((a, b) => a + b, 0);
    el.innerHTML = '<div class="row g-4"><div class="col-xl-7"><div class="card2"><div class="d-flex justify-content-between align-items-center"><h4 class="mb-0">Customer feedback</h4><span class="chip chip-coin">Average ' + avg + ' ★ · ' + fb.length + (fb.length === 1 ? ' review' : ' reviews') + '</span></div>' +
      (fb.length ? fb.map(f => '<div class="py-3 border-bottom" style="border-color:#f1e5c0!important"><div class="d-flex justify-content-between">' + UI.starsRO(f.rating) + '<span class="small2 text-muted2">' + SLC.fmtDateTime(f.createdAt) + '</span></div><div class="small fw-bold">' + esc(f.name) + (f.email ? ' · ' + esc(f.email) : '') + ' <span class="chip chip-gray">' + esc(f.topic) + '</span></div><div class="small mt-1">' + esc(f.message) + '</div></div>').join('') : '<div class="empty">No feedback yet.</div>') + '</div>' +
      '<div class="card2 mt-4"><h4>Product reviews</h4>' + (SLC.reviews().length ? SLC.reviews().map(r => '<div class="py-2 border-bottom d-flex justify-content-between gap-2" style="border-color:#f1e5c0!important"><div><div>' + UI.starsRO(r.rating) + ' <b class="small">' + esc((SLC.product(r.pid) || {}).name || r.pid) + '</b></div><div class="small">' + esc(r.text) + '</div><div class="small2 text-muted2">' + esc(r.name) + ' · ' + SLC.fmtDate(r.createdAt) + '</div></div><button class="btn btn-sm btn-outline-danger align-self-start" data-delrev="' + esc(r.id) + '" title="Remove review"><i class="fa-solid fa-trash"></i></button></div>').join('') : '<p class="small text-muted2 mb-0">No product reviews yet. Customers can review items after their order is completed.</p>') + '</div></div>' +
      '<div class="col-xl-5"><div class="card2"><h4>Community poll (' + esc(pl.month) + ')</h4><p class="small text-muted2">' + esc(D.POLL.question) + '</p>' +
      D.POLL.options.map(o => { const pct = total ? Math.round(pl.counts[o.id] / total * 100) : 0; return '<div class="small fw-bold d-flex justify-content-between"><span>' + esc(o.label) + '</span><span>' + pl.counts[o.id] + ' (' + pct + '%)</span></div><div class="progress-slc mb-2"><div style="width:' + pct + '%"></div></div>'; }).join('') + '</div>' +
      '<div class="card2 mt-4"><h4>Group-buy challenges</h4>' + SLC.groupBuys().map(g => '<div class="small py-2 border-bottom" style="border-color:#f1e5c0!important"><b>' + esc(SLC.product(g.productId).name) + '</b> · ' + g.joined + '/' + g.target + ' joined · ends ' + SLC.fmtDateTime(g.deadline) + '</div>').join('') + '</div>' +
      '<div class="card2 mt-4"><h4>Demo data</h4><p class="small text-muted2">Restore the original products, orders, bookings and demo accounts. Accounts registered in this browser are removed too.</p><button class="btn btn-outline-danger btn-sm" id="resetAll"><i class="fa-solid fa-rotate-left me-1"></i> Reset all demo data</button></div></div></div>';
    el.querySelectorAll('[data-delrev]').forEach(b => b.onclick = async () => {
      if (!await UI.confirm('Remove review?', 'Remove this product review? Use this only for spam or abusive content.', 'Remove', true)) return;
      SLC.deleteReview(b.dataset.delrev); UI.toast('Review removed.', 'success'); V['admin-feedback'].render(el);
    });
    el.querySelector('#resetAll').onclick = async () => {
      if (!await UI.confirm('Reset all demo data?', 'This restores the original catalogue, orders, bookings, feedback and demo accounts in this browser. Registered accounts are removed. This cannot be undone.', 'Reset everything', true)) return;
      await SLC.seed(true); SLC.startSession('admin'); UI.toast('Demo data restored.', 'success'); APP.render();
    };
  } };
})();
