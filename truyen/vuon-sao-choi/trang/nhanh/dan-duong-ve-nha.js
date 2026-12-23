// Story 3 quick games: chase the empty carriage; the horse climbs trees.
{
  const INK = '#3b2a35';
  // Noid on the horse; x is the middle of the horse, y the ground under the hooves.
  function rider(p, x, y, h, turn = 0, squash = 1) {
    const g = p.g; g.save(); g.translate(x, y); g.rotate(turn); g.scale(1 / Math.sqrt(squash), squash);
    p.img('noid', -h * 0.16, -h * 0.4, h * 0.6, { cut: 0.62 }); p.img('ngua', 0, 0, h * 0.8); g.restore();
  }

  Vuon.quick({
    id: 'da-vung', name: 'Dạ vững!', cover: 'xe-ngua', colour: '#c4dc9a', unit: 'mét', scene: 'duong-rung', focus: 0, pics: ['noid', 'ngua', 'luke-quat'],
    how: 'Chạm để ngựa nhảy, giữ lâu thì nhảy cao. Vấp ba lần là xe chạy mất tiêu.',
    make(api) {
      const GROUND = 668, KINDS = { vit: [54, 46], vung: [92, 18], rau: [84, 78], bui: [58, 62] };
      let y = 0, v = 0, hold = false, things = [], next = 1.4, road = 0, speed = 300, trip = 0, talk = 0, talkAt = 4, who = 0, gap = 0, puffs = 0;
      return {
        down() { if (y >= 0) { v = -760; y = -1; hold = true; api.sound.jump(); } }, up() { hold = false; },
        tick(dt) {
          speed = 310 + Math.min(280, api.time * 4.2); const run = speed * (trip > 0 ? 0.55 : 1);
          road += run * dt; api.score += run * dt / 60; trip -= dt; talk -= dt; next -= dt * run / speed; gap += ((3 - api.lives) * 38 - gap) * dt * 3; puffs += dt;
          if (y < 0) { v += (hold && v < 0 ? 1500 : 2700) * dt; y += v * dt; if (y >= 0) { y = 0; v = 0; } }
          if (api.time > talkAt) { talk = 2.6; talkAt = api.time + 9; who++; }
          if (next <= 0) {
            const kind = api.pick(['vit', 'vung', 'rau', 'bui', 'vit']); things.push({ kind, x: 660, hop: api.rand(0, 6) });
            if (api.time > 22 && Math.random() < 0.3) things.push({ kind: 'vit', x: 660 + 74, hop: 1 });
            next = api.rand(1.15, 2.1) - Math.min(0.3, api.time / 200);
          }
          for (const o of things) {
            o.x -= run * dt; const [w, h] = KINDS[o.kind], low = GROUND + y;
            if (!o.hit && trip < -0.5 && Math.abs(o.x - 150) < w / 2 + 34 && low > GROUND - h + 10) {
              o.hit = true; trip = 0.7; api.sound.bad(); api.burst(o.x, GROUND - 20, o.kind === 'vung' ? '#8a6a4f' : '#fff', 10); api.pop(o.kind === 'vit' ? 'Cháu xin lỗi vịt ạ!' : o.kind === 'rau' ? 'Cháu đền ạ!' : o.kind === 'vung' ? 'Bẹp!' : 'Cháu xin lỗi cái cây ạ!', 230, 440, '#fff', 30);
              if (api.hurt()) { api.end('Noid: Dạ… cháu lạc rồi ạ.', 'noid'); break; }
            } else if (!o.hit && !o.done && o.x < 60) { o.done = true; api.sound.good(); }
          }
          things = things.filter(o => o.x > -80);
        },
        draw(p) {
          const g = p.g, w = 1125, off = road * 0.55 % (w * 2);
          p.back('duong-rung', 0);
          // The painting is tiled with mirrored copies so the edges always meet.
          for (let i = 0; i < 4; i++) { const x = i * w - off; if (x > 600 || x < -w) continue; g.save(); if (i % 2) { g.translate(2 * x + w, 0); g.scale(-1, 1); } g.translate(x, 0); const pic = Vuon.pictureOf('duong-rung'); if (pic) g.drawImage(pic, 0, 0, w + 1, 750); g.restore(); }
          const cx = 442 + gap, jolt = Math.abs(Math.sin(road / 34)) * 5;
          p.img('xe-ngua', cx, 612 - jolt, 190);
          if (talk > 0) { if (talk > 1.3) p.say(who % 3 === 2 ? 'Khách tôi ở đằng sau!' : 'Ngồi vững chưa?', cx - 30, 355, { size: 24, tx: cx + 10, ty: 420 }); else p.say('Dạ vững!', 170, 340 + y * 0.5, { size: 26, tx: 150, ty: 400 + y * 0.5 }); }
          g.fillStyle = '#3b2a3535'; g.beginPath(); g.ellipse(150, GROUND + 4, 78 + y * 0.12, 11, 0, 0, 7); g.fill();
          if (y === 0) for (let i = 0; i < 3; i++) { const k = (puffs * 2.4 + i / 3) % 1; g.fillStyle = `rgba(255,244,226,${0.8 - k * 0.8})`; g.beginPath(); g.arc(88 - k * 60, GROUND - 6 - k * 16, 7 + k * 13, 0, 7); g.fill(); }
          rider(p, 150, GROUND + 8 + y - (y === 0 ? Math.abs(Math.sin(road / 26)) * 9 : 0), 245, trip > 0 ? Math.sin(trip * 30) * 0.12 : y < 0 ? v / 5200 : Math.sin(road / 26) * 0.035);
          for (const o of things) thing(g, o, GROUND + 8, api.time);
        },
      };
    },
  });

  function thing(g, o, y, time) {
    g.save(); g.translate(o.x, y - (o.kind === 'vit' ? Math.abs(Math.sin(time * 8 + o.hop)) * 7 : 0)); g.strokeStyle = INK; g.lineWidth = 4; g.lineJoin = 'round';
    const blob = (x, yy, rx, ry, fill) => { g.beginPath(); g.ellipse(x, yy, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); g.stroke(); };
    const shape = (pts, fill) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
    if (o.kind === 'vit') { shape([[-8, -8], [-8, 0], [2, 0]], '#f29a3c'); shape([[8, -8], [8, 0], [18, 0]], '#f29a3c'); blob(4, -22, 27, 17, '#fffaf0'); blob(-18, -46, 15, 14, '#fffaf0'); shape([[-31, -48], [-46, -43], [-31, -39]], '#f29a3c'); g.beginPath(); g.arc(-22, -49, 2.6, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(8, -24, 10, 0.2, 2.6); g.stroke(); }
    if (o.kind === 'vung') { blob(0, 2, 50, 11, '#8a6a4f'); g.fillStyle = '#b8977a'; g.beginPath(); g.ellipse(-12, -1, 17, 3.5, 0, 0, 7); g.fill(); }
    if (o.kind === 'rau') { for (const [x, c] of [[-24, '#8fbf5a'], [0, '#e2574c'], [24, '#8fbf5a'], [-12, '#f0a33c'], [12, '#8fbf5a']]) blob(x, -56 - (Math.abs(x) === 12 ? 12 : 0), 14, 13, c); shape([[-46, -52], [46, -52], [38, -18], [-38, -18]], '#b97b4c'); g.beginPath(); g.moveTo(-42, -36); g.lineTo(42, -36); g.stroke(); blob(-22, -9, 11, 11, '#8a5a3b'); blob(22, -9, 11, 11, '#8a5a3b'); }
    if (o.kind === 'bui') { blob(-14, -20, 20, 19, '#7fae54'); blob(14, -20, 20, 19, '#7fae54'); blob(0, -40, 21, 20, '#94c163'); g.fillStyle = '#fff'; for (const [x, yy] of [[-10, -42], [12, -26], [-18, -18], [6, -50]]) { g.beginPath(); g.arc(x, yy, 4, 0, 7); g.fill(); } }
    g.restore();
  }

  Vuon.quick({
    id: 'ngua-leo-cay', name: 'Ngựa leo cây', cover: 'ngua', colour: '#a9d3e6', unit: 'mét', lives: 0, scene: 'duong-rung', focus: 0, pics: ['noid', 'luke-khong-tin'],
    how: 'Kéo qua lại cho ngựa đáp trúng cành. Cành khô gãy liền. Hoa vàng thì bật thiệt cao.',
    make(api) {
      const LINES = [[8, 'Cháu xin lỗi cái cây ạ.'], [30, 'Đường này hơi dốc ạ.'], [60, 'Dạ chợ ở trên này hả?'], [100, 'Cháu thấy nhà cháu rồi ạ!'], [140, 'Dạ… nó nhỏ xíu à.'], [190, 'Cháu chào ông mặt trăng ạ.'], [260, 'Mày nhớ đường xuống không?']];
      let x = 300, aim = 300, y = 560, v = -900, cam = 0, keys = 0, top = 640, twigs = [{ x: 300, y: 660, w: 220, kind: 'to' }], line = '', lineFor = 0, told = 0, turn = 0;
      const leaves = Array.from({ length: 26 }, () => [api.rand(0, 600), api.rand(0, 900), api.rand(26, 66), api.rand(0.3, 0.75)]);
      const grow = () => { while (top > cam - 120) { const high = Math.min(1, -top / 9000); top -= api.rand(82, 118) + high * 62; const r = Math.random(), kind = r < 0.09 ? 'hoa' : r < 0.2 + high * 0.24 ? 'kho' : r < 0.36 + high * 0.24 && high > 0.08 ? 'lac' : 'to'; twigs.push({ x: api.rand(80, 520), y: top, w: 150 - high * 46, kind, s: api.rand(0, 6) }); if (kind === 'kho') twigs.push({ x: api.rand(80, 520), y: top - 34, w: 130 - high * 34, kind: 'to', s: 0 }); } };
      grow();
      return {
        down(px, py, key) { if (!key) aim = px; }, move(px) { aim = px; }, key(name, on) { keys = on ? (name === 'left' ? -1 : 1) : 0; },
        tick(dt) {
          if (keys) aim = api.clamp(x + keys * 110, 30, 570);
          const dx = (aim - x) * Math.min(1, dt * 9); x += dx; turn += (api.clamp(dx / dt / 2600, -0.25, 0.25) - turn) * dt * 10;
          const before = y; v += 1750 * dt; y += v * dt; lineFor -= dt;
          for (const t of twigs) {
            if (t.kind === 'lac') t.x += Math.sin(api.time * 1.5 + t.s) * 90 * dt;
            if (t.gone) { t.fall = (t.fall || 0) + dt; continue; }
            if (v > 0 && before <= t.y && y >= t.y && Math.abs(x - t.x) < t.w / 2 + 34) {
              if (t.kind === 'kho') { t.gone = true; api.sound.bad(); api.pop('Rắc!', t.x, t.y - cam, '#ffd8a8', 30); continue; }
              y = t.y; v = t.kind === 'hoa' ? -1420 : -900; t.dip = 1; if (t.kind === 'hoa') { api.sound.great(); api.burst(t.x, t.y - cam, '#ffd45c'); } else api.sound.jump(); break;
            }
          }
          cam = Math.min(cam, y - 330); api.score = Math.max(api.score, (560 - y) / 40);
          if (LINES[told] && api.score >= LINES[told][0]) { line = LINES[told++][1]; lineFor = 2.6; }
          twigs.forEach(t => { t.dip = Math.max(0, (t.dip || 0) - dt * 4); }); twigs = twigs.filter(t => t.y < cam + 860 && !(t.fall > 1)); grow();
          if (y > cam + 860) api.end(api.score < 40 ? 'Noid: Dạ cháu xuống tới đất rồi ạ.' : 'Noid: Dạ cháu biết đường xuống rồi ạ!', 'noid');
        },
        draw(p) {
          const g = p.g, up = Math.min(1, -cam / 9000), mix = (a, b) => a.map((c, i) => Math.round(c + (b[i] - c) * up)), sky = g.createLinearGradient(0, 0, 0, 750);
          sky.addColorStop(0, `rgb(${mix([168, 178, 240], [44, 27, 72])})`); sky.addColorStop(1, `rgb(${mix([255, 214, 226], [140, 96, 170])})`); g.fillStyle = sky; g.fillRect(0, 0, 600, 750);
          if (cam > -700) { g.save(); g.translate(0, -cam); g.beginPath(); g.rect(0, 0, 600, 750); g.globalAlpha = Math.max(0, 1 + cam / 700); g.clip(); p.back('duong-rung', 0); g.restore(); }
          if (up > 0.35) { g.globalAlpha = (up - 0.35) * 1.5; g.fillStyle = '#fff3c4'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(i * 131 % 600, ((i * 97 - cam * 0.06) % 760 + 760) % 760, 2 + i % 3, 0, 7); g.fill(); } g.beginPath(); g.arc(470, 150, 54, 0, 7); g.fill(); g.globalAlpha = 1; }
          g.fillStyle = '#8c6048'; g.strokeStyle = INK; g.lineWidth = 5; const base = Math.min(900, 690 - cam); g.beginPath(); g.moveTo(248, -10); g.lineTo(248, base - 60); g.quadraticCurveTo(244, base, 190, base); g.lineTo(410, base); g.quadraticCurveTo(356, base, 352, base - 60); g.lineTo(352, -10); g.fill(); g.stroke();
          g.strokeStyle = '#6f4a38'; g.lineWidth = 4; for (let i = 0; i < 12; i++) { const yy = ((i * 83 - cam) % 900 + 900) % 900 - 60; if (yy > base - 90) continue; g.beginPath(); g.moveTo(270 + i * 37 % 60, yy); g.lineTo(272 + i * 37 % 60, yy + 40); g.stroke(); }
          for (const [lx, ly, r, k] of leaves) { const yy = ((ly - cam * k) % 900 + 900) % 900 - 70; g.globalAlpha = 0.34; g.fillStyle = up > 0.5 ? '#5d7a63' : '#86b36a'; g.beginPath(); g.arc(lx, yy, r, 0, 7); g.arc(lx + r * 0.9, yy + 8, r * 0.75, 0, 7); g.fill(); } g.globalAlpha = 1;
          for (const t of twigs) {
            g.save(); g.translate(t.x, t.y - cam + (t.dip || 0) * 9 + (t.fall || 0) ** 2 * 700); g.rotate((t.fall || 0) * 1.4); g.lineCap = 'round';
            const dry = t.kind === 'kho', w = t.w / 2; for (const [c, l] of [[INK, 22], [dry ? '#c9b39a' : '#9a6a4c', 14]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(-w, 10); g.quadraticCurveTo(0, 4, w, 10); if (dry) { g.moveTo(-10, 6); g.lineTo(-22, -12); } g.stroke(); }
            if (!dry) for (const s of [-w, w, -w * 0.45, w * 0.5]) { g.beginPath(); g.ellipse(s, 4, 19, 12, s > 0 ? 0.5 : -0.5, 0, 7); g.fillStyle = '#8dbf5f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); }
            if (dry) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 7); g.lineTo(-3, 13); g.stroke(); }
            if (t.kind === 'hoa') { for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(Math.cos(a * 1.257) * 14, -10 + Math.sin(a * 1.257) * 14, 11, 0, 7); g.fillStyle = '#ffd45c'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); } g.beginPath(); g.arc(0, -10, 8, 0, 7); g.fillStyle = '#e2574c'; g.fill(); }
            g.restore();
          }
          rider(p, x, y - cam + 6, 190, turn, v < -700 ? 1.07 : 1);
          if (lineFor > 0) p.say(line, x + (x > 300 ? -120 : 120), y - cam - 170, { width: 240, size: 22, tx: x, ty: y - cam - 150 });
        },
      };
    },
  });
}
