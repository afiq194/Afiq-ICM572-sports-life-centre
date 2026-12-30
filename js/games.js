/* Sports Life Centre - games: Smash Master (canvas), Trivia, Shuttler Storyline, Spin the Wheel. */
window.GAMES = (function () {
  const D = SLC.D;
  const esc = SLC.esc;
  const refresh = () => APP.renderSidebar();
  const midnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.toISOString(); };

  /* =====================================================================
     SMASH MASTER
     ===================================================================== */
  function smash(el) {
    const p = SLC.profile();
    const earnedToday = p.smash.date === SLC.isoDate() ? p.smash.earned : 0;
    el.innerHTML = '<div class="row g-4"><div class="col-xl-8"><div class="game-wrap"><canvas id="smashCanvas" width="720" height="440" aria-label="Smash Master game area"></canvas>' +
      '<div class="game-overlay" id="smOverlay"><h2>SMASH MASTER</h2><p class="small mb-3" style="max-width:420px">Move your racket (slider at the bottom) using your mouse, finger or the ← → keys. Bounce the shuttlecock and smash the moving targets to score. Golden targets are worth more. Catch falling coins for surprise drops! Don\'t miss the shuttle: you have 3 lives.</p>' +
      '<button class="btn btn-gold px-4" id="smStart"><i class="fa-solid fa-play me-1"></i> Start Smash Challenge</button></div></div>' +
      '<div class="small text-muted2 mt-2"><i class="fa-solid fa-circle-info"></i> Every 10 game points = 1 loyalty point (max ' + SLC.SMASH_DAILY_CAP + ' per day). You can still play for fun after the cap.</div></div>' +
      '<div class="col-xl-4"><div class="card2"><h4>Live Scoreboard</h4>' +
      '<div class="score-row"><span>Current Score</span><b class="text-pink" id="smScore">0</b></div>' +
      '<div class="score-row"><span>High Score</span><b id="smHigh">' + p.smash.high + '</b></div>' +
      '<div class="score-row"><span>Shuttle Lives</span><b id="smLives" class="text-danger">♥♥♥</b></div>' +
      '<div class="score-row"><span>Speed Mult.</span><b id="smSpeed">1.0x</b></div>' +
      '<div class="score-row"><span>Combo</span><b id="smCombo">x1</b></div>' +
      '<div class="score-row"><span>Surprise drops</span><b id="smDrops" class="text-warning">0 coins</b></div>' +
      '<div class="score-row"><span>Points earned today</span><b id="smToday">' + earnedToday + '/' + SLC.SMASH_DAILY_CAP + '</b></div>' +
      '<div class="small text-muted2 mt-3"><i class="fa-solid fa-medal text-pink"></i> Score 100 for <b>Smash Centurion</b> and 250 for <b>Court Legend</b>.</div></div></div></div>';

    const cv = el.querySelector('#smashCanvas'); const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const $ = id => el.querySelector('#' + id);
    let st = null, raf = null, keys = {}, running = false;

    function reset() {
      st = { score: 0, lives: 3, mult: 1, combo: 1, coins: 0, racketX: W / 2, racketW: 120, shuttle: null, targets: [], drops: [], nextDrop: performance.now() + 6000, parts: [], last: performance.now(), flash: 0 };
      for (let i = 0; i < 3; i++) st.targets.push(newTarget(i));
      serve();
    }
    function newTarget(i) {
      const gold = Math.random() < 0.18;
      return { x: 80 + Math.random() * (W - 160), y: 60 + (i % 3) * 52 + Math.random() * 20, r: gold ? 18 : 24, vx: (Math.random() < .5 ? -1 : 1) * (1 + Math.random() * 1.6), gold, hit: 0 };
    }
    function serve() { st.shuttle = { x: st.racketX, y: 230, vx: (Math.random() - .5) * 3, vy: 2.2, trail: [] }; }
    function hud() {
      $('smScore').textContent = st.score; $('smLives').textContent = '♥'.repeat(st.lives) + '♡'.repeat(3 - st.lives);
      $('smSpeed').textContent = st.mult.toFixed(1) + 'x'; $('smCombo').textContent = 'x' + st.combo; $('smDrops').textContent = st.coins + ' coins';
    }
    function burst(x, y, color) { for (let i = 0; i < 14; i++) st.parts.push({ x, y, vx: (Math.random() - .5) * 6, vy: (Math.random() - .5) * 6, life: 30, color }); }

    function step(now) {
      const dt = Math.min(2, (now - st.last) / 16.67); st.last = now;
      // racket keyboard control
      if (keys.ArrowLeft) st.racketX -= 9 * dt; if (keys.ArrowRight) st.racketX += 9 * dt;
      st.racketX = Math.max(st.racketW / 2, Math.min(W - st.racketW / 2, st.racketX));
      const s = st.shuttle; const g = 0.12 * st.mult;
      s.vy += g * dt; s.x += s.vx * dt * st.mult; s.y += s.vy * dt * st.mult;
      s.trail.push({ x: s.x, y: s.y }); if (s.trail.length > 10) s.trail.shift();
      if (s.x < 10) { s.x = 10; s.vx = Math.abs(s.vx); } if (s.x > W - 10) { s.x = W - 10; s.vx = -Math.abs(s.vx); }
      if (s.y < 12) { s.y = 12; s.vy = Math.abs(s.vy) * .6; }
      // racket hit
      const ry = H - 34;
      if (s.vy > 0 && s.y >= ry - 10 && s.y <= ry + 12 && Math.abs(s.x - st.racketX) <= st.racketW / 2 + 8) {
        const off = (s.x - st.racketX) / (st.racketW / 2);
        s.vy = -(8.6 + Math.random() * 1.2); s.vx = off * 5.5 + (Math.random() - .5);
        s.y = ry - 11; st.score += 1; burst(s.x, ry, '#e8457a');
      }
      // targets
      st.targets.forEach((t, i) => {
        t.x += t.vx * dt * (0.8 + st.mult * .4);
        if (t.x < t.r + 10 || t.x > W - t.r - 10) t.vx *= -1;
        if (t.hit) { t.hit -= dt; if (t.hit <= 0) st.targets[i] = newTarget(i); return; }
        if (Math.hypot(s.x - t.x, s.y - t.y) < t.r + 8) {
          const pts = (t.gold ? 25 : 10) * st.combo;
          st.score += pts; st.combo = Math.min(5, st.combo + 1); t.hit = 14; st.flash = 8;
          burst(t.x, t.y, t.gold ? '#f1c40f' : '#1e2a44');
          st.parts.push({ x: t.x, y: t.y, vx: 0, vy: -1, life: 40, text: '+' + pts });
          s.vy = Math.abs(s.vy) * .5 + 1;
        }
      });
      // surprise drops
      if (now > st.nextDrop && st.coins < 25) { st.drops.push({ x: 40 + Math.random() * (W - 80), y: -10, vy: 2 + Math.random() }); st.nextDrop = now + 7000 + Math.random() * 5000; }
      st.drops = st.drops.filter(d => {
        d.y += d.vy * dt;
        if (d.y >= ry - 10 && d.y <= ry + 10 && Math.abs(d.x - st.racketX) <= st.racketW / 2) { st.coins += 5; st.parts.push({ x: d.x, y: d.y, vx: 0, vy: -1, life: 40, text: '+5 coins', color: '#d4a72c' }); return false; }
        return d.y < H + 20;
      });
      // miss
      if (s.y > H + 20) {
        st.lives--; st.combo = 1; burst(s.x, H - 10, '#d63a3a');
        if (st.lives <= 0) return gameOver();
        serve();
      }
      const newMult = 1 + Math.floor(st.score / 50) * 0.1;
      st.mult = Math.min(2.2, newMult);
      st.parts = st.parts.filter(pt => { pt.x += pt.vx; pt.y += pt.vy; pt.life--; return pt.life > 0; });
      draw(); hud();
      raf = requestAnimationFrame(step);
    }

    function drawShuttle(x, y, vx, vy) {
      const ang = Math.atan2(vy, vx) + Math.PI / 2 + Math.PI;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#bdb29a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-11, -20); ctx.lineTo(11, -20); ctx.lineTo(5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e8457a'; ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(8, -10); ctx.stroke();
      ctx.fillStyle = '#f4ead2'; ctx.beginPath(); ctx.arc(0, 2, 6, 0, Math.PI); ctx.fill(); ctx.strokeStyle = '#bdb29a'; ctx.stroke();
      ctx.restore();
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      // court
      const grd = ctx.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, st && st.flash > 0 ? '#fde3ec' : '#efe3b9'); grd.addColorStop(1, '#d9c78d');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      if (st && st.flash > 0) st.flash--;
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, W - 40, H - 40); ctx.beginPath(); ctx.moveTo(W / 2, 20); ctx.lineTo(W / 2, H - 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 230); ctx.lineTo(W - 20, 230); ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
      if (!st) return;
      // targets
      st.targets.forEach(t => {
        if (t.hit) return;
        ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fillStyle = t.gold ? '#f1c40f' : '#e8457a'; ctx.fill();
        ctx.beginPath(); ctx.arc(t.x, t.y, t.r * .62, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(t.x, t.y, t.r * .3, 0, Math.PI * 2); ctx.fillStyle = t.gold ? '#f1c40f' : '#1e2a44'; ctx.fill();
      });
      // drops
      st.drops.forEach(d => { ctx.beginPath(); ctx.arc(d.x, d.y, 10, 0, Math.PI * 2); ctx.fillStyle = '#d4a72c'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('C', d.x, d.y + 4); });
      // trail + shuttle
      const s = st.shuttle;
      s.trail.forEach((t, i) => { ctx.beginPath(); ctx.arc(t.x, t.y, 2 + i * .3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(232,69,122,' + (i / 30) + ')'; ctx.fill(); });
      drawShuttle(s.x, s.y, s.vx, s.vy);
      // racket (slider)
      const ry = H - 34;
      ctx.fillStyle = '#1e2a44'; ctx.beginPath(); ctx.roundRect(st.racketX - st.racketW / 2, ry, st.racketW, 12, 6); ctx.fill();
      ctx.fillStyle = '#e8457a'; ctx.beginPath(); ctx.roundRect(st.racketX - st.racketW / 2 + 6, ry + 3, st.racketW - 12, 6, 3); ctx.fill();
      // particles
      st.parts.forEach(pt => {
        if (pt.text) { ctx.globalAlpha = pt.life / 40; ctx.fillStyle = pt.color || '#e8457a'; ctx.font = 'bold 18px Outfit, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(pt.text, pt.x, pt.y); ctx.globalAlpha = 1; }
        else { ctx.globalAlpha = pt.life / 30; ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, 4, 4); ctx.globalAlpha = 1; }
      });
    }
    function start() {
      reset(); running = true; $('smOverlay').style.display = 'none'; hud();
      st.last = performance.now(); raf = requestAnimationFrame(step);
    }
    function gameOver() {
      running = false; cancelAnimationFrame(raf); draw();
      const r = SLC.finishSmash(st.score, st.coins);
      const pp = SLC.profile();
      $('smHigh').textContent = pp.smash.high; $('smToday').textContent = pp.smash.earned + '/' + SLC.SMASH_DAILY_CAP;
      $('smOverlay').style.display = 'flex';
      $('smOverlay').innerHTML = '<h2>GAME OVER</h2><div class="fs-4 fw-bold mb-1">Score: ' + st.score + (r.best ? ' <span class="chip chip-pts">New high score!</span>' : '') + '</div>' +
        '<p class="small mb-3">' + (r.pts ? '+' + r.pts + ' loyalty points' : (r.left <= 0 ? 'Daily point cap reached (play for fun!)' : 'Score at least 10 to earn points')) + (st.coins ? ' · +' + st.coins + ' SLC Coins from surprise drops' : '') + '</p>' +
        '<button class="btn btn-gold px-4" id="smStart"><i class="fa-solid fa-rotate-right me-1"></i> Play Again</button>';
      $('smStart').onclick = start;
      refresh();
    }
    function moveTo(clientX) { const r = cv.getBoundingClientRect(); if (st) st.racketX = (clientX - r.left) / r.width * W; }
    cv.addEventListener('pointermove', e => moveTo(e.clientX));
    cv.addEventListener('pointerdown', e => { moveTo(e.clientX); });
    const kd = e => { if (running && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { keys[e.key] = true; e.preventDefault(); } };
    const ku = e => { keys[e.key] = false; };
    const vis = () => { if (document.hidden && running) { cancelAnimationFrame(raf); } else if (running) { st.last = performance.now(); raf = requestAnimationFrame(step); } };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); document.addEventListener('visibilitychange', vis);
    VIEWS._cleanup = () => { running = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); };
    $('smStart').onclick = start;
    draw();
  }

  /* =====================================================================
     TRIVIA CHALLENGE
     ===================================================================== */
  function trivia(el) {
    const p = SLC.profile();
    const qs = SLC.todaysTrivia();
    const today = SLC.isoDate();
    if (p.trivia.date === today && p.trivia.score != null) {
      el.innerHTML = '<div class="card2"><div class="text-center mb-3"><div class="burst fs-1 text-pink"><i class="fa-solid fa-brain"></i></div><h3>Today\'s score: ' + p.trivia.score + '/5</h3>' +
        '<p class="text-muted2">New questions in <b data-countdown="' + midnight() + '">' + UI.countdownText(new Date(midnight()) - Date.now()) + '</b></p></div>' +
        qs.map((q, k) => { const a = p.trivia.answers[k]; return '<div class="border-bottom py-2" style="border-color:#f1e5c0!important"><div class="small fw-bold">' + (k + 1) + '. ' + esc(q.q) + '</div><div class="small">' +
          (a === q.c ? '<span class="text-success"><i class="fa-solid fa-check"></i> ' : '<span class="text-danger"><i class="fa-solid fa-xmark"></i> Your answer: ' + esc(q.a[a] == null ? '-' : q.a[a]) + ' · ') + 'Correct: ' + esc(q.a[q.c]) + '</span><div class="small2 text-muted2">' + esc(q.why) + '</div></div></div>'; }).join('') + '</div>';
      return;
    }
    // resume a quiz that was started today
    const partial = p.trivia.partial && p.trivia.partial.date === today ? p.trivia.partial.answers : [];
    let i = partial.length; const answers = partial.slice();
    function show() {
      const q = qs[i];
      el.innerHTML = '<div class="row g-4"><div class="col-xl-8"><div class="card2"><div class="d-flex justify-content-between align-items-center mb-2"><span class="chip chip-lv">Question ' + (i + 1) + ' of 5</span><span class="small text-muted2">+10 points each · perfect score +20 coins</span></div>' +
        '<div class="progress-slc mb-3"><div style="width:' + (i / 5 * 100) + '%"></div></div><h4 class="mb-3">' + esc(q.q) + '</h4>' +
        q.a.map((a, k) => '<button class="trivia-opt" data-a="' + k + '">' + String.fromCharCode(65 + k) + '. ' + esc(a) + '</button>').join('') + '<div id="why" class="small mt-2"></div>' +
        '<button class="btn btn-pink mt-2 d-none" id="nextQ">' + (i === 4 ? 'See my result' : 'Next question') + ' <i class="fa-solid fa-arrow-right ms-1"></i></button></div></div>' +
        '<div class="col-xl-4"><div class="card2"><h4>Daily Trivia</h4><p class="small text-muted2 mb-2">5 new badminton questions every day. Answers lock once chosen, so think first!</p><div class="small">Correct so far: <b>' + answers.filter((a, k) => a === qs[k].c).length + '</b></div></div></div></div>';
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        const k = +b.dataset.a; answers.push(k);
        const pp = SLC.profile(); pp.trivia.partial = { date: today, answers: answers.slice() }; SLC.saveProfile(pp);
        el.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (+x.dataset.a === q.c) x.classList.add('correct'); });
        if (k !== q.c) b.classList.add('wrong');
        el.querySelector('#why').innerHTML = (k === q.c ? '<b class="text-success">Correct! </b>' : '<b class="text-danger">Not quite. </b>') + esc(q.why);
        el.querySelector('#nextQ').classList.remove('d-none'); el.querySelector('#nextQ').focus();
      });
      el.querySelector('#nextQ').onclick = () => { i++; if (i < 5) show(); else finish(); };
    }
    function finish() {
      const r = SLC.finishTrivia(answers);
      if (!r.ok) UI.toast(r.msg, 'error');
      else UI.toast('Trivia complete: ' + r.score + '/5 · <b>+' + r.score * 10 + ' points</b>' + (r.score === 5 ? ' and 20 coins!' : ''), 'reward');
      refresh(); trivia(el);
    }
    if (i >= 5) finish(); else show();
  }

  /* =====================================================================
     SHUTTLER STORYLINE
     ===================================================================== */
  function story(el) {
    const p = SLC.profile(); const lv = SLC.levelInfo(p.xp).level;
    const S = p.story;
    const fill = t => t.replace('{mentor}', esc(S.mentor || 'Your coach')).replace('{opponent}', esc((D.STORY[S.chapter] || {}).opponent ? D.STORY[S.chapter].opponent.name : ''));
    const statBars = '<div class="card2"><h4>Athlete Attributes</h4>' + [['pow', 'Pow', '#e8457a'], ['ctrl', 'Ctrl', '#1e2a44'], ['spd', 'Spd', '#d4a72c']].map(s =>
      '<div class="stat-bar"><span>' + s[1] + '</span><div class="progress-slc"><div style="width:' + (S.stats[s[0]] / 20 * 100) + '%;background:' + s[2] + '"></div></div><b>' + S.stats[s[0]] + '</b></div>').join('') +
      '<div class="small text-muted2 mt-2">Mentor: <b>' + esc(S.mentor || 'Not chosen yet') + '</b></div></div>' +
      '<div class="card2 mt-3"><h4>Chapters</h4>' + Object.keys(D.STORY).map(n => {
        const c = D.STORY[n]; const locked = c.unlockLevel && lv < c.unlockLevel && !S.done[n]; const done = S.done[n];
        return '<div class="d-flex justify-content-between align-items-center py-2 border-bottom" style="border-color:#f1e5c0!important"><div><b class="small">' + esc(c.title) + '</b><div class="small2 text-muted2">' + (done ? 'Completed' : locked ? 'Unlocks at Level ' + c.unlockLevel : 'Reward: +' + c.reward.points + ' pts, +' + c.reward.coins + ' coins') + '</div></div>' +
          (locked ? '<i class="fa-solid fa-lock text-muted2"></i>' : '<button class="btn btn-sm ' + (done ? 'btn-soft' : 'btn-pink') + '" data-ch="' + n + '">' + (S.chapter == n ? 'Continue' : done ? 'Replay' : 'Play') + '</button>') + '</div>';
      }).join('') + '</div>';

    let main;
    if (!S.chapter) {
      main = '<div class="story-box"><h4><i class="fa-solid fa-book-open text-pink me-1"></i> Shuttler Storyline</h4><p>Live the journey of a young badminton player from Tanah Merah. Your choices shape your Power, Control and Speed, and decide how your matches go.</p><p class="small text-muted2 mb-0">Choose a chapter on the right to begin.</p></div>';
    } else {
      const ch = D.STORY[S.chapter]; const scene = ch.scenes[S.step];
      if (scene.twist) {
        const tw = ch.twists[S.twist == null ? 0 : S.twist];
        main = '<div class="story-box"><div class="small text-pink fw-bold mb-1">' + esc(ch.title) + ' · Scene ' + (S.step + 1) + '/' + ch.scenes.length + '</div><p class="fs-6"><i class="fa-solid fa-bolt text-warning me-1"></i>' + esc(tw.text) + '</p>' +
          tw.choices.map((c, k) => '<button class="story-choice" data-c="' + k + '">' + esc(c.label) + '</button>').join('') + '</div>';
      } else if (scene.match) {
        main = '<div class="story-box"><div class="small text-pink fw-bold mb-1">' + esc(ch.title) + ' · Final scene</div><p class="fs-6">' + fill(scene.text) + '</p><button class="btn btn-pink" id="playMatch"><i class="fa-solid fa-table-tennis-paddle-ball me-1"></i> Play the match</button></div>';
      } else {
        const choices = scene.choices;
        main = '<div class="story-box"><div class="small text-pink fw-bold mb-1">' + esc(ch.title) + ' · Scene ' + (S.step + 1) + '/' + ch.scenes.length + '</div><p class="fs-6">' + fill(scene.text) + '</p>' +
          choices.map((c, k) => '<button class="story-choice" data-c="' + k + '">' + esc(c.label) + '</button>').join('') + '</div>';
      }
    }
    el.innerHTML = '<div class="row g-4"><div class="col-xl-8">' + main + '</div><div class="col-xl-4">' + statBars + '</div></div>';

    const save = pp => { SLC.saveProfile(pp); story(el); refresh(); };
    const applyFx = (pp, fx) => Object.keys(fx || {}).forEach(k => { pp.story.stats[k] = Math.min(20, pp.story.stats[k] + fx[k]); });
    el.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
      const pp = SLC.profile(); const n = +b.dataset.ch;
      if (pp.story.chapter !== n) { pp.story.chapter = n; pp.story.step = (n === 1 || pp.story.mentor) ? 0 : 0; pp.story.twist = null; }
      if (n === 1 && pp.story.mentor && pp.story.step === 0 && pp.story.done[1]) pp.story.step = 1; // replay keeps your mentor
      save(pp);
    });
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const pp = SLC.profile(); const ch = D.STORY[pp.story.chapter]; const scene = ch.scenes[pp.story.step];
      const choice = scene.twist ? ch.twists[pp.story.twist == null ? 0 : pp.story.twist].choices[+b.dataset.c] : scene.choices[+b.dataset.c];
      if (choice.mentor) pp.story.mentor = choice.mentor;
      applyFx(pp, choice.fx);
      pp.story.step++;
      if (ch.scenes[pp.story.step] && ch.scenes[pp.story.step].twist) pp.story.twist = Math.floor(Math.random() * ch.twists.length);
      UI.toast(Object.keys(choice.fx || {}).map(k => '+' + choice.fx[k] + ' ' + ({ pow: 'Power', ctrl: 'Control', spd: 'Speed' })[k]).join(', ') || 'Choice made', 'success', 'fa-dumbbell');
      save(pp);
    });
    const pm = el.querySelector('#playMatch');
    if (pm) pm.onclick = () => {
      const pp = SLC.profile(); const n = pp.story.chapter; const ch = D.STORY[n];
      const st = pp.story.stats;
      const me = st.pow + st.ctrl + st.spd + Math.random() * 8; const opp = ch.opponent.power + Math.random() * 8;
      const win = me >= opp;
      const loser = 12 + Math.floor(Math.random() * 8);
      const score = win ? '21-' + loser : loser + '-21';
      const first = !pp.story.done[n];
      let rewardTxt = '';
      if (first) {
        const pts = win ? ch.reward.points : Math.round(ch.reward.points / 2); const coins = win ? ch.reward.coins : Math.round(ch.reward.coins / 2);
        SLC.addPoints(pp, pts, ch.title + (win ? ' - victory' : ' - completed'));
        SLC.addCoins(pp, coins, ch.title + ' reward');
        rewardTxt = '<div class="mt-2"><span class="chip chip-pts px-3 py-2">+' + pts + ' pts</span> <span class="chip chip-coin px-3 py-2">+' + coins + ' coins</span></div>';
        if (n === 1) SLC.badge(pp, 'story');
      }
      pp.story.done[n] = true; pp.story.chapter = null; pp.story.step = 0; pp.story.twist = null;
      SLC.saveProfile(pp);
      const best = st.pow >= st.ctrl && st.pow >= st.spd ? 'a thundering jump smash' : st.ctrl >= st.spd ? 'a delicate tumbling net shot' : 'lightning-fast footwork to reach every shuttle';
      UI.celebrate(win ? 'Victory! ' + score : 'Close match: ' + score,
        (win ? 'You beat ' + esc(ch.opponent.name) + ' with ' + best + '!' : esc(ch.opponent.name) + ' won this time, but your ' + best.replace(/^a /, '') + ' impressed the crowd. Train more and replay!') +
        (first ? rewardTxt : '<div class="small mt-2">Replays do not give rewards again.</div>'), win ? 'fa-trophy' : 'fa-person-running');
      story(el); refresh();
    };
  }

  /* =====================================================================
     SPIN THE SHUTTLECOCK WHEEL
     ===================================================================== */
  let wheelRot = 0;
  function spin(el) {
    const p = SLC.profile(); const st = SLC.spinState(p);
    el.innerHTML = '<div class="row g-4 align-items-center"><div class="col-lg-6"><div class="card2 text-center"><div class="wheel-box"><div class="wheel-pointer"></div><canvas id="wheel" width="640" height="640" aria-label="Prize wheel"></canvas></div>' +
      '<button class="btn btn-pink btn-lg mt-3 px-5" id="spinBtn"' + (st.total ? '' : ' disabled') + '><i class="fa-solid fa-dharmachakra me-1"></i> ' + (st.total ? 'Spin! (' + st.total + ' left)' : 'No spins left') + '</button>' +
      (st.total ? '' : '<div class="small text-muted2 mt-2">Free spin resets in <b data-countdown="' + midnight() + '">' + UI.countdownText(new Date(midnight()) - Date.now()) + '</b>. Each purchase gives a bonus spin.</div>') + '</div></div>' +
      '<div class="col-lg-6"><div class="card2"><h4>Spin the Shuttlecock Wheel</h4><p class="small text-muted2">One <b>free spin every day</b>, plus a <b>bonus spin after every purchase</b>. Prizes range from coins to the legendary <b>Golden Racket</b>.</p>' +
      '<div class="score-row"><span>Free daily spin</span><b>' + (st.free ? '<span class="text-success">Available</span>' : 'Used today') + '</b></div><div class="score-row"><span>Bonus spins</span><b>' + st.bonus + '</b></div>' +
      '<div class="mt-3"><b class="small">Prize table</b>' + D.WHEEL.map(w => '<div class="d-flex justify-content-between small py-1"><span><span class="d-inline-block rounded-circle me-2" style="width:10px;height:10px;background:' + w.color + ';border:1px solid #ccc"></span>' + esc(w.label) + '</span><span class="text-muted2">' + (w.type === 'legend' ? 'Legendary' : w.weight >= 15 ? 'Common' : w.weight >= 8 ? 'Uncommon' : 'Rare') + '</span></div>').join('') + '</div></div></div></div>';
    const cv = el.querySelector('#wheel'); const ctx = cv.getContext('2d');
    const n = D.WHEEL.length, seg = Math.PI * 2 / n, c = 320;
    D.WHEEL.forEach((w, i) => {
      const a0 = -Math.PI / 2 + i * seg, a1 = a0 + seg;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, 300, a0, a1); ctx.closePath(); ctx.fillStyle = w.color; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
      // labels on the left half are flipped so they are never upside down
      const mid = a0 + seg / 2; const left = Math.cos(mid) < 0;
      ctx.save(); ctx.translate(c, c); ctx.rotate(left ? mid + Math.PI : mid); ctx.textAlign = left ? 'left' : 'right'; ctx.fillStyle = w.type === 'legend' ? '#f1c40f' : '#1e2a44'; ctx.font = 'bold 30px Outfit, sans-serif'; ctx.fillText(w.label, left ? -280 : 280, 10); ctx.restore();
    });
    ctx.beginPath(); ctx.arc(c, c, 300, 0, Math.PI * 2); ctx.lineWidth = 14; ctx.strokeStyle = '#1e2a44'; ctx.stroke();
    ctx.beginPath(); ctx.arc(c, c, 46, 0, Math.PI * 2); ctx.fillStyle = '#e8457a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Outfit, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SLC', c, c + 9);
    cv.style.transition = 'none'; cv.style.transform = 'rotate(' + wheelRot + 'deg)';

    el.querySelector('#spinBtn').onclick = () => {
      const r = SLC.spin();
      if (!r.ok) return UI.toast(r.msg, 'error');
      const btn = el.querySelector('#spinBtn'); btn.disabled = true; btn.textContent = 'Spinning…';
      const segDeg = 360 / n;
      const target = 360 - (r.index + 0.5) * segDeg + (Math.random() - .5) * segDeg * 0.6;
      const cur = ((wheelRot % 360) + 360) % 360;
      wheelRot += 360 * 5 + ((target - cur + 360) % 360);
      void cv.offsetWidth;
      cv.style.transition = ''; cv.style.transform = 'rotate(' + wheelRot + 'deg)';
      let done = false;
      const finish = () => {
        if (done) return; done = true;
        UI.celebrate(r.prize.type === 'legend' ? 'LEGENDARY!' : 'You won!', 'You got <b>' + esc(r.text) + '</b>.', r.prize.type === 'legend' ? 'fa-star' : r.prize.type === 'coins' ? 'fa-coins' : 'fa-gift');
        refresh(); spin(el);
      };
      cv.addEventListener('transitionend', finish, { once: true });
      setTimeout(finish, 4600);
    };
  }

  return { smash, trivia, story, spin };
})();
