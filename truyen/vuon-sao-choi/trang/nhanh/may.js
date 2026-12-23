// Shared cabinet for the quick games: a 600 x 750 canvas with score, lives, sound, start and end cards.
{
  const { el, button, memory, finish, picture, pick } = Vuon;
  const W = 600, H = 750, INK = '#3b2a35', FONT = '"Baloo 2","Be Vietnam Pro",sans-serif';
  const pictures = {};
  const load = name => pictures[name] ??= new Promise(done => { const i = new Image(); i.onload = i.onerror = () => { i.ready = i.naturalWidth > 0; pictures[name].image = i; done(); }; i.src = picture(name); });
  Vuon.pictureOf = name => { const i = pictures[name]?.image; return i?.ready ? i : null; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);

  let audio = null;
  const quiet = () => memory.read('tat-tieng', false);
  // One short note: start and end pitch in Hz, length in seconds.
  function note(from, to = from, length = 0.12, type = 'triangle', loud = 0.12, delay = 0) {
    if (quiet()) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = audio.currentTime + delay, o = audio.createOscillator(), v = audio.createGain();
      o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
      v.gain.setValueAtTime(loud, t); v.gain.exponentialRampToValueAtTime(0.001, t + length);
      o.connect(v).connect(audio.destination); o.start(t); o.stop(t + length);
    } catch { /* no sound on this device */ }
  }
  const sound = {
    good() { note(620, 930, 0.1); }, great() { note(660, 660, 0.09); note(990, 990, 0.16, 'triangle', 0.12, 0.08); },
    keng() { note(2100, 1900, 0.5, 'sine', 0.12); note(3150, 2900, 0.35, 'sine', 0.06); }, bad() { note(260, 90, 0.28, 'sawtooth', 0.08); },
    jump() { note(320, 640, 0.14, 'sine', 0.13); }, blip() { note(rand(300, 460), rand(300, 460), 0.05, 'square', 0.025); }, end() { [520, 415, 330, 260].forEach((f, i) => note(f, f, 0.18, 'triangle', 0.12, i * 0.15)); },
  };

  function painter(g) {
    const p = {
      g,
      // x is the middle of the picture, y its bottom edge.
      img(name, x, y, h, { flip, turn = 0, squash = 1, alpha = 1, cut } = {}) {
        load(name);
        const i = pictures[name].image;
        if (!i?.ready) return;
        const part = cut || 1, w = h * i.naturalWidth / (i.naturalHeight * part);
        g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(turn); g.scale((flip ? -1 : 1) / Math.sqrt(squash), squash);
        g.drawImage(i, 0, 0, i.naturalWidth, i.naturalHeight * part, -w / 2, -h, w, h); g.restore();
      },
      back(name, focus = 0.5) {
        const i = pictures[name]?.image;
        if (!i?.ready) { g.fillStyle = '#8f6aa3'; g.fillRect(0, 0, W, H); return; }
        const s = H / i.naturalHeight, w = i.naturalWidth * s;
        g.drawImage(i, -(w - W) * focus, 0, w, H);
      },
      text(t, x, y, size, { fill = INK, line = '', align = 'center', turn = 0, thick = size * 0.22 } = {}) {
        g.save(); g.translate(x, y); g.rotate(turn); g.font = `800 ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
        if (line) { g.strokeStyle = line; g.lineWidth = thick; g.strokeText(t, 0, 0); }
        g.fillStyle = fill; g.fillText(t, 0, 0); g.restore();
      },
      box(x, y, w, h, r, fill, line = INK, thick = 4) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = thick; g.stroke(); } },
      wrap(t, width, size) {
        g.font = `700 ${size}px "Be Vietnam Pro",sans-serif`;
        const lines = [''];
        for (const w of t.split(' ')) { const next = lines.at(-1) ? `${lines.at(-1)} ${w}` : w; if (g.measureText(next).width > width && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = next; }
        return lines;
      },
      // A speech bubble centred on x with its bottom at y; the tail points to (tx, ty).
      say(t, x, y, { width = 230, size = 24, tx = x, ty = y + 26, fill = '#fff' } = {}) {
        const lines = p.wrap(t, width, size), w = Math.max(...lines.map(l => g.measureText(l).width)) + 40, h = lines.length * size * 1.3 + 24;
        x = clamp(x, w / 2 + 10, W - w / 2 - 10); y = Math.max(y, h + 8);
        const root = clamp(tx, x - w / 2 + 34, x + w / 2 - 34);
        g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = fill;
        const shape = () => { g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, Math.min(26, h / 2)); g.moveTo(root - 12, y - 4); g.lineTo(tx, ty); g.lineTo(root + 12, y - 4); };
        shape(); g.stroke(); shape(); g.fill();
        g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${size}px "Be Vietnam Pro",sans-serif`;
        lines.forEach((l, i) => g.fillText(l, x, y - h + 12 + size * 0.65 + i * size * 1.3));
      },
      halo(x, y, w, turn = 0) {
        g.save(); g.translate(x, y); g.rotate(turn);
        for (const [c, l] of [[INK, w * 0.17], ['#f0b440', w * 0.11], ['#ffe9a3', w * 0.035]]) { g.beginPath(); g.ellipse(0, 0, w / 2, w * 0.17, 0, 0, 7); g.strokeStyle = c; g.lineWidth = l; g.stroke(); }
        g.restore();
      },
    };
    return p;
  }

  /* make(api) returns { tick(dt), draw(p), down?(x, y), move?(x, y), up?(), key?(name, pressed) }.
     Arrow keys arrive as 'left' and 'right'; space and Enter arrive as a press in the middle. */
  Vuon.quick = def => Vuon.add({
    ...def, look: 'nhanh', rule: '',
    open(stage) {
      const canvas = el('canvas', { tabIndex: 0 }), g = canvas.getContext('2d'), p = painter(g), card = el('div', { className: 'bia-tro' });
      const mute = el('button', { type: 'button', className: 'tieng' });
      const nameMute = () => { mute.textContent = quiet() ? 'Bật tiếng' : 'Tắt tiếng'; };
      mute.onclick = () => { memory.write('tat-tieng', !quiet()); nameMute(); }; nameMute();
      canvas.setAttribute('aria-label', `${def.name}. ${def.how}`);
      const frame = el('div', { className: 'may-choi' }, canvas, card);
      stage.replaceChildren(frame, mute);
      let game = null, api = null, raf = 0, last = 0, alive = true, bits = [], shake = 0, stopAt = 0;
      const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

      const best = () => memory.read('ky-luc', {})[def.id] || 0;
      function start() {
        card.hidden = true; bits = []; shake = 0; stopAt = 0;
        api = {
          W, H, score: 0, lives: def.lives ?? 3, time: 0, over: null, sound, rand, clamp, pick,
          pop(text, x, y, fill = '#fff', size = 34) { bits.push({ text, x, y, fill, size, age: 0 }); },
          burst(x, y, fill = '#ffd45c', n = 12) { for (let i = 0; i < n; i++) { const a = rand(0, 6.3), v = rand(90, 330); bits.push({ x, y, dx: Math.cos(a) * v, dy: Math.sin(a) * v - 90, fill, size: rand(4, 9), age: 0 }); } },
          shake(n = 10) { shake = calm ? 0 : n; },
          // Loses one life; returns true when it was the last.
          hurt() { api.lives--; api.shake(); if (def.lives !== 0 && api.lives <= 0) return true; return false; },
          // Freezes play, shows the last moment for a beat, then the end card.
          end(line, pose) { if (api.over) return; api.over = { line, pose }; stopAt = api.time + 0.9; sound.end(); },
        };
        game = def.make(api); canvas.game = game; canvas.api = api;
        canvas.focus({ preventScroll: true });
      }
      function cover() {
        card.hidden = false;
        card.replaceChildren(el('img', { src: picture(def.cover), alt: '' }), el('div', { className: 'the' }, el('h3', { textContent: def.name }), el('p', { textContent: def.how }),
          el('div', { className: 'hang' }, button('Chơi', start)), best() ? el('p', { className: 'ky-luc', textContent: `Kỷ lục của cậu: ${best()} ${def.unit}` }) : ''));
      }
      function ending() {
        const score = Math.floor(api.score), old = best(), fresh = score > old;
        if (fresh) memory.write('ky-luc', { ...memory.read('ky-luc', {}), [def.id]: score });
        finish(def.id);
        card.hidden = false;
        card.replaceChildren(el('img', { src: picture(api.over.pose), alt: '' }), el('div', { className: 'the' }, el('p', { className: 'cau-cuoi', textContent: api.over.line }),
          el('p', { className: 'so-diem' }, el('b', { textContent: score }), ` ${def.unit}`), el('p', { className: 'ky-luc', textContent: fresh && old ? 'Kỷ lục mới!' : `Kỷ lục: ${Math.max(old, score)} ${def.unit}` }), el('div', { className: 'hang' }, button('Chơi lại', start))));
        game = null;
      }

      function fit() { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5); canvas.width = Math.round(r.width * d) || W; canvas.height = Math.round(canvas.width * H / W); }
      function frameTick(now) {
        if (!alive) return;
        raf = requestAnimationFrame(frameTick);
        const dt = Math.min(0.04, (now - last) / 1000 || 0); last = now;
        step(dt);
      }
      function step(dt) {
        if (game) {
          api.time += dt;
          if (!api.over) game.tick(dt); else if (api.time > stopAt) return ending();
          shake = Math.max(0, shake - dt * 40);
          bits.forEach(b => { b.age += dt; if (b.dx !== undefined) { b.x += b.dx * dt; b.y += b.dy * dt; b.dy += 700 * dt; } else b.y -= 55 * dt; });
          bits = bits.filter(b => b.age < 0.9);
        }
        const s = canvas.width / W;
        g.setTransform(s, 0, 0, s, 0, 0);
        if (!game) { if (def.scene) p.back(def.scene, def.focus); return; }
        if (shake) g.translate(rand(-shake, shake), rand(-shake, shake));
        game.draw(p);
        for (const b of bits) { g.globalAlpha = Math.min(1, (0.9 - b.age) * 3); if (b.text) p.text(b.text, b.x, b.y, b.size, { fill: b.fill, line: INK }); else { g.fillStyle = b.fill; g.beginPath(); g.arc(b.x, b.y, b.size, 0, 7); g.fill(); } g.globalAlpha = 1; }
        g.setTransform(s, 0, 0, s, 0, 0);
        p.box(12, 12, 40 + `${Math.floor(api.score)}`.length * 20 + def.unit.length * 11, 46, 23, '#fffaf2', INK, 3);
        g.font = `800 32px ${FONT}`; const n = `${Math.floor(api.score)}`, wide = g.measureText(n).width;
        p.text(n, 28, 37, 32, { align: 'left' }); p.text(def.unit, 36 + wide, 38, 20, { align: 'left' });
        if (def.lives !== 0) for (let i = 0; i < (def.lives ?? 3); i++) heart(W - 34 - i * 42, 36, i < api.lives);
      }
      function heart(x, y, full) { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-30, -6, -12, -24, 0, -9); g.bezierCurveTo(12, -24, 30, -6, 0, 14); g.fillStyle = full ? '#e2574c' : '#3b2a3560'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); g.restore(); }

      const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
      const live = () => game && !api.over;
      canvas.onpointerdown = e => { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } if (live()) game.down?.(...at(e)); };
      canvas.onpointermove = e => { if (live()) game.move?.(...at(e)); };
      canvas.onpointerup = canvas.onpointercancel = () => { if (live()) game.up?.(); };
      canvas.oncontextmenu = e => e.preventDefault();
      const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', a: 'left', d: 'right' };
      const onKey = e => {
        if (!live() || e.target.closest?.('button,a')) return;
        const pressed = e.type === 'keydown';
        if (KEYS[e.key]) { e.preventDefault(); game.key?.(KEYS[e.key], pressed); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (pressed && !e.repeat) game.down?.(W / 2, H / 2, true); if (!pressed) game.up?.(); }
      };
      addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('resize', fit);
      const blur = () => { last = performance.now(); if (live()) game.up?.(); };
      document.addEventListener('visibilitychange', blur);
      canvas.step = step;
      [def.cover, def.scene, ...(def.pics || [])].filter(Boolean).forEach(load);
      cover(); fit(); raf = requestAnimationFrame(frameTick);
      return () => { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', blur); };
    },
  });
}
