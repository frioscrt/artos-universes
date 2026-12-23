// Story 5: remember six orders better than Noah does.
{
  const { el, button, talker, finish, shuffle } = Vuon;
  // right: what the customer said; noah: what Noah brings; other: a third choice.
  const ORDERS = [
    { who: 'Luke', pic: 'luke', said: 'Cà phê đen, không đường.', right: 'Cà phê đen, không đường', noah: 'Cà phê đen, hai đường', other: 'Cà phê sữa, không đường', happy: 'Ờ. Uống được.', sad: 'Mày lấy nhầm ly của ai vậy?' },
    { who: 'Clevia', pic: 'clevia', said: 'Trà hoa cúc. Ấm thôi.', right: 'Trà hoa cúc, ấm vừa', noah: 'Trà hoa cúc, nguyên cái ấm', other: 'Trà hoa cúc, thiệt nóng', happy: 'Vừa ấm. Cảm ơn nha.', sad: 'Thôi để chị uống với cơm.' },
    { who: 'Silas', pic: 'silas', said: 'Trà đào, ít đá.', right: 'Trà đào, ít đá', noah: 'Trà đá, ít đào', other: 'Trà đào, nhiều đá', happy: 'Cậu nghe tôi nói hết luôn hả?', sad: 'Khoan, để tôi kể lại từ đầu.' },
    { who: 'Sylvie', pic: 'sylvie', said: 'Nước chanh, ly rẻ nhất.', right: 'Nước chanh, ly rẻ nhất', noah: 'Nước chanh, ly mắc nhất', other: 'Nước cam, ly rẻ nhất', happy: 'Đúng ly rẻ nhất! Hiểu ý ghê.', sad: 'Rồi cái này ai trả tiền?' },
    { who: 'Riina', pic: 'riina', said: 'Sữa nóng, để đó lát em uống.', right: 'Sữa nóng, để đó', noah: 'Sữa nóng, uống giùm rồi', other: 'Sữa nguội, để đó', happy: 'Tốt. Để khi nào rảnh em uống.', sad: 'Quả cầu có báo trước rồi.' },
    { who: 'Noid', pic: 'noid', said: 'Dạ nước lọc ạ. Em xin lỗi.', right: 'Nước lọc, kèm lời xin lỗi', noah: 'Nước ngọt, khỏi xin lỗi', other: 'Nước lọc, khỏi xin lỗi', happy: 'Dạ em cảm ơn. Em xin lỗi.', sad: 'Dạ em uống gì cũng được ạ. Em xin lỗi.' },
  ];
  const RESULT = score => score === 6 ? 'Mai bạn đi làm thay em được không ạ?' : score >= 4 ? 'Dạ bạn cũng khá. Gần bằng em rồi.' : score >= 1 ? 'Dạ hơn em có chút xíu thôi ạ!' : 'Đồng nghiệp ơi!!!';

  Vuon.add({
    id: 'quay-tra', name: 'Bạn có hơn Noah không?', cover: 'noah-nghe', colour: '#ffd98f',
    about: 'Sáu khách, sáu món, nghe đúng một lần.',
    rule: 'Mỗi khách chỉ gọi một lần, qua người khác là không quay lại được. Noah cũng đâu có được nghe lại.',
    open(root) {
      const voice = talker('noah-chao', 'Quý khách dùng gì ạ?');
      const stand = el('div', { className: 'quay' });
      root.append(stand, voice.box);
      const customer = (o, ...content) => el('div', { className: 'khach' }, el('img', { src: Vuon.picture(o.pic), alt: o.who }), el('div', { className: 'the' }, el('h3', { textContent: o.who }), ...content));
      function listen(list, i) {
        const o = list[i];
        stand.replaceChildren(customer(o, el('p', { className: 'mon', textContent: o.said }), el('div', { className: 'hang' }, button(i < 5 ? 'Mời khách tiếp theo' : 'Vô pha', () => {
          if (i < 5) { voice.say('noah-nghe', ['Dạ, dạ, dạ.', 'Dạ em nhớ rồi ạ!', 'Dễ ợt ạ.', 'Dạ ghi trong đầu rồi ạ.', 'Dạ, y như người trước ạ?'][i]); return listen(list, i + 1); }
          voice.say('noah-het', 'SÁU LY! CÓ LIỀN!');
          serve(shuffle(ORDERS), 0, 0);
        }))));
      }
      function serve(list, i, score) {
        if (i === list.length) return total(score);
        const o = list[i], note = el('div');
        const choices = shuffle([o.right, o.noah, o.other]).map(text => el('button', { type: 'button', textContent: text, onclick(e) {
          const right = text === o.right;
          choices.forEach(b => { b.disabled = true; if (b.textContent === o.right) b.classList.add('dung'); });
          if (!right) e.currentTarget.classList.add('sai');
          choices.find(b => b.textContent === o.noah).append(el('small', { textContent: 'Noah bưng ly này.' }));
          note.replaceChildren(el('p', { style: 'margin-top:14px;font-weight:700', textContent: `"${right ? o.happy : o.sad}"` }), el('div', { className: 'hang' }, button(i < 5 ? 'Ly tiếp theo' : 'Tính điểm', () => serve(list, i + 1, score + right))));
          voice.say('noah-khay', right ? 'Ủa? Em bưng khác mà.' : text === o.noah ? 'Dạ em cũng nghĩ vậy á!' : 'Dạ em cũng sai mà sai kiểu khác.');
        } }));
        stand.replaceChildren(customer(o, el('p', { textContent: `Ly ${i + 1} trên 6. Lúc nãy gọi gì ta?` }), el('div', { className: 'chon-mon' }, ...choices), note));
      }
      function total(score) {
        finish('quay-tra');
        voice.say(score ? 'noah-chao' : 'noah-het', RESULT(score));
        stand.replaceChildren(el('div', { className: 'the diem' }, el('p', {}, 'Bạn', el('b', { textContent: `${score}/6` })), el('p', {}, 'Noah', el('b', { textContent: '0/6' }))),
          el('div', { className: 'hang' }, button('Mở quán lại', () => { voice.say('noah-chao', 'Quý khách dùng gì ạ?'); listen(shuffle(ORDERS), 0); })));
      }
      listen(ORDERS, 0);
    },
  });
}
