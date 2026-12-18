// Анкета здоровья → .docx (Word / Google Документы), тексты — из tools/build-anketa-pdf.py.
//   node tools/build-anketa-docx.js ru   → book/anketa/via-l-anketa-zdorovya.docx
//   node tools/build-anketa-docx.js uk   → book/anketa/via-l-anketa-zdorovya-uk.docx
// Нужен npm-пакет docx (npm i -g docx или в папке рядом). Проверять: открыть в Word.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const d = require('docx');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  BorderStyle, AlignmentType, Header, Footer, PageNumber, PageBreak, TableLayoutType } = d;

const lang = process.argv[2] || 'ru';
const ROOT = path.join(__dirname, '..');
const L = JSON.parse(execFileSync('python3', [path.join(__dirname, 'build-anketa-pdf.py'), lang, '--json'], { encoding: 'utf8' }));
const out = path.join(ROOT, 'book', 'anketa', 'via-l-anketa-zdorovya' + (lang === 'ru' ? '' : '-' + lang) + '.docx');
const GREEN = '2C4A40', GOLD = 'C4A05A', LIGHT = 'E9F1EE', BEIGE = 'F5ECD9', W = 9746;
const F = 'Arial';
const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const strip = s => s.replace(/<\/?b>/g, '');
const run = (text, o = {}) => new TextRun({ text, font: F, size: o.size || 20, bold: o.bold, italics: o.italics, color: o.color });
const P = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [children], ...o });
// Word склеивает соседние абзацы с одинаковой рамкой в одну — чередуем правый отступ, чтобы каждая линия была своей
const line = (k = 0) => P(run(''), { spacing: { before: 200, after: 0 }, indent: { left: 400, right: k % 2 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'BFC8C4', space: 1 } } });
const lines = n => Array.from({ length: n }, (_, k) => line(k));
const IND = 400;
function cell1(paras, fill, bcol, o = {}) {
  const b = { style: BorderStyle.SINGLE, size: 4, color: bcol || fill };
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], layout: TableLayoutType.FIXED,
    borders: { top: b, bottom: b, left: b, right: b, insideHorizontal: NONE, insideVertical: NONE },
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({ width: { size: W, type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, color: 'auto', fill }, margins: { top: o.pad || 110, bottom: o.pad || 110, left: 180, right: 180 },
      verticalAlign: 'center', children: paras })] })] });
}
const gap = (after = 120) => P(run('', { size: 8 }), { spacing: { before: 0, after } });

// «<b>Заголовок:</b> текст» → жирное начало + обычный текст
function rich(s, o = {}) {
  const m = s.match(/^<b>(.*?)<\/b>\s*(.*)$/);
  return m ? [run(m[1] + ' ', { ...o, bold: true }), run(m[2], o)] : [run(strip(s), o)];
}
function boxPara(text) { return P([run('☐  ', { color: GREEN, size: 22 }), run(text)], { spacing: { after: 40 } }); }

function optsTable(opts) {
  const half = Math.floor((W - IND) / 2), rows = [];
  for (let i = 0; i < opts.length; i += 2) {
    rows.push(new TableRow({ cantSplit: true, children: [opts[i], opts[i + 1]].map(o => new TableCell({
      width: { size: half, type: WidthType.DXA }, borders: noBorders,
      margins: { top: 20, bottom: 20, left: 0, right: 120 },
      children: [o === undefined ? P(run('')) : boxPara(o)] })) }));
  }
  return new Table({ width: { size: half * 2, type: WidthType.DXA }, columnWidths: [half, half], indent: { size: IND, type: WidthType.DXA },
    borders: noBorders, layout: TableLayoutType.FIXED, rows });
}

function scaleTable() {
  const cw = 420, b = { style: BorderStyle.SINGLE, size: 4, color: GREEN };
  return new Table({ width: { size: cw * 11, type: WidthType.DXA }, columnWidths: Array(11).fill(cw), indent: { size: IND, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    rows: [new TableRow({ cantSplit: true, children: Array.from({ length: 11 }, (_, i) => new TableCell({
      width: { size: cw, type: WidthType.DXA }, borders: { top: b, bottom: b, left: b, right: b },
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: i >= 5 ? 'F8EDD9' : LIGHT },
      children: [P(run(String(i), { size: 16 }), { alignment: AlignmentType.CENTER })] })) })] });
}

function part(p) {
  const ind = { left: IND };
  switch (p[0]) {
    case 't': return lines(p[1]);
    case 'o': return [optsTable(p[1])];
    case 'yn': return [P(L.YN.flatMap((x, i) => [run((i ? '      ' : '') + '☐  ', { color: GREEN, size: 22 }), run(x)]), { indent: ind, spacing: { before: 40 } })];
    case 's': return [P(run(p[1], { italics: true, size: 16, color: '555555' }), { indent: ind, spacing: { before: 60, after: 40 }, keepNext: true }), scaleTable()];
    case 'f': return [P(p[1].flatMap((x, i) => [run((i ? '     ' : '') + x + ': '), run('________')]), { indent: ind, spacing: { before: 60 } })];
    case 'sub': return [P(run(p[1], { size: 18 }), { indent: ind, spacing: { before: 60 }, keepNext: true }), ...lines(p[2])];
    case 'hint': return [P(run(p[1], { size: 17, color: '666666' }), { indent: ind })];
  }
  throw new Error(p[0]);
}

const body = [];
// Обложка
body.push(P(run('VÍA-L', { size: 72, bold: true, color: GREEN }), { alignment: AlignmentType.CENTER, spacing: { before: 200, after: 60 } }));
body.push(P(run('WELLNESS & LONGEVITY', { size: 20, color: GOLD }), { alignment: AlignmentType.CENTER,
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: GOLD, space: 8 } }, spacing: { after: 240 } }));
body.push(P(run(L.h1, { size: 36, bold: true, color: GREEN }), { alignment: AlignmentType.CENTER, spacing: { after: 80 } }));
body.push(P(run(L.s1, { size: 22, italics: true, color: '3F6F60' }), { alignment: AlignmentType.CENTER, spacing: { after: 40 } }));
body.push(P(run(L.s2, { size: 18, color: '444444' }), { alignment: AlignmentType.CENTER, spacing: { after: 300 } }));
const c1 = 3500, c2 = W - c1, cb = { style: BorderStyle.SINGLE, size: 4, color: 'C9D6D0' };
body.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [c1, c2], layout: TableLayoutType.FIXED,
  borders: { top: { style: BorderStyle.SINGLE, size: 6, color: GREEN }, bottom: { style: BorderStyle.SINGLE, size: 6, color: GREEN },
    left: { style: BorderStyle.SINGLE, size: 6, color: GREEN }, right: { style: BorderStyle.SINGLE, size: 6, color: GREEN }, insideHorizontal: cb, insideVertical: cb },
  rows: L.cover.map((lab, k) => new TableRow({ height: { value: 560, rule: 'atLeast' }, children: [
    new TableCell({ width: { size: c1, type: WidthType.DXA }, shading: k % 2 ? undefined : { type: ShadingType.CLEAR, color: 'auto', fill: LIGHT },
      margins: { top: 120, bottom: 120, left: 160, right: 120 }, children: [P(run(lab, { size: 19 }))] }),
    new TableCell({ width: { size: c2, type: WidthType.DXA }, shading: k % 2 ? undefined : { type: ShadingType.CLEAR, color: 'auto', fill: LIGHT },
      margins: { top: 120, bottom: 120, left: 160, right: 160 },
      children: [k === 3 ? P([run('☐  ', { color: GREEN, size: 22 }), run(L.sex[0]), run('          ☐  ', { color: GREEN, size: 22 }), run(L.sex[1])]) : P(run(''))] })] })) }));
body.push(P(run(''), { spacing: { after: 160 } }));
body.push(cell1([P(rich(L.conf, { size: 18, color: '444444' }), { spacing: { line: 300 } })], BEIGE, 'D9C39A'), gap(160));
body.push(P(run(L.intro, { size: 18, italics: true, color: '3F6F60' }), { spacing: { line: 300 } }));
let firstBlk = true;

let n = 0;
for (const it of L.D) {
  if (it[0] === 'blk') body.push(firstBlk ? (firstBlk = false, P(run(''), { pageBreakBefore: true, spacing: { after: 0 } })) : gap(160), cell1([P(run(it[1], { size: 21, bold: true, color: 'FFFFFF' }), { keepNext: true })], GREEN), gap(80));
  else if (it[0] === 'sec') body.push(P(run(it[1], { size: 20, bold: true, color: GREEN }), { keepNext: true, spacing: { before: 200, after: 100 } }));
  else if (it[0] === 'note') body.push(P(run(it[1], { size: 17, italics: true, color: '555555' }), { keepNext: true, spacing: { after: 100 } }));
  else {
    n++;
    body.push(P([run(n + '.  ', { bold: true, color: GOLD }), run(it[1] || '')], { keepNext: true, spacing: { before: 160, after: 40 }, indent: { left: IND, hanging: IND } }));
    for (const p of it.slice(2)) body.push(...part(p));
  }
}
// Финал
body.push(P(run(''), { spacing: { before: 200 }, border: { top: { style: BorderStyle.SINGLE, size: 6, color: GOLD, space: 8 } } }));
body.push(cell1([P(rich(L.consent, { size: 18, color: '444444' }), { spacing: { line: 300 } })], LIGHT, GREEN), gap(300));
body.push(P([run(L.sign + ' '), run('______________________________'), run('     ' + L.date + ' '), run('______________')], { spacing: { after: 300 } }));
body.push(P(run(L.motto, { italics: true, color: GOLD }), { alignment: AlignmentType.CENTER }));

const header = new Header({ children: [cell1([P([run('VIA-L   ', { bold: true, color: 'FFFFFF', size: 22 }), run('Wellness & Longevity', { color: 'B9D4C8', size: 20 }),
  new TextRun({ text: '\t' + L.page, font: F, size: 16, color: 'FFFFFF' }), new TextRun({ children: [PageNumber.CURRENT], font: F, size: 16, color: 'FFFFFF' })],
  { tabStops: [{ type: 'right', position: W - 380 }] })], GREEN, GOLD, { pad: 90 })] });
const footer = new Footer({ children: [cell1([P(run(L.foot.replace(/\s{2,}/g, '  '), { size: 15, color: 'B9C8C1' }), { alignment: AlignmentType.CENTER })], GREEN, GREEN, { pad: 80 })] });

const doc = new Document({
  title: 'VÍA-L · ' + L.title,
  styles: { default: { document: { run: { font: F, size: 20 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1200, left: 1080, right: 1080, header: 500, footer: 450 } } },
    headers: { default: header }, footers: { default: footer }, children: body }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(out, b); console.log('questions:', n, '→', out); });
