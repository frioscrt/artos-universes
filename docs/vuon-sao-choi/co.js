// Story 2: find the three chess sentences in Silas's chatter and move the knight.
{
  const { el, button, talker, finish, shuffle, pick } = Vuon;
  const BOOK = {
    start: [1, 0], moves: [[1, 2], [2, 1], [-1, 2]],
    speech: ['Ok tôi kể nè.', 'Sáng nay tôi ra chợ, đi thẳng hai ngã tư, quẹo phải một cái là tới tiệm bánh.', 'Tiệm đóng cửa.', 'Con mã đi lên hai ô, qua phải một ô.', 'Mà bánh ở đó ngon lắm, cậu ăn chưa?', 'Bà chủ có con mèo, nó leo lên hai bậc thang, qua phải một cái là ngủ.', 'Rồi con mã lên một ô, qua phải hai ô.', 'Ủa nãy tôi nói tới đâu rồi?', 'À, con mèo.', 'Nó tên Mã.', 'Mã xuống một bậc, qua trái hai bậc.', 'Con mã, con ngựa á, lên hai ô, qua trái một ô.', 'Xong.', 'Dễ mà.'],
  };
  const CHATTER = ['Sáng nay tôi leo hai tầng lầu, quẹo trái một cái là tới bếp.', 'Noah mang một chiếc vớ đỏ, một chiếc vớ vàng, hỏi tôi đẹp không.', 'Con mèo tên Mã nhảy lên một bậc, qua phải hai bậc, rồi té.', 'Bà bán bánh dặn đi xuống hai căn, qua trái một căn.', 'Luke chửi một câu, hào quang rớt hai lần.', 'Cậu có nghe không đó?', 'Khoan, tôi khát nước.', 'Mà hôm qua vui lắm.', 'Con mã nhìn y chang con ngựa ha.', 'Leon ngủ hai tiếng, dậy một tiếng, ngủ tiếp.', 'Để tôi kể lại từ đầu.', 'Thôi khỏi.'];
  const COUNT = { 1: 'một', 2: 'hai' };
  const JUMPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const inside = ([c, r]) => c >= 0 && c < 8 && r >= 0 && r < 8;
  const step = ([c, r], [dc, dr]) => [c + dc, r + dr];
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const squareName = ([c, r]) => 'abcdefgh'[c] + (r + 1);
  const sentence = ([dc, dr], i) => {
    const up = `${dr > 0 ? 'lên' : 'xuống'} ${COUNT[Math.abs(dr)]} ô`, side = `qua ${dc > 0 ? 'phải' : 'trái'} ${COUNT[Math.abs(dc)]} ô`;
    return ['Con mã ', 'Rồi con mã ', 'Con mã, vẫn con đó á, '][i] + (Math.random() < 0.5 ? `${up}, ${side}.` : `${side}, ${up}.`);
  };
  function newPuzzle() {
    const start = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)], moves = [], been = [start];
    while (moves.length < 3) {
      const here = been[been.length - 1], jump = pick(JUMPS), next = step(here, jump);
      if (inside(next) && !been.some(b => same(b, next))) { moves.push(jump); been.push(next); }
    }
    const noise = shuffle(CHATTER).slice(0, 8);
    const speech = ['Ok nghe nè.', ...noise.slice(0, 2), sentence(moves[0], 0), ...noise.slice(2, 5), sentence(moves[1], 1), ...noise.slice(5), sentence(moves[2], 2), 'Hết. Dễ mà.'];
    return { start, moves, speech };
  }
  const KNIGHT = 'M-29 0Q-31-14-18-19Q-22-46-4-58Q-16-54-26-45Q-37-41-36-54Q-31-76-14-91L-13-108L0-96Q33-90 26-48Q22-30 19-19Q31-14 29 0Z';

  Vuon.add({
    id: 'co', name: 'Silas nói gì vậy trời?', cover: 'silas', colour: '#f7c8a8',
    about: 'Mười mấy câu, ba câu về cờ. Còn lại là về con mèo.',
    rule: 'Trong đống này chỉ có ba câu nói về ván cờ. Chạm vào câu để đánh dấu, rồi đi con mã đúng ba nước đó trên bàn.',
    open(root) {
      const voice = talker('silas', 'Cậu nghe kỹ nha, tôi nói có một lần thôi.');
      const talk = el('div', { className: 'the ke' }), board = el('div'), tools = el('div', { className: 'hang' });
      root.append(el('div', {}, talk, board, tools), voice.box);
      let puzzle, trail;
      function begin(next) {
        puzzle = next; trail = [puzzle.start];
        talk.replaceChildren(...puzzle.speech.flatMap(text => {
          const b = el('button', { type: 'button', textContent: text, onclick() { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); } });
          b.setAttribute('aria-pressed', 'false');
          return [b, ' '];
        }));
        draw();
      }
      const over = () => trail.length === 4;
      function draw() {
        const S = 80, here = trail[trail.length - 1], x = c => 34 + (c + 0.5) * S, y = r => (7.5 - r) * S + 8;
        const open = over() ? [] : JUMPS.map(j => step(here, j)).filter(inside);
        let svg = `<svg class="ban" viewBox="0 0 688 690" role="group" aria-label="Bàn cờ, con mã đang ở ${squareName(here)}"><rect x="26" y="0" width="656" height="656" rx="10" fill="#b97a5c" stroke="#3b2a35" stroke-width="5"/>`;
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) svg += `<rect x="${x(c) - 40}" y="${y(r) - 40}" width="80" height="80" fill="${(r + c) % 2 ? '#fff0de' : '#a883b4'}"/>`;
        for (let i = 0; i < 8; i++) svg += `<text x="${x(i)}" y="683" text-anchor="middle" font-size="22" font-weight="700" fill="#3b2a35">${'abcdefgh'[i]}</text><text x="11" y="${y(i) + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="#3b2a35">${i + 1}</text>`;
        svg += `<polyline points="${trail.map(([c, r]) => `${x(c)},${y(r)}`)}" fill="none" stroke="#e2574c" stroke-width="8" stroke-dasharray="2 16" stroke-linecap="round"/>`;
        svg += open.map(s => `<g class="o" data-to="${s}" tabindex="0" role="button" aria-label="Đi tới ${squareName(s)}"><rect x="${x(s[0]) - 40}" y="${y(s[1]) - 40}" width="80" height="80" fill="#ffe27a" opacity=".45"/><circle cx="${x(s[0])}" cy="${y(s[1])}" r="13" fill="#e2574c" stroke="#3b2a35" stroke-width="4"/></g>`).join('');
        svg += `<g transform="translate(${x(here[0])} ${y(here[1]) + 32}) scale(.66)"><path d="${KNIGHT}" fill="#fff" stroke="#3b2a35" stroke-width="6" stroke-linejoin="round"/><circle cx="-13" cy="-70" r="5" fill="#3b2a35"/></g></svg>`;
        board.innerHTML = svg;
        board.querySelectorAll('.o').forEach(o => {
          const go = () => { trail.push(o.dataset.to.split(',').map(Number)); draw(); if (over()) judge(); };
          o.onclick = go;
          o.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
        });
        const undo = button('Lùi một nước', () => { trail.pop(); draw(); }, 'phu');
        undo.disabled = trail.length === 1;
        tools.replaceChildren(undo, button('Silas kể chuyện khác', () => { begin(newPuzzle()); voice.say('silas', 'Ok chuyện này hay hơn nè.'); }, 'phu'));
      }
      function judge() {
        const goal = puzzle.moves.reduce(step, puzzle.start), here = trail[3];
        if (!same(goal, here)) return voice.say(...pick([['luke-quat', `Ô ${squareName(here)}? Mày đi theo con mèo rồi!`], ['leon-nhun-vai', 'Đó là đường ra tiệm bánh.'], ['luke-khong-tin', 'Cái này là chuyện hôm qua của nó mà.']]));
        finish('co');
        voice.say('silas-het', `Ô ${squareName(here)}! Có người nghe tôi nói kìa!`);
        tools.replaceChildren(button('Nghe chuyện khác', () => { begin(newPuzzle()); voice.say('silas', 'Còn nhiều chuyện lắm, cậu ngồi xuống đi.'); }));
      }
      begin(BOOK);
    },
  });
}
