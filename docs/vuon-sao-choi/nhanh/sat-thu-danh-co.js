// Story 2 quick games: pop the plans before Silas says them; curse only the illegal chess moves.
{
  const PLAN = ['Con tốt này là mồi', 'Tôi lùa vua cậu vô góc', 'Xong tôi khoá cửa', 'Rồi tắt đèn', 'Mã tôi núp đây nè', 'Xe tôi sắp ăn hậu', 'Cậu mà ăn là dính', 'Ba nước nữa chiếu', 'Bên trái tôi trống á', 'Đừng nhìn con tượng', 'Tôi giả bộ thua đó'];
  const CAT = ['Con mèo nó tên Mã', 'Bánh củ cải ngon ghê', 'Hôm qua mưa ha', 'Vớ Noah hai màu', 'Tôi khát nước', 'Cái áo đẹp á'];

  Vuon.quick({
    id: 'bit-mieng', name: 'Bịt miệng Silas', cover: 'silas-so-mieng', colour: '#f7c8a8', unit: 'lần bịt', scene: 'phong-co', focus: 0.5, pics: ['silas-het', 'silas-cam-ma', 'silas', 'leon-nhun-vai', 'leon'],
    how: 'Chạm cho nổ mấy bong bóng trắng trước khi Silas khai hết kế hoạch. Bong bóng vàng là chuyện tào lao, cứ để yên.',
    make(api) {
      let bubbles = [], next = 0.5, mum = 0, row = 0, leak = 0;
      const spots = [[130, 170], [300, 140], [470, 175], [110, 320], [490, 325], [120, 470], [480, 470], [300, 285]];
      return {
        down(x, y) {
          const hit = [...bubbles].reverse().find(b => Math.hypot((b.x - x) / 1.15, b.y - y) < b.r + 14);
          if (!hit) return;
          hit.gone = true; mum = 0.35;
          if (hit.cat) { row = 0; api.pop('Đang kể hay mà!', hit.x, hit.y, '#ffb3a8'); api.sound.bad(); if (api.hurt()) api.end('Silas: Kế hoạch thì cho nói, chuyện con mèo thì cấm hả?', 'silas'); return; }
          row++; api.score++; api.burst(hit.x, hit.y, '#fff', 9); api.pop(api.pick(['Ưm!', 'Ư ư!', 'Ụp!', 'Ưm ưm!']), hit.x, hit.y, '#fff', 30); if (row % 10 === 0) { api.pop('Im re!', 300, 380, '#ffd45c', 54); api.sound.great(); } else api.sound.good();
        },
        tick(dt) {
          const hard = Math.min(1.35, api.time / 75); mum -= dt; leak -= dt; next -= dt;
          if (next <= 0) {
            const free = spots.filter(([x, y]) => !bubbles.some(b => b.sx === x && b.sy === y));
            if (free.length) { const [sx, sy] = api.pick(free), cat = api.time > 6 && Math.random() < 0.27; bubbles.push({ sx, sy, x: sx + api.rand(-14, 14), y: sy + api.rand(-14, 14), r: 26, t: 0, life: api.rand(2.3, 3) - hard * 1.15, cat, text: api.pick(cat ? CAT : PLAN) }); }
            next = api.rand(0.75, 1.15) - hard * 0.52;
          }
          for (const b of bubbles) {
            b.t += dt / b.life; b.r = 34 + 46 * Math.min(1, b.t);
            if (b.t < 1) continue;
            b.gone = true;
            if (b.cat) { api.score++; api.pop('Kể xong rồi!', b.x, b.y, '#ffd45c', 28); continue; }
            row = 0; leak = 1.2; api.pop('LỘ RỒI!', b.x, b.y, '#ff9c8f', 42); api.sound.bad(); if (api.hurt()) { api.end('Leon: Khỏi đánh. Tôi biết hết rồi.', 'leon-nhun-vai'); break; }
          }
          bubbles = bubbles.filter(b => !b.gone);
        },
        draw(p) {
          p.back('phong-co', 0.5);
          p.img(leak > 0 ? 'silas-het' : mum > 0 ? 'silas-so-mieng' : bubbles.length ? 'silas' : 'silas-cam-ma', 300, 745, 370, { squash: mum > 0 ? 0.95 : 1 + Math.sin(api.time * 18) * 0.012 });
          for (const b of bubbles) {
            const g = p.g, hot = !b.cat && b.t > 0.7, wob = hot ? Math.sin(api.time * 45) * 3 : 0;
            g.beginPath(); g.ellipse(b.x + wob, b.y, b.r * 1.35, b.r, 0, 0, 7); g.fillStyle = b.cat ? '#ffe08a' : hot ? '#ffd8d2' : '#fff'; g.fill(); g.strokeStyle = '#3b2a35'; g.lineWidth = 4; g.stroke();
            const size = 11 + b.r * 0.13, lines = p.wrap(b.text, b.r * 2.1, size); g.fillStyle = '#3b2a35'; g.textAlign = 'center'; g.textBaseline = 'middle';
            lines.forEach((l, i) => g.fillText(l, b.x + wob, b.y + (i - (lines.length - 1) / 2) * size * 1.25));
          }
        },
      };
    },
  });

  const KNIGHT = new Path2D('M-29 0Q-31-14-18-19Q-22-46-4-58Q-16-54-26-45Q-37-41-36-54Q-31-76-14-91L-13-108L0-96Q33-90 26-48Q22-30 19-19Q31-14 29 0Z');
  const ROOK = new Path2D('M-29 0Q-30-14-19-19L-15-66L-25-72V-96H-13V-86H-6V-96H6V-86H13V-96H25V-72L15-66L19-19Q30-14 29 0Z');
  const BISHOP = new Path2D('M-29 0Q-30-14-16-18Q-8-34-9-48Q-26-62-17-80Q-10-94-3-98A7 7 0 1 1 5-98L-1-76L6-74L12-90Q25-68 9-48Q8-34 16-18Q30-14 29 0Z');
  const KING = new Path2D('M-29 0Q-30-14-17-19L-13-50Q-34-66-20-80Q-10-86-4-78V-92H-13V-100H-4V-110H4V-100H13V-92H4V-78Q10-86 20-80Q34-66 13-50L17-19Q30-14 29 0Z');
  const N = 5;
  const PIECES = [
    { name: 'Con mã', rule: 'đi chữ L', path: KNIGHT, ok: ([a, b]) => a * b === 2 },
    { name: 'Con xe', rule: 'đi thẳng', path: ROOK, ok: ([a, b]) => a === 0 || b === 0 },
    { name: 'Con tượng', rule: 'đi chéo', path: BISHOP, ok: ([a, b]) => a === b },
    { name: 'Ông vua', rule: 'đi một ô', path: KING, ok: ([a, b]) => Math.max(a, b) === 1 },
  ];
  Vuon.legal = (piece, from, to) => PIECES[piece].ok([Math.abs(from[0] - to[0]), Math.abs(from[1] - to[1])]);

  Vuon.quick({
    id: 'ma-que', name: 'Con mã nó què hả?', cover: 'luke-khong-tin', colour: '#cdbcf0', unit: 'nước', scene: 'phong-co', focus: 0.5, pics: ['luke-quat', 'luke', 'silas-cam-ma', 'silas-xin-thua', 'luke-khong-hao'],
    how: 'Silas đang im nên đánh cờ rất ngu. Nước nào sai luật thì bấm CHỬI. Nước đúng thì nhịn, đừng chửi oan.',
    make(api) {
      const S = 82, X = 95, Y = 90, ANGRY = { 0: 'Con mã nó què hả?', 1: 'Xe đi đâu vậy trời?', 2: 'Tượng mà đi vậy á?', 3: 'Vua gì chạy lẹ dữ!' };
      let kind = 0, from = [2, 2], to = [2, 2], bad = false, t = 0, span = 2.6, judged = true, mood = 'luke', moodFor = 0, words = '', sway = 0;
      function deal() {
        if (Math.random() < 0.55 || api.time < 1) { kind = api.time < 1 ? 0 : Math.floor(api.rand(0, 4)); from = [Math.floor(api.rand(0, N)), Math.floor(api.rand(0, N))]; } else from = to;
        bad = Math.random() < 0.48; const choices = [];
        for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) if ((c !== from[0] || r !== from[1]) && Vuon.legal(kind, from, [c, r]) !== bad) choices.push([c, r]);
        to = api.pick(choices); t = 0; judged = false; span = 2.9 - Math.min(1.25, api.time / 80) * 1.55;
      }
      const wrong = (say, line, pose) => { api.sound.bad(); mood = 'luke-khong-tin'; words = say; moodFor = 1; if (api.hurt()) api.end(line, pose); };
      deal();
      return {
        down(x, y, key) {
          if (judged || t < 0.3 || (!key && y < 520)) return;
          judged = true; sway = 1;
          if (bad) { api.score++; api.sound.great(); mood = 'luke-quat'; words = ANGRY[kind]; moodFor = 0.9; api.shake(6); api.burst(300, 300); } else wrong('Ủa… đúng luật hả?', 'Silas: Nước đó đúng mà! Cậu què thì có!', 'silas-xin-thua');
          t = Math.max(t, span - 0.75);
        },
        tick(dt) {
          t += dt; moodFor -= dt; sway = Math.max(0, sway - dt * 3);
          if (t < span) return;
          if (!judged) { if (bad) wrong('Khoan, nãy nó đi sai!', 'Luke: Nó đi sai ba lần mà tao ngồi nhìn hả?!', 'luke-khong-tin'); else { api.score++; api.sound.good(); } }
          if (!api.over) deal();
        },
        draw(p) {
          const g = p.g; p.back('phong-co', 0.5); p.box(X - 14, Y - 14, S * N + 28, S * N + 28, 16, '#5b3550');
          for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) { g.fillStyle = (c + r) % 2 ? '#a985b8' : '#fff0d6'; g.fillRect(X + c * S, Y + r * S, S, S); }
          const mid = ([c, r]) => [X + (c + 0.5) * S, Y + (r + 0.5) * S], [ax, ay] = mid(from), [bx, by] = mid(to), k = Math.min(1, t / 0.38), e = k * (2 - k);
          g.fillStyle = '#ffd45c88'; g.fillRect(ax - S / 2, ay - S / 2, S, S);
          if (k >= 1) { g.setLineDash([4, 12]); g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = '#e2574c'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); g.setLineDash([]); g.lineCap = 'butt'; }
          g.save(); g.translate(ax + (bx - ax) * e, ay + (by - ay) * e + 32 - Math.sin(k * Math.PI) * 30); g.scale(0.64, 0.64); g.fillStyle = '#4b2f55'; g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke(PIECES[kind].path); g.fill(PIECES[kind].path); g.restore();
          p.box(X - 14, 530, S * N + 28, 12, 6, '#fffaf2', '#3b2a35', 3); g.fillStyle = '#b9d46a'; g.fillRect(X - 11, 533, (S * N + 22) * Math.max(0, 1 - t / span), 6);
          p.text(`${PIECES[kind].name} ${PIECES[kind].rule}`, 300, 566, 28, { fill: '#fff', line: '#3b2a35' });
          p.box(212, 600, 340, 112, 40, judged ? '#b5a3ab' : '#e2574c'); p.text('CHỬI!', 382, 660, 60, { fill: '#fff', line: '#3b2a35' });
          p.img(moodFor > 0 ? mood : 'luke', 110, 742 + sway * 6, 215, { squash: 1 - sway * 0.06 });
          if (moodFor > 0) p.say(words, 390, 588, { width: 340, size: 27, tx: 168, ty: 612 });
        },
      };
    },
  });
}
