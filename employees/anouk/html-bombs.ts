// HTML that hangs from-html.ts or fills its memory (sallimmang #386). Copy to the clone's root, then one at a time:
//   node --max-old-space-size=256 html-bombs.ts <name>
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
};
const started = performance.now();
const made = fromHtml(cases[process.argv[2]!]!, 'https://a.example/');
console.log(process.argv[2], performance.now() - started | 0, 'ms', made.ok ? 'OK' : made.reason, process.memoryUsage().rss / 1e6 | 0, 'MB');
