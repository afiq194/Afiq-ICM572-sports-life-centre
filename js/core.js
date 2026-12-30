/* Sports Life Centre - core logic: storage, accounts, profile & rewards, shop, orders.
   Data is stored in the browser (localStorage), so each browser has its own copy. */
window.SLC = (function () {
  const D = window.SLC_DATA;
  const VERSION = 2;

  /* ---------- small helpers ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function rm(n) {
    return 'RM ' + Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function round2(n) { return Math.round(n * 100) / 100; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function isoDate(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(iso, n) { const [y, m, d] = iso.split('-').map(Number); return isoDate(new Date(y, m - 1, d + n)); }
  function monthKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function fmtDate(iso) {
    if (!iso) return '-';
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fmtDateTime(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' +
      d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  function rand4() { return Math.random().toString(36).slice(2, 6).toUpperCase(); }
  function uid(prefix) { return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- storage ---------- */
  function get(key, def) {
    try { const v = localStorage.getItem(key); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
  }
  function set(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  /* ---------- password hashing (salted SHA-256, Web Crypto) ---------- */
  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  async function makeAccount(username, password, extra) {
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b => b.toString(16).padStart(2, '0')).join('');
    return Object.assign({ username, salt, hash: await sha256(salt + password), role: 'member', createdAt: new Date().toISOString() }, extra);
  }

  /* ---------- seed demo data ---------- */
  function defaultProfile() {
    return {
      points: 0, coins: 50, xp: 0, badges: {},
      streak: { count: 0, last: null },
      avatar: { hair: 'short', hairColor: '#1e2a44', skin: '#f6d5b8', jersey: 'pink', racket: 'std' },
      locker: { theme: 'metal', themes: ['metal'] },
      rare: [], kit: [], title: null, titles: [], milestones: {},
      story: { mentor: null, stats: { pow: 1, ctrl: 1, spd: 1 }, done: {}, chapter: null, step: 0, twist: null },
      spins: { lastFree: null, bonus: 0 },
      trivia: { date: null, score: null, answers: [] },
      smash: { high: 0, date: null, earned: 0 },
      votes: {}, groupbuys: [], coupons: [], wishlist: [], activity: [], notifications: [], checklistHidden: false, checklistDone: false
    };
  }

  async function seed(force) {
    if (!force && get('slc_v') === VERSION && get('slc_users')) return;
    const keep = force ? {} : get('slc_users', {});
    Object.keys(localStorage).filter(k => k.startsWith('slc_')).forEach(k => localStorage.removeItem(k));
    const users = {};
    users.jay = await makeAccount('jay', '123', { name: 'Jay', email: 'jay@athlete.com', phone: '012-345 6789' });
    users.admin = await makeAccount('admin', 'admin123', { name: 'SLC Admin', email: 'admin@sportslife.my', role: 'admin' });
    // keep accounts people registered themselves before a reset, but not their data
    Object.keys(keep).forEach(u => { if (!users[u]) users[u] = keep[u]; });
    set('slc_users', users);
    set('slc_products', D.PRODUCTS.map(p => Object.assign({}, p)));

    const today = isoDate();
    const jay = defaultProfile();
    jay.points = 150; jay.xp = 150; jay.coins = 200;
    jay.streak = { count: 2, last: addDays(today, -1) };
    jay.activity = [
      { t: new Date(Date.now() - 86400000).toISOString(), text: 'Daily check-in (Day 2)', pts: 15 },
      { t: new Date(Date.now() - 3 * 86400000).toISOString(), text: 'Order SLC-DEMO02 points', pts: 34 }
    ];
    set('slc_profile_jay', jay);
    Object.keys(keep).forEach(u => { if (u !== 'jay' && u !== 'admin') set('slc_profile_' + u, defaultProfile()); });

    // a few past orders so the order history and admin reports are not empty
    const P = id => D.PRODUCTS.find(p => p.id === id);
    const mk = (id, daysAgo, user, lines, status, payment) => {
      const subtotal = round2(lines.reduce((s, l) => s + l.unit * l.qty, 0));
      return { id, user, name: user ? 'Jay' : 'Walk-in Guest', email: user ? 'jay@athlete.com' : '', phone: '',
        lines, subtotal, discount: 0, coupon: null, shipping: 0, total: subtotal, payment, delivery: 'pickup', address: '',
        status, points: user ? Math.floor(subtotal / 5) : 0, createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString() };
    };
    const line = (id, qty, size) => ({ pid: id, name: P(id).name, size: size || '', qty, unit: P(id).price, skill: P(id).skill });
    set('slc_orders', [
      mk('SLC-DEMO01', 12, 'jay', [line('s4', 1), line('c1', 1)], 'Completed', 'Touch \'n Go eWallet'),
      mk('SLC-DEMO02', 3, 'jay', [line('a1', 2, 'M'), line('c3', 1)], 'Ready for Pickup', 'FPX Online Banking'),
      mk('SLC-DEMO03', 1, null, [line('r5', 1), line('s2', 1)], 'Completed', 'Cash at store'),
      mk('SLC-DEMO04', 0, null, [line('f3', 1, 'UK 8')], 'Processing', 'GrabPay')
    ]);
    set('slc_bookings', [
      { id: 'STR-DEMO1', user: 'jay', name: 'Jay', phone: '012-345 6789', racket: 'YONEX Arcsaber 11 Play', stringId: 'bg65', stringName: 'Yonex BG65',
        tension: 24, date: addDays(today, -6), notes: '', stringPrice: 22, labour: 15, waived: false, total: 37, status: 'Collected', createdAt: new Date(Date.now() - 6 * 86400000).toISOString() }
    ]);
    set('slc_feedback', [
      { id: 'fb_demo', user: 'jay', name: 'Jay', email: 'jay@athlete.com', rating: 5, topic: 'Stringing service', message: 'Stringing was done the same day and the tension was spot on. Thank you!', createdAt: new Date(Date.now() - 5 * 86400000).toISOString() }
    ]);
    set('slc_reviews', []);
    const counts = {}; D.POLL.options.forEach(o => { counts[o.id] = o.seed; });
    set('slc_poll', { month: monthKey(), counts });
    set('slc_groupbuys', D.GROUP_BUYS.map(g => ({ id: g.id, productId: g.productId, target: g.target, pct: g.pct,
      joined: g.seedJoined, members: [], deadline: new Date(Date.now() + g.days * 86400000).toISOString() })));
    set('slc_v', VERSION);
  }

  /* ---------- session & accounts ---------- */
  function session() { try { return JSON.parse(sessionStorage.getItem('slc_session')) || null; } catch (e) { return null; } }
  function startSession(user) { sessionStorage.setItem('slc_session', JSON.stringify(user ? { user } : { guest: true })); }
  function logout() { sessionStorage.removeItem('slc_session'); location.href = 'index.html'; }
  function users() { return get('slc_users', {}); }
  function currentUser() { const s = session(); return s && s.user ? users()[s.user] || null : null; }
  function isGuest() { const s = session(); return !!(s && s.guest); }
  function isAdmin() { const u = currentUser(); return !!(u && u.role === 'admin'); }

  // Items a guest put in the cart are kept when they log in or register.
  function mergeGuestCart(username) {
    const g = get('slc_cart_guest', []); if (!g.length) return;
    const key = 'slc_cart_' + username; const c = get(key, []);
    g.forEach(i => { const l = c.find(x => x.pid === i.pid && x.size === i.size); if (l) l.qty += i.qty; else c.push(i); });
    set(key, c); localStorage.removeItem('slc_cart_guest');
  }
  async function login(username, password) {
    username = String(username || '').trim().toLowerCase();
    const u = users()[username];
    if (!u) return { ok: false, msg: 'Invalid username or password.' };
    if (await sha256(u.salt + password) !== u.hash) return { ok: false, msg: 'Invalid username or password.' };
    startSession(username);
    if (u.role !== 'admin') { if (!get('slc_profile_' + username)) set('slc_profile_' + username, defaultProfile()); mergeGuestCart(username); }
    return { ok: true, user: u };
  }

  async function register(f) {
    const username = String(f.username || '').trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return { ok: false, msg: 'Username must be 3-20 characters: letters, numbers or underscore.' };
    if (!String(f.name || '').trim()) return { ok: false, msg: 'Please enter your display name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(f.email || '').trim())) return { ok: false, msg: 'Please enter a valid email address.' };
    if (String(f.password || '').length < 6) return { ok: false, msg: 'Password must be at least 6 characters.' };
    if (f.password !== f.confirm) return { ok: false, msg: 'Passwords do not match.' };
    if (String(f.phone || '').trim() && !PHONE_RE.test(String(f.phone).trim())) return { ok: false, msg: 'Please enter a valid phone number, or leave it empty.' };
    if (!f.consent) return { ok: false, msg: 'Please agree to the Terms and the PDPA Privacy Notice to create an account.' };
    const all = users();
    if (all[username]) return { ok: false, msg: 'That username is already taken.' };
    if (Object.values(all).some(x => (x.email || '').toLowerCase() === String(f.email).trim().toLowerCase())) return { ok: false, msg: 'An account with this email already exists.' };
    all[username] = await makeAccount(username, f.password, { name: String(f.name).trim().slice(0, 30), email: String(f.email).trim(), phone: String(f.phone || '').trim(), newsletter: !!f.newsletter, consentAt: new Date().toISOString() });
    set('slc_users', all);
    const p = defaultProfile();
    p.coins = 100; p.activity = [{ t: new Date().toISOString(), text: 'Welcome bonus for joining', coins: 100 }];
    set('slc_profile_' + username, p);
    startSession(username);
    mergeGuestCart(username);
    return { ok: true };
  }

  /* ---------- my account (edit, password, PDPA export / delete) ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_RE = /^[0-9+\-\s]{9,15}$/;
  function updateAccount(f) {
    const s = session(); const all = users(); const u = all[s.user];
    const name = String(f.name || '').trim(), email = String(f.email || '').trim(), phone = String(f.phone || '').trim();
    if (!name) return { ok: false, msg: 'Display name cannot be empty.' };
    if (!EMAIL_RE.test(email)) return { ok: false, msg: 'Please enter a valid email address.' };
    if (phone && !PHONE_RE.test(phone)) return { ok: false, msg: 'Please enter a valid phone number, or leave it empty.' };
    if (Object.keys(all).some(k => k !== s.user && (all[k].email || '').toLowerCase() === email.toLowerCase())) return { ok: false, msg: 'Another account already uses this email.' };
    Object.assign(u, { name: name.slice(0, 30), email, phone, newsletter: !!f.newsletter });
    set('slc_users', all);
    return { ok: true };
  }
  async function changePassword(current, next, confirm) {
    const s = session(); const all = users(); const u = all[s.user];
    if (await sha256(u.salt + current) !== u.hash) return { ok: false, msg: 'Your current password is incorrect.' };
    if (String(next || '').length < 6) return { ok: false, msg: 'New password must be at least 6 characters.' };
    if (next !== confirm) return { ok: false, msg: 'New passwords do not match.' };
    const fresh = await makeAccount(u.username, next, {});
    u.salt = fresh.salt; u.hash = fresh.hash;
    set('slc_users', all);
    return { ok: true };
  }
  function exportMyData() {
    const s = session(); const u = Object.assign({}, users()[s.user]); delete u.salt; delete u.hash;
    return { exportedAt: new Date().toISOString(), account: u, profile: profile(),
      orders: orders().filter(o => o.user === s.user), bookings: bookings().filter(b => b.user === s.user), feedback: feedback().filter(f => f.user === s.user) };
  }
  async function deleteAccount(password) {
    const s = session(); const all = users(); const u = all[s.user];
    if (!u || u.role === 'admin') return { ok: false, msg: 'This account cannot be deleted here.' };
    if (await sha256(u.salt + password) !== u.hash) return { ok: false, msg: 'Password is incorrect.' };
    // store records (orders, bookings) are kept for accounting but no longer show personal details
    const anon = x => { if (x.user === s.user) Object.assign(x, { user: null, name: 'Deleted account', email: '', phone: '' }); return x; };
    set('slc_orders', orders().map(anon)); set('slc_bookings', bookings().map(anon)); set('slc_feedback', feedback().map(anon));
    delete all[s.user]; set('slc_users', all);
    localStorage.removeItem('slc_profile_' + s.user); localStorage.removeItem('slc_cart_' + s.user);
    sessionStorage.removeItem('slc_session');
    return { ok: true };
  }

  /* ---------- profile, levels and rewards ---------- */
  function profileKey() { const s = session(); return s && s.user ? 'slc_profile_' + s.user : null; }
  function profile() {
    const k = profileKey(); if (!k) return null;
    const p = Object.assign(defaultProfile(), get(k, {}));
    return p;
  }
  function saveProfile(p) { const k = profileKey(); if (k) set(k, p); }

  function levelInfo(xp) {
    let lv = 1;
    D.LEVELS.forEach((t, i) => { if (xp >= t) lv = i + 1; });
    const cur = D.LEVELS[lv - 1], next = D.LEVELS[lv] == null ? null : D.LEVELS[lv];
    return { level: lv, title: D.TITLES[lv - 1], cur, next, pct: next == null ? 100 : Math.round((xp - cur) / (next - cur) * 100), toNext: next == null ? 0 : next - xp };
  }
  function displayTitle(p) { return p.title || levelInfo(p.xp).title; }

  function log(p, text, pts, coins) {
    p.activity.unshift({ t: new Date().toISOString(), text, pts: pts || 0, coins: coins || 0 });
    p.activity = p.activity.slice(0, 40);
  }

  // events queued for the UI (level up, badge, milestone)
  const listeners = [];
  function on(fn) { listeners.push(fn); }
  function emit(ev) { listeners.forEach(fn => { try { fn(ev); } catch (e) { console.error(e); } }); }

  function addPoints(p, n, reason) {
    if (!n) return p;
    const before = levelInfo(p.xp).level;
    p.points += n; p.xp += n;
    log(p, reason, n, 0);
    const after = levelInfo(p.xp).level;
    if (after > before) {
      emit({ type: 'levelup', level: after, title: D.TITLES[after - 1] });
      D.MILESTONES.forEach(m => {
        if (after >= m.level && !p.milestones[m.level]) {
          p.milestones[m.level] = isoDate();
          p.coins += m.coins;
          const [kind, val] = m.unlock.split(':');
          if (kind === 'theme' && !p.locker.themes.includes(val)) p.locker.themes.push(val);
          if (kind === 'title') { if (!p.titles.includes(val)) p.titles.push(val); p.title = val; }
          log(p, 'Milestone Level ' + m.level + ': ' + m.label, 0, m.coins);
          emit({ type: 'milestone', milestone: m });
        }
      });
    }
    return p;
  }
  function addCoins(p, n, reason) { if (n) { p.coins += n; log(p, reason, 0, n); } return p; }
  function badge(p, id) {
    if (p.badges[id]) return false;
    p.badges[id] = new Date().toISOString();
    const b = D.BADGES.find(x => x.id === id);
    emit({ type: 'badge', badge: b });
    return true;
  }

  /* ---------- daily check-in streak ---------- */
  const STREAK_REWARD = [10, 15, 20, 25, 30, 40]; // day 1-6, day 7 = Legendary Chest
  function streakState(p) {
    const today = isoDate();
    const s = p.streak || { count: 0, last: null };
    if (s.last === today) return { done: true, count: s.count, nextDay: s.count };
    const continues = s.last === addDays(today, -1) && s.count < 7;
    return { done: false, count: continues ? s.count : 0, nextDay: continues ? s.count + 1 : 1, broken: !!s.last && !continues && s.count < 7 && s.last !== today };
  }
  function checkIn() {
    const p = profile(); const st = streakState(p);
    if (st.done) return { ok: false, msg: 'You already checked in today. Come back tomorrow!' };
    const day = st.nextDay;
    p.streak = { count: day, last: isoDate() };
    let chest = null;
    if (day === 7) {
      const coins = 100 + Math.floor(Math.random() * 201);
      chest = { coins, points: 50 };
      addPoints(p, 50, 'Legendary Chest (7-day streak)');
      addCoins(p, coins, 'Legendary Chest (7-day streak)');
      badge(p, 'streak');
    } else {
      addPoints(p, STREAK_REWARD[day - 1], 'Daily check-in (Day ' + day + ')');
    }
    saveProfile(p);
    return { ok: true, day, chest, pts: day === 7 ? 50 : STREAK_REWARD[day - 1] };
  }

  /* ---------- coupons ---------- */
  function newCoupon(kind, value, label, extra) {
    const prefix = { pct: 'SLC' + value, grip: 'GRIP', stringing: 'STRING', gb: 'GB' + value }[kind] || 'SLC';
    return Object.assign({ code: prefix + '-' + rand4(), kind, value, label, expires: addDays(isoDate(), D.COUPON_DAYS), used: false, createdAt: new Date().toISOString() }, extra || {});
  }
  function couponValid(c) { return c && !c.used && c.expires >= isoDate(); }
  function activeCoupons(p, kinds) { return (p ? p.coupons : []).filter(c => couponValid(c) && (!kinds || kinds.includes(c.kind))); }
  function redeem(id) {
    const r = D.REDEMPTIONS.find(x => x.id === id); const p = profile();
    if (!r || !p) return { ok: false, msg: 'Reward not found.' };
    if (p.points < r.cost) return { ok: false, msg: 'You need ' + (r.cost - p.points) + ' more points for this reward.' };
    p.points -= r.cost;
    const c = newCoupon(r.kind, r.value || 0, r.label);
    p.coupons.unshift(c);
    log(p, 'Redeemed: ' + r.label, -r.cost, 0);
    saveProfile(p);
    return { ok: true, coupon: c };
  }

  /* ---------- products & flash sale ---------- */
  function products() { return get('slc_products', []); }
  function saveProducts(list) { set('slc_products', list); }
  function product(id) { return products().find(p => p.id === id); }
  function flashEndsAt() { const d = new Date(); d.setHours(24, 0, 0, 0); return d; }
  // Flash sale: 3 products get an automatic deal each day (changes at midnight).
  // The admin can also set a fixed sale % on any product, which overrides the daily deal.
  const DAILY_PCTS = [20, 15, 10];
  let dailyCache = { day: null, map: {} };
  function dailyDeals() {
    const day = isoDate();
    if (dailyCache.day !== day) {
      const ids = seededShuffle(products().map(p => p.id).sort(), 'flash' + day).slice(0, 3);
      const map = {}; ids.forEach((id, i) => { map[id] = DAILY_PCTS[i]; });
      dailyCache = { day, map };
    }
    return dailyCache.map;
  }
  function flashPct(p) { return p.flash > 0 ? p.flash : (dailyDeals()[p.id] || 0); }
  function price(p) { const f = flashPct(p); return f ? round2(p.price * (100 - f) / 100) : p.price; }
  function pointsFor(amount) { return Math.floor(amount / 5); }

  /* ---------- cart ---------- */
  function cartKey() { const s = session(); return 'slc_cart_' + (s && s.user ? s.user : 'guest'); }
  function cart() { return get(cartKey(), []); }
  function saveCart(c) { set(cartKey(), c); emit({ type: 'cart' }); }
  function addToCart(pid, qty, size) {
    const p = product(pid); if (!p || p.hidden) return { ok: false, msg: 'This product is no longer available.' };
    if (p.sizes && !size) return { ok: false, msg: 'Please choose a size first.' };
    const c = cart();
    const inCart = c.filter(i => i.pid === pid).reduce((s, i) => s + i.qty, 0);
    if (inCart + qty > p.stock) return { ok: false, msg: p.stock === 0 ? 'Sorry, this item is out of stock.' : 'Only ' + p.stock + ' left in stock.' };
    const line = c.find(i => i.pid === pid && i.size === (size || ''));
    if (line) line.qty += qty; else c.push({ pid, qty, size: size || '' });
    saveCart(c);
    return { ok: true };
  }
  function setQty(index, qty) {
    const c = cart(); const l = c[index]; if (!l) return { ok: false };
    const p = product(l.pid);
    if (qty <= 0) { c.splice(index, 1); saveCart(c); return { ok: true }; }
    const others = c.filter((i, k) => k !== index && i.pid === l.pid).reduce((s, i) => s + i.qty, 0);
    if (qty + others > p.stock) return { ok: false, msg: 'Only ' + p.stock + ' left in stock.' };
    l.qty = qty; saveCart(c); return { ok: true };
  }
  function cartCount() { return cart().reduce((s, i) => s + i.qty, 0); }

  // Works out the order total. Used by the cart preview and by placeOrder, so both always agree.
  function quote(couponCode, delivery) {
    const p = profile();
    const lines = cart().map(i => { const pr = product(i.pid); return pr && !pr.hidden ? { pid: pr.id, name: pr.name, size: i.size, qty: i.qty, unit: price(pr), list: pr.price, skill: pr.skill, stock: pr.stock } : null; }).filter(Boolean);
    let coupon = null, discount = 0, note = '';
    if (couponCode) {
      coupon = activeCoupons(p).find(c => c.code === couponCode) || null;
      if (!coupon) note = 'Coupon not found or expired.';
    }
    if (coupon && coupon.kind === 'grip') {
      const g = product('c1');
      lines.push({ pid: 'c1', name: g.name + ' (FREE reward)', size: '', qty: 1, unit: 0, list: g.price, skill: 'all', stock: g.stock, free: true });
    }
    const subtotal = round2(lines.reduce((s, l) => s + l.unit * l.qty, 0));
    if (coupon && coupon.kind === 'pct') discount = round2(subtotal * coupon.value / 100);
    if (coupon && coupon.kind === 'gb') {
      const base = lines.filter(l => l.pid === coupon.productId).reduce((s, l) => s + l.unit * l.qty, 0);
      discount = round2(base * coupon.value / 100);
      if (!base) note = 'This group-buy coupon only works with ' + (product(coupon.productId) || {}).name + ' in your cart.';
    }
    if (coupon && coupon.kind === 'stringing') { note = 'Stringing coupons are used on the Stringing Service page.'; coupon = null; }
    const afterDiscount = round2(subtotal - discount);
    const shipping = delivery === 'delivery' ? (afterDiscount >= 200 || afterDiscount === 0 ? 0 : 8) : 0;
    return { lines, subtotal, discount, coupon, note, shipping, total: round2(afterDiscount + shipping), points: p ? pointsFor(afterDiscount) : 0 };
  }

  function orders() { return get('slc_orders', []); }
  function placeOrder(f) {
    const p = profile(); const u = currentUser();
    const q = quote(f.coupon, f.delivery);
    if (!q.lines.filter(l => !l.free).length) return { ok: false, msg: 'Your cart is empty.' };
    if (f.coupon && !q.coupon) return { ok: false, msg: q.note || 'That coupon cannot be used.' };
    if (q.coupon && q.coupon.kind === 'gb' && !q.discount) return { ok: false, msg: q.note };
    if (!f.payment) return { ok: false, msg: 'Please choose a payment method.' };
    const name = u ? u.name : String(f.name || '').trim();
    const phone = String(f.phone || (u && u.phone) || '').trim();
    const email = u ? u.email : String(f.email || '').trim();
    if (!u && (!name || !/^[0-9+\-\s]{9,15}$/.test(phone))) return { ok: false, msg: 'Please enter your name and a valid phone number for guest checkout.' };
    if (f.delivery === 'delivery' && String(f.address || '').trim().length < 10) return { ok: false, msg: 'Please enter your full delivery address.' };
    // stock check against the latest inventory
    const inv = products();
    const need = {};
    q.lines.forEach(l => { need[l.pid] = (need[l.pid] || 0) + l.qty; });
    for (const pid in need) {
      const pr = inv.find(x => x.id === pid);
      if (!pr || pr.stock < need[pid]) return { ok: false, msg: 'Not enough stock for ' + (pr ? pr.name : pid) + '. Please update your cart.' };
    }
    Object.keys(need).forEach(pid => { inv.find(x => x.id === pid).stock -= need[pid]; });
    saveProducts(inv);
    const order = {
      id: 'SLC-' + isoDate().replace(/-/g, '').slice(2) + '-' + rand4(), user: u ? u.username : null, name, email, phone,
      lines: q.lines.map(l => ({ pid: l.pid, name: l.name, size: l.size, qty: l.qty, unit: l.unit, skill: l.skill })),
      subtotal: q.subtotal, discount: q.discount, coupon: q.coupon ? q.coupon.code : null, shipping: q.shipping, total: q.total,
      payment: f.payment, delivery: f.delivery, address: f.delivery === 'delivery' ? String(f.address).trim() : '',
      status: 'Processing', points: u ? q.points : 0, createdAt: new Date().toISOString()
    };
    const all = orders(); all.unshift(order); set('slc_orders', all);
    saveCart([]);
    if (u && phone && !u.phone && PHONE_RE.test(phone)) { const us = users(); us[u.username].phone = phone; set('slc_users', us); }
    const rewards = { points: order.points, spin: false };
    if (p) {
      if (q.coupon) { const c = p.coupons.find(c => c.code === q.coupon.code); if (c) { c.used = true; c.usedOn = order.id; } }
      addPoints(p, order.points, 'Order ' + order.id + ' points');
      if (order.lines.some(l => l.skill === 'pro' && l.unit > 0)) badge(p, 'shopper');
      if (order.points > 100) badge(p, 'elite');
      p.spins.bonus = (p.spins.bonus || 0) + 1; rewards.spin = true;
      saveProfile(p);
    }
    return { ok: true, order, rewards };
  }


  /* ---------- notifications (shown under the bell icon) ---------- */
  function notify(username, text, link) {
    if (!username) return;
    const key = 'slc_profile_' + username;
    const pr = Object.assign(defaultProfile(), get(key, {}));
    pr.notifications.unshift({ id: uid('n'), t: new Date().toISOString(), text, link: link || '', read: false });
    pr.notifications = pr.notifications.slice(0, 30);
    set(key, pr);
  }
  function markNotificationsRead() { const p = profile(); if (!p) return; p.notifications.forEach(n => { n.read = true; }); saveProfile(p); }
  function unreadCount() { const p = profile(); return p ? p.notifications.filter(n => !n.read).length : 0; }

  /* ---------- order & booking status (used by admin and customer) ---------- */
  const ORDER_MSG = {
    'Ready for Pickup': 'Your order {id} is ready for pickup at Sports Life Centre.',
    'Shipped': 'Your order {id} has been shipped. It should arrive in 1-5 working days.',
    'Completed': 'Order {id} is completed. Thank you! You can now review the items you bought.',
    'Processing': 'Your order {id} is being processed again.'
  };
  function cancelOrder(id, by) {
    const all = orders(); const o = all.find(x => x.id === id);
    if (!o) return { ok: false, msg: 'Order not found.' };
    if (by === 'customer') {
      const s = session();
      if (!s || !s.user || o.user !== s.user) return { ok: false, msg: 'You can only cancel your own orders.' };
      if (o.status !== 'Processing') return { ok: false, msg: 'This order is already being prepared, so it can no longer be cancelled online. Please WhatsApp the shop.' };
    }
    if (o.status === 'Cancelled' || o.status === 'Completed') return { ok: false, msg: 'This order can no longer be cancelled.' };
    const inv = products(); o.lines.forEach(l => { const p = inv.find(x => x.id === l.pid); if (p) p.stock += l.qty; }); saveProducts(inv);
    o.status = 'Cancelled'; o.cancelledBy = by; o.updatedAt = new Date().toISOString();
    set('slc_orders', all);
    if (o.user) {
      const key = 'slc_profile_' + o.user; const pr = Object.assign(defaultProfile(), get(key, {}));
      if (o.points) { pr.points = Math.max(0, pr.points - o.points); pr.xp = Math.max(0, pr.xp - o.points); }
      const cp = o.coupon && pr.coupons.find(c => c.code === o.coupon);
      if (cp) { cp.used = false; delete cp.usedOn; }
      pr.activity.unshift({ t: new Date().toISOString(), text: 'Order ' + o.id + ' cancelled' + (cp ? ' (coupon returned)' : ''), pts: -(o.points || 0), coins: 0 });
      if (by === 'admin') pr.notifications.unshift({ id: uid('n'), t: new Date().toISOString(), text: 'Your order ' + o.id + ' was cancelled by the shop. Items, points and coupons have been reversed. WhatsApp us if you have questions.', link: '#orders', read: false });
      set(key, pr);
    }
    return { ok: true, order: o };
  }
  function setOrderStatus(id, status) {
    if (status === 'Cancelled') return cancelOrder(id, 'admin');
    const all = orders(); const o = all.find(x => x.id === id);
    if (!o) return { ok: false, msg: 'Order not found.' };
    if (o.status === 'Cancelled' || o.status === 'Completed') return { ok: false, msg: 'This order is closed.' };
    o.status = status; o.updatedAt = new Date().toISOString(); set('slc_orders', all);
    if (ORDER_MSG[status]) notify(o.user, ORDER_MSG[status].replace('{id}', o.id), '#orders');
    return { ok: true, order: o };
  }
  const BOOKING_MSG = {
    'In Progress': 'Our technician is now stringing your racket (booking {id}).',
    'Ready to Collect': 'Your racket is ready to collect! Booking {id}, {total} payable at the store.',
    'Collected': 'Thanks for collecting your racket (booking {id}). Enjoy your game!'
  };
  function setBookingStatus(id, status) {
    const all = bookings(); const b = all.find(x => x.id === id);
    if (!b) return { ok: false, msg: 'Booking not found.' };
    if (b.status === 'Cancelled') return { ok: false, msg: 'This booking was cancelled by the customer.' };
    b.status = status; set('slc_bookings', all);
    if (BOOKING_MSG[status]) notify(b.user, BOOKING_MSG[status].replace('{id}', b.id).replace('{total}', rm(b.total)), '#orders');
    return { ok: true, booking: b };
  }
  function cancelBooking(id) {
    const s = session(); const all = bookings(); const b = all.find(x => x.id === id);
    if (!b || !s || b.user !== s.user) return { ok: false, msg: 'Booking not found.' };
    if (b.status !== 'Booked') return { ok: false, msg: 'Your racket is already with our technician. Please WhatsApp the shop to change this booking.' };
    b.status = 'Cancelled'; set('slc_bookings', all);
    const p = profile();
    if (p) {
      const cp = b.coupon && p.coupons.find(c => c.code === b.coupon); if (cp) { cp.used = false; delete cp.usedOn; }
      p.points = Math.max(0, p.points - 20); p.xp = Math.max(0, p.xp - 20);
      log(p, 'Stringing booking ' + b.id + ' cancelled' + (cp ? ' (coupon returned)' : ''), -20, 0);
      saveProfile(p);
    }
    return { ok: true };
  }

  /* ---------- product reviews (only after a completed purchase) ---------- */
  function reviews(pid) { return get('slc_reviews', []).filter(r => !pid || r.pid === pid); }
  function rating(pid) {
    const list = reviews(pid); if (!list.length) return { avg: 0, count: 0 };
    return { avg: Math.round(list.reduce((s, r) => s + r.rating, 0) / list.length * 10) / 10, count: list.length };
  }
  function reviewStatus(pid) {
    const u = currentUser(); if (!u || u.role === 'admin') return { can: false, why: 'login' };
    if (reviews(pid).some(r => r.user === u.username)) return { can: false, why: 'done' };
    const bought = orders().some(o => o.user === u.username && o.status === 'Completed' && o.lines.some(l => l.pid === pid && l.unit > 0));
    return bought ? { can: true } : { can: false, why: 'buy' };
  }
  function addReview(pid, stars, text) {
    const st = reviewStatus(pid);
    if (!st.can) return { ok: false, msg: st.why === 'done' ? 'You already reviewed this item.' : 'You can review an item after your order for it is completed.' };
    stars = Number(stars);
    if (!(stars >= 1 && stars <= 5)) return { ok: false, msg: 'Please choose a star rating.' };
    text = String(text || '').trim();
    if (text.length < 5) return { ok: false, msg: 'Please write at least a few words.' };
    const u = currentUser();
    const all = get('slc_reviews', []);
    all.unshift({ id: uid('rv'), pid, user: u.username, name: u.name, rating: stars, text: text.slice(0, 400), createdAt: new Date().toISOString() });
    set('slc_reviews', all);
    const p = profile(); addPoints(p, 5, 'Product review'); saveProfile(p);
    return { ok: true };
  }
  function deleteReview(id) { set('slc_reviews', get('slc_reviews', []).filter(r => r.id !== id)); }

  /* ---------- stringing bookings ---------- */
  function bookings() { return get('slc_bookings', []); }
  function bookStringing(f) {
    const u = currentUser(); const p = profile();
    const s = D.STRINGS.find(x => x.id === f.stringId);
    if (!s) return { ok: false, msg: 'Please choose a string.' };
    const tension = Number(f.tension);
    if (!(tension >= 18 && tension <= 35)) return { ok: false, msg: 'Tension must be between 18 and 35 lbs.' };
    if (!String(f.racket || '').trim()) return { ok: false, msg: 'Please tell us your racket model.' };
    if (!f.date || f.date < isoDate()) return { ok: false, msg: 'Please choose a drop-off date from today onwards.' };
    const name = u ? u.name : String(f.name || '').trim();
    const phone = String(f.phone || (u && u.phone) || '').trim();
    if (!name || !/^[0-9+\-\s]{9,15}$/.test(phone)) return { ok: false, msg: 'Please enter your name and a valid phone number.' };
    let waived = false, coupon = null;
    if (f.coupon && p) {
      coupon = activeCoupons(p, ['stringing']).find(c => c.code === f.coupon);
      if (!coupon) return { ok: false, msg: 'That stringing coupon is not valid.' };
      waived = true;
    }
    const labour = waived ? 0 : D.LABOUR_FEE;
    const b = { id: 'STR-' + rand4() + rand4().slice(0, 2), user: u ? u.username : null, name, phone, racket: String(f.racket).trim().slice(0, 60),
      stringId: s.id, stringName: s.name, tension, date: f.date, notes: String(f.notes || '').trim().slice(0, 200),
      stringPrice: s.price, labour, waived, coupon: coupon ? coupon.code : null, total: s.price + labour, status: 'Booked', createdAt: new Date().toISOString() };
    const all = bookings(); all.unshift(b); set('slc_bookings', all);
    let isNew = false;
    if (p) {
      if (coupon) { const c = p.coupons.find(x => x.code === coupon.code); c.used = true; c.usedOn = b.id; }
      addPoints(p, 20, 'Stringing booking ' + b.id);
      isNew = badge(p, 'stringing');
      saveProfile(p);
    }
    return { ok: true, booking: b, isNew };
  }

  /* ---------- feedback, poll, group buys ---------- */
  function feedback() { return get('slc_feedback', []); }
  function sendFeedback(f) {
    const u = currentUser();
    const rating = Number(f.rating);
    if (!(rating >= 1 && rating <= 5)) return { ok: false, msg: 'Please give a star rating.' };
    if (String(f.message || '').trim().length < 5) return { ok: false, msg: 'Please write a short message (at least 5 characters).' };
    if (!u && String(f.email || '').trim() && !EMAIL_RE.test(String(f.email).trim())) return { ok: false, msg: 'Please enter a valid email address, or leave it empty.' };
    const item = { id: uid('fb'), user: u ? u.username : null, name: u ? u.name : String(f.name || 'Guest').trim(), email: u ? u.email : String(f.email || '').trim(),
      rating, topic: f.topic || 'General', message: String(f.message).trim().slice(0, 600), createdAt: new Date().toISOString() };
    const all = feedback(); all.unshift(item); set('slc_feedback', all);
    const p = profile();
    if (p) { addPoints(p, 10, 'Shop feedback'); badge(p, 'critic'); saveProfile(p); }
    return { ok: true };
  }

  function poll() {
    let pl = get('slc_poll');
    if (!pl || pl.month !== monthKey()) {
      const counts = {}; D.POLL.options.forEach(o => { counts[o.id] = Math.round(o.seed * (0.6 + Math.random() * 0.4)); });
      pl = { month: monthKey(), counts }; set('slc_poll', pl);
    }
    return pl;
  }
  function vote(optionId) {
    const p = profile(); const pl = poll();
    if (!p) return { ok: false, msg: 'Please log in to vote.' };
    if (p.votes[pl.month]) return { ok: false, msg: 'You already voted this month.' };
    if (!(optionId in pl.counts)) return { ok: false, msg: 'Invalid option.' };
    pl.counts[optionId]++; set('slc_poll', pl);
    p.votes[pl.month] = optionId;
    addPoints(p, D.POLL.reward, 'Voted in the SLC Community poll');
    badge(p, 'voice');
    saveProfile(p);
    return { ok: true };
  }

  function groupBuys() {
    const list = get('slc_groupbuys', []);
    let changed = false;
    list.forEach(g => {
      // when a challenge ends (success or not) a new round starts, so the demo always has a live challenge
      if (new Date(g.deadline) < new Date()) {
        const def = D.GROUP_BUYS.find(x => x.id === g.id);
        g.joined = def.seedJoined; g.members = []; g.deadline = new Date(Date.now() + def.days * 86400000).toISOString(); g.round = (g.round || 1) + 1;
        changed = true;
      }
    });
    if (changed) set('slc_groupbuys', list);
    return list;
  }
  function joinGroupBuy(id) {
    const p = profile(); const u = currentUser();
    if (!p) return { ok: false, msg: 'Please log in to join.' };
    const list = groupBuys(); const g = list.find(x => x.id === id);
    if (!g) return { ok: false, msg: 'Challenge not found.' };
    if (g.members.includes(u.username)) return { ok: false, msg: 'You already joined this challenge.' };
    if (g.joined >= g.target) return { ok: false, msg: 'This challenge is already complete.' };
    g.joined++; g.members.push(u.username);
    set('slc_groupbuys', list);
    badge(p, 'team');
    log(p, 'Joined group buy: ' + (product(g.productId) || {}).name, 0, 0);
    let unlocked = false;
    if (g.joined >= g.target) {
      unlocked = true;
      // every logged-in member of this round gets the coupon
      g.members.forEach(m => {
        const key = 'slc_profile_' + m; const mp = Object.assign(defaultProfile(), get(key, {}));
        if (m === u.username) return;
        mp.coupons.unshift(newCoupon('gb', g.pct, g.pct + '% group-buy: ' + product(g.productId).name, { productId: g.productId }));
        mp.notifications.unshift({ id: uid('n'), t: new Date().toISOString(), text: 'Group-buy unlocked! Your ' + g.pct + '% coupon for ' + product(g.productId).name + ' is in My Coupons.', link: '#community', read: false });
        set(key, mp);
      });
      p.coupons.unshift(newCoupon('gb', g.pct, g.pct + '% group-buy: ' + product(g.productId).name, { productId: g.productId }));
    }
    saveProfile(p);
    return { ok: true, unlocked };
  }

  /* ---------- rare gear, locker, avatar ---------- */
  function buyRare(id) {
    const p = profile(); const g = D.RARE_GEAR.find(x => x.id === id);
    if (!g || g.cost == null) return { ok: false, msg: 'This item cannot be bought.' };
    if (p.rare.includes(id)) return { ok: false, msg: 'You already own this item.' };
    if (p.coins < g.cost) return { ok: false, msg: 'You need ' + (g.cost - p.coins) + ' more SLC Coins.' };
    p.coins -= g.cost; p.rare.push(id);
    if (p.kit.length < 6) p.kit.push(id);
    log(p, 'Bought rare gear: ' + g.name, 0, -g.cost);
    badge(p, 'collector');
    saveProfile(p);
    return { ok: true };
  }
  function buyTheme(id) {
    const p = profile(); const t = D.LOCKER_THEMES.find(x => x.id === id);
    if (!t) return { ok: false };
    if (p.locker.themes.includes(id)) { p.locker.theme = id; saveProfile(p); return { ok: true, equipped: true }; }
    if (t.level) return { ok: false, msg: 'Unlocks at Level ' + t.level + '.' };
    if (p.coins < t.cost) return { ok: false, msg: 'You need ' + (t.cost - p.coins) + ' more SLC Coins.' };
    p.coins -= t.cost; p.locker.themes.push(id); p.locker.theme = id;
    log(p, 'Unlocked locker theme: ' + t.label, 0, -t.cost);
    saveProfile(p);
    return { ok: true, bought: true };
  }

  /* ---------- spin wheel ---------- */
  function spinState(p) {
    const free = p.spins.lastFree !== isoDate();
    return { free, bonus: p.spins.bonus || 0, total: (free ? 1 : 0) + (p.spins.bonus || 0) };
  }
  function spin() {
    const p = profile(); const st = spinState(p);
    if (!st.total) return { ok: false, msg: 'No spins left. Come back tomorrow, or make a purchase for a bonus spin.' };
    if (st.free) p.spins.lastFree = isoDate(); else p.spins.bonus--;
    const totalW = D.WHEEL.reduce((s, w) => s + w.weight, 0);
    let r = Math.random() * totalW, index = 0;
    for (let i = 0; i < D.WHEEL.length; i++) { r -= D.WHEEL[i].weight; if (r < 0) { index = i; break; } }
    const prize = D.WHEEL[index];
    let text = prize.label;
    if (prize.type === 'coins') addCoins(p, prize.value, 'Spin Wheel prize');
    if (prize.type === 'points') addPoints(p, prize.value, 'Spin Wheel prize');
    if (prize.type === 'coupon') { p.coupons.unshift(newCoupon('grip', 0, 'Free Super Tac Grip (Spin Wheel)')); text = 'a Free Super Tac Grip coupon'; }
    if (prize.type === 'legend') {
      if (p.rare.includes('rg0')) { addCoins(p, 300, 'Golden Racket duplicate converted'); text = 'the Golden Racket again! You already own it, so it became 300 SLC Coins'; }
      else { p.rare.push('rg0'); if (p.kit.length < 6) p.kit.push('rg0'); badge(p, 'lucky'); log(p, 'Won the LEGENDARY Golden Racket!', 0, 0); text = 'the LEGENDARY Golden Racket'; }
    }
    saveProfile(p);
    return { ok: true, index, prize, text };
  }

  /* ---------- trivia & smash ---------- */
  function seededShuffle(arr, seedStr) {
    let h = 0; for (const ch of seedStr) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function todaysTrivia() {
    const s = session();
    return seededShuffle(D.TRIVIA.map((q, i) => Object.assign({ i }, q)), isoDate() + (s && s.user || '')).slice(0, 5);
  }
  function finishTrivia(answers) {
    const p = profile();
    if (p.trivia.date === isoDate()) return { ok: false, msg: 'You already played today\'s trivia.' };
    const qs = todaysTrivia();
    const score = qs.reduce((s, q, k) => s + (answers[k] === q.c ? 1 : 0), 0);
    p.trivia = { date: isoDate(), score, answers };
    addPoints(p, score * 10, 'Trivia Challenge (' + score + '/5)');
    if (score === 5) { addCoins(p, 20, 'Perfect trivia bonus'); badge(p, 'trivia'); }
    saveProfile(p);
    return { ok: true, score };
  }
  const SMASH_DAILY_CAP = 50;
  function finishSmash(score, coinsCaught) {
    const p = profile();
    if (p.smash.date !== isoDate()) { p.smash.date = isoDate(); p.smash.earned = 0; }
    const raw = Math.floor(score / 10);
    const pts = Math.max(0, Math.min(raw, SMASH_DAILY_CAP - p.smash.earned));
    p.smash.earned += pts;
    const best = score > p.smash.high; if (best) p.smash.high = score;
    if (pts) addPoints(p, pts, 'Smash Master score ' + score);
    if (coinsCaught) addCoins(p, coinsCaught, 'Smash Master surprise drops');
    if (score >= 100) badge(p, 'smash100');
    if (score >= 250) badge(p, 'smash250');
    saveProfile(p);
    return { pts, best, capped: raw > pts, left: SMASH_DAILY_CAP - p.smash.earned };
  }

  /* ---------- leaderboard ---------- */
  function leaderboard() {
    const all = users();
    const real = Object.keys(all).filter(u => all[u].role !== 'admin').map(u => {
      const pr = Object.assign(defaultProfile(), get('slc_profile_' + u, {}));
      return { name: all[u].name || u, username: u, xp: pr.xp, avatar: pr.avatar, title: pr.title, kit: pr.kit, real: true };
    });
    const bots = D.BOTS.map(b => Object.assign({ bot: true }, b));
    return real.concat(bots).sort((a, b) => b.xp - a.xp).map((r, i) => Object.assign(r, { rank: i + 1, title: r.title || levelInfo(r.xp).title }));
  }

  return {
    D, esc, rm, round2, isoDate, addDays, monthKey, fmtDate, fmtDateTime, uid, get, set, sha256,
    seed, session, startSession, logout, users, currentUser, isGuest, isAdmin, login, register,
    updateAccount, changePassword, exportMyData, deleteAccount,
    defaultProfile, profile, saveProfile, levelInfo, displayTitle, addPoints, addCoins, badge, on, emit, log,
    streakState, checkIn, STREAK_REWARD, newCoupon, couponValid, activeCoupons, redeem,
    products, saveProducts, product, flashEndsAt, flashPct, dailyDeals, price, pointsFor,
    cart, saveCart, addToCart, setQty, cartCount, quote, orders, placeOrder,
    bookings, bookStringing, feedback, sendFeedback, poll, vote, groupBuys, joinGroupBuy,
    notify, markNotificationsRead, unreadCount, cancelOrder, setOrderStatus, setBookingStatus, cancelBooking,
    reviews, rating, reviewStatus, addReview, deleteReview,
    buyRare, buyTheme, spinState, spin, todaysTrivia, finishTrivia, finishSmash, SMASH_DAILY_CAP, leaderboard
  };
})();
