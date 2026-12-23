// Story 3: drag the empty carriage to the castle; Noid follows two squares behind.
{
  const { el, button, talker, finish, pick } = Vuon;
  const { makeMaze, key } = MazeMaker;
  const SIZE = 11, CELL = 92, BEHIND = 2, INK = '#3b2a35';
  const at = ([c, r]) => [24 + (c + 0.5) * CELL, 24 + (r + 0.5) * CELL];
  const same = (a, b) => key(a) === key(b);
  const line = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const TRAPS = {
    tree: `<path d="M-6 24V2H6V24Z" fill="#9a6a4f" ${line(4)}/><path d="M0-32C24-34 34-12 22 0C16 12-16 12-22 0C-34-12-24-34 0-32Z" fill="#8fbf5f" ${line(4)}/><circle cx="-9" cy="-10" r="4.5" fill="#e2574c"/><circle cx="10" cy="-15" r="4.5" fill="#e2574c"/>`,
    cat: `<path d="M-20 22C-28 0-16-8-17-30L-6-21H6L17-30C16-8 28 0 20 22Z" fill="#f3a65a" ${line(4)}/><circle cx="-7" cy="-9" r="3" fill="${INK}"/><circle cx="7" cy="-9" r="3" fill="${INK}"/><path d="M-4-2L0 1L4-2" fill="none" ${line(3)}/><path d="M20 20C36 18 32 2 27 0" fill="none" ${line(4)}/>`,
    sign: `<path d="M-4 26V-8H4V26Z" fill="#9a6a4f" ${line(4)}/><path d="M-26-30H14L30-16L14-2H-26Z" fill="#fff0cf" ${line(4)}/><path d="M-16-16H10M3-22L10-16L3-10" fill="none" ${line(4)}/>`,
  };
  const RULES = [['tree', 'Cây dễ leo: con ngựa leo mất.'], ['cat', 'Con mèo: Noid mắc xin lỗi nó.'], ['sign', 'Bảng "Đường tắt": Noid tin liền.']];
  const LOST = { tree: ['Cháu xin lỗi cái cây ạ.', 'Dạ con ngựa nó leo lên rồi bác ơi.'], cat: ['Xin lỗi em, anh đi ngang nhà em.', 'Dạ em mèo đi trước đi ạ.'], sign: ['Bác ơi, có đường tắt nè! Bác ơi?', 'Dạ cháu đi tắt chút xíu thôi ạ.'] };
  const CASTLE = `<g ${line(30)}><path d="M330 960V520H1420V960Z" fill="#574a6b"/><path d="M560 960V360H1190V960Z" fill="#6a5a80"/>${[[300, 440, 190], [1260, 440, 190], [560, 250, 180], [1010, 250, 180], [760, 120, 230]].map(([x, y, w]) => `<path d="M${x} ${y + 520}V${y + 130}H${x + w}V${y + 520}Z" fill="#574a6b"/><path d="M${x - 30} ${y + 130}L${x + w / 2} ${y - 90}L${x + w + 30} ${y + 130}Z" fill="#8c2f4d"/>`).join('')}<path d="M740 960V760Q875 610 1010 760V960Z" fill="#ffd98a"/></g>`;

  Vuon.add({
    id: 'me-cung', name: 'Đừng để rớt mất Noid', cover: 'noid', colour: '#c4dc9a',
    about: 'Dẫn xe trống về nhà. Khách chạy theo sau.',
    rule: 'Kéo chiếc xe theo đường, hoặc bấm phím mũi tên. Noid chạy sau xe hai ô. Gặp ba thứ này là lạc liền, nên né hết ra.',
    open(root) {
      const voice = talker('noid', 'Dạ bác chạy trước, cháu chạy theo ạ.');
      const map = el('div'), tools = el('div', { className: 'hang' }), rules = el('div', { className: 'bay' });
      rules.innerHTML = RULES.map(([k, t]) => `<div><svg viewBox="-36 -38 76 70">${TRAPS[k]}</svg><span>${t}</span></div>`).join('');
      root.append(el('div', {}, rules, map, tools), voice.box);
      let maze, joined, traps, trail, queue, busy, lost, ended, svg, timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));

      function begin(seed) {
        timers.forEach(clearTimeout); timers = [];
        maze = makeMaze(SIZE, SIZE, seed);
        joined = new Set(maze.edges.flatMap(([a, b]) => [`${key(a)}|${key(b)}`, `${key(b)}|${key(a)}`]));
        traps = new Map(maze.traps.map(([cell, kind]) => [key(cell), kind]));
        trail = [maze.start]; queue = []; busy = false; lost = 0; ended = false;
        const roads = (colour, width) => maze.edges.map(([a, b]) => `<path d="M${at(a)}L${at(b)}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>`).join('');
        const [ex, ey] = at(maze.end), full = CELL * SIZE + 48;
        map.innerHTML = `<svg class="ban-do" viewBox="-6 -66 ${full + 12} ${full + 72}" role="img" aria-label="Mê cung"><rect width="${full}" height="${full}" rx="40" fill="#b5d488" ${line(6)}/>
          ${roads(INK, 58)}${roads('#ffe6c4', 49)}<g id="loi-giai"></g>${maze.traps.map(([cell, kind]) => `<g transform="translate(${at(cell)}) scale(.86)">${TRAPS[kind]}</g>`).join('')}
          <svg x="${ex - 95}" y="${ey - 118}" width="190" height="150" viewBox="230 0 1290 1010">${CASTLE}</svg>
          <g class="di" id="chu-noid"><image href="${Vuon.picture('noid')}" x="-52" y="-76" width="104" height="116"/></g><g class="di" id="xe"><image href="${Vuon.picture('xe-ngua')}" x="-66" y="-52" width="132" height="83"/></g></svg>`;
        svg = map.firstChild;
        svg.onpointerdown = e => { svg.setPointerCapture(e.pointerId); aim(e, 11); };
        svg.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') aim(e, 4); };
        place();
        controls();
      }
      const controls = () => tools.replaceChildren(
        button(ended ? 'Mê cung khác' : 'Đổi mê cung', () => { begin(Math.floor(Math.random() * 1e6)); voice.say('noid', 'Dạ đường này cháu cũng không biết ạ.'); }, ended ? '' : 'phu'),
        ...(ended ? [] : [button('Chịu thua, chỉ đường đi', () => { svg.querySelector('#loi-giai').innerHTML = `<polyline points="${maze.answer.map(at).join(' ')}" fill="none" stroke="#e2574c" stroke-width="12" stroke-dasharray="2 24" stroke-linecap="round"/>`; voice.say('luke-quat', 'Lâu đài to đùng vậy mà không thấy hả?'); }, 'phu')]));
      const noidIndex = () => Math.max(0, trail.length - 1 - BEHIND);
      function place(noid = trail[noidIndex()]) {
        svg.querySelector('#xe').style.transform = `translate(${at(trail[trail.length - 1]).map(v => `${v}px`)})`;
        const [x, y] = at(noid);
        svg.querySelector('#chu-noid').style.transform = `translate(${trail.length === 1 ? x - 62 : x}px,${y}px)`;
      }
      // Shortest way along the roads, up to `reach` squares.
      function wayTo(from, goal, reach) {
        const ways = [[from]], seen = new Set([key(from)]);
        for (const way of ways) {
          const cell = way[way.length - 1];
          if (same(cell, goal)) return way.slice(1);
          if (way.length > reach) continue;
          for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = [cell[0] + dc, cell[1] + dr];
            if (joined.has(`${key(cell)}|${key(n)}`) && !seen.has(key(n))) { seen.add(key(n)); ways.push([...way, n]); }
          }
        }
        return null;
      }
      function aim(e, reach) {
        if (ended || busy === 'lost') return;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        const goal = [Math.floor((p.x - 24) / CELL), Math.floor((p.y - 24) / CELL)];
        const from = queue[queue.length - 1] || trail[trail.length - 1], way = wayTo(from, goal, reach);
        // A tap only follows a straight road; turning is up to the player.
        if (!way || (reach > 4 && way.some(c => c[0] !== from[0]) && way.some(c => c[1] !== from[1]))) return;
        queue.push(...way);
        if (!busy) move();
      }
      function move() {
        const next = queue.shift();
        if (!next) { busy = false; return; }
        busy = true;
        trail.push(next);
        place();
        const kind = trail.length > BEHIND + 1 && traps.get(key(trail[noidIndex()]));
        if (kind) return loseNoid(kind, noidIndex());
        if (same(next, maze.end)) return arrive();
        later(move, 90);
      }
      function loseNoid(kind, index) {
        busy = 'lost'; queue = []; lost++;
        voice.say('noid', pick(LOST[kind]));
        later(() => {
          trail = trail.slice(0, Math.max(1, index - 1));
          place(); busy = false;
          voice.say('noid', `Dạ cháu đây ạ. Lạc có ${lost} lần thôi ạ.`);
        }, 1900);
      }
      function arrive() {
        queue = [];
        const missed = trail.findIndex((c, i) => i > noidIndex() && traps.has(key(c)));
        if (missed > 0) return loseNoid(traps.get(key(trail[missed])), missed);
        ended = true;
        place(maze.end);
        finish('me-cung');
        voice.say('noid', lost ? `Dạ tới rồi! Lạc ${lost} lần. Cháu xin lỗi bác.` : 'Dạ tới rồi! Lần đầu cháu không bị lạc ạ!');
        controls();
      }
      const onKey = e => {
        const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
        if (!d) return;
        e.preventDefault();
        if (ended || busy) return;
        const here = trail[trail.length - 1], n = [here[0] + d[0], here[1] + d[1]];
        if (joined.has(`${key(here)}|${key(n)}`)) { queue.push(n); move(); }
      };
      addEventListener('keydown', onKey);
      begin(3);
      return () => { removeEventListener('keydown', onKey); timers.forEach(clearTimeout); };
    },
  });
}
