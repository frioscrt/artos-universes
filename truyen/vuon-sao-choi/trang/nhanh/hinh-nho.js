// Small pictures and helpers shared by the quick games of stories 6 to 14.
{
  // Any picture in hinh/do, fitted into a square of this size and centred on x, y.
  Vuon.thing = (g, name, x, y, size = 80, { turn = 0, flip, alpha = 1 } = {}) => {
    const i = Vuon.pictureOf(`do/${name}`);
    if (!i) return;
    const k = size / Math.max(i.naturalWidth, i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k;
    g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(turn); if (flip) g.scale(-1, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore();
  };
  // A pigeon facing right, its wing following the beat (radians).
  Vuon.pigeon = (g, x, y, size, beat = 0, { letter = true, flip, turn = 0 } = {}) => {
    g.save(); g.translate(x, y); g.rotate(turn); if (flip) g.scale(-1, 1);
    if (letter) Vuon.thing(g, 'thu', size * 0.1, size * 0.52, size * 0.42, { turn: 0.1 });
    Vuon.thing(g, 'bo-cau', 0, 0, size);
    // The wing hangs on its shoulder, the bottom left corner of the picture, and points back.
    const wing = Vuon.pictureOf('do/canh'), h = size * 0.7;
    if (wing) { g.translate(size * 0.1, size * 0.14); g.scale(-1, 1); g.rotate(0.5 + Math.sin(beat) * 0.75); const w = h * wing.naturalWidth / wing.naturalHeight; g.drawImage(wing, -w * 0.06, -h * 0.94, w, h); }
    g.restore();
  };
  // A demon soldier standing on y; eyes: 'mo', 'lim' or 'nham'. The lids are painted over the open eyes of the picture.
  Vuon.soldier = (g, x, y, h, { eyes = 'mo', tilt = 0 } = {}) => {
    const i = Vuon.pictureOf('do/quy-binh');
    if (!i) return;
    const k = h / i.naturalHeight;
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(k, k); g.translate(-195, -i.naturalHeight); g.drawImage(i, 0, 0);
    if (eyes !== 'mo') for (const ex of [155, 235]) {
      g.fillStyle = '#e1b7d9'; g.strokeStyle = '#3b2a35'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
      if (eyes === 'lim') { g.rect(ex - 14, 184, 28, 15); g.fill(); g.beginPath(); g.moveTo(ex - 15, 199); g.lineTo(ex + 15, 199); }
      else { g.ellipse(ex, 199, 14, 15, 0, 0, 7); g.fill(); g.beginPath(); g.arc(ex, 192, 14, 0.4, 2.74); }
      g.stroke();
    }
    g.restore();
  };
  // Takes one life; the last one ends the game with this line and pose.
  Vuon.slip = (api, line, pose) => { api.sound.bad(); if (api.hurt()) api.end(line, pose); };
}
