/* Pattern Quest · App 2 — Growing Patterns (five "Dream Nights")
   Content: figure builders (SVG), the five night lessons, question generators (easy / medium / hard) and the Boss bank.
   Every question carries: prompt, visual, choices, answer, hints[], steps[] (worked solution), why(v) (misconception feedback), tag. */
(function () {
  const U = 34, INK = '#1B1B2F', WOOD = '#F2C27B';
  const PAL = ['#FF4F8B', '#FFD23F', '#3DA5FF', '#2ED47A', '#8A5CFF', '#FF8A3D'];

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ord = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const uniq = a => [...new Set(a)];
  const r1 = x => Math.round(x * 10) / 10;
  const tri = n => n * (n + 1) / 2;
  const fibLike = (a, b, n) => { const f = [a, b]; while (f.length < n) f.push(f[f.length - 1] + f[f.length - 2]); return f.slice(0, n); };
  const F = n => fibLike(1, 1, n)[n - 1];
  const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };

  function numChoices(ans, extra = []) {
    const set = new Set([ans]);
    extra.forEach(x => { if (Number.isFinite(x) && x >= 0 && set.size < 5) set.add(x); });
    let d = 1; while (set.size < 5) { if (ans + d >= 0) set.add(ans + d); if (set.size < 5 && ans - d >= 0) set.add(ans - d); d++; }
    return [...set].sort((a, b) => a - b).map(v => ({ value: v, label: String(v) }));
  }
  const textChoices = (list, ans) => ({ choices: list.map(v => ({ value: v, label: v })), answer: ans });

  /* ======================= FIGURE BUILDERS =======================
     FIG[name](n, opt) → { w, h, parts:[{ k (stable key), g (group), s (svg) }] }.
     Keys stay the same from stage to stage, so "new pieces" = keys in stage n that are not in stage n-1. */
  function stick(x1, y1, x2, y2, k, g = 0) {
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, p = 4;
    const a = [r1(x1 + ux * p), r1(y1 + uy * p)], b = [r1(x2 - ux * p), r1(y2 - uy * p)];
    const ln = (st, w, extra = '') => `<line ${extra} x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${st}" stroke-width="${w}" stroke-linecap="round"/>`;
    return { k, g, s: `<g class="pc stick" data-k="${k}" data-g="${g}">${ln('transparent', 26, 'class="hit"')}${ln(INK, 10)}${ln(WOOD, 5, 'class="wood"')}<circle cx="${b[0]}" cy="${b[1]}" r="5.5" fill="#FF4F5E" stroke="${INK}" stroke-width="2.5"/></g>` };
  }
  function tile(x, y, s, fill, k, g = 0, label = '', extraCls = '') {
    const fs = Math.max(11, s * 0.42);
    return {
      k, g, s: `<g class="pc tile ${extraCls}" data-k="${k}" data-g="${g}"><rect class="shadow" x="${r1(x + 3)}" y="${r1(y + 3)}" width="${r1(s - 2)}" height="${r1(s - 2)}" rx="6" fill="${INK}"/>` +
        `<rect class="face" x="${r1(x + 1)}" y="${r1(y + 1)}" width="${r1(s - 2)}" height="${r1(s - 2)}" rx="6" fill="${fill}" stroke="${INK}" stroke-width="3" vector-effect="non-scaling-stroke"/>` +
        (label !== '' ? `<text x="${r1(x + s / 2)}" y="${r1(y + s / 2 + fs * 0.36)}" text-anchor="middle" font-size="${r1(fs)}" font-family="Baloo 2,sans-serif" font-weight="800" fill="${INK}">${label}</text>` : '') + `</g>`
    };
  }
  const FIG = {
    sqRow(n) {
      const p = [stick(0, U, 0, 0, 'v0', 0)];
      for (let i = 0; i < n; i++) { const x = i * U; p.push(stick(x, 0, x + U, 0, 't' + i, i + 1), stick(x, U, x + U, U, 'b' + i, i + 1), stick(x + U, U, x + U, 0, 'v' + (i + 1), i + 1)); }
      return { w: n * U, h: U, parts: p };
    },
    triRow(n) {
      const H = U * 0.87, B = j => [j * U, H], T = j => [j * U + U / 2, 0], p = [];
      for (let i = 0; i < n; i++) {
        if (i % 2 === 0) { const j = i / 2; if (i === 0) p.push(stick(...B(0), ...T(0), 's0', 0)); p.push(stick(...B(j), ...B(j + 1), 'bb' + j, i + 1), stick(...B(j + 1), ...T(j), 'u' + j, i + 1)); }
        else { const j = (i - 1) / 2; p.push(stick(...T(j), ...T(j + 1), 'tt' + j, i + 1), stick(...B(j + 1), ...T(j + 1), 'd' + j, i + 1)); }
      }
      return { w: (Math.floor(n / 2) + (n % 2 ? 1 : 0.5)) * U, h: H, parts: p };
    },
    houses(n) {
      const r = U * 0.6, p = [stick(0, r + U, 0, r, 'w0', 0)];
      for (let i = 0; i < n; i++) { const x = i * U; p.push(stick(x, r + U, x + U, r + U, 'f' + i, i + 1), stick(x + U, r + U, x + U, r, 'w' + (i + 1), i + 1), stick(x, r, x + U / 2, 0, 'rl' + i, i + 1), stick(x + U, r, x + U / 2, 0, 'rr' + i, i + 1)); }
      return { w: n * U, h: r + U, parts: p };
    },
    ladder(n) {
      const p = [stick(0, U, 0, 0, 'a0', 0), stick(0, 2 * U, 0, U, 'c0', 0)];
      for (let i = 0; i < n; i++) { const x = i * U; p.push(stick(x, 0, x + U, 0, 'h0-' + i, i + 1), stick(x, U, x + U, U, 'h1-' + i, i + 1), stick(x, 2 * U, x + U, 2 * U, 'h2-' + i, i + 1), stick(x + U, U, x + U, 0, 'a' + (i + 1), i + 1), stick(x + U, 2 * U, x + U, U, 'c' + (i + 1), i + 1)); }
      return { w: n * U, h: 2 * U, parts: p };
    },
    stairs(n, o = {}) {
      const p = [];
      for (let c = 0; c < n; c++) for (let r = 0; r <= c; r++) p.push(tile(c * U, (n - 1 - r) * U, U, o.mono || PAL[c % 6], c + ',' + r, c + 1));
      return { w: n * U, h: n * U, parts: p };
    },
    square(n) {
      const p = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const L = Math.max(r, c); p.push(tile(c * U, r * U, U, PAL[L % 6], r + ',' + c, L + 1)); }
      return { w: n * U, h: n * U, parts: p };
    },
    cross(n) {
      const p = [tile(n * U, n * U, U, '#FFD23F', '0,0', 0)];
      for (let d = 1; d <= n; d++) [[d, 0], [-d, 0], [0, d], [0, -d]].forEach(([x, y]) => p.push(tile((n + x) * U, (n + y) * U, U, PAL[2 + d % 3], x + ',' + y, d)));
      return { w: (2 * n + 1) * U, h: (2 * n + 1) * U, parts: p };
    },
    frame(n) { // n = side length
      const p = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (r === 0 || c === 0 || r === n - 1 || c === n - 1) p.push(tile(c * U * 0.7, r * U * 0.7, U * 0.7, '#3DA5FF', r + ',' + c, 0));
      return { w: n * U * 0.7, h: n * U * 0.7, parts: p };
    },
    tables(n) {
      const s = U, top = s * 0.9, x0 = s * 0.9, R = s * 0.28, p = [];
      const seat = (x, y, k, g) => ({ k, g, s: `<g class="pc seat" data-k="${k}" data-g="${g}"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R)}" fill="#FF4F8B" stroke="${INK}" stroke-width="3"/><circle cx="${r1(x - R * .3)}" cy="${r1(y - R * .25)}" r="2" fill="${INK}"/><circle cx="${r1(x + R * .3)}" cy="${r1(y - R * .25)}" r="2" fill="${INK}"/></g>` });
      p.push(seat(x0 - s * 0.45, top + s / 2, 'L', 0));
      for (let i = 0; i < n; i++) {
        const x = x0 + i * s;
        p.push({ k: 'T' + i, g: i + 1, s: `<g class="pc tbl" data-k="T${i}" data-g="${i + 1}"><rect x="${r1(x + 1)}" y="${r1(top + 1)}" width="${s - 2}" height="${s - 2}" rx="4" fill="#C98B4F" stroke="${INK}" stroke-width="3"/></g>` });
        p.push(seat(x + s / 2, top - s * 0.45, 'u' + i, i + 1), seat(x + s / 2, top + s + s * 0.45, 'd' + i, i + 1));
      }
      p.push(seat(x0 + n * s + s * 0.45, top + s / 2, 'R', 0));
      return { w: n * s + 1.8 * s, h: top + s + s * 0.9, parts: p };
    },
    glasses(n) {
      const Hc = 2.2 * U, rim = 0.35 * U, tw = 1.4 * U, bw = 0.95 * U, H = Hc + (n - 1) * rim, p = [];
      for (let i = n - 1; i >= 0; i--) {
        const yb = H - i * rim, yt = yb - Hc, cx = tw / 2;
        p.push({ k: 'g' + i, g: i, s: `<g class="pc cup" data-k="g${i}"><path class="face" d="M${r1(cx - tw / 2)} ${r1(yt)} L${r1(cx + tw / 2)} ${r1(yt)} L${r1(cx + bw / 2)} ${r1(yb)} L${r1(cx - bw / 2)} ${r1(yb)}Z" fill="${PAL[(i + 2) % 6]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${r1(cx - tw / 2 + 2)} ${r1(yt + rim)} L${r1(cx + tw / 2 - 2)} ${r1(yt + rim)}" stroke="${INK}" stroke-width="2.5"/></g>` });
      }
      return { w: tw, h: H, parts: p };
    },
    /* Fibonacci squares spiral: square k sits along the long side of everything before it */
    fib(n) {
      const sq = []; let x0 = 0, y0 = 0, x1 = 1, y1 = 1; sq.push({ x: 0, y: 0, s: 1, d: 'D' });
      const dirs = ['R', 'U', 'L', 'D'];
      for (let k = 2; k <= n; k++) {
        const s = F(k), d = dirs[(k - 2) % 4]; let x, y;
        if (d === 'R') { x = x1; y = y0; } else if (d === 'U') { x = x0; y = y0 - s; } else if (d === 'L') { x = x0 - s; y = y0; } else { x = x0; y = y1; }
        sq.push({ x, y, s, d }); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + s); y1 = Math.max(y1, y + s);
      }
      const u = U * 0.9;
      const parts = sq.map((q, i) => {
        const X = (q.x - x0) * u, Y = (q.y - y0) * u, S = q.s * u;
        const pts = { TL: [X, Y], TR: [X + S, Y], BL: [X, Y + S], BR: [X + S, Y + S] };
        const [from, to] = { R: ['BL', 'TR'], U: ['BR', 'TL'], L: ['TR', 'BL'], D: ['TL', 'BR'] }[q.d];
        const arc = `<path class="arc" d="M${r1(pts[from][0])} ${r1(pts[from][1])} A${r1(S)} ${r1(S)} 0 0 0 ${r1(pts[to][0])} ${r1(pts[to][1])}" fill="none" stroke="${INK}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;
        const t = tile(X, Y, S, PAL[i % 6], 'f' + (i + 1), i + 1, String(q.s), 'fsq');
        return { k: t.k, g: t.g, s: t.s.replace('</g>', arc + '</g>') };
      });
      return { w: (x1 - x0) * u, h: (y1 - y0) * u, parts };
    },
    /* number pyramid (Pascal's triangle); opt.hide = ['r,c'], opt.hl = ['r,c'] */
    pascal(n, o = {}) {
      const R = U * 0.6, dx = U * 1.3, dy = U * 1.15, p = [];
      for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) {
        const k = r + ',' + c, x = R + (c - r / 2 + (n - 1) / 2) * dx, y = R + r * dy, v = binom(r, c), hid = (o.hide || []).includes(k), hl = (o.hl || []).includes(k);
        const txt = hid ? '?' : String(v), fs = txt.length > 3 ? R * 0.62 : txt.length > 2 ? R * 0.78 : R * 0.95;
        p.push({ k, g: r, s: `<g class="pc cellp ${hl ? 'hlc' : ''}" data-k="${k}" data-g="${r}"><circle cx="${r1(x + 2)}" cy="${r1(y + 3)}" r="${r1(R)}" fill="${INK}"/><circle class="face" cx="${r1(x)}" cy="${r1(y)}" r="${r1(R)}" fill="${hid ? '#fff' : c === 0 || c === r ? '#FFD23F' : '#FFF4CC'}" stroke="${INK}" stroke-width="3"/><text x="${r1(x)}" y="${r1(y + fs * 0.36)}" text-anchor="middle" font-size="${r1(fs)}" font-family="Baloo 2,sans-serif" font-weight="800" fill="${INK}">${txt}</text></g>` });
      }
      return { w: 2 * R + (n - 1) * dx, h: 2 * R + (n - 1) * dy, parts: p };
    }
  };
  const figKeys = (name, n) => n < 1 ? new Set() : new Set(FIG[name](n).parts.map(p => p.k));

  /* linear families: count = a × stage + b */
  const LIN = {
    sqRow: { a: 3, b: 1, unit: 'matchsticks', thing: 'squares', name: 'a row of matchstick squares' },
    triRow: { a: 2, b: 1, unit: 'matchsticks', thing: 'triangles', name: 'a row of matchstick triangles' },
    houses: { a: 4, b: 1, unit: 'matchsticks', thing: 'houses', name: 'a row of matchstick houses' },
    ladder: { a: 5, b: 2, unit: 'matchsticks', thing: 'columns', name: 'a matchstick ladder, 2 squares tall' },
    cross: { a: 4, b: 1, unit: 'tiles', thing: '', name: 'a growing plus sign' },
    tables: { a: 2, b: 2, unit: 'seats', thing: 'tables', name: 'square tables pushed into one long row' }
  };
  const linVal = (k, n) => LIN[k].a * n + LIN[k].b;
  const figVis = (fig, stages, extra = {}) => Object.assign({ kind: 'fig', fig, stages }, extra);
  const linCounts = (k, st) => st.map(n => linVal(k, n) + ' ' + LIN[k].unit);

  function linearNthSteps(k, n) {
    const { a, b } = LIN[k], v1 = a + b, ans = a * n + b;
    return [`Stage 1 has ${v1} ${LIN[k].unit}. Each new stage adds ${a}.`, `Stage ${n} is ${n - 1} jumps after stage 1: ${v1} + ${n - 1} × ${a} = ${ans}.`, `Same answer with the rule: ${a} × ${n} + ${b} = ${ans}.`];
  }
  function linearNthWhy(k, n) {
    const { a, b } = LIN[k], ans = a * n + b;
    return v => {
      if (v === a * n) return `So close! ${a} × ${n} = ${a * n}, but don't forget the ${b} extra ${b === 1 ? 'piece' : 'pieces'} that start the pattern.`;
      if (v === (a + b) * n) return `Stage 1 has ${a + b}, but each new stage only adds ${a} — some ${LIN[k].unit} are shared!`;
      if (v === ans + a) return `One jump too many: stage ${n} is only ${n - 1} jumps after stage 1.`;
      if (v === ans - a) return `One jump short: from stage 1 to stage ${n} there are ${n - 1} jumps.`;
      return `Use: start + jumps × step. What does each stage add?`;
    };
  }

  /* ======================= THE FIVE DREAM NIGHTS (lesson data) ======================= */
  const NIGHTS = [
    {
      id: 'n1', icon: '🔥', name: 'Matchstick Towers', fig: 'sqRow', unit: 'matchsticks', thing: 'squares', val: n => 3 * n + 1, max: 5,
      diff: n => n > 1 ? '+3' : '', color: '#FF8A3D',
      hook: { prompt: 'A row of 50 matchstick squares. How many matchsticks? Make a wild guess!', choices: [100, 150, 151, 200], answer: 151, far: 50 },
      buildSay: 'Tap the glowing matchsticks to build one square!',
      predictWhy: 'Look at the Change column. Every stage adds the same amount.',
      step: { prompt: 'What gets added every time?', choices: ['+1', '+3', '+4', '×2'], answer: '+3', why: { '+4': 'Look again: the new square SHARES a wall with the one before.', '+1': 'Count the new glowing sticks in one stage.', '×2': 'The numbers do not double: 4, 7, 10, 13… they go up by the same jump.' } },
      far: { n: 10, answer: 31, choices: [30, 31, 34, 40, 33] },
      rule: {
        title: 'THE STEP RULE',
        steps: ['The first square needs <b>1</b> extra starting stick.', 'Every square then adds <b>3</b> sticks (top, bottom, right).', '<span class="eqn"><span class="box">sticks</span> = 1 + 3 × <span class="box">squares</span></span>', 'Same step every time → a <b>linear</b> (straight-line) pattern.'],
        say: ['One starting stick.', 'Then three more for every square.', 'Sticks equal one plus three times the squares.', 'Same step every time. That is a linear pattern.']
      },
      use: { q1: 'Stage 50: which sum gives the matchsticks?', o1: ['1 + 3 × 50', '3 × 50', '4 × 50', '50 + 3'], a1: '1 + 3 × 50', q2: 'So 50 squares need…', o2: [150, 151, 153, 200], a2: 151, explain: '1 + 3 × 50 = 1 + 150 = 151 matchsticks.' },
      checks: ['linear', 'backwards', 'step'], real: 'Fences, train carriages, rows of tables: anything that adds the same amount each time.'
    },
    {
      id: 'n2', icon: '🪜', name: 'Staircase Numbers', fig: 'stairs', unit: 'blocks', thing: 'steps', val: n => tri(n), max: 5,
      diff: n => n > 1 ? '+' + n : '', color: '#3DA5FF',
      hook: { prompt: 'A staircase of blocks is 20 steps tall. How many blocks? Make a wild guess!', choices: [40, 200, 210, 400], answer: 210, far: 20 },
      buildSay: 'Tap the glowing blocks to build each new step!',
      predictWhy: 'Look at the Change column: +2, +3, +4… what comes next?',
      step: { prompt: 'How does the jump change?', choices: ['always +2', 'one more each time', 'it doubles', 'always +3'], answer: 'one more each time', why: { 'always +2': 'Check: 1 → 3 is +2, but 3 → 6 is +3.', 'it doubles': '1, 3, 6, 10 — 3 doubled is 6, but 6 doubled is not 10.', 'always +3': 'The first jump is +2, then +3, then +4…' } },
      far: { n: 10, answer: 55, choices: [45, 50, 55, 65, 100] },
      rule: {
        title: 'THE STAIRCASE RULE',
        steps: ['Stage n adds a column of <b>n</b> blocks: 1 + 2 + 3 + … + n.', 'Two staircases fit together into an <b>n × (n + 1)</b> rectangle.', '<span class="eqn"><span class="box">blocks</span> = n × (n + 1) ÷ 2</span>', 'These are the <b>triangle numbers</b>: 1, 3, 6, 10, 15…'],
        say: ['Each stage adds a column of n blocks.', 'Two staircases make a rectangle, n by n plus one.', 'So one staircase is n times n plus one, divided by two.', 'These are called the triangle numbers.']
      },
      use: { q1: 'Stage 20: which calculation?', o1: ['20 × 21 ÷ 2', '20 × 20', '20 × 21', '20 + 21'], a1: '20 × 21 ÷ 2', q2: 'So 20 steps need…', o2: [200, 210, 400, 420], a2: 210, explain: '20 × 21 = 420, and half of it is 210 blocks.' },
      checks: ['triangle'], real: 'Stacked cans, bowling pins, high-fives where everyone meets everyone.'
    },
    {
      id: 'n3', icon: '🟩', name: 'Square Numbers', fig: 'square', unit: 'tiles', thing: 'layers', val: n => n * n, max: 5,
      diff: n => n > 1 ? '+' + (2 * n - 1) : '', color: '#2ED47A',
      hook: { prompt: 'Add the first 10 odd numbers: 1 + 3 + 5 + … + 19. Guess the total!', choices: [50, 90, 100, 190], answer: 100, far: 10 },
      buildSay: 'Tap the glowing tiles to wrap a new L-layer around the square!',
      predictWhy: 'Look at the Change column: +3, +5, +7… what is the next odd number?',
      step: { prompt: 'What gets added each time?', choices: ['the next odd number', 'always +3', 'it doubles', 'always +2'], answer: 'the next odd number', why: { 'always +3': '1 → 4 is +3, but 4 → 9 is +5.', 'it doubles': '4 doubled is 8, but stage 3 is 9.', 'always +2': 'The JUMPS go up by 2: +3, +5, +7. The jump itself grows.' } },
      far: { n: 10, answer: 100, choices: [20, 81, 100, 121, 40] },
      rule: {
        title: 'THE SQUARE RULE',
        steps: ['Stage n is an <b>n × n</b> square of tiles.', '<span class="eqn"><span class="box">tiles</span> = n × n = n²</span>', 'Each L-layer is an odd number: 1, 3, 5, 7…', '1 + 3 + 5 + … (n odd numbers) = <b>n × n</b>'],
        say: ['Stage n is an n by n square.', 'Tiles equal n times n, called n squared.', 'Each new L-layer is an odd number.', 'So adding the first n odd numbers gives n times n.']
      },
      use: { q1: '1 + 3 + 5 + … + 19: how many odd numbers is that?', o1: ['9', '10', '19', '20'], a1: '10', q2: 'So the total is…', o2: [100, 190, 361, 400], a2: 100, explain: '10 odd numbers → a 10 × 10 square → 100.' },
      checks: ['square', 'odd'], real: 'Floor tiles, chess boards, garden plots: square numbers hide in every grid.'
    },
    {
      id: 'n4', icon: '🐇', name: 'Rabbit Numbers', fig: 'fib', unit: 'side of new square', thing: 'squares', val: n => F(n), max: 7,
      diff: n => n > 2 ? `${F(n - 2)} + ${F(n - 1)}` : '', color: '#FF4F8B',
      hook: { prompt: '1, 1, 2, 3, 5, 8, … What is the 12th number? Make a wild guess!', choices: [21, 89, 144, 233], answer: 144, far: 12 },
      buildSay: 'Tap the glowing square. Its side fits along the last two squares!',
      predictWhy: 'Each new side = the last two sides added together.',
      step: { prompt: 'How do we get the next number?', choices: ['add 2', 'double it', 'add the last two', 'add 3'], answer: 'add the last two', why: { 'add 2': '3 + 2 = 5 works once, but 5 + 2 is not 8.', 'double it': '3 doubled is 6, but the next number is 5.', 'add 3': '2 + 3 = 5, but 5 + 3 = 8 then 8 + 3 is not 13.' } },
      far: { n: 10, answer: 55, choices: [34, 50, 55, 89, 60] },
      rule: {
        title: 'THE RABBIT RULE',
        steps: ['Each number = the <b>two before it</b> added together.', '<span class="eqn"><span class="box">next</span> = <span class="box">last</span> + <span class="box">one before</span></span>', 'In the spiral, each new square fits along the last two squares.', 'These are the <b>Fibonacci numbers</b>: 1, 1, 2, 3, 5, 8, 13…'],
        say: ['Each number is the two before it added together.', 'Next equals last plus the one before.', 'In the spiral, each new square fits along the last two.', 'These are called the Fibonacci numbers.']
      },
      use: { q1: 'The 9th number is 34 and the 10th is 55. The 11th is…', o1: ['76', '89', '99', '110'], a1: '89', q2: 'So the 12th is…', o2: [110, 144, 165, 178], a2: 144, explain: '34 + 55 = 89, then 55 + 89 = 144.' },
      checks: ['fib'], real: 'Pine cones, sunflower seeds and rabbit families grow in Fibonacci numbers.'
    },
    {
      id: 'n5', icon: '🔺', name: 'The Number Pyramid', fig: 'pascal', unit: 'row total', thing: 'rows', val: n => Math.pow(2, n - 1), max: 5,
      diff: n => n > 1 ? '×2' : '', color: '#8A5CFF',
      hook: { prompt: 'In the number pyramid, what do the numbers in row 10 add up to? Make a wild guess!', choices: [20, 100, 512, 1000], answer: 512, far: 10 },
      buildSay: 'Tap a glowing circle: it becomes the two numbers above it added up!',
      predictWhy: 'Look at the row totals: 1, 2, 4, 8… what happens each time?',
      step: { prompt: 'What happens to each row total?', choices: ['adds 2', 'doubles', 'adds 1', 'stays the same'], answer: 'doubles', why: { 'adds 2': '2 + 2 = 4 works, but 4 + 2 is not 8.', 'adds 1': 'The totals grow much faster: 1, 2, 4, 8.', 'stays the same': 'Compare row 2 (total 2) with row 3 (total 4).' } },
      far: { n: 10, answer: 512, choices: [20, 100, 256, 512, 1024] },
      rule: {
        title: 'THE PYRAMID RULE',
        steps: ['The edges are <b>1</b>. Every inside number = the <b>two above it</b> added.', 'Each number is used twice in the next row, so the total <b>doubles</b>.', '<span class="eqn"><span class="box">row n total</span> = 2 × 2 × … (n − 1 twos)</span>', 'A diagonal hides the staircase numbers 1, 3, 6, 10!'],
        say: ['The edges are one. Every inside number is the two above it, added.', 'Each number is used twice below, so the total doubles.', 'Row n total is two, multiplied by itself n minus one times.', 'And a diagonal hides the staircase numbers!']
      },
      use: { q1: 'Row 6 is 1, 5, 10, 10, 5, 1. Row 7 starts 1, 6, … what comes next?', o1: ['11', '15', '16', '20'], a1: '15', q2: 'So row 7 adds up to…', o2: [32, 42, 64, 128], a2: 64, explain: '5 + 10 = 15. Row 6 totals 32, so row 7 totals 32 × 2 = 64. Row 10 totals 512.' },
      checks: ['pascal', 'double'], real: 'Coin flips, paths on a grid and doubling bacteria all use this pyramid.'
    }
  ];

  /* ======================= QUESTION GENERATORS ======================= */
  const T = [];
  const add = (level, tag, title, gen) => T.push({ id: tag + '-' + level + '-' + (T.length + 1), level, tag, title, gen });
  const linKey = () => pick(Object.keys(LIN));

  /* ---------------- EASY ---------------- */
  add('easy', 'step', 'What is added?', () => {
    const k = linKey(), f = LIN[k], v = [1, 2, 3].map(n => linVal(k, n));
    return {
      prompt: `How many ${f.unit} are added each new stage?`, visual: figVis(k, [1, 2, 3], { counts: linCounts(k, [1, 2, 3]) }),
      choices: numChoices(f.a, [f.a + f.b, f.b, f.a + 1]), answer: f.a,
      hints: ['Compare stage 1 and stage 2. What is new?', `Count: ${v.join(' → ')}.`],
      steps: [`Stage 1: ${v[0]}, stage 2: ${v[1]}, stage 3: ${v[2]}.`, `${v[0]} + ${f.a} = ${v[1]} and ${v[1]} + ${f.a} = ${v[2]}.`, `Each stage adds ${f.a} ${f.unit}.`],
      why: x => x === f.a + f.b ? `That is all of stage 1. Some ${f.unit} are shared — count only the NEW ones.` : `Find the difference: ${v[1]} − ${v[0]}.`
    };
  });
  add('easy', 'linear', 'Next stage', () => {
    const k = linKey(), f = LIN[k], ans = linVal(k, 4), v3 = linVal(k, 3);
    return {
      prompt: `How many ${f.unit} will stage 4 need?`, visual: figVis(k, [1, 2, 3], { counts: linCounts(k, [1, 2, 3]), far: 4 }),
      choices: numChoices(ans, [v3 + 1, (f.a + f.b) * 4, ans + 1]), answer: ans,
      hints: ['How many are added each stage?', `Stage 3 has ${v3}. Add one more step.`],
      steps: [`Each stage adds ${f.a} ${f.unit}.`, `Stage 3 has ${v3}.`, `${v3} + ${f.a} = ${ans}.`],
      why: x => x === v3 + 1 ? `Each stage adds ${f.a}, not 1.` : x === (f.a + f.b) * 4 ? `The shapes share ${f.unit}, so it is not 4 × ${f.a + f.b}.` : `Find the step, then add it to stage 3.`
    };
  });
  add('easy', 'step', 'What comes next?', () => {
    const s = rnd(1, 15), d = rnd(2, 9), nums = [0, 1, 2, 3].map(i => s + i * d), ans = s + 4 * d;
    return {
      prompt: `${nums.join(', ')}, … What comes next?`, visual: { kind: 'seq', nums: [...nums, null] },
      choices: numChoices(ans, [ans - 1, ans + d, nums[3] + 1]), answer: ans,
      hints: ['How big is each jump?', `${nums[0]} → ${nums[1]} is +${d}.`],
      steps: [`Each jump is +${d}.`, `${nums[3]} + ${d} = ${ans}.`],
      why: x => x === nums[3] + 1 ? `The jump is ${d}, not 1.` : x === ans + d ? 'That jumps twice! Just ONE more step.' : `Find the jump: ${nums[1]} − ${nums[0]}.`
    };
  });
  add('easy', 'step', 'Missing number', () => {
    const s = rnd(2, 20), d = rnd(3, 9), nums = [0, 1, 2, 3, 4, 5].map(i => s + i * d), h = rnd(1, 4), ans = nums[h];
    return {
      prompt: 'Which number is missing?', visual: { kind: 'seq', nums: nums.map((x, i) => i === h ? null : x) },
      choices: numChoices(ans, [nums[h - 1] + 1, ans + d, ans - 1]), answer: ans,
      hints: ['Find two neighbours that are both shown.', `The jump is the same everywhere.`],
      steps: [`The jump is +${d} (look at ${nums[h === 1 ? 3 : 0]} → ${nums[h === 1 ? 4 : 1]}).`, `${nums[h - 1]} + ${d} = ${ans}.`],
      why: () => `Check the jump between two shown neighbours first.`
    };
  });
  add('easy', 'triangle', 'Staircase blocks', () => {
    const n = pick([5, 5, 6]), ans = tri(n), st = n === 5 ? [1, 2, 3, 4] : [2, 3, 4, 5];
    return {
      prompt: `A staircase pattern. How many blocks in stage ${n}?`, visual: figVis('stairs', st, { counts: st.map(x => tri(x) + ' blocks'), far: n }),
      choices: numChoices(ans, [tri(n - 1) + n - 1, tri(n - 1) + 2, n * n]), answer: ans,
      hints: ['Each new stage adds one column.', `Stage ${n} adds a column of ${n} blocks.`],
      steps: [`Stage ${n - 1} has ${tri(n - 1)} blocks.`, `Stage ${n} adds a column of ${n}.`, `${tri(n - 1)} + ${n} = ${ans}.`],
      why: x => x === tri(n - 1) + n - 1 ? `The jump grows! The last jump was +${n - 1}, so the next is +${n}.` : x === n * n ? 'A staircase is only part of a square.' : 'Look how much each stage adds: +2, +3, +4…'
    };
  });
  add('easy', 'square', 'Square tiles', () => {
    const n = rnd(4, 9), ans = n * n;
    return {
      prompt: `Square patterns grow like this. How many tiles in stage ${n}?`, visual: figVis('square', [1, 2, 3], { counts: ['1 tile', '4 tiles', '9 tiles'], far: n }),
      choices: numChoices(ans, [2 * n, 4 * n, (n - 1) * (n - 1), n * n + n]), answer: ans,
      hints: [`Stage 3 is 3 rows of 3.`, `Stage ${n} is ${n} rows of ${n}.`],
      steps: [`Stage n is an n × n square.`, `Stage ${n}: ${n} rows of ${n} tiles.`, `${n} × ${n} = ${ans}.`],
      why: x => x === 2 * n ? `That is ${n} + ${n}. A square has ${n} ROWS of ${n}.` : x === 4 * n ? 'That counts around the edge. Fill the whole square!' : `Count: ${n} rows × ${n} tiles.`
    };
  });
  add('easy', 'fib', 'Add the last two', () => {
    const [a, b] = pick([[1, 1], [1, 2], [2, 3], [1, 3], [2, 2], [3, 4]]), s = fibLike(a, b, 6), ans = s[5];
    return {
      prompt: `Each number is the two before it added. ${s.slice(0, 5).join(', ')}, … Next?`, visual: { kind: 'seq', nums: [...s.slice(0, 5), null], fib: true },
      choices: numChoices(ans, [s[4] * 2, s[4] + (s[4] - s[3]), s[4] + 1]), answer: ans,
      hints: ['Look at the last two numbers.', `${s[3]} + ${s[4]} = ?`],
      steps: [`The last two numbers are ${s[3]} and ${s[4]}.`, `${s[3]} + ${s[4]} = ${ans}.`],
      why: x => x === s[4] * 2 ? 'Not double — add the LAST TWO numbers.' : x === s[4] + (s[4] - s[3]) ? 'That repeats the last jump. Instead add the last two numbers.' : `Add ${s[3]} + ${s[4]}.`
    };
  });
  add('easy', 'cuts', 'Cut the ribbon', () => {
    const k = rnd(3, 9), ans = k + 1;
    return {
      prompt: `A ribbon is cut straight across ${k} times. How many pieces?`, visual: { kind: 'cuts', cuts: k },
      choices: numChoices(ans, [k, k - 1, 2 * k]), answer: ans,
      hints: ['Try small: 1 cut makes how many pieces?', '1 cut → 2 pieces, 2 cuts → 3 pieces…'],
      steps: ['You start with 1 piece.', 'Each cut adds 1 more piece.', `1 + ${k} = ${ans} pieces.`],
      why: x => x === k ? 'Each cut adds 1 piece — but you START with 1 piece already!' : 'Try 1 cut, 2 cuts… and look for the pattern.'
    };
  });
  add('easy', 'double', 'Fold the paper', () => {
    const n = rnd(3, 5), ans = Math.pow(2, n);
    return {
      prompt: `Fold a paper in half again and again. 0 folds: 1 layer, 1 fold: 2 layers. How many layers after ${n} folds?`, visual: { kind: 'seq', nums: [1, 2, 4, ...Array(n - 2).fill(null)], labels: Array.from({ length: n + 1 }, (_, i) => i + ' fold' + (i === 1 ? '' : 's')) },
      choices: numChoices(ans, [2 * n, ans / 2, n + 1]), answer: ans,
      hints: ['Each fold doubles the layers.', '1, 2, 4, 8, …'],
      steps: ['Each fold doubles the layers.', `1 → 2 → 4 → 8${n > 3 ? ' → 16' : ''}${n > 4 ? ' → 32' : ''}.`, `${n} folds: ${ans} layers.`],
      why: x => x === 2 * n ? `That adds 2 each time. A fold DOUBLES the layers.` : 'Double, double, double…'
    };
  });

  /* ---------------- MEDIUM ---------------- */
  add('medium', 'linear', 'Far-away stage', () => {
    const k = linKey(), f = LIN[k], n = rnd(10, 25), ans = linVal(k, n);
    return {
      prompt: `${f.name[0].toUpperCase() + f.name.slice(1)}. How many ${f.unit} in stage ${n}?`, visual: figVis(k, [1, 2, 3], { counts: linCounts(k, [1, 2, 3]), far: n }),
      choices: numChoices(ans, [f.a * n, (f.a + f.b) * n, ans + f.a, ans - 1]), answer: ans,
      hints: [`Each stage adds ${f.a}.`, `Stage ${n} = stage 1 + ${n - 1} jumps of ${f.a}.`],
      steps: linearNthSteps(k, n), why: linearNthWhy(k, n)
    };
  });
  add('medium', 'linear', 'Table rule', () => {
    const a = rnd(2, 7), b = rnd(1, 6), n = rnd(15, 40), ans = a * n + b, thing = pick(['🧱 bricks', '⭐ stars', '🌱 leaves', '🔩 bolts']);
    return {
      prompt: `A growing pattern of ${thing.split(' ')[1]}. How many in stage ${n}?`, visual: { kind: 'table', head: ['Stage', thing], rows: [1, 2, 3, 4].map(x => [x, a * x + b]), ask: n },
      choices: numChoices(ans, [a * n, (a + b) * n, ans + a, ans - a]), answer: ans,
      hints: ['What is added from one stage to the next?', `+${a} each time. Stage 1 has ${a + b}.`],
      steps: [`Each stage adds ${a}. Stage 1 has ${a + b}.`, `Stage ${n}: ${a + b} + ${n - 1} × ${a} = ${ans}.`, `Rule: ${a} × n + ${b} → ${a} × ${n} + ${b} = ${ans}.`],
      why: x => x === a * n ? `Close! ${a} × ${n} is missing the extra ${b}.` : x === (a + b) * n ? `Stage 1 has ${a + b}, but each stage only ADDS ${a}.` : 'Use: start + jumps × step.'
    };
  });
  add('medium', 'backwards', 'Which stage?', () => {
    const k = linKey(), f = LIN[k], n = rnd(8, 30), Tt = linVal(k, n);
    return {
      prompt: `${f.name[0].toUpperCase() + f.name.slice(1)}. Which stage uses ${Tt} ${f.unit}?`, visual: figVis(k, [1, 2, 3], { counts: linCounts(k, [1, 2, 3]) }),
      choices: numChoices(n, [Math.round(Tt / f.a), Math.round(Tt / (f.a + f.b)), n + 1, n - 1]), answer: n,
      hints: [`Count = ${f.b} + ${f.a} × stage.`, `First take away ${f.b}, then divide by ${f.a}.`],
      steps: [`Each stage is ${f.b} + ${f.a} × stage.`, `Take away the start: ${Tt} − ${f.b} = ${Tt - f.b}.`, `${Tt - f.b} ÷ ${f.a} = ${n}. Check: ${f.a} × ${n} + ${f.b} = ${Tt} ✓`],
      why: x => x === Math.round(Tt / f.a) ? `First take away the ${f.b} starting ${f.b === 1 ? 'piece' : 'pieces'}, THEN divide by ${f.a}.` : x === Math.round(Tt / (f.a + f.b)) ? `Each stage only adds ${f.a}, not ${f.a + f.b}.` : 'Work backwards: undo the +, then undo the ×.'
    };
  });
  add('medium', 'triangle', 'Tall staircase', () => {
    const n = rnd(8, 15), ans = tri(n);
    return {
      prompt: `A staircase of blocks is ${n} steps tall. How many blocks?`, visual: figVis('stairs', [1, 2, 3, 4], { counts: ['1', '3', '6', '10'], far: n }),
      choices: numChoices(ans, [n * (n + 1), n * n, tri(n - 1), tri(n + 1)]), answer: ans,
      hints: [`It is 1 + 2 + 3 + … + ${n}.`, `Two staircases make a ${n} × ${n + 1} rectangle.`],
      steps: [`Blocks = 1 + 2 + 3 + … + ${n}.`, `Two staircases fit into a ${n} × ${n + 1} rectangle = ${n * (n + 1)} blocks.`, `Half of it: ${n * (n + 1)} ÷ 2 = ${ans}.`],
      why: x => x === n * (n + 1) ? 'That is TWO staircases — take half!' : x === n * n ? 'A staircase is less than a full square.' : x === tri(n - 1) ? 'You stopped one column early.' : `Try: ${n} × ${n + 1} ÷ 2.`
    };
  });
  add('medium', 'odd', 'Odd number sum', () => {
    const n = rnd(6, 15), L = 2 * n - 1, ans = n * n;
    return {
      prompt: `1 + 3 + 5 + … + ${L} = ?`, visual: figVis('square', [1, 2, 3, 4], { counts: ['1', '1+3', '1+3+5', '1+3+5+7'] }),
      choices: numChoices(ans, [L * L, (n + 1) * (n + 1), (n - 1) * (n - 1), n * L]), answer: ans,
      hints: ['Each odd number is one L-layer of a square.', `How many odd numbers from 1 to ${L}? (${L} + 1) ÷ 2.`],
      steps: [`${L} is the ${ord(n)} odd number, because (${L} + 1) ÷ 2 = ${n}.`, `The first ${n} odd numbers build a ${n} × ${n} square.`, `${n} × ${n} = ${ans}.`],
      why: x => x === L * L ? `That squares the last number. Count HOW MANY odd numbers instead: ${n}.` : (x === (n + 1) * (n + 1) || x === (n - 1) * (n - 1)) ? `Check: how many odd numbers? (${L} + 1) ÷ 2.` : 'Count the odd numbers, then make a square.'
    };
  });
  add('medium', 'fib', 'Rabbit chain', () => {
    const [a, b] = pick([[1, 1], [1, 2], [2, 3], [1, 3], [3, 3]]), m = rnd(8, 10), s = fibLike(a, b, m + 1), ans = s[m - 1];
    return {
      prompt: `Each number is the two before it added. ${s.slice(0, 5).join(', ')}, … What is the ${ord(m)} number?`, visual: { kind: 'seq', nums: [...s.slice(0, 5), ...Array(m - 5).fill(null)], fib: true, labels: Array.from({ length: m }, (_, i) => ord(i + 1)) },
      choices: numChoices(ans, [s[m - 2], s[m], ans + s[m - 3]]), answer: ans,
      hints: ['Keep adding the last two.', `${s[4]} + ${s[3]} = ${s[5]}. Keep going!`],
      steps: [`Keep adding the last two numbers.`, `${s.slice(0, m).join(', ')}.`, `The ${ord(m)} number is ${ans}.`],
      why: x => x === s[m - 2] ? 'That is the number before — one more step!' : x === s[m] ? 'One step too far. Count the positions.' : 'Write the chain and count positions carefully.'
    };
  });
  add('medium', 'pascal', 'Pyramid gap', () => {
    const n = rnd(5, 7), c = rnd(1, n - 2), r = n - 1, a = binom(r - 1, c - 1), b = binom(r - 1, c), ans = a + b;
    return {
      prompt: 'Each number is the two above it added. What is the hidden number?', visual: figVis('pascal', [n], { opt: { hide: [r + ',' + c], hl: [(r - 1) + ',' + (c - 1), (r - 1) + ',' + c] }, single: true }),
      choices: numChoices(ans, [a, b, a * b, ans + 1]), answer: ans,
      hints: ['Find the two numbers just above the ? .', `They are ${a} and ${b}.`],
      steps: [`The two numbers above are ${a} and ${b}.`, `${a} + ${b} = ${ans}.`],
      why: x => (x === a || x === b) ? 'Add BOTH numbers above it.' : x === a * b ? 'Add them — don\'t multiply.' : `Look at the two circles touching the ? from above.`
    };
  });
  add('medium', 'linear', 'Stacked glasses', () => {
    const h = rnd(8, 12), r = rnd(1, 3), n = rnd(6, 20), ans = h + (n - 1) * r;
    return {
      prompt: `1 glass is ${h} cm tall. Each extra glass in the stack adds ${r} cm (only its rim sticks out). How tall is a stack of ${n} glasses?`, visual: figVis('glasses', [1, 2, 3], { counts: [h + ' cm', (h + r) + ' cm', (h + 2 * r) + ' cm'] }),
      choices: numChoices(ans, [n * h, h + n * r, n * r, ans + r]), answer: ans,
      hints: ['The first glass gives the full height.', `The other ${n - 1} glasses add ${r} cm each.`],
      steps: [`First glass: ${h} cm.`, `${n - 1} more glasses × ${r} cm = ${(n - 1) * r} cm.`, `${h} + ${(n - 1) * r} = ${ans} cm.`],
      why: x => x === n * h ? 'Glasses fit INSIDE each other — only the rim adds height.' : x === h + n * r ? `The first glass is already counted. Only ${n - 1} rims are added.` : x === n * r ? `Don't forget the full ${h} cm of the first glass.` : 'Height = first glass + rims.'
    };
  });
  add('medium', 'triangle', 'High-five party', () => {
    const p = rnd(5, 12), ans = p * (p - 1) / 2;
    return {
      prompt: `${p} friends meet. Every friend high-fives every other friend once. How many high-fives?`, visual: { kind: 'handshake', p },
      choices: numChoices(ans, [p * (p - 1), tri(p), p * p, p * 2]), answer: ans,
      hints: [`Friend 1 high-fives ${p - 1} people. Friend 2 has ${p - 2} NEW ones left…`, `${p - 1} + ${p - 2} + … + 1 — a staircase!`],
      steps: [`Friend 1: ${p - 1} high-fives, friend 2: ${p - 2} new ones, … the last friend: 0 new.`, `${p - 1} + ${p - 2} + … + 1 is a staircase number.`, `${p - 1} × ${p} ÷ 2 = ${ans}.`],
      why: x => x === p * (p - 1) ? 'Each high-five got counted twice (Ali–Bea and Bea–Ali). Halve it!' : x === tri(p) ? 'Nobody high-fives themselves — the staircase only goes up to ' + (p - 1) + '.' : 'List: how many NEW high-fives does each friend add?'
    };
  });
  add('medium', 'odd', 'Grow the square', () => {
    const n = rnd(5, 15), ans = 2 * n + 1;
    return {
      prompt: `A ${n} × ${n} square of tiles grows into a ${n + 1} × ${n + 1} square. How many tiles are added?`, visual: figVis('square', [2, 3, 4], { counts: ['+3', '+5', '+7'] }),
      choices: numChoices(ans, [n + 1, 2 * n + 2, 2 * n, 1]), answer: ans,
      hints: ['You add an L-shape: a new row AND a new column.', `The new row and column share 1 corner tile.`],
      steps: [`New column: ${n} tiles. New row: ${n} tiles. Plus 1 corner.`, `${n} + ${n} + 1 = ${ans}.`, `Check: ${(n + 1) * (n + 1)} − ${n * n} = ${ans} ✓`],
      why: x => x === n + 1 ? 'You need a new row AND a new column.' : x === 2 * n + 2 ? 'The corner tile is shared — count it once.' : 'Draw the L-layer: row + column + corner.'
    };
  });
  add('medium', 'cuts', 'Cutting time', () => {
    const k = rnd(4, 10), m = rnd(2, 6), ans = (k - 1) * m;
    return {
      prompt: `Each cut through a log takes ${m} minutes. How long to cut the log into ${k} pieces?`, visual: { kind: 'cuts', cuts: k - 1, log: true },
      choices: numChoices(ans, [k * m, (k + 1) * m, ans + 1]), answer: ans,
      hints: [`How many cuts make ${k} pieces?`, `Cuts = pieces − 1 = ${k - 1}.`],
      steps: [`${k} pieces need ${k - 1} cuts (each cut adds 1 piece).`, `${k - 1} × ${m} = ${ans} minutes.`],
      why: x => x === k * m ? `To get ${k} pieces you only need ${k - 1} cuts!` : 'Count the cuts, not the pieces.'
    };
  });

  /* ---------------- HARD ---------------- */
  add('hard', 'rule', 'Pick the rule', () => {
    let a = rnd(2, 6), b = rnd(1, 7); if (a === b) b++;
    const right = `${a} × n + ${b}`, opts = [right, `${a + b} × n`, `n + ${a + b - 1}`, `${b} × n + ${a}`];
    const evalR = (s, n) => { const m = s.match(/^(\d+) × n(?: \+ (\d+))?$/); if (m) return +m[1] * n + (+m[2] || 0); const m2 = s.match(/^n \+ (\d+)$/); return n + +m2[1]; };
    return {
      prompt: 'Which rule makes this table? (n = stage)', visual: { kind: 'table', head: ['Stage n', 'Count'], rows: [1, 2, 3, 4].map(x => [x, a * x + b]) },
      ...textChoices(shuffle(opts), right),
      hints: ['Test each rule on stage 1 AND stage 2.', `The count goes up by ${a} each time, so the rule has "${a} × n".`],
      steps: [`The count goes up by ${a} each stage → the rule has ${a} × n.`, `Stage 1: ${a} × 1 = ${a}, but the table says ${a + b}, so add ${b}.`, `Rule: ${right}. Check stage 4: ${a} × 4 + ${b} = ${4 * a + b} ✓`],
      why: v => { const n = evalR(v, 1) === a + b ? 2 : 1; return `Test it on stage ${n}: "${v}" gives ${evalR(v, n)}, but the table says ${a * n + b}.`; }
    };
  });
  add('hard', 'backwards', 'Big backwards', () => {
    const k = linKey(), f = LIN[k], n = rnd(40, 120), Tt = linVal(k, n);
    return {
      prompt: `${f.name[0].toUpperCase() + f.name.slice(1)} uses ${Tt} ${f.unit} in total. Which stage is it?`, visual: figVis(k, [1, 2, 3], { counts: linCounts(k, [1, 2, 3]) }),
      choices: numChoices(n, [Math.round(Tt / f.a), Math.round(Tt / (f.a + f.b)), n + 1, n - 1]), answer: n,
      hints: [`Rule: ${f.a} × stage + ${f.b}.`, `${Tt} − ${f.b} = ${Tt - f.b}. Now divide.`],
      steps: [`Rule: ${f.unit} = ${f.a} × stage + ${f.b}.`, `${Tt} − ${f.b} = ${Tt - f.b}.`, `${Tt - f.b} ÷ ${f.a} = ${n}.`],
      why: x => x === Math.round(Tt / f.a) ? `Take away the ${f.b} first, then divide.` : 'Undo the rule backwards: subtract, then divide.'
    };
  });
  add('hard', 'triangle', 'Super sum', () => {
    const N = pick([20, 24, 30, 40, 50, 60, 80, 100]), ans = N * (N + 1) / 2;
    return {
      prompt: `1 + 2 + 3 + … + ${N} = ?`, visual: { kind: 'text', big: `1 + 2 + 3 + … + ${N}` },
      choices: numChoices(ans, [N * (N + 1), N * N / 2, N * N, ans - N]), answer: ans,
      hints: [`Pair the first and the last: 1 + ${N} = ${N + 1}.`, `2 + ${N - 1} = ${N + 1} too. How many pairs?`],
      steps: [`Pair first + last: 1 + ${N} = ${N + 1}, 2 + ${N - 1} = ${N + 1}, …`, `There are ${N} ÷ 2 = ${N / 2} pairs.`, `${N / 2} × ${N + 1} = ${ans}.`],
      why: x => x === N * (N + 1) ? 'That is double — every pair was counted twice. Halve it!' : x === N * N / 2 ? `Each pair adds to ${N + 1}, not ${N}.` : 'Pair the numbers from both ends.'
    };
  });
  add('hard', 'pascal', 'Row total', () => {
    const r = rnd(7, 12), ans = Math.pow(2, r - 1);
    return {
      prompt: `Number pyramid: row 1 is just "1". What do the numbers in row ${r} add up to?`, visual: figVis('pascal', [5], { single: true, rowTotals: true }),
      choices: numChoices(ans, [ans * 2, ans / 2, 2 * r, r * r]), answer: ans,
      hints: ['Row totals: 1, 2, 4, 8, 16 …', `Row ${r} doubles ${r - 1} times.`],
      steps: ['Row totals double: 1, 2, 4, 8, 16, …', `Row ${r} = 2 multiplied ${r - 1} times.`, `= ${ans}.`],
      why: x => x === ans * 2 ? `Row 1 total is 1 (no doubling yet). Row ${r} doubles only ${r - 1} times.` : x === ans / 2 ? 'One doubling short.' : x === 2 * r ? 'Doubling grows much faster than adding 2!' : 'List the totals: 1, 2, 4, 8…'
    };
  });
  add('hard', 'fib', 'Stair hops', () => {
    const n = rnd(5, 9), ans = F(n + 1), list = Array.from({ length: n }, (_, i) => F(i + 2));
    return {
      prompt: `A frog climbs ${n} stairs. Each hop is 1 or 2 stairs. How many different ways can it climb?`, visual: { kind: 'text', big: `🐸 ${n} stairs · hops of 1 or 2` },
      choices: numChoices(ans, [2 * n, F(n), F(n + 2), n + 1]), answer: ans,
      hints: ['1 stair: 1 way. 2 stairs: 2 ways (1+1 or 2). 3 stairs: 3 ways.', 'To reach stair n you come from stair n−1 OR n−2: add their ways!'],
      steps: ['1 stair: 1 way. 2 stairs: 2 ways.', 'The last hop comes from 1 stair below or 2 stairs below → ways add up like rabbit numbers.', `${list.join(', ')} → ${n} stairs: ${ans} ways.`],
      why: x => x === F(n) || x === F(n + 2) ? 'Close! Check where the list starts: 1 stair → 1 way, 2 stairs → 2 ways.' : 'Build the list: each = sum of the two before.'
    };
  });
  add('hard', 'square', 'Border tiles', () => {
    const s = rnd(6, 15), ans = 4 * s - 4;
    return {
      prompt: `A square patio is ${s} tiles long on each side. How many tiles are on its border?`, visual: figVis('frame', [4, 5], { counts: ['side 4: 12', 'side 5: 16'] }),
      choices: numChoices(ans, [4 * s, s * s, (s - 2) * (s - 2), 4 * s - 2]), answer: ans,
      hints: ['4 sides of ' + s + ' tiles… but the corners!', 'Each corner tile sits on TWO sides.'],
      steps: [`4 sides × ${s} = ${4 * s}.`, `The 4 corners were counted twice: ${4 * s} − 4 = ${ans}.`, `Check: ${s}² − ${s - 2}² = ${s * s} − ${(s - 2) * (s - 2)} = ${ans} ✓`],
      why: x => x === 4 * s ? 'The 4 corner tiles got counted twice.' : x === s * s ? 'That fills the whole patio — only the border!' : x === (s - 2) * (s - 2) ? 'That is the INSIDE.' : 'Count the 4 sides, then fix the corners.'
    };
  });
  add('hard', 'diff2', 'Growing jumps', () => {
    const s = rnd(1, 9), d = rnd(1, 4), e = pick([1, 2]), t = [s]; for (let i = 0; i < 5; i++) t.push(t[i] + d + i * e);
    const ans = t[5];
    return {
      prompt: `${t.slice(0, 5).join(', ')}, … What comes next?`, visual: { kind: 'seq', nums: [...t.slice(0, 5), null] },
      choices: numChoices(ans, [t[4] + d + 3 * e, t[4] + d, ans + e]), answer: ans,
      hints: ['Write the jumps between the numbers.', `The jumps grow by ${e} each time.`],
      steps: [`Jumps: ${[0, 1, 2, 3].map(i => '+' + (d + i * e)).join(', ')}.`, `Each jump grows by ${e}, so the next jump is +${d + 4 * e}.`, `${t[4]} + ${d + 4 * e} = ${ans}.`],
      why: x => x === t[4] + d + 3 * e ? 'That repeats the last jump. The jumps are GROWING.' : 'Look at the jumps, then at how the jumps change.'
    };
  });
  add('hard', 'linear', 'Catch up', () => {
    const w = rnd(4, 12), da = rnd(4, 9), db = rnd(1, da - 2), a0 = rnd(0, 10), b0 = a0 + w * (da - db);
    return {
      prompt: `Ali has ${a0} coins and saves ${da} each week. Bea has ${b0} coins and saves ${db} each week. After how many weeks do they have the same?`, visual: { kind: 'table', head: ['Week', 'Ali 🪙', 'Bea 🪙'], rows: [0, 1, 2, 3].map(x => [x, a0 + da * x, b0 + db * x]) },
      choices: numChoices(w, [Math.round((b0 - a0) / da), w + 1, w - 1]), answer: w,
      hints: [`Each week Ali catches up by ${da} − ${db} = ${da - db}.`, `The gap now is ${b0 - a0}.`],
      steps: [`Each week the gap shrinks by ${da} − ${db} = ${da - db}.`, `The gap is ${b0} − ${a0} = ${b0 - a0}.`, `${b0 - a0} ÷ ${da - db} = ${w} weeks. Check: ${a0} + ${w} × ${da} = ${a0 + w * da} and ${b0} + ${w} × ${db} = ${b0 + w * db} ✓`],
      why: () => 'Look at the GAP between them and how much it shrinks each week.'
    };
  });
  add('hard', 'square', 'How many squares?', () => {
    const N = pick([50, 80, 100, 150, 200, 300, 400]), ans = Math.floor(Math.sqrt(N));
    return {
      prompt: `How many square numbers (1, 4, 9, 16, …) are there from 1 to ${N}?`, visual: { kind: 'seq', nums: [1, 4, 9, 16, 25, null], labels: ['1×1', '2×2', '3×3', '4×4', '5×5', '…'] },
      choices: numChoices(ans, [ans + 1, ans - 1, Math.round(N / 10)]), answer: ans,
      hints: ['Square numbers are 1×1, 2×2, 3×3, …', `What is the biggest square that is not more than ${N}?`],
      steps: [`List: 1×1, 2×2, …`, `${ans} × ${ans} = ${ans * ans} ≤ ${N}, but ${ans + 1} × ${ans + 1} = ${(ans + 1) * (ans + 1)} > ${N}.`, `So there are ${ans} square numbers.`],
      why: x => x === ans + 1 ? `Check: ${ans + 1} × ${ans + 1} = ${(ans + 1) * (ans + 1)} — too big!` : 'Find the biggest n with n × n ≤ ' + N + '.'
    };
  });
  add('hard', 'fib', 'Rabbits backwards', () => {
    let a, b, s; do { a = rnd(1, 6); b = rnd(1, 6); s = fibLike(a, b, 5); } while (a === s[2]);
    return {
      prompt: `Each number is the two before it added. The 4th number is ${s[3]} and the 5th is ${s[4]}. What is the 1st number?`, visual: { kind: 'seq', nums: [null, null, null, s[3], s[4]], fib: true, labels: ['1st', '2nd', '3rd', '4th', '5th'] },
      choices: numChoices(a, [b, s[2], s[4] - s[3] - 1]), answer: a,
      hints: ['Work backwards: 3rd = 5th − 4th.', `3rd = ${s[4]} − ${s[3]} = ${s[2]}.`],
      steps: [`3rd = 5th − 4th = ${s[4]} − ${s[3]} = ${s[2]}.`, `2nd = 4th − 3rd = ${s[3]} − ${s[2]} = ${s[1]}.`, `1st = 3rd − 2nd = ${s[2]} − ${s[1]} = ${s[0]}.`],
      why: x => x === s[2] ? 'That is the 3rd number — keep going back!' : x === b ? 'That is the 2nd. One more step back.' : 'Undo the rule: earlier = later − the one in between.'
    };
  });
  add('hard', 'pascal', 'Hidden diagonal', () => {
    const k = rnd(6, 10), ans = tri(k);
    return {
      prompt: `In the number pyramid, one diagonal goes 1, 3, 6, 10, … What is its ${ord(k)} number?`, visual: figVis('pascal', [6], { single: true, opt: { hl: ['2,2', '3,2', '4,2', '5,2'] } }),
      choices: numChoices(ans, [tri(k - 1), tri(k + 1), 2 * k, k * k]), answer: ans,
      hints: ['1, 3, 6, 10 — these are the staircase numbers from Night 2!', `The ${ord(k)} staircase number is 1 + 2 + … + ${k}.`],
      steps: ['1, 3, 6, 10 are the staircase (triangle) numbers.', `The ${ord(k)} one is 1 + 2 + … + ${k} = ${k} × ${k + 1} ÷ 2 = ${ans}.`],
      why: x => x === tri(k - 1) || x === tri(k + 1) ? 'Close! Count the positions: 1 is the 1st, 3 is the 2nd…' : 'Remember Night 2: n × (n + 1) ÷ 2.'
    };
  });

  /* ======================= BOSS BANK (contest-style originals) ======================= */
  const BOSS = [
    () => ({
      tag: 'backwards', prompt: 'A row of matchstick triangles uses 61 matchsticks. How many triangles are in the row?', visual: figVis('triRow', [1, 2, 3], { counts: ['3', '5', '7'] }),
      choices: numChoices(30, [20, 31, 29, 60]), answer: 30,
      hints: ['1 starting stick + 2 for every triangle.', '61 − 1 = 60. Now divide.'],
      steps: ['Each triangle adds 2 sticks; there is 1 extra starting stick.', '61 − 1 = 60.', '60 ÷ 2 = 30 triangles.'],
      why: v => v === 20 ? 'Triangles SHARE sticks, so it is not 61 ÷ 3.' : 'Take away the starting stick, then divide by 2.'
    }),
    () => ({
      tag: 'triangle', prompt: 'Cans are stacked in a triangle: 1 on top, 2 below, 3 below that… There are 12 rows. How many cans?', visual: figVis('stairs', [1, 2, 3, 4], { counts: ['1', '3', '6', '10'] }),
      choices: numChoices(78, [66, 91, 144, 156]), answer: 78,
      hints: ['1 + 2 + … + 12.', '12 × 13 ÷ 2.'],
      steps: ['Cans = 1 + 2 + 3 + … + 12.', '12 × 13 = 156 (two stacks).', '156 ÷ 2 = 78 cans.'],
      why: v => v === 156 ? 'That is two stacks — halve it!' : v === 144 ? '12 × 12 is a full square. The stack is a triangle.' : 'Use n × (n + 1) ÷ 2.'
    }),
    () => ({
      tag: 'triangle', prompt: 'What is 1 + 2 + 3 + … + 100?', visual: { kind: 'text', big: '1 + 2 + … + 99 + 100' },
      choices: [500, 5000, 5050, 5100, 10100].map(v => ({ value: v, label: String(v) })), answer: 5050,
      hints: ['1 + 100 = 101, 2 + 99 = 101 …', 'How many pairs make 101?'],
      steps: ['Pair the ends: 1 + 100, 2 + 99, 3 + 98… each pair = 101.', 'There are 50 pairs.', '50 × 101 = 5050.'],
      why: v => v === 10100 ? 'Each pair was counted twice. Halve it!' : v === 5000 ? 'Each pair adds to 101, not 100.' : 'Pair the numbers from both ends.'
    }),
    () => ({
      tag: 'odd', prompt: '1 + 3 + 5 + 7 + … + 49 = ?', visual: figVis('square', [1, 2, 3, 4], { counts: ['1', '4', '9', '16'] }),
      choices: [600, 625, 650, 1225, 2401].map(v => ({ value: v, label: String(v) })), answer: 625,
      hints: ['How many odd numbers from 1 to 49?', '(49 + 1) ÷ 2 = 25.'],
      steps: ['There are (49 + 1) ÷ 2 = 25 odd numbers.', 'The first 25 odd numbers make a 25 × 25 square.', '25 × 25 = 625.'],
      why: v => v === 2401 ? 'That is 49 × 49. Count HOW MANY odd numbers: 25.' : v === 1225 ? 'That is 1 + 2 + … + 49 (all numbers). Only odd ones!' : 'Count the odd numbers, then square.'
    }),
    () => ({
      tag: 'cuts', prompt: 'A chocolate bar has 4 × 6 small squares. Each break splits ONE piece into two. How many breaks to get all 24 small squares?', visual: { kind: 'text', big: '🍫 4 × 6 = 24 squares' },
      choices: numChoices(23, [24, 10, 8, 22]), answer: 23,
      hints: ['Start: 1 piece. After 1 break: 2 pieces.', 'Each break adds exactly 1 piece.'],
      steps: ['You start with 1 piece.', 'Each break makes exactly 1 more piece.', 'To reach 24 pieces: 24 − 1 = 23 breaks — in ANY order!'],
      why: v => v === 24 ? 'You already start with 1 piece!' : v === 8 || v === 10 ? 'Breaking a strip only splits ONE piece at a time.' : 'Each break: +1 piece.'
    }),
    () => ({
      tag: 'fib', prompt: 'A frog climbs 10 stairs. Each hop is 1 or 2 stairs. How many different ways can it climb?', visual: { kind: 'text', big: '🐸 1, 2, 3, 5, 8, …' },
      choices: [20, 55, 89, 100, 144].map(v => ({ value: v, label: String(v) })), answer: 89,
      hints: ['1 stair: 1 way, 2 stairs: 2 ways, 3 stairs: 3 ways.', 'Each = the two before added.'],
      steps: ['Ways: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89 for 1 to 10 stairs.', 'Each = the two before, because the last hop is 1 or 2.', '10 stairs → 89 ways.'],
      why: v => v === 55 || v === 144 ? 'Check where the list starts: 1 stair → 1, 2 stairs → 2.' : 'Build the list carefully.'
    }),
    () => ({
      tag: 'linear', prompt: '1 cup is 10 cm tall. A stack of 2 cups is 12 cm tall. A stack is 40 cm tall. How many cups?', visual: figVis('glasses', [1, 2, 3], { counts: ['10 cm', '12 cm', '14 cm'] }),
      choices: numChoices(16, [15, 20, 4, 17]), answer: 16,
      hints: ['Each extra cup adds 2 cm.', '40 − 10 = 30 cm of rims.'],
      steps: ['The first cup gives 10 cm. Each extra cup adds 2 cm.', '40 − 10 = 30 cm → 30 ÷ 2 = 15 extra cups.', '1 + 15 = 16 cups.'],
      why: v => v === 15 ? 'Don\'t forget the first cup!' : v === 20 ? '40 ÷ 2 forgets that the first cup is 10 cm.' : v === 4 ? 'Cups fit inside each other.' : 'First cup + extra rims.'
    }),
    () => ({
      tag: 'square', prompt: 'A square patio uses 100 tiles. How many of them are on the border?', visual: figVis('frame', [4, 5], { counts: ['side 4: 12', 'side 5: 16'] }),
      choices: [32, 36, 40, 64, 100].map(v => ({ value: v, label: String(v) })), answer: 36,
      hints: ['100 tiles: side = 10.', '4 × 10, but corners are shared.'],
      steps: ['100 = 10 × 10, so each side has 10 tiles.', '4 × 10 = 40, minus 4 corners counted twice = 36.', 'Check: 100 − 8 × 8 = 36 ✓'],
      why: v => v === 40 ? 'The corners got counted twice.' : v === 64 ? 'That is the inside.' : 'Find the side first.'
    }),
    () => ({
      tag: 'pascal', prompt: 'Number pyramid: row 1 is "1", row 2 is "1 1". What do the numbers in row 11 add up to?', visual: figVis('pascal', [5], { single: true, rowTotals: true }),
      choices: [22, 121, 512, 1024, 2048].map(v => ({ value: v, label: String(v) })), answer: 1024,
      hints: ['Totals: 1, 2, 4, 8, …', 'Row 11 doubles 10 times.'],
      steps: ['Row totals double: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024.', 'Row 11 → 1024.'],
      why: v => v === 2048 ? 'One doubling too many: row 1 has no doubling.' : v === 512 ? 'That is row 10.' : 'Keep doubling.'
    }),
    () => ({
      tag: 'backwards', prompt: 'Square tables are pushed into one long row. 1 person sits at each free side. How many tables are needed for 40 people?', visual: figVis('tables', [1, 2, 3], { counts: ['4 seats', '6 seats', '8 seats'] }),
      choices: numChoices(19, [20, 10, 18, 38]), answer: 19,
      hints: ['Seats = 2 × tables + 2.', '40 − 2 = 38.'],
      steps: ['Each table adds 2 seats; the 2 ends add 2 more: seats = 2 × tables + 2.', '40 − 2 = 38.', '38 ÷ 2 = 19 tables.'],
      why: v => v === 10 ? 'Tables in a row share sides — not 4 seats each.' : v === 20 ? 'Remember the 2 end seats!' : 'Undo the rule: − 2, then ÷ 2.'
    }),
    () => ({
      tag: 'square', prompt: 'How many whole numbers from 1 to 1000 are square numbers?', visual: { kind: 'text', big: '1, 4, 9, 16, … ≤ 1000' },
      choices: [30, 31, 32, 33, 100].map(v => ({ value: v, label: String(v) })), answer: 31,
      hints: ['30 × 30 = 900.', '31 × 31 = 961, 32 × 32 = 1024.'],
      steps: ['31 × 31 = 961 ≤ 1000.', '32 × 32 = 1024 > 1000.', 'So 1² … 31² → 31 square numbers.'],
      why: v => v === 32 ? '32 × 32 = 1024 — too big!' : v === 30 ? 'Try 31 × 31.' : 'Find the biggest n with n × n ≤ 1000.'
    }),
    () => ({
      tag: 'triangle', prompt: 'At a party, every pair of the 15 guests shakes hands once. How many handshakes?', visual: { kind: 'handshake', p: 8 },
      choices: [91, 105, 120, 210, 225].map(v => ({ value: v, label: String(v) })), answer: 105,
      hints: ['Guest 1 shakes 14 hands, guest 2 has 13 new ones…', '14 + 13 + … + 1.'],
      steps: ['New handshakes: 14 + 13 + … + 1.', '= 14 × 15 ÷ 2.', '= 105.'],
      why: v => v === 210 ? 'Each handshake was counted twice.' : v === 120 ? 'The staircase goes up to 14, not 15.' : 'Count NEW handshakes per guest.'
    }),
    () => ({
      tag: 'diff2', prompt: 'Dot rectangles: 2, 6, 12, 20, 30, … (1×2, 2×3, 3×4, …). What is the 10th number?', visual: { kind: 'seq', nums: [2, 6, 12, 20, 30, null], labels: ['1×2', '2×3', '3×4', '4×5', '5×6', '…'] },
      choices: [90, 100, 110, 120, 132].map(v => ({ value: v, label: String(v) })), answer: 110,
      hints: ['The 5th is 5 × 6.', 'The 10th is 10 × 11.'],
      steps: ['The n-th rectangle is n × (n + 1).', '10th: 10 × 11 = 110.', '(Also: each is double a staircase number!)'],
      why: v => v === 100 ? '10 × 10 is a square; these rectangles are n × (n + 1).' : v === 132 ? 'That is 11 × 12, the 11th.' : 'Use n × (n + 1).'
    }),
    () => ({
      tag: 'double', prompt: 'A cell splits into two every hour. You start with 1 cell. How many cells after 10 hours?', visual: { kind: 'seq', nums: [1, 2, 4, 8, null], labels: ['0 h', '1 h', '2 h', '3 h', '…'] },
      choices: [20, 100, 512, 1024, 2048].map(v => ({ value: v, label: String(v) })), answer: 1024,
      hints: ['Each hour doubles.', '2 × 2 × … ten times.'],
      steps: ['After 1 h: 2, 2 h: 4, 3 h: 8 …', 'After 10 h: 2 multiplied 10 times.', '= 1024.'],
      why: v => v === 20 ? 'Doubling is ×2, not +2.' : v === 512 ? 'That is 9 hours.' : 'Keep doubling.'
    })
  ];

  window.PQContent = {
    U, PAL, FIG, figKeys, LIN, linVal, NIGHTS, TEMPLATES: T, BOSS, rnd, pick, shuffle, ord, numChoices, tri, F, binom, fibLike,
    TAGS: {
      step: 'Find the step (what is added)', linear: 'Linear patterns: n-th stage', backwards: 'Working backwards: which stage?',
      triangle: 'Staircase / triangle numbers', square: 'Square numbers', odd: 'Odd numbers build squares', fib: 'Fibonacci (add the last two)',
      pascal: 'Number pyramid (Pascal)', double: 'Doubling patterns', cuts: 'Cuts & pieces (fence-post)', rule: 'Choose the rule from a table', diff2: 'Growing jumps (2nd differences)'
    }
  };
})();
