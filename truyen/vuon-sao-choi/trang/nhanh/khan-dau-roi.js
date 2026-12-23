// Story 1 quick games: talk while Luke reads the paper; catch the falling halos.
{
  const SWEAR = ['Nói nhỏ thôi coi!', 'Mày nuốt cái loa hả?', 'Câm. Miệng. Lại.', 'Trời ơi cái mồm!'];
  const TALK = 'Rồi kể nè, bữa hổm tôi đi rình người ta, rình được nửa tiếng thì thấy đói, mà đói thì phải ăn đúng không, nên tôi ghé tiệm bánh, bà chủ có con mèo, con mèo nhìn tôi, tôi nhìn con mèo, rồi nó đi, tôi buồn ghê, xong tôi quên luôn người ta, à mà cậu biết bánh gì ngon không, bánh củ cải, nghe dở mà ngon lắm, để tôi kể từ đầu nha,'.split(' ');
  const NEWS = ['SILAS VẪN CÒN NÓI', 'CHUYÊN GIA: NÊN NÍN', 'MƯA RÀO, NÓI RẢI RÁC', 'BÁN KHĂN, CÒN MỚI', 'CON MÈO KÊU OAN'];

  Vuon.quick({
    id: 'luke-ngo', name: 'Luke ngó kìa!', cover: 'silas-het', colour: '#cfe08c', unit: 'chữ', scene: 'phong-khach', focus: 0.42, pics: ['silas-cam-ma', 'silas-so-mieng', 'luke', 'luke-quat', 'luke-khong-hao'],
    how: 'Giữ tay để Silas nói. Luke hạ tờ báo xuống thì thả ra liền. Nín lâu quá Silas cũng nổ.',
    make(api) {
      let talking = false, held = 0, full = 0, word = 0, spoken = 0, mode = 'doc', left = 2.4, caught = 0, swear = '', news = NEWS[0], halo = null, wait = 0;
      const next = m => {
        mode = m; const fast = Math.min(1.35, api.time / 70);
        if (m === 'doc') { left = api.rand(1.1, 3.2 - fast); news = api.pick(NEWS); }
        if (m === 'rung') left = 0.75 - fast * 0.33;
        if (m === 'ngo') { left = api.rand(0.8, 1.7); wait = 0; }
      };
      function busted() {
        talking = false; full = 0; caught = 1.5; swear = api.pick(SWEAR); halo = { y: 0, v: -260 }; api.sound.bad(); setTimeout(api.sound.keng, 350); next('doc'); left = 2.4;
        if (api.hurt()) api.end('Luke: Im được một phút là tao tặng cái hào quang.', 'luke-quat');
      }
      return {
        down() { if (caught <= 0) { talking = true; held = 0; } }, up() { talking = false; },
        tick(dt) {
          caught -= dt;
          if (halo) { halo.v += 900 * dt; halo.y += halo.v * dt; if (halo.y > 420) halo = null; }
          if (caught > 0) return;
          left -= dt;
          if (left <= 0) next(mode === 'doc' ? 'rung' : mode === 'rung' ? (Math.random() < 0.28 ? 'doc' : 'ngo') : 'doc');
          if (talking) {
            held += dt; full = Math.max(0, full - dt * 0.7); word += dt * (6 + Math.min(8, held * 2.2));
            while (word >= 1) { word--; spoken++; api.score++; if (spoken % 2) api.sound.blip(); if (spoken % 25 === 0) { api.pop('Nói hay!', 190, 330, '#ffd45c'); api.sound.great(); } }
            if (mode === 'ngo') { wait += dt; if (wait > 0.16) busted(); }
          } else { full += dt / 5; if (full >= 1) { api.pop('KHÔNG NÍN NỔI!', 220, 300, '#ff9c8f', 38); busted(); } }
        },
        draw(p) {
          p.back('phong-khach', 0.42);
          const bob = talking ? Math.sin(api.time * 28) * 5 : 0, x = 440;
          p.img(talking ? 'silas-het' : full > 0.65 ? 'silas-so-mieng' : 'silas-cam-ma', 160 + (full > 0.65 && !talking ? Math.sin(api.time * 50) * 4 : 0), 715, 370, { squash: 1 + bob / 200 });
          if (talking) p.say(TALK.slice(0, 1 + spoken % TALK.length).slice(-7).join(' '), 200, 325, { width: 270, tx: 190, ty: 360 });
          p.g.save(); p.g.globalAlpha = 0.95; p.box(24, 690, 26, -300, 13, '#fffaf2'); if (full > 0.02) p.box(24, 690, 26, -300 * Math.min(1, full), 13, full > 0.65 ? '#e2574c' : '#b9d46a', null); p.g.restore();
          if (caught > 0) {
            p.img('luke-khong-hao', x, 715, 360); if (halo) p.halo(x + 34, 340 + halo.y, 92, 0.5 + halo.y / 90); else p.halo(x + 60, 700, 92, 0.1);
            p.say(swear, x - 30, 320, { width: 240, size: 28, tx: x, ty: 352 });
          } else {
            p.img(mode === 'ngo' ? (talking ? 'luke-quat' : 'luke-khong-tin') : 'luke', x, 715, 370);
            const shiver = mode === 'rung' ? Math.sin(api.time * 60) * 5 : 0, low = mode === 'ngo' ? 130 : mode === 'rung' ? 14 : 0;
            p.g.save(); p.g.translate(x + shiver, 460 + low); p.g.rotate(-0.03);
            p.box(-118, -60, 236, 168, 6, '#f7efdc'); p.g.strokeStyle = '#b8a894'; p.g.lineWidth = 3; p.g.beginPath(); p.g.moveTo(0, -58); p.g.lineTo(0, 106);
            for (let r = 0; r < 5; r++) for (const s of [-104, 14]) { p.g.moveTo(s, 8 + r * 19); p.g.lineTo(s + 90 - (r === 4 ? 34 : 0), 8 + r * 19); } p.g.stroke();
            p.text(news, 0, -30, 19); p.g.restore();
            if (mode === 'rung') p.text('?', x + 100, 350, 70, { fill: '#ffd45c', line: '#3b2a35' });
            if (mode === 'ngo') p.text('!', x + 100, 350, 80, { fill: '#ff8a7c', line: '#3b2a35' });
          }
        },
      };
    },
  });

  Vuon.quick({
    id: 'hao-quang', name: 'Hứng hào quang', cover: 'luke-quat', colour: '#ffe08a', unit: 'vòng', scene: 'hanh-lang', focus: 0.5, pics: ['luke-khong-hao', 'noid', 'luke'],
    how: 'Luke chửi câu nào, hào quang rớt câu đó. Kéo Noid qua lại mà hứng. Giày bùn thì né ra.',
    make(api) {
      const CURSE = ['Ô lịt pẹ!', 'Cái gì nữa đây?!', 'Mày mất não hả?', 'Tức á!', 'Trời đất ơi!', '@#%!'];
      let x = 300, aim = 300, keys = 0, luke = 300, goal = 420, drops = [], next = 0.8, bare = 0, words = '', thanks = 0, row = 0;
      return {
        down(px, py, key) { if (!key) aim = px; }, move(px) { aim = px; },
        key(name, on) { keys = on ? (name === 'left' ? -1 : 1) : 0; },
        tick(dt) {
          const hard = Math.min(1, api.time / 80);
          if (keys) aim = api.clamp(x + keys * 90, 60, 540);
          x += (api.clamp(aim, 60, 540) - x) * Math.min(1, dt * 14);
          luke += Math.sign(goal - luke) * (120 + hard * 230) * dt; if (Math.abs(goal - luke) < 8) goal = api.rand(90, 510);
          bare -= dt; thanks -= dt; next -= dt;
          if (next <= 0) {
            next = api.rand(1.0, 1.7) - hard * 0.62; const boot = api.time > 9 && Math.random() < 0.24 + hard * 0.1;
            drops.push({ x: luke, y: boot ? 300 : 150, vx: api.rand(-70, 70) * (1 + hard), vy: boot ? 60 : -120, boot, turn: 0 });
            if (!boot) { bare = 0.5; words = api.pick(CURSE); }
          }
          for (const d of drops) {
            d.vy += (330 + hard * 330) * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.turn += dt * 4;
            if (d.x < 30 || d.x > 570) d.vx *= -1;
            if (d.y > 545 && d.y < 625 && Math.abs(d.x - x) < 72) {
              d.gone = true;
              if (d.boot) { row = 0; api.pop('Dạ… giày ạ', x, 520, '#ffb3a8'); api.sound.bad(); if (api.hurt()) api.end('Noid: Dạ em hứng nhầm giày. Em xin lỗi anh.', 'noid'); }
              else { row++; api.score++; thanks = 0.6; api.burst(d.x, 560); if (row % 8 === 0) { api.pop(`${row} vòng liền!`, x, 510, '#ffd45c', 40); api.sound.great(); } else api.sound.good(); }
            } else if (d.y > 715) {
              d.gone = true;
              if (!d.boot) { row = 0; api.pop('KENG!', d.x, 680, '#ffd45c', 46); api.sound.keng(); if (api.hurt()) api.end('Luke: Hứng có ba cái cũng rớt!', 'luke-quat'); }
            }
          }
          drops = drops.filter(d => !d.gone);
        },
        draw(p) {
          p.back('hanh-lang', 0.5);
          p.box(-20, 316, 640, 26, 0, '#7a4b3a');
          p.img(bare > 0 ? 'luke-khong-hao' : 'luke-quat', luke, 322, 245, { flip: goal > luke });
          if (bare > 0) p.say(words, luke + (luke > 300 ? -150 : 150), 170, { width: 200, tx: luke + (luke > 300 ? -45 : 45), ty: 180 });
          p.img('noid', x, 742, 240, { turn: api.clamp((aim - x) / 700, -0.16, 0.16) });
          if (thanks > 0) p.say('Dạ đây ạ!', x, 480, { size: 22, tx: x, ty: 505 });
          for (const d of drops) {
            if (!d.boot) { p.halo(d.x, d.y, 104, Math.sin(d.turn) * 0.5); continue; }
            const g = p.g; g.save(); g.translate(d.x, d.y); g.rotate(d.turn); g.beginPath(); g.moveTo(-24, -34); g.lineTo(10, -34); g.lineTo(12, 0); g.quadraticCurveTo(40, 4, 38, 26); g.lineTo(-26, 26); g.closePath();
            g.fillStyle = '#7a5238'; g.fill(); g.strokeStyle = '#3b2a35'; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#c79a62'; for (const [a, b, r] of [[22, 16, 8], [-10, 18, 7], [-8, -18, 5]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } g.restore();
          }
        },
      };
    },
  });
}
