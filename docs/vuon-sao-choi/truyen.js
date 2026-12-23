// The five comics and the eight profiles, in reading order.
{
  const { el, memory } = Vuon;
  const STORIES = [
    ['Khăn đâu rồi', 3, 'khan'], ['Sát thủ đánh cờ', 4, 'co'], ['Dẫn đường về nhà', 4, 'me-cung'], ['Để khi nào rảnh', 3, 'bingo'], ['Trà sữa, ly nhỏ', 3, 'quay-tra'],
  ];
  // Sign position in the painting, in percent of its width and height.
  const PEOPLE = [
    ['Riina', 'Sao Sao á', 25.6, 34.9], ['Leon', 'Sao Cũng Được', 74.2, 35.4], ['Clevia', 'Sao Dzậy', 21.8, 49.6], ['Noid', 'Sao Đâu', 76, 49.8],
    ['Sylvie', 'Sao Kê', 22.4, 63.8], ['Silas', 'Sao Nói Hoài Vậy', 76, 64.5], ['Luke', 'Sao Chửi (chổi)', 21.4, 79.6], ['Noah', 'Sao Hoả', 76.3, 80.1],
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

  STORIES.forEach(([name, pages, game], i) => Vuon.add({
    id: `truyen-${i + 1}`, name, game, kind: 'truyen', look: 'doc',
    open(stage) {
      const after = STORIES[i + 1];
      const end = el('nav', { className: 'het' }, next(`#${game}`, 'Chơi luôn', Vuon.find(game).name), after ? next(`#truyen-${i + 2}`, 'Truyện sau', after[0]) : next('#vuon', 'Hết rồi', 'Về vườn'));
      stage.replaceChildren(tip(), ...Array.from({ length: pages }, (_, p) => page(`hinh/truyen/T${i + 1}-${p + 1}.webp`, `${name}, trang ${p + 1} trên ${pages}`, !p)), end);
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

  Vuon.home = ({ map, list }) => {
    if (!map.children.length) map.append(...PEOPLE.map(([name, star, x, y]) => {
      const link = el('a', { className: 'luong', href: `#ho-so-${name.toLowerCase()}` }, el('b', { textContent: name }), el('span', { textContent: star }));
      link.style.left = `${x}%`; link.style.top = `${y}%`;
      return link;
    }));
    const read = memory.read('da-doc', []), done = memory.read('xong', []);
    list.replaceChildren(...STORIES.map(([name, , game], i) => {
      const { colour, name: play } = Vuon.find(game);
      const card = el('article', { className: done.includes(game) ? 'xong' : '' },
        el('a', { className: 'bia', href: `#truyen-${i + 1}`, tabIndex: -1 }, el('img', { src: `hinh/truyen/bia-${i + 1}.webp`, alt: '', loading: i ? 'lazy' : 'eager' })),
        el('div', { className: 'ten-truyen' }, el('h2', { textContent: name }),
          el('div', { className: 'hang' }, el('a', { className: 'nut', href: `#truyen-${i + 1}`, textContent: read.includes(i + 1) ? 'Đọc lại' : 'Đọc truyện' }), el('a', { className: 'nut phu', href: `#${game}`, textContent: 'Chơi trò', ariaLabel: `Chơi trò ${play}` }))));
      card.style.setProperty('--nen', colour);
      return card;
    }));
  };
}
