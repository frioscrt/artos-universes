// Maze maker, used by the web game and by the printed page.
// Maze with several ways to the end, of which exactly one passes no trap.
const MazeMaker = (() => {
function randomFrom(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const key = ([c, r]) => `${c},${r}`;

// Lists simple paths from start to end, at most `limit`, avoiding the blocked cells.
function paths(maze, blocked, limit) {
  const next = {};
  for (const [a, b] of maze.edges) { (next[key(a)] ||= []).push(b); (next[key(b)] ||= []).push(a); }
  const found = [], seen = new Set(), path = [];
  (function walk(cell) {
    if (found.length >= limit || seen.has(key(cell)) || blocked.has(key(cell))) return;
    path.push(cell);
    if (key(cell) === key(maze.end)) found.push([...path]);
    else { seen.add(key(cell)); for (const n of next[key(cell)]) walk(n); seen.delete(key(cell)); }
    path.pop();
  })(maze.start);
  return found;
}
const carriageRoutes = (maze, avoidTraps) => paths(maze, new Set(avoidTraps ? maze.traps.map(t => key(t[0])) : []), 1000).length;

function build(cols, rows, random, extraRoads) {
  const start = [1, rows - 1], end = [cols - 2, 0], edges = [], visited = new Set([key(start)]), stack = [start];
  const inside = ([c, r]) => c >= 0 && r >= 0 && c < cols && r < rows;
  const around = ([c, r]) => [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(inside);
  while (stack.length) {
    const cell = stack[stack.length - 1], open = around(cell).filter(n => !visited.has(key(n)));
    if (!open.length) { stack.pop(); continue; }
    const pick = open[Math.floor(random() * open.length)];
    visited.add(key(pick)); edges.push([cell, pick]); stack.push(pick);
  }
  const joined = new Set(edges.flatMap(([a, b]) => [key(a) + key(b), key(b) + key(a)]));
  for (let i = 0; i < extraRoads;) {
    const cell = [Math.floor(random() * cols), Math.floor(random() * rows)], options = around(cell).filter(n => !joined.has(key(cell) + key(n)));
    if (!options.length) continue;
    const other = options[Math.floor(random() * options.length)];
    joined.add(key(cell) + key(other)); joined.add(key(other) + key(cell)); edges.push([cell, other]); i++;
  }
  return { start, end, edges, traps: [] };
}
function makeMaze(cols, rows, seed) {
  const kinds = ['tree', 'cat', 'sign'];
  for (let attempt = 0; attempt < 5000; attempt++) {
    const random = randomFrom(seed * 1000 + attempt), maze = build(cols, rows, random, 14);
    const all = paths(maze, new Set(), 400);
    const answer = all.filter(p => p.length >= 30 && p.length <= 48)[0];
    if (!answer) continue;
    const onAnswer = new Set(answer.map(key));
    let solved = false;
    while (maze.traps.length <= 14) {
      const other = paths(maze, new Set(maze.traps.map(t => key(t[0]))), 2).find(p => p.map(key).join() !== answer.map(key).join());
      if (!other) { solved = true; break; }
      const free = other.filter(c => !onAnswer.has(key(c)));
      if (!free.length) break;
      maze.traps.push([free[Math.floor(free.length / 2)], kinds[maze.traps.length % 3]]);
    }
    if (!solved || maze.traps.length < 8) continue;
    maze.answer = answer;
    if (carriageRoutes(maze, true) !== 1) throw new Error('Maze must have exactly one safe route');
    return maze;
  }
  throw new Error('No maze found');
}
return { makeMaze, carriageRoutes, key };
})();
if (typeof module !== 'undefined') module.exports = MazeMaker;
