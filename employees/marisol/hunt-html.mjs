// #386: every long or repeated beginning x every repeated bit x newlines x site, 1 MB each, in processes of 256 MB with 15 s.
// node hunt-html.mjs <absolute checkout> [heap MB] [seconds] [only]
import { fork } from 'node:child_process';
const [, self, repo, heap = '256', most = '15', only] = process.argv;
const MB = 1_040_000;
const r = (s, n) => s.repeat(n);
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const url = 'https://a.example/';
const FRONTS = {
  none: '', p: '<p>', pre: '<pre>', prewrap: '<div style="white-space:pre-wrap">', li: '<ul><li>', ol: '<ol><li>', quote: '<blockquote>', h2: '<h2>',
  cell: '<table><tr><td>', cells120: r('<table><tr><td>', 120), quotes240: r('<blockquote>', 240), lists: r('<ul><li>', 200), spans490: r('<span>', 490),
  sups: `<p>${many(200, (i) => `<sup a=${i}>`)}`, sups480: r('<sup>', 480),
  bolds: `<p>${many(490, (i) => `<b a=${i}>`)}`, unders: `<p>${many(200, (i) => `<u a=${i}>`)}`, crossed: '<s>',
  link: `<a href="${url}">`, link5k: `<a href="${url}${r('p', 5000)}">`, link400k: `<a href="${url}${r('p', 400_000)}">`, linkquoted: `<a href='${url}${r('"', 300_000)}'>`,
  linkpre: `<pre><a href="${url}${r('p', 5000)}">`, linkli: `<ul><li><a href="${url}${r('p', 5000)}">`, linkcell: `<table><tr><td><a href="${url}${r('p', 5000)}">`,
  style400k: `<b style="${r('a:b;', 100_000)}">`, class400k: `<b class="${r('a ', 200_000)}">`, attrs: `<b ${many(30_000, (i) => `a${i} `)}>`, badlink: `<a href="x:${r('p', 5000)}">`,
  word: '<p style="mso-list:l0 level1 lfo1">', blockspan: '<span style="display:block">', del: '<del datetime=x>', text500k: r('word ', 100_000), blanks500k: r(' ', 500_000), nbsp: r(' ', 300_000),
};
const UNITS = {
  a: 'a', words: 'a ', nl: 'a\n', blank: 'a\n\n', onlynl: '\n', spaces: ' ', nbsp: '&nbsp;', nbspa: 'a&nbsp; ', zero: '​', bom: '﻿', stars: '*', marks: '\\[*]', bang: '![', hash: '# ', nums: '1. ', emoji: '😀', korean: '가 ', cr: 'a\r\n\r\n',
  br: 'a<br>', brbr: '<br>', brnl: 'a<br>\n', b: 'a<b>b</b>', bi: '<b>b</b><i>c</i>', bopen: '<b>a', p: '<p>x', pp: '<p>x</p>', li: '<li>x', td: '<td>x', tr: '<tr><td>x', tds: '<td></td>', table: '<table><td>x</table>', caption: '<table><caption>x</caption></table>',
  a: '<a href="x">a</a>', abs: `<a href="${url}">a</a>`, up: '<a href="../../x">a</a>', bad: '<a href="#x">a</a>', aopen: '<a href="/y">a', ul: '<ul><li>x</ul>', quote: '<blockquote>x</blockquote>', h: '<h2>x</h2>', u: '<u>x</u>', s: '<s>x y</s>', del: '<del datetime=x>x</del>',
  img: '<img src=x>', style: '<b style="font-weight:bold;">x</b>', wrap: '<span style="white-space:pre">a\n\n</span>', wordli: '<p style="mso-list:l0 level1 lfo1"><span style="mso-list:Ignore">1.</span>x', wordin: '<p style="mso-list:l0 level2 lfo1">x', comment: '<!-- a -->', select: '<select><option>x', close: '</p>', closeb: '</b><p>x', sup: 'a<sup>2</sup>', supopen: '<sup>2', super: '<span style="vertical-align:super">2</span>', formfeed: 'a\f',
};
if (process.send) {
  const { fromHtml } = await import(`${repo}/src/from-html.ts`);
  process.on('message', ({ front, unit, how }) => {
    const html = FRONTS[front] + r(UNITS[unit], Math.max(1, Math.floor((MB - Buffer.byteLength(FRONTS[front])) / Buffer.byteLength(UNITS[unit]))));
    const t = performance.now();
    let got; try { const x = fromHtml(html, how); got = x.ok ? 'ok' : x.reason; } catch (e) { got = 'THREW ' + e.message.slice(0, 200); }
    process.send({ got, ms: performance.now() - t, rss: process.memoryUsage().rss / 1e6 });
  });
} else {
  const jobs = [], done = [], said = {};
  for (const front in FRONTS) for (const unit in UNITS) for (const newlines of [false, true]) for (const site of [undefined, url + '2024/' + r('s', 900)]) jobs.push({ front, unit, how: { newlines, site } });
  // `only`: just those with this in the name of either, like sup.
  if (only) jobs.splice(0, jobs.length, ...jobs.filter(({ front, unit }) => `${front} ${unit}`.includes(only)));
  console.log(jobs.length, 'to do');
  const go = async () => {
    let child;
    for (let job; (job = jobs.shift());) {
      child ??= fork(self, [repo], { execArgv: [`--max-old-space-size=${heap}`], stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
      const got = await new Promise((resolve) => {
        const timer = setTimeout(() => end({ got: 'HUNG', ms: most * 1000 }), most * 1000);
        const end = (x) => { clearTimeout(timer); child.removeAllListeners(); resolve(x); };
        child.once('message', end); child.once('exit', (code, signal) => end({ got: `DIED ${code ?? signal}`, ms: 0 }));
        child.send({ ...job, how: job.how });
      });
      if (/HUNG|DIED/.test(got.got)) { child.kill('SIGKILL'); child = undefined; }
      const name = `${job.front} x ${job.unit}${job.how.newlines ? ' newlines' : ''}${job.how.site ? ' site' : ''}`;
      said[got.got.split(' ')[0]] = (said[got.got.split(' ')[0]] ?? 0) + 1;
      if (/HUNG|DIED|THREW/.test(got.got)) console.log('BAD', name, got.got);
      done.push({ name, ...got });
    }
    child?.kill();
  };
  await Promise.all(Array.from({ length: 4 }, go));
  console.log(JSON.stringify(said));
  for (const { name, got, ms, rss } of done.sort((a, b) => b.ms - a.ms).slice(0, 15)) console.log(Math.round(ms), 'ms', got, name, Math.round(rss ?? 0), 'MB');
}
