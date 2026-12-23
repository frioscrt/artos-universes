// Story 4: bingo of things saved for later.
{
  const { el, button, talker, finish, memory } = Vuon;
  const ITEMS = ['Công thức chưa nấu lần nào', 'Bài tập bụng 7 phút', 'Từ vựng thứ tiếng hết học từ lâu', 'Một bài lưu hai lần', 'Cách dậy lúc 5 giờ sáng', 'Quán cà phê ở thành phố khác', 'Video 3 tiếng, "tối coi"', 'Mẹo gấp áo thun', 'Ảnh chụp màn hình, quên chụp chi', 'Cách hết trì hoãn (chưa đọc)', '100 phim phải xem trong đời', 'Kiểu tóc của người có mặt khác', 'Bài hay lắm, kiếm hoài không ra', 'Link chết từ năm ngoái', 'Đồ handmade, chưa mua len', 'Trang này'];
  const PAPER = ['#fff7e6', '#fdeccb', '#fff1f0', '#f3f0ff'], TILT = [-1.6, 1.1, -0.7, 1.7, 0.9, -1.3];
  const four = f => [0, 1, 2, 3].map(f);
  const LINES = [...four(r => four(c => r * 4 + c)), ...four(c => four(r => r * 4 + c)), four(i => i * 5), four(i => 3 + i * 3)];
  const SAY = [
    (n, l) => n === 16, ['riina-rut', 'Cửa phòng bạn còn mở được không?'],
    (n, l) => l >= 2, ['riina-cau', 'Quả cầu nói mình là tri kỷ.'],
    (n, l) => l === 1, ['riina', 'Một hàng rồi. Em gật đầu.'],
    (n) => n > 6, ['riina-ghim', 'Khoan, em cũng có bài đó. Hai bản.'],
    (n) => n > 0, ['riina', 'Rồi định chừng nào đọc?'],
    () => true, ['riina-ghim', 'Lưu rồi mà chưa đụng tới thì gạch đi.'],
  ];

  Vuon.add({
    id: 'bingo', name: 'Mục đã lưu của bạn', cover: 'riina-cau', colour: '#d9c4ee', look: 'cua',
    about: 'Bingo cho người hay để dành. Chơi khi nào rảnh.',
    rule: 'Thứ nào bạn lưu rồi mà chưa đụng tới thì gạch. Đủ bốn ô ngang, dọc hoặc chéo là một hàng.',
    open(root) {
      const marked = new Set(memory.read('bingo', []));
      const voice = talker('riina-ghim', '');
      const cells = ITEMS.map((text, i) => {
        const b = el('button', { type: 'button', textContent: text, onclick() { marked.has(i) ? marked.delete(i) : marked.add(i); update(); } });
        b.style.setProperty('--m', PAPER[(i * 3 + Math.floor(i / 4)) % 4]);
        b.style.setProperty('--t', `${TILT[i % 6]}deg`);
        return b;
      });
      let last;
      function update() {
        memory.write('bingo', [...marked]);
        const full = LINES.filter(l => l.every(i => marked.has(i))), hit = new Set(full.flat());
        cells.forEach((b, i) => { b.setAttribute('aria-pressed', marked.has(i)); b.classList.toggle('trung', hit.has(i)); });
        if (full.length) finish('bingo');
        const line = SAY[SAY.findIndex((test, i) => i % 2 === 0 && test(marked.size, full.length)) + 1];
        if (line !== last) voice.say(...line);
        last = line;
      }
      root.append(el('div', {}, el('div', { className: 'bang' }, ...cells), el('div', { className: 'hang' }, button('Gỡ hết xuống', () => { marked.clear(); update(); }, 'phu'))), voice.box);
      update();
    },
  });
}
