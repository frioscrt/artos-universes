// Story 5 quick games: serve the queue while Noah shouts nonsense; balance a bucket of ginger tea.
{
  const INK = '#3b2a35';
  const DRINKS = [['Trà sữa', '#d9b08c'], ['Trà gừng', '#e8a63a'], ['Cà phê', '#6b4636'], ['Nước chanh', '#e3ea8a']], SIZES = ['nhỏ', 'lớn'];
  // A cup standing on y, h tall.
  function cup(p, x, y, h, colour, { turn = 0, full = 1 } = {}) {
    const g = p.g, w = h * 0.92; g.save(); g.translate(x, y); g.rotate(turn); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(3, h * 0.045);
    g.beginPath(); g.ellipse(w * 0.53, -h * 0.52, w * 0.2, h * 0.24, 0, 0, 7); g.lineWidth = h * 0.15; g.stroke(); g.strokeStyle = '#fffaf2'; g.lineWidth = h * 0.075; g.stroke(); g.strokeStyle = INK; g.lineWidth = Math.max(3, h * 0.045);
    g.beginPath(); g.moveTo(-w / 2, -h); g.lineTo(w / 2, -h); g.lineTo(w * 0.42, -h * 0.12); g.quadraticCurveTo(w * 0.4, 0, w * 0.28, 0); g.lineTo(-w * 0.28, 0); g.quadraticCurveTo(-w * 0.4, 0, -w * 0.42, -h * 0.12); g.closePath(); g.fillStyle = '#fffaf2'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, -h, w / 2, h * 0.13, 0, 0, 7); g.fillStyle = '#eadfce'; g.fill(); g.stroke();
    if (full > 0.03) { g.beginPath(); g.ellipse(0, -h + h * 0.03 * (1 - full), w * 0.44 * (0.72 + full * 0.28), h * 0.095 * (0.72 + full * 0.28), 0, 0, 7); g.fillStyle = colour; g.fill(); }
    g.fillStyle = '#d9a441'; g.fillRect(-w * 0.445, -h * 0.78, w * 0.89, h * 0.05); g.restore();
  }

  Vuon.quick({
    id: 'gio-cao-diem', name: 'Giờ cao điểm', cover: 'noah-het', colour: '#ffd98f', unit: 'ly', scene: 'quay-tra', focus: 0.35, pics: ['luke', 'clevia', 'silas', 'sylvie', 'riina', 'noid', 'leon', 'leon-nghien', 'noah', 'noah-khay', 'noah-chao'],
    how: 'Bấm món, rồi bấm cỡ ly. Pha đúng là khách tự lấy. Coi bong bóng của khách, đừng nghe Noah hét.',
    make(api) {
      const WHO = ['luke', 'clevia', 'silas', 'sylvie', 'riina', 'noid', 'leon'], SPOT = [110, 300, 490];
      let guests = [null, null, null], next = [0.3, 3, 7], drink = -1, noah = '', noahFor = 0, noahAt = 5, mix = 0, made = null, row = 0;
      const order = who => who === 'leon' ? [0, 0] : [Math.floor(api.rand(0, 4)), Math.floor(api.rand(0, 2))];
      function serve(size) {
        made = [drink, size]; mix = 0.4; const now = guests.map((g, i) => [g, i]).filter(([g]) => g && !g.done && g.want[0] === drink && g.want[1] === size).sort((a, b) => a[0].left - b[0].left)[0];
        drink = -1;
        if (!now) { row = 0; api.sound.bad(); api.pop('Ai kêu ly này?', 300, 420, '#ffb3a8', 34); guests.forEach(g => { if (g && !g.done) g.left -= 1.6; }); return; }
        const [g, i] = now; g.done = 0.6; row++; api.score++; api.burst(SPOT[i], 330); if (row % 6 === 0) { api.pop(`${row} ly liền tay!`, 300, 400, '#ffd45c', 42); api.sound.great(); } else api.sound.good();
        api.pop(g.who === 'leon' ? '…Ngon.' : api.pick(['Đúng rồi á!', 'Cảm ơn nha!', 'Ngon!']), SPOT[i], 200, '#fff', 28);
      }
      return {
        down(x, y, key) {
          if (key || y < 505) return;
          if (y < 640) { drink = api.clamp(Math.floor((x - 12) / 144), 0, 3); api.sound.blip(); }
          else if (drink < 0) api.pop('Chọn món trước đã', 300, 600, '#ffb3a8', 28); else serve(x < 300 ? 0 : 1);
        },
        tick(dt) {
          const hard = Math.min(1.3, api.time / 90); noahFor -= dt; mix -= dt;
          if (api.time > noahAt) { const real = guests.find(g => g && !g.done); let d, s; do { d = Math.floor(api.rand(0, 4)); s = Math.floor(api.rand(0, 2)); } while (real && d === real.want[0] && s === real.want[1]); noah = `MỘT ${DRINKS[d][0]} LY ${SIZES[s]}!`.toUpperCase(); noahFor = 1.7; noahAt = api.time + api.rand(4, 7) - hard * 2; api.sound.jump(); }
          for (let i = 0; i < 3; i++) {
            const g = guests[i];
            if (!g) { next[i] -= dt; if (next[i] <= 0) { const free = WHO.filter(w => !guests.some(o => o?.who === w)), who = api.pick(free), span = 13 - hard * 6.2; guests[i] = { who, want: order(who), left: span, span, in: 0, done: 0 }; } continue; }
            g.in = Math.min(1, g.in + dt * 4);
            if (g.done) { g.done -= dt; if (g.done <= 0.02) { guests[i] = null; next[i] = api.rand(0.5, 2.2) - hard * 0.6; } continue; }
            g.left -= dt;
            if (g.left <= 0) { guests[i] = null; next[i] = 1.5; row = 0; api.pop('Bỏ về rồi!', SPOT[i], 260, '#ff9c8f', 34); api.sound.bad(); if (api.hurt()) { api.end(g.who === 'leon' ? 'Leon: …Thôi. Nói mệt rồi.' : 'Noah: Dạ khách về hết, mình uống giùm nha!', g.who === 'leon' ? 'leon-nghien' : 'noah-chao'); break; } }
          }
        },
        draw(p) {
          const g = p.g; p.back('quay-tra', 0.35);
          guests.forEach((o, i) => {
            if (!o) return; const x = SPOT[i], y = 486 + (1 - o.in) * 60, cross = !o.done && o.left < o.span * 0.3;
            p.img(o.who === 'leon' && cross ? 'leon-nghien' : o.who, x + (cross ? Math.sin(api.time * 40) * 3 : 0), y, 235, { alpha: o.done ? o.done / 0.6 : o.in });
            if (o.done) return;
            p.box(x - 88, 76, 176, 128, 24, '#fff'); cup(p, x - 52, 184, o.want[1] ? 72 : 42, DRINKS[o.want[0]][1]);
            const [a, b] = DRINKS[o.want[0]][0].split(' '); if (DRINKS[o.want[0]][0].length > 8) { p.text(a, x + 38, 104, 25); p.text(b, x + 38, 130, 25); } else p.text(`${a} ${b}`, x + (o.want[1] ? 34 : 26), o.want[1] ? 104 : 116, 24); p.text(SIZES[o.want[1]], x + 44, 164, 30, { fill: o.want[1] ? '#c1453b' : '#5d7a2a' });
            p.box(x - 60, 214, 120, 16, 8, '#fffaf2', INK, 3); g.fillStyle = cross ? '#e2574c' : '#b9d46a'; g.beginPath(); g.roundRect(x - 57, 217, 114 * Math.max(0, o.left / o.span), 10, 5); g.fill();
          });
          g.fillStyle = '#8a5540'; g.fillRect(0, 478, 600, 272); g.fillStyle = '#a86d50'; g.fillRect(0, 478, 600, 18); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 478); g.lineTo(600, 478); g.moveTo(0, 497); g.lineTo(600, 497); g.stroke();
          DRINKS.forEach(([name, colour], i) => { const x = 12 + i * 144, on = drink === i; p.box(x + 3, 508 + (on ? 4 : 0), 138, 124, 22, on ? '#ffe27a' : '#fffaf2'); cup(p, x + 68, 590 + (on ? 4 : 0), 58, colour); p.text(name, x + 72, 612 + (on ? 4 : 0), 23); });
          SIZES.forEach((s, i) => { p.box(15 + i * 288, 644, 282, 94, 28, drink < 0 ? '#c9b5a6' : i ? '#f0a08f' : '#b9d46a'); cup(p, (i ? 70 : 90) + i * 288, i ? 726 : 714, i ? 66 : 38, drink < 0 ? '#eadfce' : DRINKS[drink][1]); p.text(`Ly ${s}`, 190 + i * 288, 693, 36); });
          if (noahFor > 0) { const k = Math.min(1, (1.7 - noahFor) * 6); p.img('noah-het', 40 - (1 - k) * 160, 520, 220); p.say(noah, 330, 372, { width: 330, size: 29, tx: 110, ty: 365, fill: '#fff3b8' }); }
        },
      };
    },
  });

  Vuon.quick({
    id: 'khay-mop', name: 'Khay móp', cover: 'noah-khay', colour: '#f3bfa0', unit: 'ly tới nơi', lives: 0, scene: 'hanh-lang', focus: 0.5, pics: ['noah-het', 'noah-chao', 'leon', 'leon-uong', 'leon-nghien', 'luke-quat', 'silas'],
    how: 'Kéo qua trái phải để giữ cái khay cho thăng bằng. Bưng ly trà gừng tới chỗ Leon mà đừng để đổ.',
    make(api) {
      const LONG = 100;
      let tilt = 0, spin = 0.12, push = 0, grab = null, keys = 0, way = 0, tea = 1, trip = 0, bump = 4, words = '', wordsFor = 0, sips = 0, fell = 0, slide = 0;
      const again = () => { way = 0; tea = 1; tilt = api.rand(-0.06, 0.06); spin = 0; bump = api.rand(2.5, 4); };
      return {
        down(x, y, key) { if (!key) { grab = x; push = 0; } }, move(x) { if (grab !== null) push = api.clamp((x - grab) / 130, -1, 1); }, up() { grab = null; push = 0; },
        key(name, on) { keys = on ? (name === 'left' ? -1 : 1) : 0; },
        tick(dt) {
          sips -= dt; wordsFor -= dt; if (fell) return; if (sips > 0) return;
          const hard = Math.min(1, api.score / 7);
          // An upside-down pendulum: it runs away from the middle, the finger pushes it back.
          spin += (tilt * (2.1 + hard * 3) + (push + keys * 0.8) * 4.2 + Math.sin(api.time * 1.7) * 0.35) * dt; spin *= 1 - dt * 1.1; tilt += spin * dt;
          bump -= dt;
          if (bump <= 0) { const side = Math.random() < 0.5 ? -1 : 1; spin += side * (0.34 + hard * 0.46); bump = api.rand(2.4, 4.2) - hard; words = api.pick(['Dạ gạch nhô lên ạ!', 'Ai để ủng ở đây vậy?', 'Dạ em trượt vớ!', 'Hắt xì!', 'Dạ em chào anh Silas!']); wordsFor = 1.3; api.sound.jump(); api.shake(5); }
          way += dt * (9.5 + hard * 5); const lean = Math.abs(tilt); if (lean > 0.24) { tea -= (lean - 0.24) * dt * 1.5; if (Math.random() < dt * 26) api.burst(300 + Math.sin(tilt) * 230 + Math.sign(tilt) * 60, 215, '#e8a63a', 2); }
          if (lean > 0.85 || tea <= 0) { fell = 1; slide = Math.sign(tilt); api.shake(18); api.sound.bad(); setTimeout(api.sound.keng, 250); api.pop('XOẢNG!', 300, 330, '#ff9c8f', 64); api.end(tea <= 0 ? 'Leon: Ly không. Cũng được.' : 'Noah: Dạ đổ hết rồi, trà ngon nên sàn uống trước ạ!', tea <= 0 ? 'leon-nghien' : 'noah-chao'); return; }
          if (way >= LONG) { api.score++; api.sound.great(); api.burst(300, 300, '#ffd45c', 20); words = tea > 0.85 ? '…Ngon.' : tea > 0.4 ? '…Hơi vơi.' : '…Còn miếng.'; sips = 1.5; again(); }
        },
        draw(p) {
          const g = p.g, w = 1125, off = (api.score * LONG + way) * 13 % (w * 2), pic = Vuon.pictureOf('hanh-lang');
          for (let i = 0; i < 4 && pic; i++) { const x = i * w - off; if (x > 600 || x < -w) continue; g.save(); if (i % 2) { g.translate(2 * x + w, 0); g.scale(-1, 1); } g.translate(x, 0); g.drawImage(pic, 0, 0, w + 1, 750); g.restore(); }
          p.box(130, 76, 340, 18, 9, '#fffaf2', INK, 3); g.fillStyle = '#b9d46a'; g.beginPath(); g.roundRect(133, 79, 334 * Math.min(1, way / LONG), 12, 6); g.fill(); p.img('leon', 496, 118, 74);
          const step = sips > 0 ? 0 : Math.sin(way * 1.9);
          if (sips > 0) p.img('leon-uong', 455, 742, 330);
          const nx = sips > 0 ? 180 : 300; p.img(sips > 0 ? 'noah-chao' : 'noah-het', nx, 738 - Math.abs(step) * 8, 320, { turn: step * 0.035 + (sips > 0 ? 0 : tilt * 0.12) });
          if (sips > 0) { p.say(words, 430, 385, { size: 28, tx: 440, ty: 420 }); return; }
          g.save(); g.translate(nx, 424 - Math.abs(step) * 8); g.rotate(tilt);
          cup(p, slide * 60, -14, 190, '#e8a63a', { full: Math.max(0, tea), turn: slide * 0.5 });
          g.beginPath(); g.moveTo(-150, -22); g.quadraticCurveTo(-96, 6, -40, 0); g.quadraticCurveTo(0, 10, 50, -2); g.quadraticCurveTo(104, 6, 150, -20); g.lineTo(120, 10); g.quadraticCurveTo(0, 32, -122, 10); g.closePath(); g.fillStyle = '#b9b4c4'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#e9e6f0'; g.lineWidth = 4; g.beginPath(); g.moveTo(-104, 6); g.quadraticCurveTo(-30, 18, 20, 12); g.stroke(); g.restore();
          if (wordsFor > 0) p.say(words, 130, 560, { width: 190, size: 23, tx: 215, ty: 545 });
          p.text(`Trà còn ${Math.max(0, Math.round(tea * 100))}%`, 300, 122, 25, { fill: '#fff', line: INK });
        },
      };
    },
  });
}
