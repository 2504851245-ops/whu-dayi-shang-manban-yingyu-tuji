// 仓库根目录执行 node tools/check.mjs。仅用 Node.js 内置模块。
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { plans, budgets, stepUrl } from '../data/plans.js';
import { cards } from '../data/cards.js';
import { tasks } from '../data/tasks.js';
import { units } from '../data/units.js';
import {
  audioUnits,
  international,
  coreTitles,
  translations,
  essays,
  examFacts,
  scores,
} from '../data/course.js';
import { drills } from '../data/drills.js';

const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const total = (a) => a.reduce((s, n) => s + n, 0);
const base = 'https://2504851245-ops.github.io/whu-dayi-shang-manban-yingyu-tuji/';
const doc = read('README.md');
const links = Array.from(doc.matchAll(/\]\(([^)]+)\)/g), (m) => new URL(m[1], base));
for (const url of links) {
  assert.ok(url.href.startsWith(base), url.href);
  assert.ok(existsSync(url.pathname.slice(new URL(base).pathname.length) || 'index.html'), url.href);
}
for (const p of budgets) {
  assert.equal(total(plans[p].map((row) => row[1])), Number(p));
  assert.ok(links.some((url) => url.href === base + '?plan=' + p));
  plans[p].forEach(([section], i) => {
    const dest = new URL(stepUrl(p, i), 'https://example.org/');
    assert.ok(existsSync(dest.pathname.slice(1)));
    assert.equal(dest.searchParams.get('step'), String(i + 1));
    assert.equal(dest.searchParams.get('plan'), p);
    if (section !== 'words') assert.equal(dest.searchParams.get('part'), section);
    if (plans[p][i][4]) assert.equal(dest.searchParams.get('book'), plans[p][i][4]);
    if (p === '720') {
      const link = links.find(
        (url) => url.searchParams.get('plan') === p && url.searchParams.get('step') === String(i + 1),
      );
      assert.equal(link?.pathname, new URL(stepUrl(p, i), base).pathname);
      assert.deepEqual(Object.fromEntries(link.searchParams), Object.fromEntries(dest.searchParams));
    }
  });
}
assert.equal(cards.length, 660);
assert.equal(cards.filter((t) => t[4].endsWith('短语')).length, 82);
assert.equal(cards.filter((t) => t[0] !== 5).length, 558);
assert.equal(cards.filter((t) => t[0] !== 5 && t[4].startsWith('主课文')).length, 225);
assert.equal(new Set(cards.map((t) => t[0] + '_' + t[1].toLowerCase() + '_' + t[4])).size, 660);
assert.equal(tasks.length, 586);
assert.equal(new Set(tasks.map((t) => t[0])).size, 586);
assert.equal(tasks.filter((t) => t[2] !== 'R' || t[1] !== 5).length, 531);
assert.equal(tasks.filter((t) => t[2] === 'L' && t[1] === 5).length, 43);
for (let n = 1; n <= 6; n++) {
  const row = doc.split('\n').find((row) => row.startsWith('| U' + n + ' '));
  assert.ok(row?.includes('[' + cards.filter((c) => c[0] === n).length + ' 张]'));
  assert.ok(row?.includes('[' + tasks.filter((t) => t[1] === n).length + ' 项]'));
}
const rows = read('tasks.tsv').trim().split('\n').slice(1);
assert.equal(rows.length, tasks.length);
tasks.forEach(([id, n, b, p, t, r, h], i) => {
  assert.equal(rows[i], [id, n, b === 'R' ? '综合教程' : '视听说', p, t, ' ABC'[r], h].join('\t'));
});
assert.equal(units.length, 6);
assert.equal(Object.values(coreTitles).flat().length, 15);
assert.equal(international.length, 8);
assert.ok(international.every((u) => u.length === 4));
for (const data of [translations, essays, coreTitles]) {
  assert.deepEqual(Object.keys(data), ['1', '2', '3', '4', '6']);
}
assert.equal(total(examFacts.map((r) => r[1])), 100);
assert.equal(total(scores.map((r) => r[1])), 100);
assert.equal(audioUnits[5].pages, null);
const books = Object.values(audioUnits).filter((a) => a.pages);
assert.equal(total(books.map((b) => b.pages)), 135);
assert.equal(books.flatMap((a) => a.clips).length, 30);
assert.equal(books.flatMap((a) => a.more).length, 20);
assert.equal(Object.keys(drills).length, 6);
for (const a of books) for (const [page] of [...a.clips, ...a.more]) assert.ok(page >= 1 && page <= a.pages);
for (const d of Object.values(drills)) {
  assert.equal(d.choices.length, 4);
  assert.ok(d.choices[d.correct]);
  assert.ok(d.script.join(' ').includes(d.evidence));
}
assert.ok(readFileSync('review.pdf').subarray(0, 5).toString() === '%PDF-');
for (const path of ['index.html', 'study.html', 'guide.html', 'words.html', 'resources.html']) {
  for (const [, asset] of read(path).matchAll(/(?:src|href)="\.\/([^"?#]+)"/g))
    assert.ok(existsSync(asset), asset);
}
execFileSync(process.execPath, ['tools/precache.mjs', '--check'], { stdio: 'inherit' });
execFileSync(process.execPath, ['tools/standalone.mjs', '--check'], { stdio: 'inherit' });
console.log('计划、词卡、任务、教材范围、练习和离线资源校验通过。');
