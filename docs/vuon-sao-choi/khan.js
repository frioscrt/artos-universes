// Story 1: give the swallowed first letters back to Silas.
{
  const { el, button, talker, finish, shuffle, pick, animate } = Vuon;
  const CLEAR = 'Cảm ơn cậu nha Luke, giờ tớ đi làm đây! Bái bai nha, tí nữa về tớ kể chuyện tiếp cho cậu nghe!'.split(' ');
  const ROUNDS = [5, 5, 6, 7];
  const WRONG = ['Ông ải!', 'Ai ồi!', 'Ời ơi, ông ải ữ ó!', 'Ậu ó e ông ậy?'];
  const RIGHT = ['Úng ồi úng ồi!', 'Uá iỏi!', 'Iếp i iếp i!'];
  const PARTY = ['Ai ăn cái bánh flan của tao rồi?', 'Cho mượn năm chục, mai trả.', 'Tao biết crush của mày là ai.', 'Nãy giờ mày có nghe gì không?', 'Tắt đèn giùm, tao nằm xuống rồi.', 'Mày nhắn nhầm nhóm rồi kìa.', 'Tao đang trên đường tới nè.', 'Bạn đẹp quá, bạn có bạn chưa?'];
  const split = word => { const lost = word.match(/^(ngh|ng|nh|gh|gi|ch|th|tr|kh|ph|qu|[bcdđghklmnpqrstvx])?/i)[0]; return { word, lost: lost.toLowerCase(), rest: word.slice(lost.length) }; };

  Vuon.add({
    id: 'khan', name: 'Silas vừa nói gì?', cover: 'silas-xin-thua', colour: '#cfe08c',
    about: 'Khăn che miệng, chữ rớt hết. Nhặt lại giùm.',
    rule: 'Cái khăn nuốt mất chữ đầu của gần hết các tiếng. Chọn chữ ở dưới để trả lại vào ô đang viền đỏ.',
    open(root) {
      const voice = talker('silas-xin-thua', 'Ảm ơn ậu a Uke!');
      const card = el('div', { className: 'the' });
      root.append(card, voice.box);
      let round = 0;
      function play() {
        const from = ROUNDS.slice(0, round).reduce((a, b) => a + b, 0);
        const words = CLEAR.slice(from, from + ROUNDS[round]).map(split);
        const slots = words.map(w => {
          if (!w.lost) return el('span', { textContent: w.word });
          const node = el('button', { type: 'button' }, el('i'), w.rest.normalize());
          node.setAttribute('aria-label', `Thiếu chữ đầu: ${w.rest}`);
          node.onclick = () => select(node);
          return Object.assign(node, { lost: w.lost, full: w.word });
        });
        let current;
        const select = node => { slots.forEach(s => s.classList.toggle('chon', s === node)); current = node; };
        const nextEmpty = () => slots.find(s => s.lost && !s.done);
        const needed = words.filter(w => w.lost).map(w => w.lost);
        const extra = shuffle(['s', 'ph', 'r', 'tr', 'm', 'x'].filter(l => !needed.includes(l))).slice(0, 2);
        const tray = el('div', { className: 'khay' }, ...shuffle([...needed, ...extra]).map(letter => el('button', { type: 'button', textContent: letter, onclick(e) {
          if (letter !== current.lost) { animate(e.currentTarget, 'rung'); return voice.say('silas-xin-thua', pick(WRONG)); }
          e.currentTarget.remove();
          current.done = true; current.disabled = true; current.textContent = current.full; current.classList.add('day');
          const next = nextEmpty();
          if (next) return select(next);
          round++;
          if (round === ROUNDS.length) return end();
          voice.say('silas-xin-thua', pick(RIGHT));
          tray.replaceChildren(button('Nghe tiếp', play));
        } })));
        card.replaceChildren(el('p', { className: 'cu', textContent: from ? CLEAR.slice(0, from).join(' ') : `Đoạn 1 trên ${ROUNDS.length}` }), el('div', { className: 'cau' }, ...slots), tray);
        select(nextEmpty());
      }
      function end() {
        finish('khan');
        voice.say('silas-het', 'Đó! Tôi nói rõ ràng từ đầu mà!');
        const line = el('p', { className: 'rut', textContent: pick(PARTY) });
        card.replaceChildren(el('p', { textContent: 'Silas nói:' }), el('p', { className: 'rut', textContent: CLEAR.join(' ') }),
          el('p', { className: 'cu', style: 'margin-top:12px', textContent: 'Luke: Thôi, kéo khăn lên lại đi.' }),
          el('div', { className: 'khay', style: 'display:block' }, el('h3', { textContent: 'Chơi tiếp với đứa ngồi cạnh', style: 'font-size:24px' }), el('p', { textContent: 'Bịt miệng, đọc câu này lên. Nó đoán.' }), line,
            el('div', { className: 'hang' }, button('Câu khác', () => { line.textContent = pick(PARTY.filter(p => p !== line.textContent)); }), button('Chơi lại', () => { round = 0; voice.say('silas-xin-thua', 'Ảm ơn ậu a Uke!'); play(); }, 'phu'))));
      }
      play();
    },
  });
}
