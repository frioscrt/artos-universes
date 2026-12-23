// Story 10: drag the lamp around a dark room. The last thing on the list is the lamp.
{
  const { el, button, talker, finish, shuffle, pick } = Vuon;
  const INK = '#3b2a35', L = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const image = (name, size = 72) => `<image href="${Vuon.picture(`do/${name}`)}" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"/>`;
  const LAMP = `<path d="M44-22Q32-36 46-54Q60-36 50-22Z" fill="#ff8a3c" ${L(3)}/>${image('den', 98)}`;
  const THINGS = [
    ['Chiếc vớ sọc', image('vo')],
    ['Củ cải', image('cu-cai')],
    ['Chìa khoá', image('chia-khoa')],
    ['Dép lê của Leon', image('dep')],
    ['Quân mã', image('ma-trang')],
    ['Hộp cơm', image('com-hop')],
    ['Lá thư của Luke', image('thu')],
    ['Vương miện', image('vuong-mien')],
  ];
  const SPOTS = [[90, 420], [230, 520], [370, 440], [510, 540], [640, 430], [120, 240], [330, 270], [590, 250], [680, 120], [70, 90], [250, 110], [470, 130]];

  Vuon.add({
    id: 'den', name: 'Cây đèn của tui đâu?', cover: 'sylvie', colour: '#ffcf87',
    about: 'Phòng tối thui, đồ đầy sàn, dầu thì sắp cạn.',
    rule: 'Kéo cây đèn đi rọi, thấy món nào trong danh sách thì chạm vào món đó. Dầu cạn dần nên đèn cũng nhỏ dần.',
    open(root) {
      const voice = talker('sylvie', 'Kiếm phụ tui coi. Kiếm được món nào tui tính tiền món đó.');
      const list = el('div', { className: 'can-tim' }), room = el('div'), tools = el('div', { className: 'hang' });
      root.append(el('div', {}, list, room, tools), voice.box);
      let frame, svg, left, oil, spent, over, spot, goal, last;
      function begin() {
        const things = shuffle(THINGS), wanted = things.slice(0, 5), spots = shuffle(SPOTS);
        left = wanted.map(t => t[0]); oil = 1; spent = 0; over = false; last = 0;
        spot = { x: 375, y: 330 }; goal = { ...spot };
        room.innerHTML = `<svg class="phong-toi" viewBox="0 0 750 600" role="group" aria-label="Căn phòng tối"><defs><radialGradient id="anh-den"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="bong-toi"><rect width="750" height="600" fill="#fff"/><circle id="quang" r="140" fill="url(#anh-den)"/></mask></defs>
          <image href="${Vuon.picture('phong-co')}" x="-75" width="900" height="600" preserveAspectRatio="xMidYMid slice"/>
          ${things.map(([name, art], i) => `<g class="mon-do" data-ten="${name}" transform="translate(${spots[i]}) rotate(${Math.random() * 70 - 35}) scale(1.15)"><circle r="40" fill="transparent"/>${art}</g>`).join('')}
          <rect width="750" height="600" fill="#150a22" mask="url(#bong-toi)" pointer-events="none"/>
          <g id="mat" pointer-events="none" opacity="0"><ellipse cx="-14" rx="9" ry="11" fill="#d7f27a"/><ellipse cx="14" rx="9" ry="11" fill="#d7f27a"/><circle cx="-12" r="4"/><circle cx="16" r="4"/></g>
          <g id="cay-den" pointer-events="none">${LAMP}</g></svg>`;
        svg = room.firstChild;
        const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        let down;
        svg.onpointerdown = e => { down = at(e); goal = down; if (e.pointerType === 'touch') svg.setPointerCapture(e.pointerId); };
        svg.onpointermove = e => { goal = at(e); };
        svg.onpointerup = e => { const p = at(e); if (down && Math.hypot(p.x - down.x, p.y - down.y) < 14) tap(e, p); down = null; };
        list.replaceChildren(...left.map(name => el('span', { textContent: name })), el('span', { textContent: 'Cây đèn' }));
        tools.replaceChildren();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(loop);
      }
      const cross = name => [...list.children].find(s => s.textContent === name).classList.add('roi');
      function tap(e, p) {
        if (over) return;
        if (!left.length) return win();
        const hit = [...svg.querySelectorAll('.mon-do')].find(g => { const m = g.transform.baseVal.consolidate().matrix; return Math.hypot(m.e - p.x, m.f - p.y) < 52; });
        // Only what the lamp already lights up can be picked.
        if (!hit || Math.hypot(spot.x - p.x, spot.y - p.y) > 150) return;
        const name = hit.dataset.ten;
        if (!left.includes(name)) return voice.say('sylvie', pick([`${name} hả? Món này không có trong danh sách. Mà mua không?`, 'Cái đó không phải. Để lại chỗ cũ, tui đếm rồi.']));
        left = left.filter(n => n !== name);
        hit.remove(); cross(name);
        voice.say('sylvie', left.length ? pick(['Mười đồng vàng. Tiếp.', 'Đúng rồi. Ghi sổ.', 'Giỏi. Mà dầu đang cháy đó nha.']) : 'Còn đúng cây đèn của tui thôi. Hồi nãy còn cầm trên tay mà!');
      }
      function win() {
        over = true; cross('Cây đèn');
        finish('den');
        svg.querySelector('#quang').setAttribute('r', 900);
        voice.say('sylvie', 'THẤY RỒI! Ai giấu trong tay tui vậy?');
        tools.replaceChildren(el('p', { className: 'rut', textContent: `Công tìm đèn: 50 đồng. Tiền dầu: ${Math.round(spent)} đồng. Người trả: chủ cây đèn.` }), button('Tắt đèn, tìm lại', () => { begin(); voice.say('sylvie', 'Ủa, sao tối vậy? Cây đèn của tui đâu?'); }));
      }
      function loop(now) {
        if (over) return;
        const dt = last ? Math.min(60, now - last) : 16; last = now;
        spot.x += (goal.x - spot.x) * Math.min(1, dt / 90); spot.y += (goal.y - spot.y) * Math.min(1, dt / 90);
        oil = Math.max(0, oil - dt / 60000); spent += dt / 1000;
        const r = 95 + 75 * oil + Math.sin(now / 130) * 3;
        const glow = svg.querySelector('#quang');
        glow.setAttribute('cx', spot.x); glow.setAttribute('cy', spot.y); glow.setAttribute('r', r);
        svg.querySelector('#cay-den').setAttribute('transform', `translate(${spot.x} ${spot.y + r * .62}) scale(.8)`);
        const eyes = svg.querySelector('#mat'), beat = Math.floor(now / 5200);
        eyes.setAttribute('transform', `translate(${80 + beat * 197 % 600} ${70 + beat * 131 % 420})`);
        eyes.setAttribute('opacity', now % 5200 < 1500 && now % 5200 > 160 ? 1 : 0);
        frame = requestAnimationFrame(loop);
      }
      begin();
      return () => { over = true; cancelAnimationFrame(frame); };
    },
  });
}

// Quick games: remember who stands where once the lamp is out; keep the flame alive.
{
  const WHO = [['luke', 'Luke', '#8fc7ef'], ['leon', 'Leon', '#b9b4c4'], ['clevia', 'Clevia', '#8a6a5c'], ['riina', 'Riina', '#d6d2e2'], ['noah', 'Noah', '#8cae4e'], ['noid', 'Noid', '#a9e0c9'], ['silas', 'Silas', '#a6d63c'], ['sylvie', 'Sylvie', '#3f9c5a']];
  Vuon.quick({
    id: 'nho-cho', name: 'Ai đứng ở đâu?', cover: 'sylvie', colour: '#b9a5d8', unit: 'người', scene: 'phong-khach', focus: 0.5, pics: WHO.map(w => w[0]),
    how: 'Nhìn cho kỹ ai đứng chỗ nào. Sylvie thổi tắt đèn cho đỡ tốn dầu xong là phải chỉ đúng người.',
    make(api) {
      const SPOTS = Array.from({ length: 9 }, (_, i) => [112 + i % 3 * 188, 335 + Math.floor(i / 3) * 195]);
      let cast, mode = 'sang', left = 0, long = 1, ask = [], mark = null, level = 0;
      function deal() {
        const n = Math.min(8, 3 + Math.floor(level / 2)), spots = Vuon.shuffle(SPOTS); level++;
        cast = Vuon.shuffle(WHO).slice(0, n).map((w, i) => ({ w, x: spots[i][0], y: spots[i][1], blink: api.rand(0, 5) }));
        ask = Vuon.shuffle(cast).slice(0, Math.min(3, 1 + Math.floor(level / 2))); mode = 'sang'; long = left = Math.max(1.15, 2.4 - level * 0.07) + n * 0.12; mark = null;
      }
      deal();
      return {
        down(px, py, key) {
          if (mode !== 'toi' || key) return;
          const c = cast.filter(q => Math.abs(q.x - px) < 92 && py > q.y - 190 && py < q.y + 8).pop(); if (!c) return;
          if (c === ask[0]) { ask.shift(); c.found = true; api.score++; api.burst(c.x, c.y - 100); api.sound.good(); if (!ask.length) { mode = 'dung'; left = 0.8; api.sound.great(); } }
          else { mark = c; mode = 'sai'; left = 1.7; Vuon.slip(api, `Sylvie: Đó là ${c.w[1]}. Tiền đèn ba xu nha.`, 'sylvie'); }
        },
        tick(dt) { if (mode === 'toi') return; left -= dt; if (left <= 0) { if (mode === 'sang') { mode = 'toi'; api.sound.blip(); api.pop('phù', 300, 380, '#fff', 60); } else deal(); } },
        draw(p) {
          p.back('phong-khach', 0.5); const dark = mode === 'toi';
          for (const c of [...cast].sort((a, b) => a.y - b.y)) p.img(c.w[0], c.x, c.y, 185);
          if (dark) {
            p.g.fillStyle = '#1c1029'; p.g.fillRect(0, 0, 600, 750);
            for (const c of cast) {
              if (c.found) { p.img(c.w[0], c.x, c.y, 185); continue; }
              const shut = (api.time + c.blink) % 3.4 < 0.13;
              for (const s of [-15, 15]) { p.g.beginPath(); p.g.ellipse(c.x + s, c.y - 112, 9, shut ? 1.5 : 12, 0, 0, 7); p.g.fillStyle = '#fffaf2'; p.g.fill(); if (!shut) { p.g.beginPath(); p.g.arc(c.x + s + Math.sin(api.time + c.blink) * 3, c.y - 111, 5.5, 0, 7); p.g.fillStyle = '#3b2a35'; p.g.fill(); } }
            }
          }
          if (mark) { const real = ask[0]; p.g.strokeStyle = '#e2574c'; p.g.lineWidth = 8; p.g.beginPath(); p.g.ellipse(real.x, real.y - 92, 78, 108, 0, 0, 7); p.g.stroke(); }
          const line = mode === 'sang' ? 'Nhìn lẹ đi, tốn dầu lắm!' : dark ? `${ask[0].w[1]} đâu?` : mode === 'dung' ? 'Đủ mặt!' : `${ask[0].w[1]} ở chỗ khoanh đỏ kìa!`;
          p.box(70, 70, 460, 66, 24, '#fffaf2'); p.text(line, 300, 104, dark ? 38 : 28);
          if (mode === 'sang') { p.box(170, 142, 260, 16, 8, '#fffaf2'); p.box(170, 142, Math.max(8, 260 * left / long), 16, 8, '#ffc94a', null); }
        },
      };
    },
  });

  Vuon.quick({
    id: 'giu-lua', name: 'Đừng tắt nha', cover: 'silas-het', colour: '#ffd98f', unit: 'giây', lives: 0, scene: 'phong-co', focus: 0.5, pics: ['silas', 'noid', 'sylvie', 'do/den'],
    how: 'Kéo tay qua bên có gió để che ngọn đèn. Silas nói cũng ra gió. Noid hắt xì thì khỏi nói.',
    make(api) {
      let fire = 1, hand = 380, aim = 380, wind = null, next = 1, last = 1, words = '', sparks = [];
      const TALK = ['Phải rồi, phù phù phiêu phiêu…', 'Phòng này phải có phép phòng gió!', 'Phiền phức phết!'];
      return {
        down(px, py, key) { if (key) aim = aim < 300 ? 380 : 220; else aim = px < 300 ? 220 : 380; }, move(px) { aim = px < 300 ? 220 : 380; }, key(n, on) { if (on) aim = n === 'left' ? 220 : 380; },
        tick(dt) {
          const hard = Math.min(1, api.time / 60); api.score += dt; hand += (aim - hand) * Math.min(1, dt * 20);
          if (!wind) { next -= dt; if (next <= 0) { const s = Math.random() < 0.72 ? -last : last, sneeze = s > 0 && Math.random() < 0.35; last = s; wind = { s, warn: 0.62 - hard * 0.32, left: sneeze ? 0.4 : api.rand(0.7, 1.5) - hard * 0.3, sneeze }; words = s < 0 ? api.pick(TALK) : sneeze ? 'Dạ… hắt…' : 'Dạ… gió lùa ạ!'; } }
          else if (wind.warn > 0) { wind.warn -= dt; if (wind.warn <= 0 && wind.sneeze) { api.shake(8); words = 'HẮT XÌ! Dạ em xin lỗi!'; } }
          else { wind.left -= dt; if (Math.sign(hand - 300) !== wind.s) { fire -= dt * (wind.sneeze ? 1.3 : 0.72 + hard * 0.35); if (Math.random() < 0.4) api.sound.blip(); } if (Math.random() < 0.6) sparks.push({ x: 300 + wind.s * 260, y: api.rand(330, 520), s: wind.s, age: 0 }); if (wind.left <= 0) { wind = null; next = api.rand(0.15, 0.7) - hard * 0.12; } }
          if (!wind || Math.sign(hand - 300) === wind.s) fire = Math.min(1, fire + dt * 0.1);
          sparks.forEach(q => { q.x -= q.s * 620 * dt; q.age += dt; if (Math.sign(q.x - 300) === q.s && Math.sign(hand - 300) === q.s && Math.abs(q.x - hand) < 30) q.age = 9; }); sparks = sparks.filter(q => q.age < 0.55);
          if (fire <= 0) { fire = 0; api.pop('phụt', 300, 350, '#fff', 56); api.end('Sylvie: Ủa, tối thui. Cây đèn của tui đâu?', 'sylvie'); }
        },
        draw(p) {
          const g = p.g; p.back('phong-co', 0.5); const glow = g.createRadialGradient(300, 430, 30, 300, 430, 160 + 430 * fire); glow.addColorStop(0, '#ffd45c30'); glow.addColorStop(1, '#160b22e8'); g.fillStyle = glow; g.fillRect(-20, -20, 640, 790);
          p.img(wind?.s < 0 ? 'silas-het' : 'silas', 80, 735, 290); p.img('noid', 505, 730, 290, { turn: wind?.sneeze && wind.warn > 0 ? 0.1 : 0 });
          if (wind) { p.say(words, wind.s < 0 ? 150 : 450, 345, { width: 220, size: 21, tx: wind.s < 0 ? 110 : 490, ty: 415 }); if (wind.warn > 0) p.text('!', wind.s < 0 ? 60 : 540, 230, 70, { fill: '#ff8a7c', line: '#3b2a35' }); }
          g.strokeStyle = '#ffffffc0'; g.lineWidth = 5; g.lineCap = 'round'; for (const q of sparks) { g.beginPath(); g.moveTo(q.x, q.y); g.quadraticCurveTo(q.x + q.s * 30, q.y - 12, q.x + q.s * 62, q.y); g.stroke(); }
          const blown = wind && wind.warn <= 0 && Math.sign(hand - 300) !== wind.s ? -wind.s : 0, tall = (34 + 72 * fire) * (1 + Math.sin(api.time * 17) * 0.07);
          if (fire > 0) for (const [k, c] of [[1, '#ff9a3d'], [0.6, '#ffe27a']]) { g.beginPath(); g.moveTo(300 - 23 * k, 500); g.quadraticCurveTo(300 - 32 * k, 500 - tall * 0.45 * k, 300 + blown * 42 * k, 500 - tall * k); g.quadraticCurveTo(300 + 32 * k, 500 - tall * 0.45 * k, 300 + 23 * k, 500); g.quadraticCurveTo(300, 514, 300 - 23 * k, 500); g.fillStyle = c; g.fill(); }
          Vuon.thing(g, 'den', 192, 548, 230); g.strokeStyle = '#3b2a35'; g.lineWidth = 6; g.lineJoin = 'round';
          const hs = Math.sign(hand - 300) || 1; g.save(); g.translate(hand, 445); g.scale(hs, 1); g.fillStyle = '#f7d2b8'; g.beginPath(); g.moveTo(-6, 72); g.quadraticCurveTo(26, 30, 12, -20); g.quadraticCurveTo(6, -66, -10, -62); g.quadraticCurveTo(-24, -58, -14, -10); g.quadraticCurveTo(-10, 24, -26, 60); g.closePath(); g.fill(); g.stroke(); p.box(-34, 60, 44, 18, 9, '#ffc94a'); g.restore();
          p.box(150, 72, 300, 24, 12, '#fffaf2'); if (fire > 0.04) p.box(150, 72, 300 * fire, 24, 12, fire < 0.35 ? '#e2574c' : '#ffb347', null);
        },
      };
    },
  });
}
