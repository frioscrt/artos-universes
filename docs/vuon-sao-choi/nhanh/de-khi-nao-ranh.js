// Story 4 quick games: stack the scrolls on Leon; ask the crystal ball for a free day.
{
  const INK = '#3b2a35', TITLES = ['Nấu súp củ cải', 'Viết bài luận cho hay', '100 từ vựng tiếng Rồng', 'Gọt khoai bằng phép', 'Cách sắp xếp thời gian', 'Dậy sớm mỗi ngày', 'Bụng phẳng 7 phút', 'Đọc nhanh gấp ba', 'Trồng hành trong ly', 'Gấp áo kiểu mới', 'Bớt lưu bài lại', 'Uống đủ nước', 'Học đàn trong 5 ngày', 'Dọn phòng một lần'];

  Vuon.quick({
    id: 'ghim-them', name: 'Ghim thêm một cuộn', cover: 'riina-ghim', colour: '#d9c4ee', unit: 'cuộn', lives: 0, scene: 'hanh-lang', focus: 0.5, pics: ['leon-uong', 'riina-rut', 'leon-nghien'],
    how: 'Chạm để thả cuộn giấy xuống đống đang có. Lệch bao nhiêu là rách bấy nhiêu. Leon đang ngủ ở dưới.',
    make(api) {
      const TALL = 44, FLOOR = 610, COLOURS = ['#fff0cf', '#ffe0d6', '#e4efc6', '#dfe6fb', '#f1dcf5'];
      let pile = [{ x: 300, w: 270, title: 'Đọc sau', c: 0 }], cam = 0, dir = 1, now, falling = null, scraps = [], wobble = 0, row = 0, zed = 0, said = '', saidFor = 0;
      const fresh = () => { const w = pile.at(-1).w; dir *= -1; now = { x: dir > 0 ? -w / 2 + 40 : 560 + w / 2, w, title: TITLES[(pile.length - 1) % TITLES.length], c: pile.length % COLOURS.length }; };
      fresh();
      return {
        down() {
          if (falling) return;
          const under = pile.at(-1), off = now.x - under.x, keep = under.w - Math.abs(off);
          if (keep < 14) { falling = { ...now, y: 0, v: 0, turn: 0, s: Math.sign(off) || 1 }; wobble = 1; api.sound.bad(); api.shake(14); setTimeout(() => api.end(pile.length < 12 ? 'Riina: Lỡ rồi. Để khi nào rảnh em xếp lại.' : 'Leon: …Tôi đang ngủ mà.', pile.length < 12 ? 'riina-rut' : 'leon-nghien'), 650); return; }
          if (Math.abs(off) < 9) { row++; now.x = under.x; now.w = Math.min(270, under.w + (row > 1 ? 14 : 0)); api.pop(row > 2 ? `Ngay ngắn x${row}!` : 'Ngay ngắn!', 300, 320, '#ffd45c', 36); api.sound.great(); api.burst(now.x, 400 - 20); }
          else { row = 0; const cutX = off > 0 ? now.x + now.w / 2 - Math.abs(off) / 2 : now.x - now.w / 2 + Math.abs(off) / 2; scraps.push({ x: cutX, w: Math.abs(off), y: level(pile.length), v: -60, turn: 0, s: Math.sign(off), c: now.c }); now.x = under.x + off / 2; now.w = keep; api.sound.good(); }
          pile.push(now); api.score++; wobble = 0.35;
          const LINES = { 5: 'Hay quá. Để khi nào rảnh đọc.', 12: 'Cái này cũng hay.', 20: 'Em có ghim cuộn này chưa ta?', 30: 'Chưa rảnh. Ghim tiếp.', 42: 'Em sắp rảnh rồi. Chắc vậy.' };
          if (LINES[api.score]) { said = LINES[api.score]; saidFor = 2.4; } fresh();
        },
        tick(dt) {
          const speed = 250 + Math.min(330, pile.length * 9); wobble = Math.max(0, wobble - dt); zed += dt; saidFor -= dt;
          if (!falling) { now.x += dir * speed * dt; if (now.x > 600) dir = -1; if (now.x < 0) dir = 1; } else { falling.v += 1500 * dt; falling.y += falling.v * dt; falling.turn += falling.s * dt * 3; }
          cam += (Math.max(0, (pile.length - 5) * TALL) - cam) * dt * 5;
          scraps.forEach(s => { s.v += 1300 * dt; s.y += s.v * dt; s.x += s.s * 90 * dt; s.turn += s.s * dt * 4; }); scraps = scraps.filter(s => s.y < level(0) + 500);
        },
        draw(p) {
          const g = p.g; p.back('hanh-lang', 0.5);
          g.save(); g.translate(0, cam); p.img('riina-ghim', 530, 742, 300, { flip: true }); g.restore();
          // Leon's sleeping head sticks out under the pile.
          const y0 = FLOOR + cam, sway = Math.sin(zed * 30) * wobble * 12;
          if (y0 < 900) { p.g.save(); p.g.beginPath(); p.g.rect(0, 0, 600, 750); p.g.clip(); p.img('leon-uong', 300, y0 + 146 + Math.sin(zed * 2) * 2, 176, { cut: 0.44 }); p.g.restore(); for (let i = 0; i < 2; i++) { const k = (zed * 0.45 + i / 2) % 1; g.globalAlpha = 1 - k; p.text('z', 408 + k * 34, y0 + 60 - k * 60, 22 + k * 20, { fill: '#fff', line: INK }); } g.globalAlpha = 1; }
          pile.forEach((s, i) => roll(p, s.x + sway * i / 8, y0 - i * TALL, s.w, s.c, s.title));
          scraps.forEach(s => { g.save(); g.translate(s.x, s.y + cam); g.rotate(s.turn); roll(p, 0, 0, s.w, s.c, ''); g.restore(); });
          const y = y0 - pile.length * TALL;
          if (falling) { g.save(); g.translate(falling.x, y + falling.y); g.rotate(falling.turn); roll(p, 0, 0, falling.w, falling.c, falling.title); g.restore(); } else roll(p, now.x, y - 26, now.w, now.c, now.title);
          if (saidFor > 0) p.say(said, 330, 150, { width: 320, size: 25, tx: 460, ty: 190 });
        },
      };
      function level(i) { return FLOOR - i * TALL; }
    },
  });
  function roll(p, x, y, w, c, title) {
    const fill = ['#fff0cf', '#ffe0d6', '#e4efc6', '#dfe6fb', '#f1dcf5'][c], g = p.g;
    p.box(x - w / 2, y - 40, w, 40, 7, fill, INK, 3.5);
    if (w > 46) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * (w / 2 - 9), y - 20, 7, 17, 0, 0, 7); g.fillStyle = '#d9b98c'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
    if (title) { let size = 21; g.font = `800 ${size}px "Baloo 2",sans-serif`; const wide = g.measureText(title).width; if (wide > w - 48) size *= (w - 48) / wide; if (size > 9) p.text(title, x, y - 19, size); }
  }

  const { el, button, talker, finish, memory } = Vuon;
  const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const SPECIAL = {
    '1/1': 'Bận hứa sẽ dậy sớm.', '2/1': 'Bận hối hận vì đã hứa.', '14/2': 'Bận né mấy đứa có đôi.', '29/2': 'Bốn năm mới có một ngày, ai mà cho rảnh.', '8/3': 'Bận nhận hoa. Noid tặng, kèm lời xin lỗi.', '1/4': 'Ngày này em rảnh. …Cá tháng Tư.',
    '30/4': 'Cả nhà nghỉ. Nên cả nhà rủ đi hết.', '1/5': 'Bận nghỉ bù cho hôm qua đi chơi mệt.', '1/6': 'Bận làm con nít.', '2/9': 'Kẹt xe ngựa.', '20/10': 'Bận ăn bánh Clevia mua.', '31/10': 'Bận doạ ma. Luke chửi con ma.', '20/11': 'Bận viết thư cảm ơn cô dạy tiếng Rồng. Em học tới bài một.', '24/12': 'Bận chọn vớ.', '25/12': 'Bận tìm chiếc vớ còn lại.', '31/12': 'Bận tổng kết xem năm nay đọc được mấy cuộn. Không cuộn nào.',
  };
  const REASONS = ['Bận ghim bài.', 'Bận nhìn đống bài đã ghim.', 'Noah pha trà nhầm, phải uống giùm hết.', 'Silas ghé kể chuyện. Kể tới tối.', 'Silas kể tiếp chuyện hôm qua.', 'Đi tìm vớ.', 'Tìm thấy vớ rồi. Mất chiếc kia.', 'Noid xin lỗi vì hôm qua xin lỗi nhiều quá.', 'Clevia rủ ăn cơm.', 'Clevia rủ ăn cơm nữa.', 'Hào quang của Luke lăn xuống giếng.', 'Ngủ trưa. Dậy thì tối rồi.', 'Sylvie tính tiền coi quả cầu. Phải trốn.', 'Trời mưa.', 'Trời đẹp quá, bận ngắm.', 'Quả cầu bảo trì.', 'Con ngựa của Noid leo lên nóc nhà.', 'Đợi Leon nói hết câu.', 'Định dọn phòng. Mệt vì định.', 'Đi mua thêm đinh ghim.', 'Hết chỗ ghim, đi xin cánh cửa mới.', 'Nằm.', 'Lăn qua lăn lại rồi hết ngày.', 'Học tiếng Rồng, tới đoạn mở sách.', 'Noah làm cháy bếp. Lần này nhỏ thôi.', 'Noah làm cháy bếp. Lần này không nhỏ.', 'Luke bận chửi, em bận nghe.', 'Lỡ hẹn với ai đó rồi. Không nhớ ai.', 'Coi trước ngày mai nên hết ngày hôm nay.', 'Bận nghĩ xem mai có rảnh không.', 'Cắt móng tay cho quái vật của Clevia.', 'Sylvie bán khăn. Lại là khăn của Silas.', 'Đứng trước tủ đồ. Đồ nào cũng tím.', 'Ghim một bài về cách bớt ghim bài.', 'Bận rảnh hụt. Sát giờ có việc.'];
  const hash = (d, m) => (d * 37 + m * 101 + d * m * 7) % REASONS.length;
  // The only free day is one that no calendar has.
  Vuon.oracle = (d, m) => d === 30 && m === 2 ? { free: true, line: 'Ngày này em rảnh.' } : d > DAYS[m - 1] ? { fake: true, line: 'Ngày này không có thiệt. Mà cũng bận.' } : { line: SPECIAL[`${d}/${m}`] || REASONS[hash(d, m)] };

  Vuon.add({
    id: 'ranh-khong', name: 'Chừng nào rảnh?', cover: 'riina-cau', colour: '#f3c6dc',
    rule: 'Chọn một ngày rồi hỏi quả cầu xem ngày đó Riina có rảnh không. Trong năm có đúng một ngày rảnh. Tìm thử coi.',
    open(stage) {
      let asked = 0; const voice = talker('riina-cau', 'Hỏi đi. Em coi cho.');
      const numbers = n => Array.from({ length: n }, (_, i) => el('option', { value: i + 1, textContent: i + 1 }));
      const day = el('select', { ariaLabel: 'Ngày' }, ...numbers(31)), month = el('select', { ariaLabel: 'Tháng' }, ...numbers(12)), today = new Date(); day.value = today.getDate(); month.value = today.getMonth() + 1;
      const ball = el('div', { className: 'qua-cau' }, el('p', { textContent: 'Chọn ngày đi' })), log = el('p', { className: 'cu' });
      const HINTS = { 5: 'Mới năm ngày à. Còn nhiều.', 10: 'Mách nhỏ nha: mấy ngày bình thường thì đừng mong.', 16: 'Ngày rảnh của em… lịch nào cũng bỏ sót.', 24: 'Tháng nào ngắn nhất á? Hỏi vậy thôi.' };
      let timer = 0;
      const ask = () => {
        clearTimeout(timer); const d = +day.value, m = +month.value, r = Vuon.oracle(d, m); asked++; ball.className = 'qua-cau xoay'; ball.firstChild.textContent = '…'; go.disabled = dice.disabled = true;
        timer = setTimeout(() => {
          ball.className = `qua-cau ${r.free ? 'ranh' : ''}`; go.disabled = dice.disabled = false; ball.replaceChildren(el('b', { textContent: `${d} tháng ${m}` }), el('p', { textContent: r.line })); log.textContent = `Đã hỏi ${asked} ngày.`;
          if (r.free) { finish('ranh-khong'); voice.say('riina', 'Ba mươi tháng Hai. Thấy chưa, em có ngày rảnh mà.'); log.textContent = `Tìm ra sau ${asked} lần hỏi. Clevia: Ngày đó làm gì có thiệt, em. Riina: Nên mới rảnh.`; } else voice.say(r.fake ? 'riina' : 'riina-cau', HINTS[asked] || Vuon.pick(['Không rảnh.', 'Ngày khác đi.', 'Kín rồi.', 'Em coi kỹ rồi đó.', 'Tiếc ghê.']));
        }, 650);
      };
      const go = button('Hỏi quả cầu', ask), dice = button('Bốc đại một ngày', () => { month.value = 1 + Math.floor(Math.random() * 12); day.value = 1 + Math.floor(Math.random() * DAYS[month.value - 1]); ask(); }, 'phu');
      stage.append(el('div', { className: 'the xem-ngay' }, ball, el('div', { className: 'chon-ngay' }, el('label', {}, 'Ngày', day), el('label', {}, 'Tháng', month)), el('div', { className: 'hang' }, go, dice), log), voice.box);
      return () => clearTimeout(timer);
    },
  });
}
