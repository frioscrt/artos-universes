// Story 7: say "Hay á" in time, then remember what was just approved.
{
  const { el, button, talker, finish, shuffle, pick } = Vuon;
  const PLANS = ['Trồng thêm hai luống cà rốt', 'Phát cho mỗi quỷ binh một cái mền', 'Sơn cổng lâu đài màu hồng', 'Đổi kèn báo thức thành tiếng ru', 'Nuôi một con vịt gác cổng', 'Thứ Sáu nào cũng ăn lẩu', 'Dạy rồng xếp hàng', 'Bỏ môn chạy bộ buổi sáng', 'Đan áo len cho mấy cái tượng', 'Mở lớp cắm hoa cho lính gác', 'Dời giờ xâm lược sang sau giờ ngủ trưa', 'Gắn thêm một cánh cửa cho đẹp', 'Đặt tên cho từng viên gạch', 'Nghỉ lễ mười hai ngày', 'Mua nón mới, nón cũ tung hư rồi', 'Cấm Silas kể chuyện sau chín giờ tối', 'Thay hào nước bằng hào chè đậu', 'Cho mèo vô họp', 'Tập thể dục bằng cách nằm', 'Giặt cờ chung với vớ đỏ', 'Xây cầu tuột từ tháp xuống bếp', 'Tổ chức thi nhìn nhau không cười', 'Trả lại quả bí mượn nhà hàng xóm', 'Mỗi tuần có một ngày nói thầm'];
  const ROUNDS = [1900, 1500, 1150, 850];

  Vuon.add({
    id: 'hay-a', name: 'Bạn vừa đồng ý gì vậy?', cover: 'clevia', colour: '#f0b9b0',
    about: 'Tướng Quỷ đọc kế hoạch. Bạn gật. Rồi bạn quên.',
    rule: 'Tướng Quỷ đọc nhanh lắm. Khi bị hỏi "Bệ hạ thấy sao ạ?" thì bấm Hay á cho kịp. Kế hoạch đọc ngay trước câu hỏi là thứ bạn vừa duyệt, nên ráng nhớ.',
    open(root) {
      const voice = talker('clevia', 'Họp hả? Ờ, đọc đi.');
      const paper = el('div', { className: 'so' }), yes = button('Hay á', () => answer()), under = el('div', { className: 'hang giua' }, yes);
      root.append(el('div', {}, paper, under), voice.box);
      let timer, waiting, round, agreed, deck;
      const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
      const show = (small, big, look = '') => { paper.className = `so ${look}`; paper.replaceChildren(el('small', { textContent: small }), el('p', { textContent: big })); Vuon.animate(paper, 'nay'); };
      function begin() {
        round = 0; agreed = []; deck = shuffle(PLANS);
        show('Đại sảnh', 'Ba nghìn quỷ binh đã ngồi ngay ngắn.');
        yes.disabled = true;
        under.replaceChildren(button('Bắt đầu họp', () => { under.replaceChildren(yes); read(); }));
      }
      function read() {
        const list = deck.splice(0, 6), stop = 2 + Math.floor(Math.random() * 4);
        let i = 0;
        waiting = null; yes.disabled = false;
        (function next() {
          if (i <= stop) { show(`Kế hoạch số ${i + 1}`, list[i++]); return later(next, ROUNDS[round]); }
          waiting = { plan: list[stop], list };
          show('Tướng Quỷ hỏi', 'Bệ hạ thấy sao ạ?', 'hoi');
          later(() => { waiting = null; yes.disabled = true; show('Im lặng', 'Ba nghìn quỷ binh nhìn nhau, mắt rưng rưng.'); voice.say('clevia', 'Hả? Hỏi em hả?'); later(read, 2200); }, 1700);
        })();
      }
      function answer() {
        if (!waiting) return voice.say('clevia', pick(['Hay á. …Ủa, chưa hỏi hả?', 'Khoan, em gật sớm quá.', 'Được. Ủa, được cái gì?']));
        clearTimeout(timer);
        const { plan, list } = waiting;
        waiting = null; yes.disabled = true;
        show('Ba nghìn quỷ binh', 'DUYỆT RỒI!!!', 'hoi');
        voice.say('clevia', 'Ủa khoan. Nãy em mới đồng ý gì vậy?');
        const others = shuffle(list.filter(p => p !== plan)).slice(0, 3);
        later(() => {
          show('Luke nói nhỏ', 'Anh tưởng em nghe.');
          const options = shuffle([plan, ...others]).map(text => el('button', { type: 'button', textContent: text, onclick(e) {
            const right = text === plan;
            options.forEach(b => { b.disabled = true; if (b.textContent === plan) b.classList.add('dung'); });
            if (!right) e.currentTarget.classList.add('sai');
            agreed.push([plan, right]);
            voice.say('clevia', right ? pick(['À, đúng rồi. Hay á.', 'Ờ ha. Em nhớ mà.']) : pick(['Ủa là sao dzậy?', 'Vậy hả? Thôi lỡ duyệt rồi.']));
            round++;
            under.append(button(round < ROUNDS.length ? 'Họp tiếp, đọc nhanh hơn' : 'Tan họp', () => { if (round === ROUNDS.length) return end(); under.replaceChildren(yes); read(); }));
          } }));
          under.replaceChildren(el('div', { className: 'chon-mon', style: 'width:100%' }, ...options));
        }, 1300);
      }
      function end() {
        const score = agreed.filter(a => a[1]).length;
        finish('hay-a');
        paper.className = 'so dai';
        paper.replaceChildren(el('small', { textContent: `Nhớ được ${score}/${ROUNDS.length}. Từ mai, cả vương quốc sẽ:` }), el('ul', {}, ...agreed.map(([plan]) => el('li', { textContent: plan }))));
        voice.say('clevia', score === ROUNDS.length ? 'Bạn nhớ hết hả? Mai vô họp thế em nha.' : 'Hay á. Mai mình họp thêm bữa nữa cho kỹ.');
        under.replaceChildren(button('Họp lại', begin));
      }
      begin();
      return () => clearTimeout(timer);
    },
  });
}

// Quick games: nod only when the general really asks; keep the meeting awake.
{
  const READ = ['Điều một trăm lẻ hai: gieo cải bắp.', 'Tiếp theo là củ cải. Có chín loại.', 'Phụ lục về cái cuốc.', 'Trời mưa thì ướt. Thần xin nhấn mạnh.', 'Như đã nói ở trang bốn mươi…', 'Bù nhìn phải mặc đồ đẹp.', 'Đất thì ở dưới. Trời thì ở trên.'];
  const FAKE = ['Khụ khụ!', '…để thần lật trang.', 'À mà khoan.', 'Thần xin uống miếng nước.', 'Ngài… khoẻ không ạ? Thần đọc tiếp.'];
  const ASK = ['Ngài thấy sao ạ?', 'Vậy được không ạ?', 'Ngài duyệt không ạ?'];
  Vuon.quick({
    id: 'gat-dau', name: 'Gật đúng lúc', cover: 'clevia', colour: '#e3b6c6', unit: 'cái gật', scene: 'phong-co', focus: 0.5, pics: ['do/tuong-quy'],
    how: 'Khi nào Tướng Quỷ HỎI thì chạm để gật. Gật lúc ông còn đang đọc là lộ liền. Ho với lật trang cũng không tính.',
    make(api) {
      let mode = 'doc', left = 2, total = 2, words = READ[0], nod = 0, think = '', scroll = 0;
      const go = (m, w, t) => { mode = m; words = w; left = total = t; };
      function next() { const r = Math.random(); if (r < 0.52) go('hoi', api.pick(ASK), Math.max(0.52, 1.25 - api.time / 70)); else if (r < 0.74) go('gia', api.pick(FAKE), api.rand(0.8, 1.3)); else go('doc', api.pick(READ), api.rand(0.9, 1.9)); if (mode === 'hoi') api.sound.jump(); else api.sound.blip(); }
      const back = t => go('doc', api.pick(READ), t);
      return {
        down() {
          if (nod > 0) return; nod = 0.3;
          if (mode === 'hoi') { api.score++; api.sound.good(); api.pop('Hay á.', 430, 330, '#ffd45c'); if (api.score % 10 === 0) { api.sound.great(); think = 'Nãy giờ nói gì vậy ta?'; } back(api.rand(0.9, 1.7)); }
          else { think = 'Lộ rồi.'; const early = mode === 'gia' ? 'Thần mới ho thôi mà?!' : 'Thần đã hỏi gì đâu?!'; back(1.7); words = early; Vuon.slip(api, 'Tướng Quỷ: Vậy mời ngài nhắc lại giúp thần ạ.', 'clevia'); }
        },
        tick(dt) {
          nod -= dt; left -= dt; scroll += dt * (mode === 'doc' ? 60 : 0);
          if (left <= 0) { if (mode === 'hoi') { think = 'Ủa, hỏi em hả?'; back(1.5); words = 'Ngài… chê ạ?!'; Vuon.slip(api, 'Tướng Quỷ: Thần đọc lại từ đầu ạ. Ba tiếng thôi.', 'clevia'); } else next(); }
        },
        draw(p) {
          p.back('phong-co', 0.5);
          p.box(20, 610, 270, 170, 8, '#f7efdc'); p.g.strokeStyle = '#b8a894'; p.g.lineWidth = 4; p.g.beginPath(); for (let y = 632 + (-scroll % 24 + 24) % 24; y < 750; y += 24) { p.g.moveTo(42, y); p.g.lineTo(y % 5 < 2 ? 220 : 265, y); } p.g.stroke();
          p.img('do/tuong-quy', 155, 640, 330, { turn: mode === 'gia' ? Math.sin(api.time * 30) * 0.05 : 0, squash: mode === 'hoi' ? 1.04 : 1 });
          p.img('clevia', 440, 735 + (nod > 0 ? 14 : 0), 380, { turn: nod > 0 ? -0.07 : 0, squash: nod > 0 ? 0.95 : 1 });
          p.say(words, 190, 225, { width: 300, tx: 155, ty: 285, fill: mode === 'hoi' ? '#ffe9a3' : '#fff', size: mode === 'hoi' ? 30 : 24 });
          if (mode === 'hoi') { p.box(330, 270, 200, 20, 10, '#fffaf2'); p.box(330, 270, 200 * Math.max(0.05, left / total), 20, 10, '#e2574c', null); }
          if (think) p.say(think, 460, 350, { width: 200, size: 20, tx: 450, ty: 365 });
        },
      };
    },
  });

  Vuon.quick({
    id: 'day-di', name: 'Dậy đi, đang họp', cover: 'luke-quat', colour: '#d8c6ea', unit: 'đứa', scene: 'phong-khach', focus: 0.5, pics: ['luke-khong-tin', 'do/tuong-quy', 'do/quy-binh'],
    how: 'Đứa nào lim dim thì chạm cho nó tỉnh. Đừng để ngáy, Tướng Quỷ nghe là đọc lại từ đầu. Đứa đang thức thì đừng chọc.',
    make(api) {
      const seats = Array.from({ length: 9 }, (_, i) => ({ x: 110 + i % 3 * 190, y: 445 + Math.floor(i / 3) * 135, nap: 0, long: 1, hop: 0, snore: 0 }));
      let next = 1, words = 'Điều thứ ba trăm…', cross = 0, cursor = 4;
      function poke(s) {
        if (s.snore > 0) return; s.hop = 0.25;
        if (s.nap > 0) { s.nap = 0; api.score++; api.sound.good(); api.pop(api.pick(['Dạ!', 'Có mặt!', 'Hay á!', 'Em nghe!']), s.x, s.y - 105, '#ffd45c', 28); if (api.score % 15 === 0) { api.sound.great(); words = api.pick(['Tới phần củ cải.', 'Còn hai trăm trang.', 'Các em ngoan lắm.']); } }
        else { cross = 0.7; api.score = Math.max(0, api.score - 1); api.sound.bad(); api.pop('Em thức mà!', s.x, s.y - 105, '#ffb3a8', 26); }
      }
      return {
        down(px, py, key) { if (key) { const s = seats.find(q => q.nap > 0); if (s) poke(s); return; } const s = seats.filter(q => Math.abs(q.x - px) < 88 && py > q.y - 125 && py < q.y + 14).pop(); if (s) poke(s); },
        tick(dt) {
          const hard = Math.min(1, api.time / 70); next -= dt; cross -= dt;
          if (next <= 0) { next = 0.95 - hard * 0.55; const s = api.pick(seats.filter(q => !q.nap && q.snore <= 0 && q.hop <= 0)); if (s) { s.nap = 0.001; s.long = 2.5 - hard * 1.2; } }
          for (const s of seats) { s.hop -= dt; s.snore -= dt; if (s.nap > 0) { s.nap += dt; if (s.nap > s.long) { s.nap = 0; s.snore = 1.2; words = 'Ai ngáy đó?! Đọc lại!'; api.pop('KHÒOOO!', s.x, s.y - 60, '#fff', 44); Vuon.slip(api, 'Luke: Tụi bây ngủ thì tao cũng ngủ.', 'luke-khong-tin'); } } }
        },
        draw(p) {
          p.back('phong-khach', 0.5); p.img('do/tuong-quy', 100, 295, 220); p.img(cross > 0 ? 'luke-quat' : 'luke-khong-tin', 510, 300, 215); p.say(words, 310, 150, { width: 230, tx: 190, ty: 175 });
          for (const s of seats) {
            const f = s.nap / s.long, eyes = s.snore > 0 ? 'nham' : s.nap > 0 ? 'lim' : 'mo';
            p.g.fillStyle = '#3b2a3530'; p.g.beginPath(); p.g.ellipse(s.x, s.y, 48, 9, 0, 0, 7); p.g.fill();
            Vuon.soldier(p.g, s.x, s.y - (s.hop > 0 ? 14 : 0), 150, { eyes, tilt: s.nap > 0 ? 0.08 + f * 0.2 : 0 });
            if (s.nap > 0) { for (let i = 0; i < 1 + f * 3; i++) p.text('z', s.x + 46 + i * 13, s.y - 105 - i * 15, 24 + i * 7, { fill: f > 0.65 ? '#ffb3a8' : '#fff', line: '#3b2a35' }); }
          }
        },
      };
    },
  });
}
