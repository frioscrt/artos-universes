// Shared parts: moving between the garden, comics, profiles and games, the talking character, saved progress.
const Vuon = (() => {
  const $ = id => document.getElementById(id);
  const games = [];
  const memory = {
    read(name, fallback) { try { return JSON.parse(localStorage.getItem(`vuon-sao-choi.${name}`)) ?? fallback; } catch { return fallback; } },
    write(name, value) { try { localStorage.setItem(`vuon-sao-choi.${name}`, JSON.stringify(value)); } catch { /* private window: play on without saving */ } },
  };
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };
  const picture = name => `hinh/${name}.webp`;
  const button = (text, onclick, extra = '') => el('button', { className: `nut ${extra}`, type: 'button', textContent: text, onclick });
  // Restarts a one-shot CSS animation.
  const animate = (node, name) => { node.classList.remove(name); void node.offsetWidth; node.classList.add(name); };

  // A character with a speech bubble. say(pose, text) changes both.
  function talker(pose, text) {
    const words = el('p', { className: 'loi' }), image = el('img', { alt: '' }), box = el('div', { className: 'noi' }, words, image);
    words.setAttribute('role', 'status');
    const say = (p, t) => { if (p) image.src = picture(p); words.textContent = t; animate(image, 'nay'); };
    say(pose, text);
    return { box, say };
  }
  const finish = id => { const done = memory.read('xong', []); if (!done.includes(id)) memory.write('xong', [...done, id]); };

  const find = id => games.find(g => g.id === id);
  let close = null, homeScroll = 0, atHome = false;
  addEventListener('scroll', () => { if (atHome) homeScroll = scrollY; }, { passive: true });
  function show() {
    const game = find(location.hash.slice(1));
    if (close) close();
    close = null;
    atHome = false;
    $('vuon').hidden = !!game;
    $('choi').hidden = !game;
    $('choi').className = game?.kind || 'tro';
    document.title = game ? `${game.name} · Vườn Sao Chổi` : 'Vườn Sao Chổi';
    if (!game) {
      Vuon.opening($('mo-dau'));
      Vuon.home($('cac-truyen'));
      scrollTo({ top: homeScroll, behavior: 'instant' });
      atHome = true;
      return;
    }
    scrollTo({ top: 0, behavior: 'instant' });
    $('ten').textContent = game.name;
    const story = games.find(g => g.games?.includes(game.id));
    $('doc').hidden = !story;
    if (story) $('doc').href = `#${story.id}`;
    $('san').className = game.look || '';
    $('san').replaceChildren(...(game.rule ? [el('p', { className: 'luat', textContent: game.rule })] : []));
    $('tro-khac').replaceChildren(...(story ? [el('h3', { textContent: 'Trò khác của truyện này' }), Vuon.shelf(story.games.filter(id => id !== game.id))] : []));
    close = game.open($('san')) || null;
  }
  return { add: g => games.push(g), find, start() { addEventListener('hashchange', show); show(); }, el, button, talker, finish, shuffle, pick, animate, memory, picture };
})();
