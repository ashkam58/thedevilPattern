/* Pattern Quest · App 2 — Growing Patterns: Five Dream Nights
   Flow: Splash → Warm-up (3 games) → Dream map → Night 1–5 (Guess → Build → Predict → Climb far → Name the rule → Use it → Checks)
         → Easy → Medium → Hard → Boss → Finish (+ endless Mastery Mix & Fix-it Review). Teacher view is separate. */
(function () {
  const C = window.PQContent, A = window.PQAudio, G = window.gsap || null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reveal = el => setTimeout(() => el && el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bump = el => el && el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 380 });

  /* ================= persistence ================= */
  const KEY = 'pq-app2';
  const fresh = () => ({ xp: 0, done: {}, warmDone: false, guesses: {}, log: [], tags: {}, streak: { count: 0, last: null, shields: 0 }, best: {}, timeMs: 0, mistakes: {} });
  let S = (() => { try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return fresh(); } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  (function dailyStreak() {
    const day = d => d.toLocaleDateString('en-CA');
    const today = day(new Date()), y = new Date(); y.setDate(y.getDate() - 1); const y2 = new Date(); y2.setDate(y2.getDate() - 2);
    const st = S.streak;
    if (st.last === today) return;
    if (st.last === day(y)) st.count++;
    else if (st.last === day(y2) && st.shields > 0) { st.shields--; st.count++; }
    else st.count = 1;
    st.last = today; save();
  })();
  setInterval(() => { if (!document.hidden) { S.timeMs += 5000; save(); } }, 5000);

  /* ================= stages ================= */
  const STAGES = [
    ...C.NIGHTS.map((n, i) => ({ id: n.id, icon: n.icon, name: 'Night ' + (i + 1) })),
    { id: 'easy', icon: '🟢', name: 'Easy' }, { id: 'medium', icon: '🟡', name: 'Medium' }, { id: 'hard', icon: '🔴', name: 'Hard' }, { id: 'boss', icon: '👑', name: 'Boss' }
  ];
  const nextStage = id => { const i = STAGES.findIndex(s => s.id === id); return i >= 0 && i < STAGES.length - 1 ? STAGES[i + 1].id : 'finish'; };
  const firstOpen = () => (STAGES.find(s => !S.done[s.id]) || { id: 'finish' }).id;
  const nightsDone = () => C.NIGHTS.filter(n => S.done[n.id]).length;

  /* ================= DOM refs ================= */
  const stage = $('#stage'), pathEl = $('#path'), bar = $('#tbBar'), tbStage = $('#tbStage');
  let token = 0; const alive = t => t === token;

  function setProgress(f) { bar.style.width = Math.max(0, Math.min(1, f)) * 100 + '%'; }
  function updateStats() { $('#tbXP').textContent = '⭐ ' + S.xp; $('#tbStreak').textContent = '🔥 ' + S.streak.count; }
  function addXP(n) { S.xp += n; save(); updateStats(); bump($('#tbXP')); }
  function markDone(id) { if (!S.done[id]) { S.done[id] = true; if (S.streak.shields < 2) S.streak.shields++; save(); } renderPath(id); coach.grow(); }

  function renderPath(current) {
    const show = STAGES.some(s => s.id === current);
    pathEl.hidden = !show;
    if (!show) return;
    pathEl.innerHTML = '';
    STAGES.forEach(s => {
      const b = h(`<button class="${S.done[s.id] ? 'done' : ''} ${s.id === current ? 'now' : ''}" aria-label="${s.name}${S.done[s.id] ? ' (done)' : ''}"><i>${S.done[s.id] ? '✓' : s.icon}</i><span>${s.name}</span></button>`);
      b.onclick = () => { A.click(); go(s.id); };
      pathEl.append(b);
    });
  }

  function card(html, cls = '') { const el = h(`<section class="panel halftone card ${cls}">${html}</section>`); stage.innerHTML = ''; stage.append(el); if (G) G.from(el, { y: 26, opacity: 0, scale: .97, duration: .45, ease: 'back.out(1.6)' }); window.scrollTo({ top: 0, behavior: 'smooth' }); return el; }

  /* ================= mascot "Sprout" — a seedling in a pot that grows a leaf for every night completed ================= */
  const MOUTH = {
    happy: 'M84 170 Q100 186 116 170 Q100 177 84 170Z', talk: 'M88 166 Q100 190 112 166 Q100 160 88 166Z', closed: 'M88 172 Q100 179 112 172 Q100 175 88 172Z',
    celebrate: 'M80 164 Q100 198 120 164 Q100 158 80 164Z', encourage: 'M88 172 Q100 183 112 172 Q100 176 88 172Z', dance: 'M82 168 Q100 192 118 168 Q100 162 82 168Z'
  };
  function sproutSVG() {
    const ink = '#1B1B2F';
    const arm = d => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#FF9F5A" stroke-width="6" stroke-linecap="round"/>`;
    const eye = x => `<g class="m-eye"><ellipse cx="${x}" cy="150" rx="13" ry="15" fill="#fff" stroke="${ink}" stroke-width="4.5"/><circle cx="${x + 2}" cy="153" r="6.5" fill="${ink}"/><circle cx="${x + 4.5}" cy="148" r="2.6" fill="#fff"/></g>`;
    const grown = nightsDone();
    const leaf = (y, left, i) => `<path class="m-leaf ${left ? 'lf' : 'rt'} ${i >= grown ? 'off' : ''}" data-i="${i}" d="${left ? `M100 ${y} C88 ${y - 16} 70 ${y - 14} 62 ${y - 5} C72 ${y + 6} 90 ${y + 6} 100 ${y}Z` : `M100 ${y} C112 ${y - 16} 130 ${y - 14} 138 ${y - 5} C128 ${y + 6} 110 ${y + 6} 100 ${y}Z`}" fill="#2ED47A" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`;
    const leaves = [[88, true], [76, false], [64, true], [52, false], [42, true]].map(([y, l], i) => leaf(y, l, i)).join('');
    const petals = [0, 72, 144, 216, 288].map(a => `<circle cx="${100 + 13 * Math.cos(a * Math.PI / 180)}" cy="${26 + 13 * Math.sin(a * Math.PI / 180)}" r="9" fill="#FF4F8B" stroke="${ink}" stroke-width="3.5"/>`).join('');
    return `<svg class="mascot" viewBox="0 0 200 222" role="img" aria-label="Sprout, your growing buddy">
      <ellipse cx="100" cy="215" rx="56" ry="7" fill="rgba(27,27,47,.18)"/>
      <g class="m-all">
        <path class="m-stem" d="M100 104 C95 84 106 60 100 30" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
        <path d="M100 104 C95 84 106 60 100 30" fill="none" stroke="#2ED47A" stroke-width="5" stroke-linecap="round"/>
        ${leaves}
        <g class="m-flower ${grown < 5 ? 'off' : ''}">${petals}</g>
        <circle cx="100" cy="26" r="9" fill="#FFD23F" stroke="${ink}" stroke-width="4"/>
        <ellipse cx="76" cy="207" rx="18" ry="9" fill="#8A5CFF" stroke="${ink}" stroke-width="4.5"/><ellipse cx="124" cy="207" rx="18" ry="9" fill="#8A5CFF" stroke="${ink}" stroke-width="4.5"/>
        <g class="m-arm m-arm-l">${arm('M50 144 Q26 148 18 170')}</g><g class="m-arm m-arm-r">${arm('M150 144 Q174 148 182 170')}</g>
        <path d="M46 124 L154 124 L142 198 Q100 208 58 198Z" fill="#FF9F5A" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M60 134 L66 188" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
        <rect x="36" y="100" width="128" height="27" rx="12" fill="#FF8A3D" stroke="${ink}" stroke-width="5.5"/>
        <rect x="44" y="104" width="40" height="7" rx="3.5" fill="#fff" opacity=".45"/>
        ${eye(78)}${eye(122)}
        <ellipse cx="60" cy="172" rx="9" ry="6" fill="#FF7BAC" opacity=".9"/><ellipse cx="140" cy="172" rx="9" ry="6" fill="#FF7BAC" opacity=".9"/>
        <path class="m-mouth" d="${MOUTH.happy}" fill="#7A1F3D" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
      </g></svg>`;
  }
  function paintGrowth(svg) {
    if (!svg) return; const n = nightsDone();
    $$('.m-leaf', svg).forEach((l, i) => l.classList.toggle('off', i >= n));
    const f = $('.m-flower', svg); if (f) f.classList.toggle('off', n < 5);
  }

  const coach = {
    el: $('#coach'), bubble: $('#bubble'), svg: null, moodName: 'happy', talkTimer: null, moodTimer: null,
    init() { this.el.insertAdjacentHTML('afterbegin', sproutSVG()); this.svg = $('.mascot', this.el); this.svg.onclick = () => { this.mood('dance', 1600); A.whoosh(); }; paintGrowth(this.svg); },
    grow() { [this.svg, ...$$('.stage .mascot')].forEach(paintGrowth); },
    mood(m, ms) {
      [this.svg, ...$$('.stage .mascot')].forEach(s => { if (!s) return; s.setAttribute('class', 'mascot mood-' + m); const mo = $('.m-mouth', s); if (mo) mo.setAttribute('d', MOUTH[m] || MOUTH.happy); });
      this.moodName = m; clearTimeout(this.moodTimer);
      if (ms) this.moodTimer = setTimeout(() => this.mood('happy'), ms);
    },
    startTalk() { clearInterval(this.talkTimer); let o = false; this.talkTimer = setInterval(() => { o = !o; $$('.m-mouth').forEach(m => m.setAttribute('d', o ? MOUTH.talk : MOUTH.closed)); }, 140); },
    stopTalk() { clearInterval(this.talkTimer); $$('.m-mouth').forEach(m => m.setAttribute('d', MOUTH[this.moodName] || MOUTH.happy)); },
    say(text, mood = 'happy', speakIt = true) {
      this.bubble.textContent = text; this.mood(mood);
      if (G) G.fromTo(this.bubble, { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2)' });
      clearTimeout(this.hideTimer);
      this.hideTimer = setTimeout(() => { this.bubble.textContent = ''; }, Math.max(4500, text.length * 75));
      if (speakIt) talk(text, { keepBubble: true });
    }
  };
  function talk(text, opts = {}) {
    if (!opts.keepBubble) { coach.bubble.textContent = ''; clearTimeout(coach.hideTimer); }
    coach.startTalk();
    A.speak(text, Object.assign({}, opts, { onend: () => { coach.stopTalk(); opts.onend && opts.onend(); } }));
    if (!A.state.voice) setTimeout(() => coach.stopTalk(), Math.min(2500, text.length * 45));
  }

  /* ================= FX ================= */
  const POPS = ['POP!', 'ZAP!', 'BOOM!', 'NICE!', 'WOW!', 'YES!', 'GROW!'];
  function popFX(text) {
    const el = h(`<div class="pop-fx">${esc(text || C.pick(POPS))}</div>`); document.body.append(el);
    if (G) G.timeline({ onComplete: () => el.remove() }).fromTo(el, { scale: .2, rotate: -12, opacity: 0 }, { scale: 1, rotate: -4, opacity: 1, duration: .35, ease: 'back.out(2.4)' }).to(el, { scale: 1.15, opacity: 0, duration: .3, delay: .45 });
    else setTimeout(() => el.remove(), 900);
  }
  const cv = $('#confetti'), cx = cv.getContext('2d'); let parts = [], raf = 0;
  function confetti(n = 120) {
    cv.width = innerWidth; cv.height = innerHeight;
    for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 7 + 4, c: C.pick(C.PAL), a: Math.random() * 6, life: 120 });
    if (!raf) loop();
  }
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.a += .2; p.life--; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); });
    parts = parts.filter(p => p.life > 0 && p.y < cv.height + 40);
    raf = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, cv.width, cv.height), 0);
  }

  /* ================= prompt with tappable word pills ================= */
  function promptEl(text, autoRead = true) {
    const wrap = h(`<div class="prompt-wrap"><p class="prompt" aria-label="${esc(text)}"></p><button class="say" aria-label="Read the question aloud" title="Read aloud">🔊</button></div>`);
    const p = $('.prompt', wrap);
    text.split(/\s+/).forEach((w, i) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.setAttribute('aria-hidden', 'true');
      s.onclick = () => { A.tap(i); s.classList.add('lit'); setTimeout(() => s.classList.remove('lit'), 600); A.speak(w.replace(/[^\w'’+×÷=-]/g, '') || w, { rate: .85 }); };
      p.append(s, ' ');
    });
    $('.say', wrap).onclick = () => readPrompt(p, text);
    if (autoRead) setTimeout(() => readPrompt(p, text), 350);
    return wrap;
  }
  function readPrompt(p, text) {
    const ws = $$('.w', p);
    talk(text, { onboundary: (ci, clean) => { const idx = clean.slice(0, ci).trim().split(/\s+/).filter(Boolean).length; ws.forEach((w, j) => w.classList.toggle('lit', j === idx)); }, onend: () => ws.forEach(w => w.classList.remove('lit')) });
  }

  /* ================= figures + visual renderers ================= */
  /** render one stage of a figure as SVG; `newSince` marks pieces that are new since that stage; `ghost` makes the new ones tappable ghosts */
  function figSVG(name, n, o = {}) {
    const f = C.FIG[name](n, o.opt || {}), pad = 9;
    const prev = o.newSince != null ? C.figKeys(name, o.newSince) : null;
    const body = f.parts.map(p => {
      const isNew = prev && !prev.has(p.k);
      let s = p.s;
      if (isNew) s = s.replace('class="pc ', `class="pc new ${o.ghost ? 'ghost' : ''} `);
      return s;
    }).join('');
    return `<svg class="fig ${o.cls || ''}" viewBox="${-pad} ${-pad} ${f.w + 2 * pad} ${f.h + 2 * pad}" ${o.maxH ? `style="max-height:${o.maxH}px"` : ''} aria-hidden="true">${body}</svg>`;
  }
  function renderVisual(v) {
    const box = h(`<div class="vis"></div>`);
    if (v.kind === 'fig') {
      if (v.single) {
        const n = v.stages[0];
        const wrap = h(`<div class="fig-one">${figSVG(v.fig, n, { opt: v.opt, maxH: 260 })}</div>`);
        if (v.rowTotals) wrap.append(h(`<div class="row-totals">${Array.from({ length: n }, (_, r) => `<span>row ${r + 1} → <b>${Math.pow(2, r)}</b></span>`).join('')}</div>`));
        box.append(wrap);
      } else {
        const row = h(`<div class="figs"></div>`);
        v.stages.forEach((n, i) => row.append(h(`<figure class="stagebox">${figSVG(v.fig, n, { newSince: n - 1, maxH: 150 })}<figcaption>Stage ${n}${v.counts ? `<b>${esc(v.counts[i])}</b>` : ''}</figcaption></figure>`)));
        if (v.far) row.append(h(`<figure class="stagebox far"><div class="qbox">?</div><figcaption>Stage ${v.far}<b>?</b></figcaption></figure>`));
        box.append(row);
      }
    } else if (v.kind === 'seq') {
      const row = h(`<div class="seq"></div>`);
      v.nums.forEach((x, i) => {
        if (i > 0) {
          const a = v.nums[i - 1], d = x != null && a != null ? (v.fib && i > 1 && v.nums[i - 2] != null ? `${v.nums[i - 2]}+${a}` : (x - a >= 0 ? '+' : '') + (x - a)) : '';
          row.append(h(`<span class="df">${d}</span>`));
        }
        row.append(h(`<div class="chip ${x == null ? 'q' : ''}" style="--c:${C.PAL[i % 6]}">${x == null ? '?' : x}${v.labels ? `<small>${esc(v.labels[i] || '')}</small>` : ''}</div>`));
      });
      box.append(row);
    } else if (v.kind === 'table') {
      const rows = v.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
      const ask = v.ask ? `<tr class="dots"><td>…</td>${v.head.slice(1).map(() => '<td>…</td>').join('')}</tr><tr class="ask"><td>${v.ask}</td>${v.head.slice(1).map(() => '<td>?</td>').join('')}</tr>` : '';
      box.append(h(`<table class="gtable big"><thead><tr>${v.head.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows}${ask}</tbody></table>`));
    } else if (v.kind === 'text') {
      box.append(h(`<div class="big-text">${esc(v.big)}</div>`));
    } else if (v.kind === 'cuts') {
      const k = v.cuts, W = 600, H = 70, pieces = k + 1;
      const segs = Array.from({ length: pieces }, (_, i) => `<rect x="${i * W / pieces}" y="10" width="${W / pieces}" height="${H - 20}" fill="${v.log ? (i % 2 ? '#C98B4F' : '#B07438') : C.PAL[i % 6]}"/>`).join('');
      const cutsS = Array.from({ length: k }, (_, i) => { const x = (i + 1) * W / pieces; return `<line x1="${x}" y1="2" x2="${x}" y2="${H - 2}" stroke="#1B1B2F" stroke-width="4" stroke-dasharray="7 5"/><text x="${x}" y="${H + 18}" text-anchor="middle" font-size="18">✂️</text>`; }).join('');
      box.append(h(`<svg class="cuts-svg" viewBox="-6 -4 ${W + 12} ${H + 30}" aria-hidden="true"><g>${segs}</g><rect x="0" y="10" width="${W}" height="${H - 20}" rx="10" fill="none" stroke="#1B1B2F" stroke-width="5"/>${cutsS}</svg>`));
      box.append(h(`<p class="vis-note">${k} cut${k === 1 ? '' : 's'}</p>`));
    } else if (v.kind === 'handshake') {
      const p = v.p, R = 110, c = 140, pts = Array.from({ length: p }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / p; return [c + R * Math.cos(a), c + R * Math.sin(a)]; });
      let lines = ''; for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) lines += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="#8A5CFF" stroke-width="2" opacity=".35"/>`;
      const nodes = pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="15" fill="${C.PAL[i % 6]}" stroke="#1B1B2F" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16">🙂</text>`).join('');
      box.append(h(`<svg class="hs-svg" viewBox="0 0 280 280" aria-hidden="true">${lines}${nodes}</svg>`));
      box.append(h(`<p class="vis-note">Every line is one high-five</p>`));
    }
    return box;
  }
  const growOn = vis => vis.classList.add('grow-on');

  function choiceInner(c) { return esc(c.label); }

  /* ================= logging (teacher view) ================= */
  function logAttempt(e) {
    S.log.push(Object.assign({ when: Date.now() }, e));
    if (S.log.length > 700) S.log.shift();
    const t = S.tags[e.tag] || (S.tags[e.tag] = { first: 0, total: 0, wrong: 0, hints: 0 });
    t.total++; if (e.firstTry) t.first++; t.wrong += e.tries - 1; t.hints += e.hints;
    (e.whys || []).forEach(w => { S.mistakes[w] = (S.mistakes[w] || 0) + 1; });
    save();
  }

  /* ================= generic question runner ================= */
  let streak = 0;
  const LETTERS = 'ABCDE';
  function askQuestion(q, ctx) {
    return new Promise(resolve => {
      const my = token, t0 = Date.now();
      const lv = q.level || ctx.level;
      const el = card(`
        <div class="card-head"><span class="lvl-chip lvl-${ctx.chip || lv}">${esc(ctx.label)}</span><div class="dots">${ctx.dots || ''}</div></div>
        <div class="qprompt"></div><div class="qvis"></div>
        <div class="choices" role="group" aria-label="Answer choices"></div>
        <div class="tools"><button class="btn small white" data-hint>💡 Hint</button><button class="btn small white" data-grow>🔍 Show what grows</button><button class="btn small white" data-show>👀 Show me</button></div>
        <div class="feedback" aria-live="polite"></div><div class="steps"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Next ▶</button></div>`);
      $('.qprompt', el).append(promptEl(q.prompt));
      const vis = renderVisual(q.visual); $('.qvis', el).append(vis);
      const fb = $('.feedback', el), stepsEl = $('.steps', el), next = $('[data-next]', el);
      const canGrow = ['fig', 'seq'].includes(q.visual.kind) && !q.visual.single && q.visual.fig !== 'frame';
      if (!canGrow) $('[data-grow]', el).remove();
      let tries = 0, hints = 0, solution = false, solved = false; const given = [], whys = [];
      const feedback = (cls, html) => { fb.className = 'feedback show ' + cls; fb.innerHTML = html; };

      q.choices.forEach((c, i) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[i]}</span>${choiceInner(c)}</button>`);
        b.setAttribute('aria-label', `${LETTERS[i]}: ${c.label}`);
        b.onclick = () => {
          if (solved || b.classList.contains('nope')) return;
          tries++; given.push(c.label);
          if (c.value === q.answer) {
            solved = true; b.classList.add('right'); streak++;
            A.good(streak); popFX(); coach.mood('celebrate', 1800);
            const gain = (solution ? 2 : tries === 1 ? 10 : tries === 2 ? 6 : 3) * (lv === 'boss' ? 2 : 1);
            addXP(gain);
            feedback('good', `<b>${tries === 1 ? 'First try!' : 'You fixed it!'}</b> +${gain} ⭐<br>${esc(q.steps[q.steps.length - 1])}`);
            talk((tries === 1 ? 'Yes! ' : 'You got it! ') + q.steps[q.steps.length - 1]);
            $$('.choice', el).forEach(x => x !== b && (x.disabled = true));
            next.hidden = false; next.focus({ preventScroll: true }); reveal(next);
            if (lv === 'boss') confetti(60);
            logAttempt({ stage: ctx.stage, level: lv, tag: q.tag, prompt: q.prompt, answer: q.choices.find(x => x.value === q.answer).label, given, firstTry: tries === 1, tries, hints, solution, ms: Date.now() - t0, steps: q.steps, whys });
          } else {
            b.classList.add('nope'); streak = 0; A.oops(); coach.mood('encourage', 2500);
            const w = (q.why && q.why(c.value)) || 'Interesting! Let\'s investigate — try another one.';
            whys.push(w);
            feedback('try', `🤔 ${esc(w)}`); talk(w); reveal(fb);
            if (tries === 1 && canGrow) growOn(vis);
            if (tries >= 2) $('[data-show]', el).classList.replace('white', 'pink');
          }
        };
        $('.choices', el).append(b);
      });
      $('[data-hint]', el).onclick = () => {
        A.click(); if (solved) return;
        const hTxt = q.hints[Math.min(hints, q.hints.length - 1)]; hints++;
        feedback('hint', `💡 ${esc(hTxt)}`); coach.say(hTxt, 'encourage', true); reveal(fb);
      };
      const gb = $('[data-grow]', el); if (gb) gb.onclick = () => { A.whoosh(); hints++; growOn(vis); coach.say(q.visual.kind === 'seq' ? 'The pink numbers show each jump.' : 'The pink parts are what each stage adds.', 'talk'); };
      $('[data-show]', el).onclick = async function () {
        A.click(); if (this.disabled) return; this.disabled = true; solution = true;
        coach.mood('talk'); stepsEl.innerHTML = '';
        for (let i = 0; i < q.steps.length; i++) {
          if (!alive(my)) return;
          const st = h(`<div class="step"><b class="n">${i + 1}</b><span>${esc(q.steps[i])}</span></div>`); stepsEl.append(st);
          if (G) G.from(st, { x: -30, opacity: 0, duration: .35, ease: 'back.out(2)' }); reveal(st);
          A.note(i + 2);
          if (i < q.steps.length - 1) {
            const go = h(`<button class="btn small blue" style="justify-self:start">Next step ▶</button>`); stepsEl.append(go);
            talk(q.steps[i]);
            await new Promise(r => go.onclick = () => { A.click(); go.remove(); r(); });
          } else talk(q.steps[i] + ' Now tap the answer!');
        }
      };
      next.onclick = () => { A.whoosh(); resolve({ firstTry: tries === 1, tries, hints, solution }); };
    });
  }

  /* inline single question (used inside lesson screens); resolves when answered right */
  function inlineChoice(container, { prompt, options, answer, why, onRight, stageId, tag, fb }) {
    return new Promise(res => {
      container.hidden = false; container.innerHTML = ''; delete container.dataset.solved;
      container.append(promptEl(prompt));
      const ch = h(`<div class="choices"></div>`); container.append(ch);
      let tries = 0; const whys = [];
      options.forEach((o, i) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[i]}</span>${esc(o)}</button>`);
        b.onclick = () => {
          if (b.classList.contains('nope') || container.dataset.solved) return; tries++;
          if (String(o) === String(answer)) {
            container.dataset.solved = 1; b.classList.add('right'); A.good(++streak); popFX(); coach.mood('celebrate', 1500);
            $$('.choice', ch).forEach(x => x !== b && (x.disabled = true));
            addXP(tries === 1 ? 8 : 4);
            logAttempt({ stage: stageId, level: 'lesson', tag, prompt, answer: String(answer), given: [], firstTry: tries === 1, tries, hints: 0, solution: false, ms: 0, steps: [], whys });
            onRight && onRight(tries); res(tries);
          } else {
            b.classList.add('nope'); A.oops(); streak = 0; coach.mood('encourage', 2000);
            const w = (why && why(o)) || 'Interesting! Look at the pattern again and try another.';
            whys.push(w);
            if (fb) { fb.className = 'feedback show try'; fb.textContent = '🤔 ' + w; reveal(fb); }
            talk(w);
          }
        };
        ch.append(b);
      });
      reveal(container);
    });
  }

  /* ================= SPLASH ================= */
  function splash() {
    renderPath(); tbStage.textContent = 'Pattern Quest'; setProgress(0);
    const started = S.warmDone || Object.keys(S.done).length;
    const el = card(`
      <div class="splash">
        <div>
          <p class="kicker">PATTERN QUEST · APP 2</p>
          <h1 class="big-title">GROWING PATTERNS</h1>
          <p class="lead">Five dream nights. Build towers, staircases, squares, rabbit spirals and a number pyramid — then predict <b>stage 50</b> without building it!</p>
          <div class="night-strip" aria-hidden="true">${C.NIGHTS.map(n => `<span style="--c:${n.color}" class="${S.done[n.id] ? 'on' : ''}">${n.icon}</span>`).join('')}</div>
          <div class="actions" style="justify-content:flex-start">
            <button class="btn big pink" data-play data-primary>${started ? 'Continue ▶' : 'PLAY ▶'}</button>
            ${started ? '<button class="btn white" data-warm>Warm-up again</button>' : ''}
            <button class="btn white" data-map>Dream map 🌙</button>
          </div>
          <p style="margin-top:14px;color:var(--muted)">🎧 Music is on. Use the top bar to change it.</p>
        </div>
        <div>${sproutSVG()}</div>
      </div>`);
    paintGrowth($('.stage .mascot'));
    $('[data-play]', el).onclick = async () => { await A.start(); A.win(); go(!S.warmDone ? 'warm' : firstOpen()); };
    const w = $('[data-warm]', el); if (w) w.onclick = async () => { await A.start(); go('warm'); };
    $('[data-map]', el).onclick = async () => { await A.start(); go('map'); };
    coach.say('Hi! I am Sprout. I grow a leaf every night you finish!', 'happy', false);
  }

  /* ================= WARM-UP (3 quick games) ================= */
  const W1 = [[2, 4, 6, 8, 10], [5, 10, 15, 20, 25], [1, 2, 4, 8, 16], [1, 3, 6, 10, 15], [1, 1, 2, 3, 5, 8]];
  const W3 = [{ s: [3, 6, 9, 13, 15, 18], bug: 3, fix: 12 }, { s: [1, 4, 9, 15, 25], bug: 3, fix: 16 }, { s: [2, 4, 8, 16, 30, 64], bug: 4, fix: 32 }, { s: [1, 1, 2, 3, 6, 8, 13], bug: 4, fix: 5 }];
  const WTOTAL = W1.length + 4 + W3.length;
  async function warm() {
    renderPath(); tbStage.textContent = 'Warm-up';
    let done = 0; const tick = () => setProgress(++done / WTOTAL);
    setProgress(0);
    const my = token;
    await interstitial('GAME 1: WHAT GROWS NEXT?', 'Numbers grow. Can you see how?', '🌱', my);
    for (let r = 0; r < W1.length; r++) { if (!alive(my)) return; await w1Round(r, my); tick(); }
    if (!alive(my)) return;
    await interstitial('GAME 2: GROWING MELODY', 'The tune grows by one note each round. Copy it!', '🎹', my);
    if (!alive(my)) return;
    await w2Game(my, tick);
    if (!alive(my)) return;
    await interstitial('GAME 3: BUG HUNT', 'One number breaks the growing rule. Tap the bug!', '🐞', my);
    for (let r = 0; r < W3.length; r++) { if (!alive(my)) return; await w3Round(r, my); tick(); }
    if (!alive(my)) return;
    S.warmDone = true; addXP(20); save(); A.win(); confetti(); popFX('WARMED UP!');
    const el = card(`<div class="center"><p class="kicker">WARM-UP COMPLETE</p><h2 class="big-title">BRAIN: GROWING! 🌱</h2>
      <p class="prompt" style="text-align:center">Some patterns add the same <b>step</b>. Some add a bit more each time. Some <b>double</b>. Tonight you build them.</p>
      <div class="actions"><button class="btn big pink" data-primary>Night 1 ▶</button><button class="btn white" data-map>Dream map 🌙</button></div></div>`);
    coach.say('Great warm-up! Night one is ready.', 'celebrate');
    $('[data-primary]', el).onclick = () => go(firstOpen());
    $('[data-map]', el).onclick = () => go('map');
  }
  function interstitial(title, sub, icon) {
    return new Promise(res => {
      const el = card(`<div class="center"><div style="font-size:4.5rem">${icon}</div><h2 class="big-title" style="font-size:clamp(2.2rem,7vw,4rem)">${title}</h2><p class="prompt" style="text-align:center">${sub}</p><div class="actions"><button class="btn big pink" data-primary>GO! ▶</button></div></div>`);
      coach.say(sub, 'talk'); A.whoosh();
      $('[data-primary]', el).onclick = () => { A.click(); res(); };
    });
  }
  function w1Round(r, my) {
    return new Promise(async res => {
      const seq = W1[r], shown = seq.slice(0, -1), ans = seq[seq.length - 1];
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-easy">WHAT GROWS NEXT? ${r + 1}/${W1.length}</span></div>
        <div class="qprompt"></div><div class="vis"><div class="seq"></div></div><div class="choices" style="max-width:620px;margin:0 auto"></div><div class="feedback"></div>`);
      $('.qprompt', el).append(promptEl('What comes next?', r === 0));
      const row = $('.seq', el);
      for (let i = 0; i < shown.length; i++) {
        if (!alive(my)) return;
        if (i) row.append(h(`<span class="df"></span>`));
        const c = h(`<div class="chip" style="--c:${C.PAL[i % 6]}">${shown[i]}</div>`); row.append(c);
        if (G) G.from(c, { scale: 0, duration: .3, ease: 'back.out(2.5)' });
        A.note(i * 2); await sleep(230);
      }
      row.append(h(`<span class="df"></span>`)); const slot = h(`<div class="chip q">?</div>`); row.append(slot);
      const opts = C.shuffle([...new Set([ans, shown[shown.length - 1] + 2, ans + 1, shown[shown.length - 1] * 2, ans - 1])].filter(x => x > 0 && x !== shown[shown.length - 1])).slice(0, 4);
      if (!opts.includes(ans)) opts[0] = ans;
      let miss = false;
      opts.sort((a, b) => a - b).forEach(o => {
        const b = h(`<button class="choice" style="padding-left:12px">${o}</button>`);
        b.onclick = () => {
          if (b.classList.contains('nope')) return;
          if (o === ans) {
            b.classList.add('right'); slot.classList.remove('q'); slot.textContent = ans; slot.style.setProperty('--c', '#2ED47A');
            if (G) G.from(slot, { scale: 0, rotate: 90, duration: .4, ease: 'back.out(2)' });
            const dfs = $$('.df', row); seq.forEach((x, i) => { if (i && dfs[i - 1]) dfs[i - 1].textContent = r === 4 && i > 1 ? `${seq[i - 2]}+${seq[i - 1]}` : r === 2 ? '×2' : '+' + (x - seq[i - 1]); });
            growOn($('.vis', el));
            streak++; A.good(streak); popFX(); coach.mood('celebrate', 1200);
            logAttempt({ stage: 'warm', level: 'warm', tag: 'step', prompt: 'Warm-up next: ' + shown.join(', '), answer: String(ans), given: [String(o)], firstTry: !miss, tries: miss ? 2 : 1, hints: 0, solution: false, ms: 0, steps: [], whys: [] });
            setTimeout(res, 1500);
          } else {
            b.classList.add('nope'); miss = true; streak = 0; A.oops();
            const f = $('.feedback', el); f.className = 'feedback show try'; f.textContent = '🤔 Look at the jump from each number to the next.';
            coach.say('Look at the jumps between the numbers.', 'encourage');
          }
        };
        $('.choices', el).append(b);
      });
    });
  }
  function w2Game(my, tick) {
    return new Promise(async res => {
      const cols = ['#FF4F5E', '#FFC93C', '#3DA5FF', '#2ED47A'], notes = [0, 2, 4, 6];
      const melody = [0, 2, 1, 3, 2, 0]; // grows: 2, 3, 4, 5 notes
      const lens = [2, 3, 4, 5];
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-medium">GROWING MELODY</span><b data-st>Listen… 👂</b></div>
        <div class="len-bars" aria-hidden="true">${lens.map(l => `<i style="height:${l * 14}px"></i>`).join('')}</div>
        <div class="pads">${cols.map((c, i) => `<button class="pad" data-i="${i}" style="background:${c}" aria-label="pad ${i + 1}">♪</button>`).join('')}</div>
        <div class="echo-input" aria-live="polite"></div><div class="feedback"></div>
        <div class="actions"><button class="btn white small" data-replay>🔁 Hear it again</button></div>`);
      const pads = $$('.pad', el), st = $('[data-st]', el), inp = $('.echo-input', el), bars = $$('.len-bars i', el);
      let round = 0, input = [], locked = true, miss = false;
      const flash = i => { pads[i].classList.add('lit'); A.note(notes[i], '8n'); setTimeout(() => pads[i].classList.remove('lit'), 260); };
      async function play() {
        locked = true; st.textContent = `Round ${round + 1}: listen to ${lens[round]} notes 👂`; coach.mood('talk');
        await sleep(500);
        for (const i of melody.slice(0, lens[round])) { if (!alive(my)) return; flash(i); await sleep(430); }
        locked = false; st.textContent = 'Your turn! 👆'; coach.mood('happy'); input = []; inp.innerHTML = '';
      }
      bars.forEach((b, i) => b.classList.toggle('on', i === 0));
      await play();
      $('[data-replay]', el).onclick = () => { if (!locked) play(); };
      pads.forEach((p, i) => p.onclick = async () => {
        if (locked) return;
        flash(i); input.push(i); inp.append(h(`<i style="--c:${cols[i]}"></i>`));
        const k = input.length - 1, seq = melody.slice(0, lens[round]);
        if (input[k] !== seq[k]) {
          locked = true; A.oops(); streak = 0; miss = true;
          const f = $('.feedback', el); f.className = 'feedback show try'; f.textContent = '🎧 Oops — listen again. It starts the same as last time!';
          coach.mood('encourage', 1500); await sleep(900); play();
        } else if (input.length === seq.length) {
          locked = true; streak++; A.good(streak); popFX(round === 3 ? 'MAESTRO!' : 'ECHO!'); coach.mood('dance', 1200);
          logAttempt({ stage: 'warm', level: 'warm', tag: 'step', prompt: `Growing melody round ${round + 1} (${lens[round]} notes)`, answer: seq.join('-'), given: [input.join('-')], firstTry: !miss, tries: miss ? 2 : 1, hints: 0, solution: false, ms: 0, steps: [], whys: [] });
          miss = false; tick(); round++;
          if (round < lens.length) { bars.forEach((b, j) => b.classList.toggle('on', j <= round)); await sleep(900); play(); }
          else {
            const f = $('.feedback', el); f.className = 'feedback show good'; f.textContent = 'Your melody grew 2 → 3 → 4 → 5 notes. +1 each round: a growing pattern!';
            talk(f.textContent); await sleep(2600); res();
          }
        }
      });
    });
  }
  function w3Round(r, my) {
    return new Promise(res => {
      const { s, bug, fix } = W3[r];
      const el = card(`<div class="card-head"><span class="lvl-chip lvl-hard">BUG HUNT ${r + 1}/${W3.length}</span></div>
        <div class="qprompt"></div><div class="vis"><div class="seq"></div></div><div class="feedback"></div>`);
      $('.qprompt', el).append(promptEl('Tap the number that breaks the pattern!', r === 0));
      let miss = false;
      s.forEach((x, i) => {
        const b = h(`<button class="chip btnchip" style="--c:${C.PAL[i % 6]}" aria-label="${x}, position ${i + 1}">${x}</button>`);
        b.onclick = async () => {
          if (i === bug) {
            b.classList.add('bug-hit'); A.good(++streak); popFX('SQUASH!'); coach.mood('celebrate', 1200);
            await sleep(450); b.textContent = fix; b.classList.remove('bug-hit'); A.note(4);
            if (G) G.from(b, { rotateY: 180, duration: .45 });
            const f = $('.feedback', el); f.className = 'feedback show good'; f.textContent = `${x} → ${fix}. Now the rule works all the way!`;
            logAttempt({ stage: 'warm', level: 'warm', tag: 'step', prompt: 'Bug hunt ' + s.join(', '), answer: `${x} should be ${fix}`, given: [], firstTry: !miss, tries: miss ? 2 : 1, hints: 0, solution: false, ms: 0, steps: [], whys: [] });
            setTimeout(res, 1600);
          } else {
            miss = true; streak = 0; b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss'); A.oops();
            const f = $('.feedback', el); f.className = 'feedback show try'; f.textContent = '🤔 That one fits! Check the jump before and after each number.';
            coach.mood('encourage', 1500);
          }
        };
        $('.seq', el).append(b);
        if (G) G.from(b, { y: -30, opacity: 0, delay: i * .06, duration: .3, ease: 'back.out(2)' });
      });
    });
  }

  /* ================= DREAM MAP ================= */
  const APPS = [
    { n: 1, icon: '🔁', name: 'Repeat Machine' },
    { n: 2, icon: '🌱', name: 'Growing Patterns', live: true, here: true },
    { n: 3, icon: '🔢', name: 'Number Grids' }, { n: 4, icon: '🔄', name: 'Turn, Flip & Fold' }, { n: 5, icon: '🕵️', name: 'Pattern Detective' }
  ];
  function map() {
    renderPath(); tbStage.textContent = 'Dream map'; setProgress(Object.keys(S.done).length / STAGES.length);
    const nextId = firstOpen();
    const el = card(`<div class="card-head"><p class="kicker">FIVE DREAM NIGHTS · TAP ANY NIGHT</p></div>
      <h2 class="big-title" style="font-size:clamp(2.2rem,6vw,3.6rem)">DREAM MAP 🌙</h2>
      <div class="dreammap">${STAGES.map((s, i) => {
        const N = C.NIGHTS.find(n => n.id === s.id);
        return `<button class="dnode ${S.done[s.id] ? 'done' : ''} ${s.id === nextId ? 'next' : ''}" data-id="${s.id}" style="--c:${N ? N.color : '#FFD23F'}">
          <span class="dicon">${S.done[s.id] ? '✓' : s.icon}</span><b>${s.name}</b><small>${N ? N.name : s.id === 'boss' ? 'Final challenge' : 'Practice round'}</small>${S.best[s.id] ? `<em>${'★'.repeat(S.best[s.id])}</em>` : ''}</button>`;
      }).join('')}</div>
      <div class="actions"><button class="btn big pink" data-primary>${nextId === 'finish' ? 'Trophies 🏆' : (Object.keys(S.done).length ? 'Continue ▶' : 'Start Night 1 ▶')}</button></div>
      <h3 style="margin:22px 0 8px">Pattern Quest apps</h3>
      <div class="applinks">${APPS.map(a => a.here ? `<span class="applink here">${a.icon} App ${a.n}: ${a.name} (you are here)</span>` : a.live ? `<a class="applink" href="${a.href}">${a.icon} App ${a.n}: ${a.name}</a>` : `<span class="applink soon">${a.icon} App ${a.n}: ${a.name}${a.n === 1 ? '' : ' · soon'}</span>`).join('')}</div>`);
    $$('.dnode', el).forEach(b => b.onclick = () => { A.whoosh(); go(b.dataset.id); });
    $('[data-primary]', el).onclick = () => { A.whoosh(); go(nextId); };
    coach.say('Pick any night. The glowing one is next!', 'happy');
  }

  /* ================= A NIGHT (one lesson) ================= */
  async function night(i) {
    const N = C.NIGHTS[i], my = token;
    renderPath(N.id); tbStage.textContent = `Night ${i + 1} · ${N.name}`;
    const P = f => setProgress(f);
    P(0); await hookScreen(N, i, my); if (!alive(my)) return;
    P(.12); await buildScreen(N, i, my); if (!alive(my)) return;
    P(.4); await farScreen(N, i, my); if (!alive(my)) return;
    P(.52); await ruleScreen(N, i, my); if (!alive(my)) return;
    P(.62); await useScreen(N, i, my); if (!alive(my)) return;
    const qs = nightChecks(N);
    const res = [];
    for (let j = 0; j < qs.length; j++) {
      if (!alive(my)) return;
      P(.7 + .3 * j / qs.length);
      const dots = qs.map((_, k) => `<b class="${k < j ? (res[k].firstTry ? 'ok' : 'meh') : k === j ? 'cur' : ''}"></b>`).join('');
      res.push(await askQuestion(qs[j], { label: `NIGHT ${i + 1} · CHECK ${j + 1}/${qs.length}`, chip: 'easy', level: 'lesson', stage: N.id, dots }));
    }
    if (!alive(my)) return;
    P(1); markDone(N.id); addXP(30);
    nightDone(N, i);
  }
  function nightChecks(N) {
    const pool = C.TEMPLATES.filter(t => N.checks.includes(t.tag) && t.level !== 'hard');
    const hard = C.TEMPLATES.filter(t => N.checks.includes(t.tag) && t.level === 'hard');
    const pick = C.shuffle(pool).slice(0, 3);
    if (hard.length) pick.push(C.pick(hard));
    while (pick.length < 4) pick.push(C.pick(pool.length ? pool : C.TEMPLATES));
    return pick.map(t => Object.assign({ tag: t.tag, level: 'lesson' }, t.gen()));
  }

  const SW = N => N.fig === 'pascal' ? 'Row' : 'Stage';
  /* --- 1. Hook: curiosity question + a free guess (no right/wrong yet) --- */
  function hookScreen(N, i) {
    return new Promise(res => {
      const el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · ${esc(N.name.toUpperCase())}</p><span class="lvl-chip lvl-mix">Make a guess</span></div>
        <div class="night-hero" style="--c:${N.color}"><span>${N.icon}</span><h2 class="big-title" style="font-size:clamp(2.2rem,7vw,4rem)">${esc(N.name.toUpperCase())}</h2></div>
        <div class="qprompt"></div>
        <div class="qvis"></div>
        <div class="choices guess"></div>
        <div class="feedback"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Let's find out ▶</button></div>`);
      $('.qprompt', el).append(promptEl(N.hook.prompt));
      $('.qvis', el).append(renderVisual(N.fig === 'fib' || N.fig === 'pascal'
        ? (N.fig === 'pascal' ? { kind: 'fig', fig: 'pascal', stages: [4], single: true } : { kind: 'seq', nums: [1, 1, 2, 3, 5, 8, null], fib: true })
        : N.fig === 'square' ? { kind: 'text', big: '1 + 3 + 5 + … + 19 = ?' } : { kind: 'fig', fig: N.fig, stages: [1, 2, 3], far: N.hook.far }));
      N.hook.choices.forEach((c, k) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[k]}</span>${c}</button>`);
        b.onclick = () => {
          $$('.guess .choice', el).forEach(x => x.classList.remove('picked')); b.classList.add('picked');
          S.guesses[N.id] = c; save(); A.pop(); coach.mood('celebrate', 1000);
          const f = $('.feedback', el); f.className = 'feedback show hint'; f.textContent = `Your guess: ${c}. Hold on to it — by the end of tonight you will KNOW the answer.`;
          talk(f.textContent); $('[data-next]', el).hidden = false; reveal($('[data-next]', el));
        };
        $('.guess', el).append(b);
      });
      $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
    });
  }

  /* --- 2. Build lab: tap glowing ghost pieces, table fills, predict the last stage, spot the step --- */
  function buildScreen(N, i, my) {
    return new Promise(res => {
      const el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · BUILD IT</p><span class="lvl-chip lvl-easy">${SW(N)} <b data-stg>1</b> of ${N.max}</span></div>
        <div class="qprompt"></div>
        <div class="lab">
          <div class="canvas" aria-label="building area"></div>
          <div class="side">
            <div class="focal"><b data-focal>0</b><span>${esc(N.unit)}</span></div>
            <table class="gtable"><thead><tr><th>${SW(N)}</th><th>${esc(N.unit)}</th><th>Change</th></tr></thead><tbody></tbody></table>
          </div>
        </div>
        <div class="feedback"></div>
        <div class="inline-q" hidden></div>
        <div class="actions"><button class="btn white small" data-all hidden>✨ Place all</button><button class="btn big pink" data-grow hidden data-primary>GROW! 🌱</button><button class="btn big pink" data-next hidden data-primary>Continue ▶</button></div>`);
      $('.qprompt', el).append(promptEl(N.buildSay));
      const canvas = $('.canvas', el), tbody = $('tbody', el), focal = $('[data-focal]', el), fb = $('.feedback', el), iq = $('.inline-q', el);
      const growBtn = $('[data-grow]', el), allBtn = $('[data-all]', el), nextBtn = $('[data-next]', el);
      let st = 1, placed = new Set(), newKeys = [], predicted = false;

      const running = () => N.fig === 'fib' ? (placed.size ? N.val(st) : 0)
        : N.fig === 'pascal' ? [...placed].reduce((s, k) => { const [r, c] = k.split(',').map(Number); return s + C.binom(r, c); }, 0)
          : (st > 1 ? N.val(st - 1) : 0) + placed.size;
      function draw() {
        $('[data-stg]', el).textContent = st;
        canvas.innerHTML = figSVG(N.fig, st, { newSince: st - 1, ghost: true, cls: 'build' });
        const svg = $('svg', canvas);
        if (G) G.from(svg, { scale: .92, opacity: .4, duration: .35, ease: 'power2.out', transformOrigin: '50% 50%' });
        newKeys = $$('.pc.ghost', svg).map(g => g.dataset.k);
        placed = new Set(); focal.textContent = running();
        $$('.pc.ghost', svg).forEach(g => g.addEventListener('click', () => place(g)));
        allBtn.hidden = st === 1 || newKeys.length < 3;
      }
      function glow(keys) { keys.forEach(k => { const g = $(`.pc[data-k="${k}"]`, canvas); if (g) { g.classList.add('glow'); setTimeout(() => g.classList.remove('glow'), 900); } }); }
      function place(g) {
        const k = g.dataset.k; if (placed.has(k) || !g.classList.contains('ghost')) return;
        g.classList.remove('ghost'); g.classList.add('placed'); placed.add(k);
        if (N.fig === 'pascal') { const [r, c] = k.split(',').map(Number); glow([(r - 1) + ',' + (c - 1), (r - 1) + ',' + c]); }
        if (N.fig === 'fib') { glow(['f' + (st - 1), 'f' + (st - 2)]); }
        A.note(placed.size + st - 1, '16n'); focal.textContent = running(); bump(focal.parentElement);
        if (placed.size === newKeys.length) setTimeout(stageDone, 450);
      }
      allBtn.onclick = async () => {
        allBtn.hidden = true;
        for (const g of $$('.pc.ghost', canvas)) { if (!alive(my)) return; place(g); await sleep(110); }
      };
      function addRow(n) {
        const tr = h(`<tr><td>${n}</td><td><b>${N.val(n)}</b></td><td class="chg">${N.diff(n)}</td></tr>`);
        tbody.append(tr); if (G) G.from(tr, { x: 30, opacity: 0, duration: .35, ease: 'back.out(2)' });
      }
      function stageDone() {
        if (!alive(my)) return;
        allBtn.hidden = true; addRow(st); A.good(Math.min(st, 6)); coach.mood('celebrate', 1000);
        if (st === 1) { fb.className = 'feedback show good'; fb.textContent = `${SW(N)} 1 = ${N.val(1)} ${N.unit}. Tap GROW to build ${SW(N).toLowerCase()} 2!`; talk(fb.textContent); }
        else fb.className = 'feedback';
        if (st === N.max) {
          if (predicted) { fb.className = 'feedback show good'; fb.textContent = `✓ ${SW(N)} ${st} = ${N.val(st)}, just as you predicted!`; talk(fb.textContent); popFX('PREDICTED!'); }
          inlineChoice(iq, {
            prompt: N.step.prompt, options: N.step.choices, answer: N.step.answer, stageId: N.id, tag: 'step', fb,
            why: o => N.step.why[o],
            onRight: () => { fb.className = 'feedback show good'; fb.textContent = `Yes — ${N.step.answer}! You found how the pattern grows.`; talk(fb.textContent); nextBtn.hidden = false; reveal(nextBtn); }
          });
        } else if (st === N.max - 1) {
          const ans = N.val(N.max), last = N.val(st), d = last - N.val(st - 1);
          const opts = C.numChoices(ans, [last + d, last * 2, ans + 1, ans - 1]).slice(0, 4).map(c => c.value);
          if (!opts.includes(ans)) opts[0] = ans;
          inlineChoice(iq, {
            prompt: N.fig === 'pascal' ? `Predict before you build: what is the total of row ${N.max}?` : `Predict before you build: how many ${N.unit} in stage ${N.max}?`, options: opts.sort((a, b) => a - b), answer: ans, stageId: N.id, tag: N.checks[0], fb,
            why: () => N.predictWhy,
            onRight: () => { predicted = true; fb.className = 'feedback show good'; fb.textContent = 'Great prediction! Now GROW it to check.'; talk(fb.textContent); setTimeout(() => { iq.hidden = true; growBtn.hidden = false; reveal(growBtn); }, 900); }
          });
        } else { growBtn.hidden = false; reveal(growBtn); }
      }
      growBtn.onclick = () => { growBtn.hidden = true; iq.hidden = true; if (st < N.max - 1) fb.className = 'feedback'; A.whoosh(); st++; draw(); coach.say(st === 2 ? 'Only the glowing pieces are new!' : `Stage ${st}! Tap the new pieces.`, 'talk'); };
      nextBtn.onclick = () => { A.whoosh(); res(); };
      draw();
    });
  }

  /* --- 3. Climb far: predict stage 10, recover by climbing the ladder --- */
  function farScreen(N, i, my) {
    return new Promise(res => {
      const n = N.far.n;
      const el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · TOO BIG TO BUILD</p><span class="lvl-chip lvl-medium">Predict, then climb</span></div>
        <div class="qprompt"></div>
        <div class="ladder">${Array.from({ length: n }, (_, k) => `<div class="rung ${k < N.max ? 'known' : ''}" data-r="${k + 1}"><small>${SW(N)} ${k + 1}</small><b>${k < N.max ? N.val(k + 1) : '?'}</b><em>${k < N.max ? N.diff(k + 1) : ''}</em></div>`).join('')}</div>
        <div class="choices"></div>
        <div class="tools"><button class="btn small white" data-climb>🪜 Climb with me</button></div>
        <div class="feedback"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Continue ▶</button></div>`);
      $('.qprompt', el).append(promptEl(`${SW(N)} ${n} is too big to build! How many ${N.unit} will it have?`));
      const fb = $('.feedback', el), climb = $('[data-climb]', el);
      let top = N.max, tries = 0, solved = false; const whys = [];
      const fill = k => {
        const r = $(`.rung[data-r="${k}"]`, el); if (!r || r.classList.contains('known')) return;
        r.classList.add('known'); $('b', r).textContent = N.val(k); $('em', r).textContent = N.diff(k);
        if (G) G.from(r, { y: -16, scale: .8, duration: .35, ease: 'back.out(2.5)' });
        A.note(k, '16n');
      };
      climb.onclick = () => {
        if (top >= n) return; top++; fill(top); A.speak(String(N.val(top)), { rate: 1.05 });
        if (top >= n) { climb.disabled = true; if (!solved) coach.say(`Stage ${n} is ${N.val(n)}. Tap it!`, 'talk'); }
      };
      N.far.choices.forEach((c, k) => {
        const b = h(`<button class="choice"><span class="letter">${LETTERS[k]}</span>${c}</button>`);
        b.onclick = async () => {
          if (solved || b.classList.contains('nope')) return; tries++;
          if (c === N.far.answer) {
            solved = true; b.classList.add('right'); A.good(++streak); popFX(); coach.mood('celebrate', 1800);
            for (let k2 = top + 1; k2 <= n; k2++) { if (!alive(my)) return; fill(k2); await sleep(160); }
            top = n; climb.disabled = true;
            fb.className = 'feedback show good'; fb.textContent = `${SW(N)} ${n} = ${N.far.answer} ${N.unit}. ${tries === 1 ? 'Straight to the top!' : 'You climbed your way there!'}`;
            talk(fb.textContent); addXP(tries === 1 ? 15 : 8);
            logAttempt({ stage: N.id, level: 'lesson', tag: N.checks[0], prompt: `Predict stage ${n} (${N.name})`, answer: String(N.far.answer), given: [], firstTry: tries === 1, tries, hints: top > N.max ? 1 : 0, solution: false, ms: 0, steps: [fb.textContent], whys });
            $('[data-next]', el).hidden = false; reveal($('[data-next]', el));
          } else {
            b.classList.add('nope'); streak = 0; A.oops(); coach.mood('encourage', 2200);
            const w = `Interesting! Let's investigate: climb the ladder one stage at a time and watch the Change.`; whys.push(`far: guessed ${c} for stage ${n}`);
            fb.className = 'feedback show try'; fb.textContent = '🤔 ' + w; talk(w); climb.classList.replace('white', 'pink'); reveal(climb);
          }
        };
        $('.choices', el).append(b);
      });
      $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
    });
  }

  /* --- 4. Name the rule: step reveal + an animated visual proof --- */
  function ruleScreen(N, i, my) {
    return new Promise(res => {
      const el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · NAME THE RULE</p><span class="lvl-chip lvl-medium">Why it works</span></div>
        <h2 class="big-title" style="font-size:clamp(2rem,6vw,3.4rem);text-align:center">${esc(N.rule.title)}</h2>
        <div class="proof" aria-label="visual proof"></div>
        <div class="tools"><button class="btn small white" data-replay>▶ Replay the picture</button></div>
        <div class="steps" data-rs></div>
        <div class="actions"><button class="btn big blue" data-step data-primary>Show step 1 ▶</button><button class="btn big pink" data-next hidden>Use it ▶</button></div>`);
      const proofEl = $('.proof', el);
      const play = () => proof(N, proofEl, my);
      play(); $('[data-replay]', el).onclick = () => { A.click(); play(); };
      let k = 0; const box = $('[data-rs]', el), btn = $('[data-step]', el);
      btn.onclick = () => {
        const st = h(`<div class="step rule" style="text-align:left;background:${['#fff', '#FFF4CC', '#DFF9EA', '#FFE8F0'][k]}"><b class="n">${k + 1}</b><span>${N.rule.steps[k]}</span></div>`);
        box.append(st); if (G) G.from(st, { x: -40, opacity: 0, duration: .4, ease: 'back.out(2)' }); reveal(btn);
        A.note(k * 2 + 1); talk(N.rule.say[k]); k++;
        if (k >= N.rule.steps.length) { btn.hidden = true; $('[data-next]', el).hidden = false; reveal($('[data-next]', el)); popFX('RULE!'); coach.mood('celebrate', 1500); }
        else btn.textContent = `Show step ${k + 1} ▶`;
      };
      $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
      coach.say('You discovered it. Now let us give it a name!', 'talk', false);
    });
  }
  async function proof(N, el, my) {
    const lab = t => `<p class="proof-cap">${t}</p>`;
    if (N.fig === 'sqRow') {
      el.innerHTML = figSVG('sqRow', 5, { maxH: 140 }) + lab('<b class="c0">1</b> + <b class="c1">3</b> + <b>3</b> + <b class="c1">3</b> + <b>3</b> + <b class="c1">3</b> = 16');
      const cols = ['#FF4F8B', '#FFD23F', '#3DA5FF'];
      for (let g = 0; g <= 5; g++) {
        if (!el.isConnected) return;
        $$(`.pc[data-g="${g}"]`, el).forEach(p => { const w = $('.wood', p); if (w) w.setAttribute('stroke', g === 0 ? cols[0] : cols[1 + g % 2]); if (G) G.from(p, { scale: 1.6, transformOrigin: '50% 50%', duration: .3 }); });
        A.note(g + 1); await sleep(420);
      }
    } else if (N.fig === 'stairs') {
      const n = 4, U = C.U;
      const a = C.FIG.stairs(n, { mono: '#3DA5FF' }).parts.map(p => p.s).join('');
      const b = C.FIG.stairs(n, { mono: '#FF8A3D' }).parts.map(p => p.s).join('');
      el.innerHTML = `<svg class="fig" viewBox="-10 ${-U - 10} ${n * U + 20} ${(n + 1) * U + 20}" style="max-height:230px" aria-hidden="true"><g>${a}</g><g class="flip" transform="rotate(180 ${n * U / 2} ${(n - 1) * U / 2})"><g class="mover">${b}</g></g></svg>` + lab('Two staircases = a <b>4 × 5</b> rectangle = 20 → one staircase = <b>20 ÷ 2 = 10</b>');
      if (G) { G.from($('.mover', el), { x: -160, y: -60, opacity: 0, duration: 1.2, ease: 'back.out(1.4)', delay: .3 }); }
      A.whoosh(); await sleep(900); A.good(3);
    } else if (N.fig === 'square') {
      el.innerHTML = figSVG('square', 5, { maxH: 220 }) + lab('<b>1 + 3 + 5 + 7 + 9 = 25 = 5 × 5</b>');
      $$('.pc', el).forEach(p => p.style.opacity = 0);
      for (let g = 1; g <= 5; g++) {
        if (!el.isConnected) return;
        $$(`.pc[data-g="${g}"]`, el).forEach(p => { p.style.opacity = 1; if (G) G.from(p, { scale: 0, transformOrigin: '50% 50%', duration: .3, ease: 'back.out(2)' }); });
        A.note(g * 2); await sleep(520);
      }
    } else if (N.fig === 'fib') {
      el.innerHTML = figSVG('fib', 7, { maxH: 240 }) + lab('Each new square = the last two sides added: 5 + 8 = <b>13</b>');
      const arcs = $$('.arc', el); arcs.forEach(a => { const L = a.getTotalLength ? a.getTotalLength() : 100; a.style.strokeDasharray = L; a.style.strokeDashoffset = L; a.setAttribute('stroke', '#1B1B2F'); a.style.strokeWidth = '5px'; });
      for (const [j, a] of arcs.entries()) { if (!el.isConnected) return; a.style.transition = 'stroke-dashoffset .45s linear'; a.style.strokeDashoffset = 0; A.note(j + 1); await sleep(460); }
    } else if (N.fig === 'pascal') {
      el.innerHTML = `<div class="fig-one">${figSVG('pascal', 6, { maxH: 240 })}<div class="row-totals">${[1, 2, 4, 8, 16, 32].map((t, r) => `<span>row ${r + 1} → <b>${t}</b>${r ? ' <i>×2</i>' : ''}</span>`).join('')}</div></div>` + lab('Every number is used twice below, so each row total <b>doubles</b>.');
      const rows = $$('.row-totals span', el); rows.forEach(r => r.style.opacity = .15);
      for (let r = 0; r < 6; r++) { if (!el.isConnected) return; rows[r].style.opacity = 1; bump(rows[r]); A.note(r * 2); await sleep(420); }
      ['2,2', '3,2', '4,2', '5,2'].forEach(k => { const g = $(`.pc[data-k="${k}"]`, el); if (g) g.classList.add('hlc'); });
    }
  }

  /* --- 5. Use it: return to the hook question with a two-step (method, then number) --- */
  function useScreen(N, i) {
    return new Promise(async res => {
      const g = S.guesses[N.id];
      const el = card(`<div class="card-head"><p class="kicker">NIGHT ${i + 1} · USE THE RULE</p><span class="lvl-chip lvl-medium">Step by step</span></div>
        <div class="step" style="margin-bottom:10px"><b class="n">?</b><span>${esc(N.hook.prompt.replace(/ Make a wild guess!| Guess the total!/, ''))}${g != null ? ` <span class="tag" style="margin-left:6px">your guess: ${esc(g)}</span>` : ''}</span></div>
        <div class="step" style="margin:12px 0 6px"><b class="n">1</b><span>${esc(N.use.q1)}</span></div><div class="iq1"></div>
        <div class="step" data-s2 hidden style="margin:14px 0 6px"><b class="n">2</b><span>${esc(N.use.q2)}</span></div><div class="iq2" hidden></div>
        <div class="feedback"></div>
        <div class="actions"><button class="btn big pink" data-next hidden data-primary>Night ${i + 1} checks ▶</button></div>`);
      const fb = $('.feedback', el);
      await inlineChoice($('.iq1', el), { prompt: 'Pick one:', options: N.use.o1, answer: N.use.a1, stageId: N.id, tag: N.checks[0], fb, why: () => N.predictWhy });
      fb.className = 'feedback';
      $('[data-s2]', el).hidden = false;
      await inlineChoice($('.iq2', el), { prompt: 'Now the number:', options: N.use.o2, answer: N.use.a2, stageId: N.id, tag: N.checks[0], fb, why: () => 'Work it out from step 1, one part at a time.' });
      const right = g === N.hook.answer;
      fb.className = 'feedback show good';
      fb.innerHTML = `${esc(N.use.explain)}<br><b>${right ? `Your guess ${g} was RIGHT! 🎯` : g != null ? `You guessed ${g}. Now you know: ${N.hook.answer}!` : `Answer: ${N.hook.answer}.`}</b>`;
      talk(fb.textContent); if (right) { confetti(80); popFX('BULLSEYE!'); }
      $('[data-next]', el).hidden = false; reveal($('[data-next]', el));
      $('[data-next]', el).onclick = () => { A.whoosh(); res(); };
    });
  }

  function nightDone(N, i) {
    const nxt = nextStage(N.id);
    A.win(); confetti(); popFX('NIGHT ' + (i + 1) + ' DONE!');
    const el = card(`<div class="center"><p class="kicker">NIGHT ${i + 1} COMPLETE · +30 ⭐</p><h2 class="big-title">${esc(N.name.toUpperCase())} ✓</h2>
      <div style="max-width:200px;margin:0 auto">${sproutSVG()}</div>
      <p class="prompt" style="text-align:center">Sprout grew a new leaf! 🌱 <br><span style="font-size:.8em;color:var(--muted)">${esc(N.real)}</span></p>
      <div class="actions"><button class="btn big pink" data-primary>${nxt.startsWith('n') ? 'Next: Night ' + (i + 2) + ' ▶' : 'Next: Easy round ▶'}</button><button class="btn white" data-map>Dream map 🌙</button></div></div>`);
    const m = $('.stage .mascot'); paintGrowth(m); m.setAttribute('class', 'mascot mood-celebrate');
    const leaf = $$('.m-leaf', m)[i]; if (leaf && G) G.from(leaf, { scale: 0, duration: .8, ease: 'back.out(3)', delay: .4 });
    coach.say(`Night ${i + 1} done! Look, I grew a leaf!`, 'celebrate');
    $('[data-primary]', el).onclick = () => go(nxt);
    $('[data-map]', el).onclick = () => go('map');
  }

  /* ================= PRACTICE ROUNDS ================= */
  const LVL = { easy: 'EASY', medium: 'MEDIUM', hard: 'HARD', boss: 'BOSS', mix: 'MASTERY MIX', review: 'FIX-IT REVIEW' };
  function weakTags() { return Object.entries(S.tags).filter(([, t]) => t.total && (t.total - t.first) / t.total >= .34).sort((a, b) => (b[1].total - b[1].first) / b[1].total - (a[1].total - a[1].first) / a[1].total).map(([k]) => k); }
  function makeRound(level) {
    if (level === 'boss') return C.shuffle(C.BOSS).slice(0, 6).map(f => Object.assign({ level: 'boss' }, f()));
    let pool = level === 'mix' ? C.TEMPLATES : level === 'review' ? C.TEMPLATES.filter(t => weakTags().includes(t.tag)) : C.TEMPLATES.filter(t => t.level === level);
    if (!pool.length) pool = C.TEMPLATES;
    const n = 8, out = []; let bag = [];
    while (out.length < n) { if (!bag.length) bag = C.shuffle(pool); out.push(bag.pop()); }
    return out.map(t => Object.assign({ tag: t.tag, level: t.level, title: t.title }, t.gen()));
  }
  async function practice(level) {
    renderPath(level); tbStage.textContent = LVL[level] + ' round';
    const qs = makeRound(level), my = token, res = [];
    let jamDue = false;
    if (level === 'boss') { await bossIntro(); if (!alive(my)) return; }
    for (let i = 0; i < qs.length; i++) {
      if (!alive(my)) return;
      setProgress(i / qs.length);
      const dots = qs.map((_, j) => `<b class="${j < i ? (res[j].firstTry ? 'ok' : 'meh') : j === i ? 'cur' : ''}"></b>`).join('');
      const r = await askQuestion(qs[i], { label: `${LVL[level]} · ${i + 1}/${qs.length}${qs[i].title ? ' · ' + qs[i].title : ''}`, chip: level, level, stage: level, dots });
      res.push(r);
      if (streak > 0 && streak % 5 === 0) jamDue = true;
      if (jamDue && alive(my)) { jamDue = false; await jam(); }
    }
    if (!alive(my)) return;
    setProgress(1);
    const first = res.filter(r => r.firstTry).length, starsN = first >= qs.length - 1 ? 3 : first >= qs.length / 2 ? 2 : 1;
    S.best[level] = Math.max(S.best[level] || 0, starsN);
    if (STAGES.some(s => s.id === level)) markDone(level);
    save();
    if (level === 'boss') return go('finish');
    const nxt = ['easy', 'medium', 'hard'].includes(level) ? nextStage(level) : null;
    A.win(); confetti(); popFX(starsN === 3 ? 'LEVEL UP!' : 'ROUND DONE!');
    const el = card(`<div class="center"><p class="kicker">${LVL[level]} ROUND COMPLETE</p>
      <div class="stars" aria-label="${starsN} stars">${'⭐'.repeat(starsN)}${'☆'.repeat(3 - starsN)}</div>
      <div class="stat-grid"><div class="stat"><b>${first}/${qs.length}</b>first try</div><div class="stat"><b>${res.reduce((s, r) => s + r.hints, 0)}</b>hints used</div><div class="stat"><b>${S.xp}</b>total ⭐</div></div>
      <p class="prompt" style="text-align:center">${starsN === 3 ? 'Super sharp! Ready for the next level.' : 'Every mistake taught your brain something. Replay for new numbers, or push on!'}</p>
      <div class="actions">${nxt ? `<button class="btn big pink" data-primary data-n>${nxt === 'finish' ? 'Finish ▶' : 'Next: ' + LVL[nxt] + ' ▶'}</button>` : ''}
        <button class="btn ${nxt ? 'white' : 'big pink'}" data-again ${nxt ? '' : 'data-primary'}>🔁 New ${LVL[level]} round</button>
        ${nxt ? '' : '<button class="btn white" data-fin>Back to trophies 🏆</button>'}</div></div>`);
    coach.say(starsN === 3 ? 'Three stars! Level up!' : 'Round done! Want new numbers or the next level?', 'celebrate');
    const n = $('[data-n]', el); if (n) n.onclick = () => go(nxt);
    $('[data-again]', el).onclick = () => go(level);
    const f = $('[data-fin]', el); if (f) f.onclick = () => go('finish');
  }
  function bossIntro() {
    return new Promise(res => {
      const el = card(`<div class="center"><div style="font-size:5rem">👑</div><p class="kicker">FINAL CHALLENGE</p><h2 class="big-title">BOSS BATTLE</h2>
        <p class="prompt" style="text-align:center">6 contest-style puzzles from all five nights. Double stars!</p>
        <div class="actions"><button class="btn big purple" data-primary>FIGHT! ⚔️</button></div></div>`);
      coach.say('Boss battle! Double stars for every win.', 'dance');
      $('[data-primary]', el).onclick = () => { A.win(); res(); };
    });
  }
  function jam() {
    return new Promise(res => {
      const m = $('#jamModal'); m.classList.add('open'); popFX('JAM BREAK!'); coach.mood('dance');
      const pads = $('.jam', m); pads.innerHTML = '';
      C.PAL.forEach((c, i) => {
        const b = h(`<button style="background:${c}" aria-label="jam pad ${i + 1}">♪</button>`);
        b.onpointerdown = () => { A.note(i + 2, '8n'); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 200 }); };
        pads.append(b);
      });
      $('[data-core]', m).onclick = async () => { for (const v of [1, 1, 2, 3, 5, 8, 13]) { A.note(v % 11); await sleep(200); } };
      $('[data-close]', m).onclick = () => { m.classList.remove('open'); coach.mood('happy'); res(); };
      $('[data-close]', m).focus();
    });
  }

  /* ================= FINISH ================= */
  function finish() {
    renderPath(); tbStage.textContent = 'Trophies'; setProgress(1);
    const real = S.log.filter(l => l.level !== 'warm'), first = real.filter(l => l.firstTry).length;
    const weak = weakTags();
    const el = card(`<div class="center"><p class="kicker">APP 2 COMPLETE</p><h2 class="big-title">GROWTH MASTER! 🏆</h2>
      <div style="max-width:220px;margin:0 auto">${sproutSVG()}</div>
      <div class="stat-grid"><div class="stat"><b>${S.xp}</b>stars earned</div><div class="stat"><b>${first}/${real.length}</b>first-try answers</div><div class="stat"><b>🔥 ${S.streak.count}</b>day streak</div>
        <div class="stat"><b>${['easy', 'medium', 'hard', 'boss'].map(l => S.best[l] || 0).reduce((a, b) => a + b, 0)}/12</b>level stars</div></div>
      <p class="prompt" style="text-align:center">Steps, staircases, squares, rabbits and pyramids — you can predict stage 50 of any of them.</p>
      <div class="actions">
        <button class="btn big pink" data-primary data-mix>Mastery Mix ▶</button>
        ${weak.length ? '<button class="btn big" data-review>🛠️ Fix-it Review</button>' : ''}
        <a class="btn blue" href="https://learnfun.in" target="_blank" rel="noopener">More at LearnFun ▶</a>
      </div>
      <p style="margin-top:14px;color:var(--muted)">Mastery Mix gives endless new rounds from every level. Fix-it Review brings back the ones that were tricky.</p></div>`);
    const big = $('.stage .mascot'); paintGrowth(big); big.setAttribute('class', 'mascot mood-dance');
    A.win(); confetti(200); popFX('CHAMPION!');
    coach.say('You beat the Boss! Look at my flower!', 'celebrate');
    $('[data-mix]', el).onclick = () => go('mix');
    const rv = $('[data-review]', el); if (rv) rv.onclick = () => go('review');
  }

  /* ================= TEACHER VIEW ================= */
  const teacher = $('#teacher');
  function openTeacher(tab = 'overview') {
    teacher.classList.add('open'); A.stopSpeak();
    $$('.tabs button', teacher).forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const body = $('.wrap', teacher);
    const L = S.log, real = L.filter(l => l.level !== 'warm');
    const fmt = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' min' : (m / 60).toFixed(1) + ' h'; };
    if (tab === 'overview') {
      const first = real.filter(l => l.firstTry).length, hints = real.reduce((s, l) => s + (l.hints || 0), 0), sols = real.filter(l => l.solution).length;
      const rows = Object.entries(S.tags).map(([k, t]) => {
        const acc = t.total ? Math.round(t.first / t.total * 100) : 0;
        const status = t.total >= 3 && acc >= 80 ? '<span class="ok">✔ Mastered</span>' : acc < 60 ? '<span class="no">⚠ Needs revision</span>' : 'Practising';
        return `<tr><td>${esc(C.TAGS[k] || k)}</td><td>${t.total}</td><td>${acc}%</td><td>${t.wrong}</td><td>${t.hints}</td><td>${status}</td></tr>`;
      }).join('');
      const mist = Object.entries(S.mistakes).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([m, c]) => `<li><b>${c}×</b> ${esc(m)}</li>`).join('');
      const guesses = C.NIGHTS.map((n, i) => `<tr><td>Night ${i + 1}: ${esc(n.name)}</td><td>${esc(n.hook.prompt.replace(/ Make a wild guess!| Guess the total!/, ''))}</td><td>${S.guesses[n.id] != null ? esc(S.guesses[n.id]) : '—'}</td><td>${n.hook.answer}</td><td>${S.guesses[n.id] == null ? '—' : S.guesses[n.id] === n.hook.answer ? '<span class="ok">✔ exact</span>' : 'estimate'}</td></tr>`).join('');
      body.innerHTML = `<h2>Progress overview</h2>
        <div class="cards"><div><b>${real.length}</b>questions attempted</div><div><b>${real.length ? Math.round(first / real.length * 100) : 0}%</b>correct first try</div><div><b>${hints}</b>hints used</div><div><b>${sols}</b>worked solutions opened</div><div><b>${fmt(S.timeMs)}</b>time in app</div><div><b>${S.xp}</b>stars (XP)</div></div>
        <h3>Stages</h3><p>${STAGES.map(s => `<span class="pill">${S.done[s.id] ? '✔' : '○'} ${s.name}${S.best[s.id] ? ' ' + '★'.repeat(S.best[s.id]) : ''}</span>`).join(' ')} <span class="pill">${S.warmDone ? '✔' : '○'} Warm-up</span></p>
        <h3>Concepts</h3><table><tr><th>Concept</th><th>Attempts</th><th>First-try</th><th>Wrong tries</th><th>Hints</th><th>Status</th></tr>${rows || '<tr><td colspan="6">No attempts yet.</td></tr>'}</table>
        <h3 style="margin-top:16px">Opening guesses (estimation before the lesson)</h3><table><tr><th>Night</th><th>Hook question</th><th>Student guess</th><th>Answer</th><th></th></tr>${guesses}</table>
        <h3 style="margin-top:16px">Common mistakes & misconceptions</h3><ul>${mist || '<li>None recorded yet.</li>'}</ul>
        <h3>Recommendation</h3><p>${weakTags().length ? 'Revise: ' + weakTags().map(t => esc(C.TAGS[t] || t)).join(', ') + '. Use the Fix-it Review round, then a Mastery Mix.' : 'On track. Continue to the next level or play Mastery Mix for spaced practice.'}</p>`;
    } else if (tab === 'attempts') {
      body.innerHTML = `<h2>Every attempt (newest first)</h2><table><tr><th>When</th><th>Stage</th><th>Question</th><th>Correct answer</th><th>Student tries</th><th>Result</th><th>Hints / solution</th><th>Time</th><th>Working</th></tr>
        ${L.slice().reverse().map(l => `<tr><td>${new Date(l.when).toLocaleString()}</td><td>${esc(l.stage)}<br><span class="pill">${esc(l.level)}</span></td><td>${esc(l.prompt)}</td><td>${esc(l.answer)}</td><td>${esc((l.given || []).join(' → ') || '—')}</td>
        <td class="${l.firstTry ? 'ok' : 'no'}">${l.firstTry ? '✔ first try' : '✘ ' + l.tries + ' tries'}</td><td>${l.hints || 0}${l.solution ? ' / solution viewed' : ''}</td><td>${l.ms ? Math.round(l.ms / 1000) + ' s' : '—'}</td><td>${(l.steps || []).map(esc).join('<br>')}${(l.whys || []).length ? '<br><i>Feedback given: ' + l.whys.map(esc).join(' | ') + '</i>' : ''}</td></tr>`).join('') || '<tr><td colspan="9">No attempts yet.</td></tr>'}</table>`;
    } else {
      const lessons = C.NIGHTS.map((n, i) => `<div class="sol"><h4>Night ${i + 1}: ${esc(n.name)} <span class="pill">${esc(n.rule.title)}</span></h4>
        <p><b>Hook:</b> ${esc(n.hook.prompt)} <b>Answer:</b> ${n.hook.answer}</p>
        <p><b>Build:</b> stages 1–${n.max} → ${Array.from({ length: n.max }, (_, k) => n.val(k + 1)).join(', ')}. Predict stage ${n.max}; then "${esc(n.step.prompt)}" → <b>${esc(n.step.answer)}</b>.</p>
        <p><b>Too big to build:</b> stage ${n.far.n} = <b>${n.far.answer}</b>.</p>
        <ol>${n.rule.steps.map(s => `<li>${s}</li>`).join('')}</ol>
        <p><b>Use it:</b> ${esc(n.use.q1)} → ${esc(n.use.a1)}; ${esc(n.use.q2)} → ${n.use.a2}. ${esc(n.use.explain)}</p></div>`).join('');
      const ex = C.TEMPLATES.map(t => { const q = t.gen(); const ans = q.choices.find(c => c.value === q.answer).label; return `<div class="sol"><h4>${esc(t.title)} <span class="pill">${t.level}</span><span class="pill">${esc(C.TAGS[t.tag])}</span></h4><p><b>Example:</b> ${esc(q.prompt)}<br><b>Answer:</b> ${esc(ans)}</p><ol>${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p><b>Hints given to student:</b> ${q.hints.map(esc).join(' → ')}</p></div>`; }).join('');
      const boss = C.BOSS.map((f, i) => { const q = f(); const ans = q.choices.find(c => c.value === q.answer).label; return `<div class="sol"><h4>Boss ${i + 1} <span class="pill">${esc(C.TAGS[q.tag])}</span></h4><p>${esc(q.prompt)}<br><b>Choices:</b> ${q.choices.map(c => esc(c.label)).join(' · ')}<br><b>Answer:</b> ${esc(ans)}</p><ol>${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>`; }).join('');
      body.innerHTML = `<h2>Solutions & teaching notes</h2>
        <p><b>Big idea:</b> a growing pattern changes by a rule from stage to stage. Linear patterns add the same step (count = step × n + start). Other patterns grow faster: the step itself grows (triangle and square numbers), each term adds the last two (Fibonacci), or each row doubles (Pascal's triangle).</p>
        <p><b>Reading link:</b> the five nights follow the number ideas a child meets in Hans Magnus Enzensberger's <i>The Number Devil</i> — triangle numbers, square numbers built from odd numbers, Fibonacci's rabbit numbers and the number triangle (Pascal's triangle). The characters and wording here are original to LearnFun; read the book alongside for the story.</p>
        <p><b>Lesson sequence per night:</b> Guess (estimation hook) → Build (tap the new pieces; the table fills) → Predict the last stage before building it → Spot the step → Too big to build (predict stage 10, climb the ladder to recover) → Name the rule with an animated visual proof → Use the rule on the hook question (method, then number) → 4 checks.</p>
        <button class="btn small" onclick="window.print()">🖨️ Print</button>
        <h3>The five nights</h3>${lessons}
        <h3>Question types (${C.TEMPLATES.length}) — new numbers every round</h3>${ex}<h3>Boss bank (${C.BOSS.length})</h3>${boss}`;
    }
  }
  $$('.tabs button', teacher).forEach(b => b.onclick = () => openTeacher(b.dataset.tab));
  $('[data-tclose]', teacher).onclick = () => { teacher.classList.remove('open'); if (location.hash === '#teacher') history.replaceState(null, '', location.pathname); };
  $('[data-treset]', teacher).onclick = () => { if (confirm('Reset ALL student progress for App 2? This cannot be undone.')) { localStorage.removeItem(KEY); S = fresh(); save(); updateStats(); coach.grow(); openTeacher('overview'); } };

  /* ================= router ================= */
  const SCREENS = {
    splash, warm, map, finish,
    n1: () => night(0), n2: () => night(1), n3: () => night(2), n4: () => night(3), n5: () => night(4),
    easy: () => practice('easy'), medium: () => practice('medium'), hard: () => practice('hard'), boss: () => practice('boss'), mix: () => practice('mix'), review: () => practice('review')
  };
  function go(id) {
    token++; A.stopSpeak(); coach.stopTalk(); closeMenu();
    (SCREENS[id] || splash)();
  }

  /* ================= top bar + menu ================= */
  const menu = $('#menu');
  function closeMenu() { menu.classList.remove('open'); $('#btnMenu').setAttribute('aria-expanded', 'false'); }
  $('#btnMenu').onclick = () => { const o = !menu.classList.contains('open'); menu.classList.toggle('open', o); $('#btnMenu').setAttribute('aria-expanded', String(o)); A.click(); };
  document.addEventListener('click', e => { if (menu.classList.contains('open') && !menu.contains(e.target) && e.target !== $('#btnMenu')) closeMenu(); });
  const sw = (id, get, set) => { const b = $(id); const paint = () => b.setAttribute('aria-checked', String(get())); paint(); b.onclick = () => { set(!get()); paint(); syncMusic(); }; };
  sw('#swSfx', () => A.state.sfx, v => A.setSfx(v));
  sw('#swVoice', () => A.state.voice, v => A.setVoice(v));
  sw('#swFocus', () => document.body.classList.contains('focus'), v => document.body.classList.toggle('focus', v));
  $('#vol').value = A.state.vol; $('#vol').oninput = e => A.setVol(+e.target.value);
  function syncMusic() { $('#btnMusic').setAttribute('aria-pressed', String(A.state.music)); $('#btnMusic .eq').classList.toggle('off', !A.state.music); }
  $('#btnMusic').onclick = async () => { await A.start(); A.setMusic(!A.state.music); syncMusic(); };
  $('#mMap').onclick = () => go('map');
  $('#mHome').onclick = () => go('splash');
  $('#mTeacher').onclick = () => { closeMenu(); openTeacher(); };
  syncMusic();
  document.addEventListener('pointerdown', () => A.start(), { once: true });
  // keyboard: 1–5 / A–E answer, Enter = primary action
  document.addEventListener('keydown', e => {
    if (teacher.classList.contains('open') || e.target.matches('input,textarea')) return;
    const k = e.key.toUpperCase(), idx = '12345'.indexOf(k) >= 0 ? '12345'.indexOf(k) : 'ABCDE'.indexOf(k);
    if (idx >= 0 && k.length === 1) { const groups = $$('.stage .choices:not([hidden])').filter(g => g.offsetParent); const g = groups.pop(); if (g) { const all = $$('.choice', g); const b = all[idx]; if (b && !b.disabled && !b.classList.contains('nope')) b.click(); } }
    if (e.key === 'Enter' && e.target === document.body) { const p = $$('.stage [data-primary]').filter(b => !b.hidden && !b.disabled).pop(); if (p) p.click(); }
    if (e.key === 'Escape') { closeMenu(); if ($('#jamModal').classList.contains('open')) $('#jamModal [data-close]').click(); }
  });

  window.PQApp = { go, state: () => S };
  coach.init(); updateStats();
  if (location.hash === '#teacher') openTeacher();
  go('splash');
})();
