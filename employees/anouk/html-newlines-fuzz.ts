import { fromHtml } from './src/from-html.ts';
import { richToKeep } from './src/rich-text.ts';
let a = Number(process.argv[2] ?? 1);
const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = <T>(l: T[]): T => l[Math.floor(rnd() * l.length)]!;
const bits = ['a', 'b1', '2.', '- ', '#', '> ', '|', '*', '\\', '[', '](', '![x](picture:1)', ' ', '\n', '\n\n', '\n \n', '\r\n\r\n', '\r', '&nbsp;', ' ', '&#13;', '​', '﻿', ' ', ' ', '\u0085', '\v', '\f', '\t', '<br>', '<br />\n', '<br>\n\n', '<p>', '</p>', '<b>', '</b>', '<i>', '</i>', '<a href="https://a.example">', '<a href="#x">', '<a href="/q">', '</a>', '<ul>', '</ul>', '<ol>', '<li>', '</li>', '<blockquote>', '</blockquote>', '<h2>', '</h2>', '<h3>', '<table>', '<tr>', '<td>', '</td>', '</table>', '<caption>', '<pre>', '</pre>', '<img src=x>', '<!--more-->', '<div>', '</div>', '<s>', '</s>', '<u>', '</u>', '<span style="white-space:pre-wrap">', '</span>', '<span style="display:block">', '<del datetime="1">', '</del>', '<p class="MsoListParagraph" style="mso-list:l0 level1">', '<span style="mso-list:Ignore">', '<hr>', '<textarea>\n', '<svg>', '</svg>'];
const bare = (s: string | null) => (s ?? '').replace(/^(?:- |\d+\. |#+ |> ?)/gm, '').replace(/\]\([^)]*\)/g, '').replace(/[\s\\*[\]\u0085]/g, '');
let n = 0, blanks = 0, differ = 0, bad: string[] = [], more = 0, noMore: string[] = [];
for (; n < Number(process.argv[3] ?? 60000); n++) {
  const html = Array.from({ length: 1 + Math.floor(rnd() * 14) }, () => pick(bits)).join('');
  const x = fromHtml(html, { site: 'https://s.example/' }), y = fromHtml(html, { site: 'https://s.example/', newlines: true });
  if (!x.ok || !y.ok) { bad.push('refused ' + JSON.stringify(html)); continue; }
  for (const one of [x, y]) { const k = richToKeep(one.text ?? ''); if (!k.ok || k.text !== one.text) bad.push('not kept ' + JSON.stringify(html)); }
  const bl = x.lost.find((l) => l.kind === 'blank_line')?.count ?? 0;
  if (y.lost.some((l) => l.kind === 'blank_line')) bad.push('blank with newlines ' + JSON.stringify(html));
  if (JSON.stringify(x.lost.filter((l) => l.kind !== 'blank_line')) !== JSON.stringify(y.lost)) bad.push('lost ' + JSON.stringify([html, x.lost, y.lost]));
  if (bare(x.text) !== bare(y.text)) { differ++; if (differ < 12) bad.push('words ' + JSON.stringify([html, x.text, y.text])); }
  const parts = (s: string | null) => (s ?? '').split('\n\n').length;
  if (bl > 0) blanks++;
  if (bl > 0 && x.text === y.text) noMore.push(JSON.stringify([html, x.text, bl]));
  if (bl === 0 && parts(y.text) > parts(x.text)) { more++; if (more < 12) noMore.push('SILENT ' + JSON.stringify([html, x.text, y.text])); }
}
console.log({ n, blanks, differ, more, bad: bad.length }); console.log(bad.slice(0, 14).join('\n')); console.log('--'); console.log(noMore.length, noMore.slice(0, 26).join('\n'));
