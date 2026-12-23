// Story 3 quick games: chase the empty carriage; the horse climbs trees.
{
  // Noid on the horse; x is the middle of the horse, y the ground under the hooves.
  function rider(p, x, y, h, turn = 0, squash = 1) {
    const g = p.g; g.save(); g.translate(x, y); g.rotate(turn); g.scale(1 / Math.sqrt(squash), squash);
    p.img('noid', -h * 0.16, -h * 0.4, h * 0.6, { cut: 0.62 }); p.img('ngua', 0, 0, h * 0.8); g.restore();
  }

  Vuon.quick({
    id: 'da-vung', name: 'Dạ vững!', cover: 'xe-ngua', colour: '#c4dc9a', unit: 'mét', scene: 'duong-rung', focus: 0, pics: ['noid', 'ngua', 'luke-quat', 'do/vit', 'do/vung-bun', 'do/xe-rau', 'do/bui-hoa'],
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
          for (const o of things) thing(p, o, GROUND + 8, api.time);
        },
      };
    },
  });

  // Heights are a little more than what the horse has to clear.
  const LOOK = { vit: ['vit', 62], vung: ['vung-bun', 38], rau: ['xe-rau', 84], bui: ['bui-hoa', 66] };
  function thing(p, o, y, time) {
    const [name, h] = LOOK[o.kind];
    p.img(`do/${name}`, o.x, y + (o.kind === 'vung' ? 14 : 0) - (o.kind === 'vit' ? Math.abs(Math.sin(time * 8 + o.hop)) * 7 : 0), h);
  }

  // The trunk is one short piece repeated, every other one upside down so the bark meets.
  function trunk(g, base) {
    const piece = Vuon.pictureOf('do/than-cay'), root = Vuon.pictureOf('do/goc-cay');
    if (!piece || !root) return;
    const WIDE = 110, EDGE = 18, cut = piece.naturalHeight - 2 * EDGE, tall = WIDE * cut / piece.naturalWidth, rootW = WIDE * 1.97, rootH = rootW * (root.naturalHeight - EDGE) / root.naturalWidth, top = base - rootH;
    for (let k = Math.max(0, Math.floor((top - 750) / tall)); top - k * tall > 0; k++) {
      g.save(); g.translate(300, top - (k + 0.5) * tall); if (k % 2) g.scale(1, -1);
      g.drawImage(piece, 0, EDGE, piece.naturalWidth, cut, -WIDE / 2, -tall / 2 - 0.5, WIDE, tall + 1); g.restore();
    }
    if (top < 750) g.drawImage(root, 0, EDGE, root.naturalWidth, root.naturalHeight - EDGE, 298 - rootW / 2, top, rootW, rootH);
  }
  // y is where hooves land. A dry twig snaps into two halves.
  function twig(p, t, y) {
    const g = p.g, w = t.w + 44;
    if (t.kind !== 'kho') { const flower = t.kind === 'hoa'; p.thing(flower ? 'canh-hoa' : 'canh-xanh', t.x, y + w * (flower ? -0.02 : 0.03), w); return; }
    const i = Vuon.pictureOf('do/canh-kho'), fall = t.fall || 0;
    if (!i) return;
    const crack = 0.486, h = w * i.naturalHeight / i.naturalWidth;
    for (const [from, part, side] of [[0, crack, -1], [crack, 1 - crack, 1]]) {
      g.save(); g.translate(t.x + (from + part / 2 - 0.5) * w + side * fall * 40, y + w * 0.04 + fall ** 2 * 700); g.rotate(side * fall * 2);
      g.drawImage(i, from * i.naturalWidth, 0, part * i.naturalWidth, i.naturalHeight, -part * w / 2, -h / 2, part * w, h); g.restore();
    }
  }

  Vuon.quick({
    id: 'ngua-leo-cay', name: 'Ngựa leo cây', cover: 'ngua', colour: '#a9d3e6', unit: 'mét', lives: 0, scene: 'duong-rung', focus: 0, pics: ['noid', 'luke-khong-tin', 'do/canh-xanh', 'do/canh-kho', 'do/canh-hoa', 'do/than-cay', 'do/goc-cay', 'do/tan-la', 'do/mat-trang'],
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
          if (up > 0.35) { g.globalAlpha = (up - 0.35) * 1.5; g.fillStyle = '#fff3c4'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(i * 131 % 600, ((i * 97 - cam * 0.06) % 760 + 760) % 760, 2 + i % 3, 0, 7); g.fill(); } p.thing('mat-trang', 470, 150, 116); g.globalAlpha = 1; }
          for (const [lx, ly, r, k] of leaves) p.thing('tan-la', lx, ((ly - cam * k) % 900 + 900) % 900 - 70, r * 2.8, { alpha: 0.4 });
          trunk(g, 690 - cam);
          for (const t of twigs) twig(p, t, t.y - cam + (t.dip || 0) * 9);
          rider(p, x, y - cam + 6, 190, turn, v < -700 ? 1.07 : 1);
          if (lineFor > 0) p.say(line, x + (x > 300 ? -120 : 120), y - cam - 170, { width: 240, size: 22, tx: x, ty: y - cam - 150 });
        },
      };
    },
  });
}
