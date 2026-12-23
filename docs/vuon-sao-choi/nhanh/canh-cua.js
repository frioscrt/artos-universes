// Story 8: thirty seconds of push or pull against a very patient door.
{
  const { el, button, talker, finish, pick, animate, memory } = Vuon;
  const EASY = [['ĐẨY', 'day'], ['KÉO', 'keo']];
  const MEAN = [...EASY, ['ĐỪNG ĐẨY', 'keo'], ['ĐỪNG KÉO', 'day'], ['ĐẨY NHẦM RỒI, KÉO', 'keo'], ['KHÔNG PHẢI KÉO', 'day'], ['AI CŨNG ĐẨY. SAI HẾT.', 'keo'], ['KÉO LÀ QUÊ ĐÓ', 'day']];
  const RAGE = ['Ô lịt pẹ, mở coi!', 'Cái cửa này ghét tao!', 'Ai làm ra cái cửa này?!', 'Tao đẩy rồi mà! …Ủa.', 'Nó cười tao kìa!'];

  Vuon.add({
    id: 'cua', name: 'Đánh nhau với cái cửa', cover: 'luke-quat', colour: '#c9d6f7',
    about: 'Ba mươi giây. Một bên là bạn, một bên là cái cửa.',
    rule: 'Đọc tấm biển rồi bấm Đẩy hoặc Kéo thật lẹ. Sai là cửa được một điểm, hào quang rớt. Càng về sau tấm biển càng kỳ cục. Có bàn phím thì dùng mũi tên lên để đẩy, xuống để kéo.',
    open(root) {
      const voice = talker('luke', 'Một cái cửa thôi mà. Dễ.');
      const sign = el('b'), leaf = el('div', { className: 'canh-cua' }, sign), frame = el('div', { className: 'khung-cua' }, leaf);
      const score = el('p', { className: 'ti-so' }), clock = el('div', { className: 'dong-ho' }, el('i')), pad = el('div', { className: 'hang giua to' });
      root.append(el('div', {}, score, clock, frame, pad), voice.box);
      let me, door, current, stopAt, ticking, ready = false, timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const count = () => { score.replaceChildren('Bạn ', el('b', { textContent: me }), ' – ', el('b', { textContent: door }), ' Cửa'); };
      function next() {
        const pool = me + door < 6 ? EASY : MEAN;
        let after;
        do after = pick(pool); while (pool === MEAN && after === current);
        current = after;
        sign.textContent = current[0];
        leaf.className = 'canh-cua';
        ready = true;
      }
      function act(way) {
        if (!ready) return;
        ready = false;
        const right = way === current[1];
        right ? me++ : door++;
        count();
        if (right) { leaf.classList.add(way === 'day' ? 'mo-vao' : 'mo-ra'); if (me % 5 === 0) voice.say('luke', pick(['Thấy chưa. Dễ.', 'Cửa này nể tao rồi.', 'Tiếp!'])); }
        else { animate(frame, 'rung'); voice.say('luke-quat', `${pick(RAGE)} *keng*`); }
        later(() => { if (ticking) next(); }, right ? 230 : 650);
      }
      const pads = [button('Đẩy', () => act('day')), button('Kéo', () => act('keo'), 'phu')];
      function start() {
        me = door = 0; current = null; count();
        stopAt = performance.now() + 30000; ticking = true;
        pad.replaceChildren(...pads);
        next(); tick();
      }
      function tick() {
        const left = stopAt - performance.now();
        clock.firstChild.style.width = `${Math.max(0, left / 300)}%`;
        if (left > 0) return ticking && (timers[0] = setTimeout(tick, 80));
        ticking = ready = false;
        const best = Math.max(me, memory.read('cua', 0));
        memory.write('cua', best);
        finish('cua');
        sign.textContent = 'HẸN GẶP LẠI';
        leaf.className = 'canh-cua';
        const total = memory.read('cua-thang', 212) + door;
        memory.write('cua-thang', total);
        voice.say(me > door ? 'leon' : 'leon-nhun-vai', `Sổ ghi: bạn ${me}, cửa ${door}. Tính từ đầu năm tới giờ thì cửa ${total}.`);
        pad.replaceChildren(button('Đánh lại', start), el('p', { textContent: `Kỷ lục của bạn: ${best}` }));
      }
      const onKey = e => { const way = { ArrowUp: 'day', ArrowDown: 'keo' }[e.key]; if (way && ticking) { e.preventDefault(); act(way); } };
      addEventListener('keydown', onKey);
      me = door = 0; count();
      sign.textContent = 'ĐẨY';
      pad.replaceChildren(button('Nắm tay cầm', start));
      return () => { ticking = false; timers.forEach(clearTimeout); removeEventListener('keydown', onKey); };
    },
  });
}

// Quick game: doors that open outwards, straight into Luke's face.
{
  const X = [78, 226, 374, 522], WHO = [['silas-het', 'Ủa, ai đó?'], ['noid', 'Dạ em xin lỗi ạ!'], ['leon', 'Kéo.'], ['noah-khay', 'Mời vào! Ủa?'], ['riina', 'Tôi thấy trước rồi.'], ['clevia', 'Đẩy là mở mà.']];
  Vuon.quick({
    id: 'cua-mo', name: 'Cửa mở vô mặt', cover: 'luke-khong-hao', colour: '#c4cdf0', unit: 'cánh', scene: 'hanh-lang', focus: 0.5, pics: ['do/cua-dong', 'do/cua-mo', 'luke', 'luke-quat', ...WHO.map(w => w[0])],
    how: 'Tay cầm rung là cửa sắp bung ra. Kéo Luke né qua chỗ khác. Tính ra mấy cánh cửa này đẩy là mở.',
    make(api) {
      const doors = X.map(() => ({ warn: 0, open: 0, who: WHO[0] }));
      let x = 226, aim = 226, next = 1.4, hurt = 0, halo = null, words = 'Cửa này đẩy hay kéo?', lane = 1;
      return {
        down(px, py, key) { if (!key) aim = px; }, move(px) { aim = px; },
        key(n, on) { if (on) { lane = api.clamp(lane + (n === 'left' ? -1 : 1), 0, 3); aim = X[lane]; } },
        tick(dt) {
          const hard = Math.min(1, api.time / 65); aim = api.clamp(aim, 50, 550); x += (aim - x) * Math.min(1, dt * 13); lane = X.reduce((b, v, i) => Math.abs(v - x) < Math.abs(X[b] - x) ? i : b, 0);
          hurt -= dt; next -= dt; if (halo) { halo.v += 900 * dt; halo.y += halo.v * dt; halo.x += halo.dx * dt; if (halo.y > 800) halo = null; }
          if (next <= 0) {
            next = 1.35 - hard * 0.75; const many = api.time > 14 && Math.random() < 0.3 + hard * 0.4 ? 2 : 1;
            const free = [0, 1, 2, 3].filter(i => !doors[i].warn && !doors[i].open), first = free.includes(lane) && Math.random() < 0.65 ? lane : api.pick(free);
            // At least one lane always stays shut.
            [first, ...Vuon.shuffle(free.filter(i => i !== first))].slice(0, Math.min(many, free.length - 1 || 0)).forEach(i => { if (i !== undefined) { doors[i].warn = 0.95 - hard * 0.42; doors[i].who = api.pick(WHO); } });
          }
          doors.forEach((d, i) => {
            if (d.warn > 0) {
              d.warn -= dt;
              if (d.warn <= 0) {
                d.warn = 0; d.open = 0.62; api.shake(4);
                if (Math.abs(X[i] - x) < 80 && hurt <= 0) { hurt = 1; halo = { x, y: 540, v: -480, dx: i < 2 ? 160 : -160 }; api.sound.keng(); api.pop('BỐP!', X[i], 420, '#ff9c8f', 58); words = api.pick(['Ô lịt pẹ!', 'Cái cửa này!', 'Mở nhẹ thôi coi!']); Vuon.slip(api, 'Luke: Tao thề là nó đẩy tao trước.', 'luke-khong-hao'); }
                else { api.score++; api.sound.good(); if (api.score % 10 === 0) { api.sound.great(); words = 'Mày làm gì được tao!'; } }
              }
            } else if (d.open > 0) { d.open -= dt; if (d.open < 0) d.open = 0; }
          });
        },
        draw(p) {
          p.back('hanh-lang', 0.5); p.box(-10, 562, 620, 200, 0, '#8a6474', null); p.box(-10, 558, 620, 8, 0, '#3b2a35', null);
          doors.forEach((d, i) => {
            const w = 150, h = 206, l = X[i] - w / 2, top = 566 - h, jolt = d.warn ? Math.sin(api.time * 70) * 5 : 0, art = Vuon.pictureOf(`do/${d.open ? 'cua-mo' : 'cua-dong'}`);
            if (art) p.g.drawImage(art, l + jolt, top, w, h);
            if (d.open) { p.g.save(); p.g.beginPath(); p.g.rect(l + 70, top + 40, 47, h - 44); p.g.clip(); p.img(d.who[0], X[i] + 21, 574, 150); p.g.restore(); p.say(d.who[1], X[i], 322, { width: 130, size: 19, tx: X[i] + 16, ty: 352 }); }
            else { p.text(i % 2 ? 'KÉO' : 'ĐẨY', X[i] + jolt, top + h * 0.433, 20); if (d.warn) p.text('!', X[i], 315, 80, { fill: '#ff8a7c', line: '#3b2a35' }); }
          });
          if (hurt <= 0 || Math.floor(hurt * 12) % 2) p.img(hurt > 0 ? 'luke-khong-hao' : 'luke', x, 740, 190, { turn: api.clamp((aim - x) / 900, -0.15, 0.15) });
          if (halo) p.halo(halo.x, halo.y, 90, halo.y / 80);
          p.say(words, 300, 150, { width: 300, tx: 300, ty: 151 });
        },
      };
    },
  });
}
