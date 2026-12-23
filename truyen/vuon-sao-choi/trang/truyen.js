// The fourteen comics and the eight profiles, in reading order.
{
  const { el, memory } = Vuon;
  const STORIES = [
    ['Khăn đâu rồi', 3, ['luke-ngo', 'hao-quang', 'khan']], ['Sát thủ đánh cờ', 4, ['bit-mieng', 'ma-que', 'co']], ['Dẫn đường về nhà', 4, ['da-vung', 'ngua-leo-cay', 'me-cung']],
    ['Để khi nào rảnh', 3, ['ghim-them', 'ranh-khong', 'bingo']], ['Trà sữa, ly nhỏ', 3, ['gio-cao-diem', 'khay-mop', 'quay-tra']],
    ['Con màu trắng', 3, ['ngua', 'tam-ngua', 'ngua-chen']], ['Hay á', 3, ['hay-a', 'gat-dau', 'day-di']], ['Cánh cửa', 3, ['cua', 'cua-mo']],
    ['Bồ câu đưa thư', 3, ['bo-cau', 'thu-bay', 'nem-bo-cau']], ['Tìm đèn', 3, ['den', 'nho-cho', 'giu-lua']], ['Củ cải', 3, ['cu-cai', 'ba-tu', 'xat-cu-cai']],
    ['Dạ', 3, ['da', 'vong-lau-dai', 'rong-ran']], ['Chỗ an toàn nhất', 3, ['cat-ky', 'cua-ai', 'go-tuong']], ['Khoá cửa chưa', 3, ['khoa', 'van-khoa', 'chia-nao']],
  ];
  const COLOURS = ['#cfe08c', '#f7c8a8', '#c4dc9a', '#d9c4ee', '#ffd98f', '#b9dcc4', '#e6b8d2', '#cfe3f2', '#b9c9ee', '#f5c07a', '#e3dca0', '#a9dccb', '#f3b9b9', '#c9e59a'];
  const PEOPLE = [
    ['Noah', 'Sao Hoả'], ['Riina', 'Sao Sao á'], ['Sylvie', 'Sao Kê'], ['Luke', 'Sao Chửi (chổi)'], ['Clevia', 'Sao Dzậy'], ['Silas', 'Sao Nói Hoài Vậy'], ['Noid', 'Sao Đâu'], ['Leon', 'Sao Cũng Được'],
  ];

  // One full page. On a phone the lettering is small, so a tap doubles the page around that point.
  function page(src, alt, eager) {
    const image = el('img', { width: 1500, height: 2000, alt, loading: eager ? 'eager' : 'lazy', src });
    const box = el('div', { className: 'trang' }, image);
    image.onclick = e => {
      if (innerWidth > 820) return;
      const before = image.getBoundingClientRect(), x = (e.clientX - before.left) / before.width, y = (e.clientY - before.top) / before.height;
      box.classList.toggle('to');
      const after = image.getBoundingClientRect();
      box.scrollLeft = x * after.width - innerWidth / 2;
      scrollBy({ top: after.top + y * after.height - e.clientY, behavior: 'instant' });
    };
    return box;
  }
  const tip = () => el('p', { className: 'meo', textContent: 'Chữ nhỏ thì chạm vào trang để phóng to, chạm lần nữa để thu lại.' });
  const next = (href, label, name) => el('a', { className: 'tiep', href }, el('span', { textContent: label }), el('b', { textContent: name }));

  // Links to games, with a star on the finished ones.
  Vuon.shelf = ids => el('nav', { className: 'ke-tro', ariaLabel: 'Trò chơi' }, ...ids.map(id => {
    const game = Vuon.find(id), link = el('a', { href: `#${id}`, className: memory.read('xong', []).includes(id) ? 'xong' : '' }, el('img', { src: Vuon.picture(game.cover), alt: '', loading: 'lazy' }), el('b', { textContent: game.name }));
    link.style.setProperty('--nen', game.colour);
    return link;
  }));

  STORIES.forEach(([name, pages, games], i) => Vuon.add({
    id: `truyen-${i + 1}`, name, games, kind: 'truyen', look: 'doc',
    open(stage) {
      const after = STORIES[i + 1];
      const end = el('nav', { className: 'het' }, after ? next(`#truyen-${i + 2}`, 'Truyện sau', after[0]) : next('#vuon', 'Hết rồi', 'Về vườn'));
      stage.replaceChildren(tip(), ...Array.from({ length: pages }, (_, p) => page(`hinh/truyen/T${i + 1}-${p + 1}.webp`, `${name}, trang ${p + 1} trên ${pages}`, !p)), el('h3', { className: 'moi-choi', textContent: 'Đọc xong rồi thì chơi' }), Vuon.shelf(games), end);
      const seen = new IntersectionObserver(([entry]) => {
        const read = memory.read('da-doc', []);
        if (entry.isIntersecting && scrollY > 0 && !read.includes(i + 1)) memory.write('da-doc', [...read, i + 1]);
      });
      seen.observe(end);
      return () => seen.disconnect();
    },
  }));

  PEOPLE.forEach(([name, star], i) => {
    const id = name.toLowerCase(), at = n => PEOPLE[(i + n + PEOPLE.length) % PEOPLE.length];
    Vuon.add({
      id: `ho-so-${id}`, name, kind: 'ho-so', look: 'doc',
      open(stage) {
        const link = (n, label) => next(`#ho-so-${at(n)[0].toLowerCase()}`, label, at(n)[0]);
        stage.replaceChildren(tip(), page(`hinh/ho-so/${id}.webp`, `Trang giới thiệu của ${name}, ${star}`, true), el('nav', { className: 'het' }, link(-1, 'Người trước'), link(1, 'Người sau')));
      },
    });
  });

  Vuon.home = list => {
    const read = memory.read('da-doc', []);
    list.replaceChildren(...STORIES.map(([name, , games], i) => {
      const card = el('article', {},
        el('a', { className: 'bia', href: `#truyen-${i + 1}`, tabIndex: -1 }, el('img', { src: `hinh/truyen/bia-${i + 1}.webp`, alt: '', loading: i ? 'lazy' : 'eager' })),
        el('div', { className: 'ten-truyen' }, el('h2', { textContent: name }),
          el('a', { className: 'nut', href: `#truyen-${i + 1}`, textContent: read.includes(i + 1) ? 'Đọc lại' : 'Đọc truyện' })), Vuon.shelf(games));
      card.style.setProperty('--nen', COLOURS[i]);
      return card;
    }));
  };
}
