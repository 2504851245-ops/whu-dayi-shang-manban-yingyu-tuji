import { $, main, icon, esc, qs, options, get, saveField, updateQuery } from './common.js';
import { tasks } from '../data/tasks.js';
import { units } from '../data/units.js';
import { unitOptions } from './library.js';

const priorities = ['', 'A 优先', 'B 巩固', 'C 辅助'];
const books = { R: '综合教程', L: '视听说' };
const controls = [
  ['units', '单元', [['0', '全部单元'], ...unitOptions()], 'u'],
  [
    'book',
    '教材',
    [
      ['', '两本教材'],
      ['R', '综合教程'],
      ['L', '视听说'],
    ],
  ],
  [
    'rank',
    '优先级',
    [
      ['', '全部等级'],
      ['1', 'A 优先'],
      ['2', 'B 巩固'],
      ['3', 'C 辅助'],
    ],
  ],
  [
    'state',
    '进度',
    [
      ['', '全部进度'],
      ['todo', '未复习'],
      ['done', '已复习'],
    ],
  ],
];
const modes = [
  ['all', '完整清单'],
  ['exam', '期末单元'],
  ['oral', '口语优先'],
];
let goal = modes.some(([s]) => s === qs.get('goal')) ? qs.get('goal') : 'all';
const pageSize = 20;
let page = Math.max(0, parseInt(qs.get('page'), 10) - 1 || 0);
function rank(t) {
  const [, u, book, path, title, original] = t;
  if (
    goal === 'oral' &&
    /Oral practice|AI dialogue|Pronunciation|Talking about China|Sharing your ideas|Act it out|Communication skill/.test(
      path + ' ' + title,
    )
  )
    return 1;
  if (goal === 'exam') {
    if (book === 'L' && /Listening across cultures|Extended listening/.test(path)) return 1;
    if (book === 'R' && title === 'Text' && u !== 5) return 1;
  }
  return original;
}
main.innerHTML =
  '<div class="page-title"><div><h1>任务清单</h1><p>按课程目录整理的 586 项任务。勾选只记录自己的复习进度。</p></div><a class="btn quiet compact" href="./tasks.tsv" download>' +
  icon('download', 17) +
  '导出完整表格</a></div>' +
  '<div class="two-col task-layout"><div class="panel task-panel"><div class="between filter-top"><div class="seg" role="group" aria-label="复习目标">' +
  modes.map(([k, t]) => '<button data-goal="' + k + '">' + t + '</button>').join('') +
  '</div><button class="link" id="clear">' +
  icon('rotate-ccw', 15) +
  '重置筛选</button></div>' +
  '<p class="filter-hint" id="why"></p><div id="filters">' +
  controls
    .map(
      ([id, label, arr, param]) =>
        '<select aria-label="' +
        label +
        '" id="' +
        id +
        '">' +
        options(arr, qs.get(param || id)) +
        '</select>',
    )
    .join('') +
  '</div>' +
  '<div class="search">' +
  icon('search', 18) +
  '<input type="search" id="q" aria-label="搜索线上任务" placeholder="查编号、任务或关键词，如 U4、听力、搭配"></div>' +
  '<a href="#focus" class="link focus-jump">查看单元重点' +
  icon('chevron-right', 16) +
  '</a><div id="top" class="between"><b id="count" aria-live="polite"></b><small id="stats"></small></div><progress id="progress" max="' +
  tasks.length +
  '" aria-label="全部 586 项复习进度"></progress>' +
  '<div id="rows"></div><div class="between" id="pages"><button class="btn quiet compact" id="prev">' +
  icon('chevron-left', 16) +
  '上一页</button><span id="page"></span><button class="btn quiet compact" id="next">下一页' +
  icon('chevron-right', 16) +
  '</button></div></div>' +
  '<aside class="stack"><section class="panel" id="focus"></section><section class="panel priority"><h2>怎样看优先级</h2>' +
  [
    ['A', '理解课文、听力和独立输出，时间紧时先练。'],
    ['B', '语言巩固、拓展理解和迁移练习。'],
    ['C', '导入、预习和反思，适合快速过一遍。'],
  ]
    .map(
      ([r, t], i) =>
        '<div><b class="badge ' + ['high', 'mid', ''][i] + '">' + r + '</b><p>' + t + '</p></div>',
    )
    .join('') +
  '<p class="caption">等级是复习建议。原课程目录的 586 项均标为必修，各班要求以教师通知为准。勾选不会向 U 校园提交任何记录。</p></section></aside></div>' +
  '<button class="icon-btn" id="up" aria-label="回到筛选栏" hidden>' +
  icon('arrow-up', 19) +
  '</button>';
$('q').value = qs.get('q') || '';
function updateFocus() {
  const n = +$('units').value,
    v = units[n - 1];
  if (!n) {
    $('focus').innerHTML =
      '<h2>单元重点</h2><p>选一个单元，查看课文、听力和写作提示。</p><div class="jump-units">' +
      units
        .map(
          ([name], i) =>
            '<button data-jump="' +
            (i + 1) +
            '"><b>U' +
            (i + 1) +
            '</b><span>' +
            esc(name) +
            '</span>' +
            icon('chevron-right', 16) +
            '</button>',
        )
        .join('') +
      '</div>';
    document.querySelectorAll('[data-jump]').forEach(
      (b) =>
        (b.onclick = () => {
          $('units').value = b.dataset.jump;
          change();
          $('focus').scrollIntoView();
        }),
    );
    return;
  }
  $('focus').innerHTML =
    '<div class="kicker">U' +
    n +
    '　单元重点</div><h2>' +
    esc(v[0]) +
    '</h2>' +
    (n === 5 ? '<p class="notice warm">期末考视听说 U5，综合教程 U5 仅供平时学习。</p>' : '') +
    '<p><b>主课文</b>　' +
    v[1] +
    '</p><details><summary>拓展与延伸阅读</summary><p>' +
    v[2] +
    '</p><p>' +
    v[3] +
    '</p></details><p><b>听力</b>　' +
    v[4] +
    '</p><p><b>写作</b>　' +
    v[5] +
    '</p>' +
    '<div class="jump-links"><a class="link" href="./words.html?u=' +
    n +
    '&kind=0&scope=all&type=0">练 U' +
    n +
    ' 主课文词汇' +
    icon('chevron-right', 16) +
    '</a><a class="link" href="./study.html?part=listen&u=' +
    n +
    '">练听力与查页码' +
    icon('chevron-right', 16) +
    '</a>' +
    (n !== 5
      ? '<a class="link" href="./study.html?part=read&u=' +
        n +
        '">看三篇阅读重点' +
        icon('chevron-right', 16) +
        '</a>'
      : '') +
    '</div>';
}
function linkFor(t) {
  const [, n, b, path, title] = t;
  const section = /^Active/.test(path) ? 0 : /^Further/.test(path) ? 1 : 2;
  if (b === 'R' && /New words|Phrases/.test(title))
    return [
      './words.html?u=' + n + '&kind=' + section + '&scope=all&type=' + (title === 'Phrases' ? 2 : 1),
      '练词卡',
    ];
  if (b === 'R' && n !== 5 && title === 'Text') return ['./study.html?part=read&u=' + n, '阅读要点'];
  if (b === 'R' && n !== 5 && path === 'Writing guide') return ['./study.html?part=write&u=' + n, '写作练习'];
  if (b === 'L' && /Extended listening|Listening across cultures/.test(path))
    return ['./study.html?part=listen&u=' + n + '#scripts', '听力索引'];
  return null;
}
function render() {
  document
    .querySelectorAll('[data-goal]')
    .forEach((b) => b.setAttribute('aria-pressed', String(goal === b.dataset.goal)));
  $('why').textContent = {
    all: '保留六个单元的全部课程任务，按综合复习价值分级。',
    exam: '仅排除综合教程 U5。三类阅读原文、跨文化听力和拓展听力优先。筛选结果不代表每项都会出题。',
    oral: '口语练习、项目表达和发音提升为 A 级，方便准备口试与展示。',
  }[goal];
  const q = $('q').value.toLowerCase().trim().split(/\s+/),
    done = get('tasks'),
    n = +$('units').value;
  const book = $('book').value,
    priority = +$('rank').value,
    state = $('state').value;
  const filtered = tasks.filter((t) => {
    if (goal === 'exam' && t[2] === 'R' && t[1] === 5) return false;
    if ((n && n !== t[1]) || (book && book !== t[2]) || (priority && rank(t) !== priority)) return false;
    if (state && Boolean(done[t[0]]) !== (state === 'done')) return false;
    const search = (
      'U' +
      t[1] +
      ' ' +
      units[t[1] - 1][0] +
      ' ' +
      books[t[2]] +
      ' ' +
      (t[2] === 'L' ? '听力 ' : '阅读 ') +
      t.join(' ')
    ).toLowerCase();
    return q.every((term) => search.includes(term));
  });
  const total = tasks.filter((t) => done[t[0]]).length;
  $('progress').value = total;
  $('stats').textContent = '本机已复习 ' + total + ' / ' + tasks.length;
  $('count').textContent = '筛选到 ' + filtered.length + ' 项';
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  page = Math.max(0, Math.min(pages - 1, page));
  $('prev').disabled = page === 0;
  $('next').disabled = page === pages - 1;
  $('page').textContent = page + 1 + ' / ' + pages;
  $('pages').hidden = pages === 1;
  let html = '';
  for (const t of filtered.slice(page * pageSize, page * pageSize + pageSize)) {
    const [id, n, b, path, title, , tip] = t,
      l = linkFor(t),
      r = rank(t);
    html +=
      '<article class="task' +
      (done[id] ? ' done' : '') +
      '"><label for="' +
      id +
      '"><input id="' +
      id +
      '" type="checkbox" ' +
      (done[id] ? 'checked' : '') +
      '><span class="task-copy"><span class="task-id">' +
      id +
      '　' +
      books[b] +
      ' U' +
      n +
      '</span><span class="task-path">' +
      esc(path) +
      '</span><strong>' +
      esc(title) +
      '</strong></span></label>' +
      '<span class="badge ' +
      ['', 'high', 'mid', ''][r] +
      '">' +
      priorities[r] +
      '</span><div class="review-tip"><p>' +
      esc(tip) +
      '</p>' +
      (l ? '<a class="link" href="' + l[0] + '">' + l[1] + icon('chevron-right', 14) + '</a>' : '') +
      '</div></article>';
  }
  $('rows').innerHTML =
    html ||
    '<div class="empty">' +
      (goal === 'exam' && book === 'R' && n === 5
        ? '综合教程 U5 不在这次期末范围内，可切到完整清单。'
        : '没有符合条件的任务。') +
      '<br><button class="btn soft compact" id="reopen">查看完整清单</button></div>';
  if ($('reopen')) $('reopen').onclick = reset;
  updateQuery({
    u: n || null,
    goal: goal === 'all' ? null : goal,
    book,
    rank: priority || null,
    state,
    page: page ? page + 1 : null,
    q: $('q').value.trim(),
  });
}
function change() {
  page = 0;
  updateFocus();
  render();
}
function reset() {
  controls.forEach(([id]) => ($(id).selectedIndex = 0));
  $('q').value = '';
  qs.delete('q');
  goal = 'all';
  change();
}
$('rows').addEventListener('change', (e) => {
  if (e.target.type !== 'checkbox') return;
  const id = e.target.id;
  saveField('tasks', id, e.target.checked);
  render();
  $(id)?.focus({ preventScroll: true });
});
controls.forEach(([id]) => ($(id).onchange = change));
document.querySelectorAll('[data-goal]').forEach(
  (b) =>
    (b.onclick = () => {
      goal = b.dataset.goal;
      change();
    }),
);
$('q').oninput = () => {
  page = 0;
  render();
};
$('clear').onclick = reset;
$('prev').onclick = () => {
  page--;
  render();
  $('top').scrollIntoView();
};
$('next').onclick = () => {
  page++;
  render();
  $('top').scrollIntoView();
};
$('up').onclick = () => window.scrollTo(0, 0);
addEventListener(
  'scroll',
  () => {
    $('up').hidden = scrollY < 550;
  },
  { passive: true },
);
addEventListener('pageshow', (e) => {
  if (e.persisted) render();
});
addEventListener('storage', render);
updateFocus();
render();
