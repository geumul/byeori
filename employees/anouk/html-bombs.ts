// HTML that hangs from-html.ts or fills its memory (sallimmang #386). Copy to the clone's root, then one at a time:
//   node --max-old-space-size=256 html-bombs.ts <name> <nl or no> [long <letters in site>]
// Any that says OK within a second or two, or a refusal, is fine. No answer, or "heap out of memory", isn't.
import { fromHtml } from './src/from-html.ts';
const P = (n: number) => '<p>x'.repeat(n);
const many = (one: string, before = '') => before + one.repeat(Math.floor(1_000_000 / one.length));
const cases: Record<string, string> = {
  style: `<p><b style="${'a:b;'.repeat(51200)}">` + P(3000),
  styleBig: `<p><b style="${'a:b;'.repeat(199680)}">` + P(45000),
  class: `<p><b class="${'a '.repeat(51200)}">` + P(1000),
  attributes: '<p>' + Array.from({ length: 480 }, (_, i) => `<b ${Array.from({ length: 50 }, (_, j) => `a${j.toString(36)}`).join(' ')} z=${i}>`).join('') + P(200),
  br: many('<br>', '<p>x'),
  brDeep: '<a href=#x>' + '<b>'.repeat(480) + '<br>x'.repeat(180000),
  tables: '<table><tr><td>'.repeat(120) + '<p>x'.repeat(97500),
  word: '<div style="mso-list:l0 level1">'.repeat(480) + '<p>x'.repeat(97500),

  spaces: '<p>' + 'a'.repeat(500000) + ' ' + '<i> </i>'.repeat(62000),
  spacesNbsp: '<p>' + 'a'.repeat(500000) + ' ' + '<b>&#32;</b>'.repeat(40000),
  cells: '<table><tr>' + '<td><p>' + 'a'.repeat(300000) + '<p>x'.repeat(90000),
  blankOne: '<p>' + 'a\n\n'.repeat(330000),
  blankOnly: '<p>a' + '\n'.repeat(999000),
  blankSpaces: '<p>a' + '\n    '.repeat(199000) + 'b',
  brNl: 'a' + '<br>\n'.repeat(99000),
  spaceRuns: 'a' + (' '.repeat(1000) + 'b').repeat(990),
  nbsp: 'a' + '\u00a0'.repeat(490000),
  nbspNl: 'a' + '\u00a0\n'.repeat(330000),
  pre: '<pre>' + 'a\n\n'.repeat(330000),
  preMost: '<pre>' + 'a\n\n'.repeat(49000),
  under: '<u>'.repeat(480) + '<i></i>'.repeat(99000),
  underDeep: '<u>'.repeat(480) + 'x'.repeat(900000),
  inA: '<a href=#x><table><td>'.repeat(120) + '<i>x</i>'.repeat(90000),
  delDeep: '<div class=msoDel>'.repeat(480) + '<del>x</del>'.repeat(49000),
  siteBare: '<a href=x>'.repeat(99000) + 'y',
  siteLinks: '<a href="/x">y</a>'.repeat(25000),
  siteRel: '<a href="x">y</a>'.repeat(25000),
  listNl: '<ul><li>' + 'a\n\n'.repeat(330000),
  quoteNl: '<blockquote>' + 'a\n\n'.repeat(330000),
  headNl: '<h2>' + 'a\n\n'.repeat(330000),
  boldNl: '<b><i>' + 'a\n\n'.repeat(330000),
  linkNl: '<a href="https://a.example/' + 'p'.repeat(1900) + '">' + 'a\n\n'.repeat(330000),
  linkNlBig: '<a href="https://a.example/' + 'p'.repeat(400000) + '">' + 'a\n\n'.repeat(190000),
  linkBr: '<a href="https://a.example/' + 'p'.repeat(400000) + '">' + 'a<br>'.repeat(99000),
  linkB: '<a href="https://a.example/' + 'p'.repeat(400000) + '">' + 'a<b>b</b>'.repeat(49000),
  ignored: '<h2>' + '<span style="mso-list:Ignore">'.repeat(480) + '1' + 'a '.repeat(490000),
  tablesNl: '<table><tr><td>'.repeat(120) + 'x\n\n'.repeat(330000),
  tablesBig: '<table><tr><td>'.repeat(160) + 'x'.repeat(990000),
};
const started = performance.now();
const made = fromHtml(cases[process.argv[2]!]!, { site: process.argv[4] === 'long' ? 'https://a.example/' + 'q'.repeat(Number(process.argv[5] ?? 450000)) + '/' : 'https://a.example/', newlines: process.argv[3] === 'nl' });
console.log(process.argv[2], performance.now() - started | 0, 'ms', made.ok ? 'OK' : made.reason, process.memoryUsage().rss / 1e6 | 0, 'MB');
