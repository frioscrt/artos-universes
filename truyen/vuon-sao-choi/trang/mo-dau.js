// The opening: Riina behind her crystal ball. Eight comets circle inside; pressing the ball opens the sky,
// where each comet lands on the brightest star of its owner's constellation and lights it up.
{
  const { el } = Vuon;
  const W = 600, H = 800, INK = '#2f1a3d', BALL = { x: 299, y: 566, r: 126, floor: 668 };
  // Middle and top of each constellation, its stars (the comet lands on the first one), the lines between them, and its comet.
  const STARS = [
    { name: 'Noah', cx: 168, top: 46, dots: [[116, 84], [156, 53], [197, 84], [188, 152], [123, 152], [73, 114], [240, 114], [263, 69]], lines: '01 12 23 34 40 05 54 36 67', r: 19, main: '#ff5a3c', tail: '#ffb04a' },
    { name: 'Riina', cx: 430, top: 40, dots: [[410, 47], [470, 56], [461, 110], [438, 148], [362, 158], [346, 126], [404, 106]], lines: '01 12 23 34 45 56 60', r: 18, main: '#b58aff', tail: '#7e58d8' },
    { name: 'Sylvie', cx: 166, top: 212, dots: [[75, 246], [117, 264], [158, 226], [197, 264], [261, 239], [186, 316], [130, 316], [255, 307]], lines: '01 12 23 34 45 56 61 60 47', r: 18, main: '#ffa032', tail: '#ffd45c' },
    { name: 'Luke', cx: 436, top: 206, dots: [[357, 290], [410, 272], [412, 217], [462, 222], [467, 319], [354, 324], [499, 226], [538, 249], [497, 260]], lines: '01 12 23 34 45 50 36 67 78 86', r: 19, main: '#86ccff', tail: '#4e8fe8' },
    { name: 'Clevia', cx: 166, top: 378, dots: [[98, 396], [211, 385], [229, 434], [218, 496], [107, 496], [89, 441], [264, 394]], lines: '01 12 23 34 45 50 52 26', r: 20, main: '#e8487a', tail: '#a3285e' },
    { name: 'Silas', cx: 434, top: 374, dots: [[357, 408], [401, 383], [428, 399], [458, 383], [502, 408], [431, 451], [403, 496], [467, 489]], lines: '01 12 23 34 45 50 56 57', r: 19, main: '#b4d645', tail: '#6f9a2e' },
    { name: 'Noid', cx: 166, top: 544, dots: [[114, 555], [160, 589], [206, 555], [225, 596], [220, 664], [98, 664], [96, 596]], lines: '01 12 23 34 45 56 60 61 13', r: 17, main: '#a4f2cd', tail: '#4fc79b' },
    { name: 'Leon', cx: 434, top: 542, dots: [[366, 565], [410, 585], [396, 646], [339, 635], [447, 612], [506, 589], [534, 632], [458, 660]], lines: '01 12 23 30 14 45 56 67 74', r: 18, main: '#dcd9e8', tail: '#908ba6' },
  ];
  for (const s of STARS) [s.x, s.y] = s.dots[0];
  const CANDLES = [[51, 320, 62], [84, 378, 44], [571, 392, 58]];
  const HEADING = -0.5; // up and to the right
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wave = (t, speed, size, shift = 0) => Math.sin(t * speed + shift) * size;
  // Each star flies the way its owner behaves.
  const HABIT = {
    Noah: t => [wave(t, 9, 5) + wave(t, 2.1, 9), wave(t, 11, 4), wave(t, 8, 0.08)],
    Riina: t => { const k = t % 9; return k < 1.4 ? [Math.sin(k / 1.4 * 6.283) * 26, (1 - Math.cos(k / 1.4 * 6.283)) * -16, k / 1.4 * 6.283] : [wave(t, 1.1, 6), wave(t, 1.6, 5), 0]; },
    Sylvie: t => [wave(t, 1.7, 9), Math.abs(wave(t, 3, 9)) * -1, wave(t, 3, 0.1)],
    Luke: t => [wave(t, 1.3, 7) + (Math.sin(t * 1.9) > 0.55 ? wave(t, 55, 3.5) : 0), wave(t, 2, 5), wave(t, 2, 0.07)],
    Clevia: t => [wave(t, 1.2, 7), wave(t, 2.2, 7), wave(t, 1.2, 0.09)],
    Silas: t => [wave(t, 2.3, 9), wave(t, 3.7, 6), wave(t, 4, 0.1)],
    Noid: t => [wave(t, 1.6, 8), wave(t, 2.4, 6), wave(t, 13, 0.045)],
    Leon: t => [wave(t, 0.5, 6), wave(t, 0.7, 5), wave(t, 0.4, 0.13) + 0.1],
  };

  function starPath(g, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.6 : r * 1.14; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); }
  function tail(g, s, long, t, i) {
    const grad = g.createLinearGradient(0, 0, -long, 0);
    grad.addColorStop(0, s.main); grad.addColorStop(0.35, `${s.tail}cc`); grad.addColorStop(1, `${s.tail}00`);
    g.fillStyle = grad;
    for (const [wide, length, bend] of [[0.95, 0.72, -0.5], [0.95, 0.8, 0.55], [0.78, 1, 0]]) {
      const w = s.r * wide, l = long * length, sway = wave(t, 3, s.r * 0.28, i + bend * 3) + bend * s.r * 1.5;
      g.beginPath(); g.moveTo(0, -w); g.quadraticCurveTo(-l * 0.5, -w * 0.7 + sway * 0.4, -l, sway); g.quadraticCurveTo(-l * 0.5, w * 0.7 + sway * 0.4, 0, w); g.fill();
    }
    g.fillStyle = '#fff'; for (let n = 0; n < 7; n++) { const k = (t * 0.55 + n / 7 + i * 0.13) % 1; g.globalAlpha = (1 - k) * 0.9; g.beginPath(); g.arc(-k * long * 1.05, Math.sin(n * 9 + i) * s.r * (0.4 + k * 0.5), s.r * 0.09 * (1.4 - k), 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  function face(g, s, t) {
    const r = s.r, blink = (t + s.x) % 4.3 < 0.13, eye = (x, tall = 0.17) => { g.beginPath(); g.ellipse(x * r, -0.02 * r, r * 0.1, blink ? r * 0.02 : r * tall, 0, 0, 7); g.fill(); };
    const line = (...p) => { g.beginPath(); g.moveTo(p[0] * r, p[1] * r); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i] * r, p[i + 1] * r, p[i + 2] * r, p[i + 3] * r); g.stroke(); };
    const open = (w, h) => { g.beginPath(); g.ellipse(0, r * 0.32, r * w, r * h, 0, 0, 7); g.fill(); };
    g.fillStyle = g.strokeStyle = INK; g.lineWidth = r * 0.085; g.lineCap = 'round';
    if (s.name === 'Noah') { eye(-0.28); eye(0.28); g.beginPath(); g.arc(0, r * 0.2, r * 0.22, 0, Math.PI); g.fill(); }
    if (s.name === 'Riina') { eye(-0.28, 0.12); eye(0.28, 0.12); line(-0.1, 0.32, 0, 0.32, 0.1, 0.32); }
    if (s.name === 'Sylvie') { eye(-0.28); line(0.16, 0, 0.28, -0.14, 0.4, 0); line(-0.2, 0.24, 0, 0.46, 0.2, 0.24); }
    if (s.name === 'Luke') { eye(-0.27); eye(0.27); line(-0.46, -0.34, -0.3, -0.26, -0.12, -0.2); line(0.46, -0.34, 0.3, -0.26, 0.12, -0.2); if (Math.sin(t * 1.9) > 0.55) open(0.17, 0.13); else line(-0.17, 0.38, 0, 0.24, 0.17, 0.38); }
    if (s.name === 'Clevia') { eye(-0.28); eye(0.28); const chew = Math.abs(wave(t, 5, 0.05)); g.beginPath(); g.ellipse(r * 0.12, r * 0.3, r * (0.13 + chew), r * (0.09 - chew * 0.5), 0, 0, 7); g.stroke(); }
    if (s.name === 'Silas') { eye(-0.28); eye(0.28); open(0.15, 0.05 + Math.abs(wave(t, 9, 0.13))); }
    if (s.name === 'Noid') { eye(-0.28); eye(0.28); line(-0.44, -0.2, -0.3, -0.34, -0.16, -0.32); line(0.44, -0.2, 0.3, -0.34, 0.16, -0.32); line(-0.14, 0.32, -0.05, 0.24, 0, 0.32, 0.06, 0.4, 0.14, 0.32); }
    if (s.name === 'Leon') { line(-0.4, 0, -0.28, 0.05, -0.15, 0); line(0.15, 0, 0.28, 0.05, 0.4, 0); line(-0.1, 0.32, 0, 0.31, 0.1, 0.33); }
    g.globalAlpha = 0.45; g.fillStyle = '#ff7a9c'; for (const x of [-0.47, 0.47]) { g.beginPath(); g.ellipse(x * r, r * 0.2, r * 0.1, r * 0.06, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  function comet(g, s, i, x, y, size, t, heading, full, loose = 1) {
    const [dx, dy, turn] = calm ? [0, 0, 0] : HABIT[s.name](t);
    g.save(); g.translate(x + dx * size * loose, y + dy * size * loose); g.scale(size, size);
    g.save(); g.rotate(heading); tail(g, s, s.r * (full ? 2.6 + loose * 2.8 : 4.2), t, i); g.restore();
    const glow = g.createRadialGradient(0, 0, s.r * 0.4, 0, 0, s.r * 2); glow.addColorStop(0, `${s.main}99`); glow.addColorStop(1, `${s.main}00`); g.fillStyle = glow; g.beginPath(); g.arc(0, 0, s.r * 2, 0, 7); g.fill();
    g.rotate(turn); g.lineJoin = 'round'; starPath(g, s.r); g.strokeStyle = INK; g.lineWidth = s.r * 0.42; g.stroke(); g.strokeStyle = s.main; g.lineWidth = s.r * 0.24; g.stroke(); g.fillStyle = s.main; g.fill();
    g.fillStyle = '#ffffff70'; g.beginPath(); g.ellipse(-s.r * 0.1, -s.r * 0.5, s.r * 0.2, s.r * 0.12, -0.5, 0, 7); g.fill();
    if (full) face(g, s, t);
    g.restore();
  }

  function insideBall(g, t) {
    const { x, y, r, floor } = BALL, inner = r * 0.93;
    for (const [cx, cy, size] of CANDLES) { const k = size * (1 + wave(t, 7, 0.08, cx) + wave(t, 13, 0.05)), glow = g.createRadialGradient(cx, cy, 0, cx, cy, k); glow.addColorStop(0, '#ffcf7a66'); glow.addColorStop(1, '#ffcf7a00'); g.fillStyle = glow; g.fillRect(cx - k, cy - k, k * 2, k * 2); }
    // The cushion hides the bottom of the ball.
    g.save(); g.beginPath(); g.rect(x - r, y - r, r * 2, floor - y + r); g.clip(); g.beginPath(); g.arc(x, y, inner, 0, 7); g.clip();
    g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { g.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 2); g.beginPath(); g.arc(x + Math.cos(i * 2.4) * inner * Math.sqrt(i / 26), y + Math.sin(i * 2.4) * inner * Math.sqrt(i / 26), 1 + i % 3 * 0.6, 0, 7); g.fill(); } g.globalAlpha = 1;
    // Two rings, so that eight stars never pile up; the far side is drawn smaller and first.
    STARS.map((s, i) => { const a = t * (0.5 + (i % 2) * 0.12) * (i % 2 ? 1 : -1) + i * Math.PI / 4 * (i % 2 ? 1 : 1), wide = i % 2 ? 86 : 52, tall = i % 2 ? 64 : 32; return { s, i, a, depth: Math.sin(a), px: x + Math.cos(a) * wide, py: y - 16 + Math.sin(a) * tall, heading: Math.atan2(Math.cos(a) * tall, -Math.sin(a) * wide) + (i % 2 ? 0 : Math.PI) }; })
      .sort((a, b) => a.depth - b.depth).forEach(o => comet(g, o.s, o.i, o.px, o.py, 0.63 + o.depth * 0.12, t, o.heading, false));
    g.restore();
    g.fillStyle = '#ffffffb0'; g.beginPath(); g.ellipse(x - 68, y - 80, 22, 11, -0.75, 0, 7); g.fill(); g.beginPath(); g.arc(x - 94, y - 48, 5, 0, 7); g.fill();
    g.strokeStyle = `rgba(255,226,170,${0.4 + wave(t, 2.4, 0.3)})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r * 0.985, 2.5, 6.92); g.stroke();
  }
  // Plain stars and thin lines, drawn outwards from the comet one line after another.
  function constellation(g, s, i, t, shown, hot) {
    if (shown <= 0) return;
    const lines = s.lines.split(' '), lit = new Map([[0, 1]]); g.save(); g.lineCap = 'round';
    lines.forEach((pair, n) => {
      const k = Math.max(0, Math.min(1, shown * lines.length - n)); if (!k) return;
      const [ax, ay] = s.dots[pair[0]], [bx, by] = s.dots[pair[1]], x = ax + (bx - ax) * k, y = ay + (by - ay) * k;
      if (k === 1) lit.set(+pair[1], 1);
      g.strokeStyle = s.main; for (const [wide, alpha] of [[hot ? 13 : 8, hot ? 0.3 : 0.16], [hot ? 3 : 2.2, hot ? 1 : 0.8]]) { g.lineWidth = wide; g.globalAlpha = alpha; g.beginPath(); g.moveTo(ax, ay); g.lineTo(x, y); g.stroke(); }
    });
    for (const n of lit.keys()) {
      if (!n) continue;
      const [x, y] = s.dots[n], r = (n % 3 ? 5.2 : 7.2) * (hot ? 1.25 : 1) * (calm ? 1 : 1 + wave(t, 2.2, 0.16, n * 2 + i)), glow = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
      glow.addColorStop(0, s.main); glow.addColorStop(1, `${s.main}00`); g.globalAlpha = 0.75; g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill();
      g.globalAlpha = 1; g.fillStyle = '#fffdf2'; g.beginPath(); for (let c = 0; c < 8; c++) { const angle = c * Math.PI / 4 - Math.PI / 2, d = c % 2 ? r * 0.42 : r * 1.35; g[c ? 'lineTo' : 'moveTo'](x + Math.cos(angle) * d, y + Math.sin(angle) * d); } g.fill();
    }
    g.restore();
  }

  let opened = false; // stays open while moving between profiles
  Vuon.opening = holder => {
    if (holder.children.length) return holder.wake();
    const ball = el('canvas', { width: W, height: H }), sky = el('canvas', { width: W, height: H });
    const press = el('button', { type: 'button', className: 'bam-cau', ariaLabel: 'Mở quả cầu, coi tám ngôi sao' });
    let hot = null;
    const links = STARS.map(s => {
      const link = el('a', { className: 'sao', href: `#ho-so-${s.name.toLowerCase()}` }, el('b', { textContent: s.name }));
      link.style.left = `${s.cx / W * 100}%`; link.style.top = `${(s.top - 7) / H * 100}%`; link.style.setProperty('--mau', s.main);
      link.onpointerenter = () => { hot = s; }; link.onpointerleave = () => { hot = null; };
      return link;
    });
    const close = el('button', { type: 'button', className: 'ra-cau', textContent: 'Úp quả cầu lại' });
    const outside = el('div', { className: 'canh ngoai' }, el('img', { src: 'hinh/riina-qua-cau.webp', width: 1200, height: 1600, alt: 'Riina ngồi sau quả cầu pha lê' }), ball, el('h1', { textContent: 'Vườn Sao Chổi' }), press, el('span', { className: 'moi', textContent: 'Bấm vào quả cầu' }));
    const inside = el('div', { className: 'canh trong' }, el('img', { src: 'hinh/ban-do-sao.webp', width: 1200, height: 1600, alt: '' }), sky, el('nav', { ariaLabel: 'Tám ngôi sao, tám người' }, ...links), close);
    holder.replaceChildren(outside, inside);

    let raf = 0, t = 0, last = 0, since = 9;
    const set = (value, quick) => { opened = value; since = value && !quick ? 0 : 9; holder.classList.toggle('mo', value); holder.classList.toggle('lien', !!quick); inside.inert = !value; outside.inert = value; };
    press.onclick = () => { set(true); links[0].focus({ preventScroll: true }); };
    close.onclick = () => { set(false); press.focus({ preventScroll: true }); };
    function fit(c) { const wide = Math.round(c.clientWidth * Math.min(devicePixelRatio || 1, 2)) || W; if (c.width !== wide) { c.width = wide; c.height = Math.round(wide * H / W); } const g = c.getContext('2d'), k = c.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); return g; }
    function draw() {
      if (!opened || since < 1) insideBall(fit(ball), t);
      if (!opened) return;
      const g = fit(sky);
      // Dust streams the other way, so the comets seem to rush on.
      g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const k = (t * (0.1 + i % 5 * 0.035) + i * 0.618) % 1, x = 660 - k * 760 + (i * 53 % 240) - 100, y = (i * 149 % 800) + k * 380 - 160; g.globalAlpha = 0.15 + i % 4 * 0.08; g.lineWidth = 1 + i % 3 * 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24, y - 13); g.stroke(); } g.globalAlpha = 1;
      const landed = i => since - 1 - (7 - i) * 0.09;
      STARS.forEach((s, i) => constellation(g, s, i, t, calm ? 1 : Math.min(1, landed(i) / 1.1), s === hot));
      STARS.map((s, i) => [s, i]).reverse().forEach(([s, i]) => {
        const k = calm ? 1 : Math.max(0, Math.min(1, (since - 0.12 - (7 - i) * 0.09) / 0.85)), e = 1 - (1 - k) ** 3; if (!k) return;
        const x = BALL.x + (s.x - BALL.x) * e, y = BALL.y + (s.y - BALL.y) * e, away = Math.atan2(s.y - BALL.y, s.x - BALL.x);
        comet(g, s, i, x, y, 0.25 + e * 0.75, t + i * 1.7, away + (HEADING - away) * e ** 3, true, 1 - e * 0.6);
      });
    }
    function tick(now) {
      if (!holder.isConnected || !holder.offsetParent) { raf = 0; return; }
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; t += calm ? 0 : dt; since += dt;
      draw(); raf = calm && since > 1 && !opened ? 0 : requestAnimationFrame(tick);
    }
    holder.wake = () => { set(opened, true); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    holder.wake();
  };
}
