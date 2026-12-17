#!/usr/bin/env node
// Dựng trang đọc Artos Universes ra thư mục docs/ (GitHub Pages đọc thẳng thư mục này).
//   node dung.js
// Mỗi truyện một thư mục trong truyen/: truyen.json (tên, màu, phần), bia.svg, chNN.md,
// anh/chNN/*.webp + vi-tri.json (tranh đứng sau đoạn nào). Xem README.md.
const fs = require('fs');
const path = require('path');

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

function chep(tu, den) {
  fs.mkdirSync(path.dirname(den), { recursive: true });
  fs.copyFileSync(tu, den);
}

fs.rmSync(RA, { recursive: true, force: true });
fs.mkdirSync(RA, { recursive: true });
fs.writeFileSync(path.join(RA, '.nojekyll'), '');
chep(path.join(GOC, 'khuon/favicon.svg'), path.join(RA, 'favicon.svg'));

const tatCa = [];
const dsTruyen = JSON.parse(fs.readFileSync(path.join(GOC, 'truyen/thu-tu.json'), 'utf8'));
for (const slug of dsTruyen) {
  const tm = path.join(GOC, 'truyen', slug);
  const cfg = JSON.parse(fs.readFileSync(path.join(tm, 'truyen.json'), 'utf8'));
  const bia = fs.existsSync(path.join(tm, 'bia.svg')) ? fs.readFileSync(path.join(tm, 'bia.svg'), 'utf8') : '';
  const an = new Set((cfg.an || []).map(Number));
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
    return { id, so, ten, chu, tranh: tranh.length, html };
  }).filter(Boolean);

  const phan = (cfg.phan || []).filter((p) => chuong.some((c) => c.so >= p.tu && c.so <= p.den));
  const homNay = new Date().toISOString().slice(0, 10);
  const duLieu = JSON.stringify({ ten: cfg.ten, khoa: 'au-' + slug + '-v1', mau: cfg.mau || {}, chuong, phan, dung: homNay })
    .replace(/</g, '\\u003c');
  const ra = khuonTruyen
    .split('__TEN__').join(esc(cfg.ten))
    .replace('__PHU_DE__', esc(cfg.phuDe || ''))
    .replace('__MO_TA__', esc(cfg.moTa || ''))
    .replace('__BIA__', bia)
    .replace('__CSS__', cfg.css || '')
    .replace('/*__DU_LIEU__*/null', () => duLieu);
  fs.mkdirSync(path.join(RA, slug), { recursive: true });
  fs.writeFileSync(path.join(RA, slug, 'index.html'), ra);
  tatCa.push({ slug, ten: cfg.ten, phuDe: cfg.phuDe || '', moTa: cfg.moTa || '', bia, css: cfg.css || '',
    soChuong: chuong.length, tong: (cfg.phan || []).reduce((a, p) => Math.max(a, p.den), 0),
    khoa: 'au-' + slug + '-v1', chuong: chuong.map((c) => ({ id: c.id, so: c.so, ten: c.ten })), dung: homNay });
}

const chu = khuonChu.replace('/*__DU_LIEU__*/null', () => JSON.stringify(tatCa).replace(/</g, '\\u003c'));
fs.writeFileSync(path.join(RA, 'index.html'), chu);
console.log(`\nĐã dựng docs/ (${tatCa.length} truyện)${canhBao ? `, ${canhBao} cảnh báo ở trên` : ', không cảnh báo'}.`);
