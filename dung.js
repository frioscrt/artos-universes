#!/usr/bin/env node
// Dựng trang đọc Artos Universes ra thư mục docs/ (GitHub Pages đọc thẳng thư mục này).
//   node dung.js
// Mỗi truyện một thư mục trong truyen/: truyen.json (tên, màu, phần), bia.svg, chNN.md,
// anh/chNN/*.webp + vi-tri.json (tranh đứng sau đoạn nào). Xem README.md.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const GOC = __dirname;
const RA = path.join(GOC, 'docs');
const khuonTruyen = fs.readFileSync(path.join(GOC, 'khuon/truyen.html'), 'utf8');
const khuonChu = fs.readFileSync(path.join(GOC, 'khuon/trang-chu.html'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/\*(.+?)\*/g, '<i>$1</i>');
const tron = (s) => s.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

let canhBao = 0;
const bao = (s) => { canhBao++; console.log('  ⚠ ' + s); };

function tranhHtml(t, thuMuc) {
  const kich = t.w && t.h ? ` width="${t.w}" height="${t.h}"` : '';
  return `<figure class="tranh"><img src="anh/${thuMuc}/${esc(t.anh)}"${kich} loading="lazy" decoding="async" alt="">` +
    (t.chu ? `<figcaption>${inline(t.chu)}</figcaption>` : '') + '</figure>';
}

function doiChuong(md, toi, tranh, thuMuc) {
  const dong = md.replace(/\r/g, '').split('\n');
  let tieuDe = '';
  const khoi = [];
  let doan = [];
  let chat = null;
  const xongDoan = () => { if (doan.length) { khoi.push('<p>' + inline(doan.join(' ')) + '</p>'); doan = []; } };
  const xongChat = () => {
    if (!chat) return;
    let truoc = '';
    const tin = chat.map(({ ai, loi }) => {
      const lien = ai === truoc; truoc = ai;
      const minh = ai === toi ? ' me' : '';
      return `<div class="msg${minh}${lien ? ' cont' : ''}" data-ai="${esc(ai)}">` +
        (lien ? '' : `<span class="who">${esc(ai)}</span>`) +
        `<span class="bub">${inline(loi)}</span></div>`;
    }).join('');
    khoi.push(`<div class="chat">${tin}</div>`);
    chat = null;
  };
  const daDat = new Set();
  for (const d of dong) {
    const t = d.trim();
    let m;
    if ((m = t.match(/^#\s+(.*)$/))) { xongDoan(); xongChat(); tieuDe = m[1]; continue; }
    // Đặt tranh ngay trong chương: dòng ![](1.1) hoặc ![chú thích](1.1.webp)
    if ((m = t.match(/^!\[(.*?)\]\(([^)]+)\)$/))) {
      xongDoan(); xongChat();
      const ten = /\.\w+$/.test(m[2]) ? m[2] : m[2] + '.webp';
      const tt = tranh.find((x) => x.anh === ten) || { anh: ten };
      if (!tranh.includes(tt)) bao(`${thuMuc}: chương gọi tranh ${ten} nhưng không có trong vi-tri.json`);
      khoi.push(tranhHtml({ ...tt, chu: m[1] || tt.chu }, thuMuc)); daDat.add(ten);
      continue;
    }
    if ((m = t.match(/^>\s*\*\*([^*]+?):\*\*\s*(.*)$/))) {
      xongDoan(); chat = chat || []; chat.push({ ai: m[1].trim(), loi: m[2] }); continue;
    }
    if (t.startsWith('>')) { xongDoan(); xongChat(); khoi.push('<blockquote>' + inline(t.replace(/^>\s*/, '')) + '</blockquote>'); continue; }
    if (t === '---' || t === '***') { xongDoan(); xongChat(); khoi.push('<hr>'); continue; }
    if (t === '') { xongDoan(); if (chat) xongChat(); continue; }
    xongChat();
    doan.push(t);
  }
  xongDoan(); xongChat();

  // Tranh theo vi-tri.json: chèn sau khối đầu tiên có chứa đoạn chữ "sau".
  const sau = new Map();
  const cuoi = [];
  for (const t of tranh) {
    if (daDat.has(t.anh)) continue;
    let i = -1;
    if (t.sau) {
      const can = t.sau.replace(/\s+/g, ' ');
      i = khoi.findIndex((k) => tron(k).includes(can));
      if (i < 0) bao(`${thuMuc}/${t.anh}: không tìm thấy đoạn "${t.sau}" → tạm đặt cuối chương`);
    } else bao(`${thuMuc}/${t.anh}: chưa có "sau" → tạm đặt cuối chương`);
    if (i < 0) cuoi.push(t); else sau.set(i, [...(sau.get(i) || []), t]);
  }
  const html = khoi.flatMap((k, i) => [k, ...(sau.get(i) || []).map((t) => tranhHtml(t, thuMuc))])
    .concat(cuoi.map((t) => tranhHtml(t, thuMuc))).join('\n');
  return { tieuDe, html };
}

// Ngày chương được thêm vào kho (lần commit đầu); chương chưa commit coi như hôm nay.
function ngayThem(file) {
  try {
    const r = execFileSync('git', ['log', '--diff-filter=A', '--format=%cs', '--', file], { cwd: GOC, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .trim().split('\n').filter(Boolean);
    return r.length ? r[r.length - 1] : new Date().toISOString().slice(0, 10);
  } catch (e) { return ''; }
}

// Ảnh nhỏ cho mục lục và bìa: làm một lần, giữ ở truyen/<truyện>/nho/ (commit cùng), chép sang docs/.
// Máy không có Python + Pillow thì dùng luôn ảnh lớn.
function anhNho(tm, slug, nguon, ten, rong) {
  const goc = path.join(tm, 'anh', nguon);
  if (!fs.existsSync(goc)) { bao(`${slug}: thiếu ảnh ${nguon}`); return null; }
  const nho = path.join(tm, 'nho', ten);
  if (!fs.existsSync(nho) || fs.statSync(nho).mtimeMs < fs.statSync(goc).mtimeMs) {
    fs.mkdirSync(path.dirname(nho), { recursive: true });
    try { execFileSync('python3', [path.join(GOC, 'lam-nho.py'), goc, nho, String(rong)], { stdio: 'ignore' }); } catch (e) { /* dùng ảnh lớn */ }
  }
  if (fs.existsSync(nho)) { chep(nho, path.join(RA, slug, 'nho', ten)); return 'nho/' + ten; }
  chep(goc, path.join(RA, slug, 'anh', nguon));
  return 'anh/' + nguon;
}

function chep(tu, den) {
  fs.mkdirSync(path.dirname(den), { recursive: true });
  fs.copyFileSync(tu, den);
}

fs.rmSync(RA, { recursive: true, force: true });
fs.mkdirSync(RA, { recursive: true });
fs.writeFileSync(path.join(RA, '.nojekyll'), '');
chep(path.join(GOC, 'khuon/favicon.svg'), path.join(RA, 'favicon.svg'));
chep(path.join(GOC, 'khuon/artos07.webp'), path.join(RA, 'artos07.webp')); // tranh khối Project Artos 07 ở trang chủ

const tatCa = [];
const dsTruyen = JSON.parse(fs.readFileSync(path.join(GOC, 'truyen/thu-tu.json'), 'utf8'));
for (const slug of dsTruyen) {
  const tm = path.join(GOC, 'truyen', slug);
  const cfg = JSON.parse(fs.readFileSync(path.join(tm, 'truyen.json'), 'utf8'));
  // Truyện có trang riêng (trangRieng): chép nguyên thư mục trang/, chỉ lấy thẻ cho trang chủ.
  if (cfg.trangRieng) {
    console.log(`${cfg.ten} (trang riêng)`);
    fs.cpSync(path.join(tm, 'trang'), path.join(RA, slug), { recursive: true });
    const ngay = ngayThem(path.join(tm, 'truyen.json'));
    tatCa.push({ slug, ten: cfg.ten, moTa: cfg.moTa || '', chuong: [], nut: cfg.nut, so: cfg.so, moiNhat: ngay, ngayDau: ngay,
      anhBia: slug + '/' + cfg.anhBia, viTriBia: cfg.viTriBia || 'center', nhan: cfg.nhan || [], mau3: cfg.mau3 || {} });
    continue;
  }
  const bia = fs.existsSync(path.join(tm, 'bia.svg')) ? fs.readFileSync(path.join(tm, 'bia.svg'), 'utf8') : '';
  const an = new Set((cfg.an || []).map(Number));
  const khoaCh = new Set((cfg.dangKhoa || []).map(Number)); // chương đăng tạm, hiện ổ khoá trong mục lục, chưa mở đọc
  console.log(`${cfg.ten}`);
  const chuong = fs.readdirSync(tm).filter((f) => /^ch\d+\.md$/.test(f)).sort().map((f) => {
    const so = parseInt(f.match(/\d+/)[0], 10);
    if (an.has(so)) { console.log(`  ch${so} đang ẩn`); return null; }
    const id = 'ch' + String(so).padStart(2, '0');
    const tmAnh = path.join(tm, 'anh', id);
    const vt = path.join(tmAnh, 'vi-tri.json');
    const tranh = fs.existsSync(vt) ? JSON.parse(fs.readFileSync(vt, 'utf8')) : [];
    for (const t of tranh) {
      const p = path.join(tmAnh, t.anh);
      if (fs.existsSync(p)) chep(p, path.join(RA, slug, 'anh', id, t.anh));
      else bao(`${id}/${t.anh}: thiếu file ảnh`);
    }
    const { tieuDe, html } = doiChuong(fs.readFileSync(path.join(tm, f), 'utf8'), cfg.toi, tranh, id);
    const ten = tieuDe.replace(/^Chương\s*\d+\s*[:.]\s*/i, '') || `Chương ${so}`;
    const chu = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    console.log(`  ${id}  ${ten}  (${chu} chữ${tranh.length ? ', ' + tranh.length + ' tranh' : ''})`);
    const nho = tranh.length && fs.existsSync(path.join(tmAnh, tranh[0].anh)) ? anhNho(tm, slug, id + '/' + tranh[0].anh, id + '.webp', 360) : null;
    if (khoaCh.has(so)) { console.log(`  ${id} đang khoá`); return { id, so, ten, chu: 0, tranh: tranh.length, html: '', nho, ngay: null, kh: 1 }; }
    return { id, so, ten, chu, tranh: tranh.length, html, nho, ngay: ngayThem(path.join(tm, f)) };
  }).filter(Boolean);

  const m3 = { nen: '#2c2a28', chu: '#f3eee6', nhan: '#d8bf94', ...(cfg.mau3 || {}) };
  const anhBia = cfg.anhBia ? anhNho(tm, slug, cfg.anhBia, 'bia.webp', 1000) : null;
  const anhDung = cfg.anhDung ? anhNho(tm, slug, cfg.anhDung, 'bia-dung.webp', 500) : null;
  const moiNhat = chuong.map((c) => c.ngay || '').sort().pop() || '';
  // Đăng cả lô một lần thì không gắn "Mới" cho từng chương; chỉ lô đăng sau mới có.
  const ngayDau = chuong.map((c) => c.ngay || '').filter(Boolean).sort()[0] || '';
  const phan = (cfg.phan || []).filter((p) => chuong.some((c) => c.so >= p.tu && c.so <= p.den));
  const homNay = new Date().toISOString().slice(0, 10);
  const duLieu = JSON.stringify({ ten: cfg.ten, khoa: 'au-' + slug + '-v1', mau: cfg.mau || {}, chuong, phan, dung: homNay, moiNhat, ngayDau, anhBia, viTriBia: cfg.viTriBia || 'center' })
    .replace(/</g, '\\u003c');
  const ra = khuonTruyen
    .split('__TEN__').join(esc(cfg.ten))
    .replace('__PHU_DE__', esc(cfg.phuDe || ''))
    .replace('__MO_TA__', esc(cfg.moTa || ''))
    .replace('__BIA__', anhBia ? '' : `<div class="bia-svg">${bia}</div>`)
    .replace('__ANH_BIA__', anhBia ? `style="background-image:url('${anhBia}');background-position:${cfg.viTriBia || 'center'}"` : 'style="aspect-ratio:auto;background:none"')
    .replace('__NEN__', m3.nen)
    .replace('__MAU3__', `--snen:${m3.nen};--schu:${m3.chu};--snhan:${m3.nhan}`)
    .replace('__CSS__', cfg.css || '')
    .replace('/*__DU_LIEU__*/null', () => duLieu);
  fs.mkdirSync(path.join(RA, slug), { recursive: true });
  fs.writeFileSync(path.join(RA, slug, 'index.html'), ra);
  tatCa.push({ slug, ten: cfg.ten, phuDe: cfg.phuDe || '', moTa: cfg.moTa || '', bia, css: cfg.css || '',
    soChuong: chuong.filter((c) => !c.kh).length, tong: (cfg.phan || []).reduce((a, p) => Math.max(a, p.den), 0),
    khoa: 'au-' + slug + '-v1', chuong: chuong.filter((c) => !c.kh).map((c) => ({ id: c.id, so: c.so, ten: c.ten, nho: c.nho && slug + '/' + c.nho })),
    dung: homNay, moiNhat, ngayDau, anhBia: anhBia && slug + '/' + anhBia, anhDung: anhDung && slug + '/' + anhDung,
    viTriBia: cfg.viTriBia || 'center', nhan: cfg.nhan || [], mau3: m3 });
}

const chu = khuonChu.replace('/*__DU_LIEU__*/null', () => JSON.stringify(tatCa).replace(/</g, '\\u003c'));
fs.writeFileSync(path.join(RA, 'index.html'), chu);
console.log(`\nĐã dựng docs/ (${tatCa.length} truyện)${canhBao ? `, ${canhBao} cảnh báo ở trên` : ', không cảnh báo'}.`);
