import {
  $,
  main,
  icon,
  esc,
  qs,
  options,
  get,
  set,
  toast,
  download,
  planBanner,
  wireStep,
  validWordDB,
  updateQuery,
} from './common.js';
import { cards } from '../data/cards.js';
import { unitOptions } from './library.js';
import { speak, stopSpeech } from './speech.js';

const scopes = [
  ['all', '全部词条'],
  ['due', '待复习'],
  ['wrong', '错词本'],
  ['star', '收藏夹'],
  ['new', '未学新词'],
];
const modes = ['看词回忆', '中文拼写', '听写'];
const kinds = ['主课文', '拓展', '延伸阅读', '全部栏目'];
const groups = [['exam', '期末单元（不含 U5）'], ['0', '全部 6 个单元'], ...unitOptions()];
const limits = [
  ['10', '每轮 10 张'],
  ['20', '每轮 20 张'],
  ['40', '每轮 40 张'],
  ['0', '不限数量'],
];
const defaults = { unit: 'exam', kind: '0', type: '0', limit: '20', scope: 'all', mode: '0' };
const settings = get('study').wordFilters;
let prefs = {};
try {
  prefs = JSON.parse(settings) || {};
} catch {}
const selected = (key, choices, param = key) => {
  const allowed = choices.map((x) => String(x[0]));
  if (/^[1-6]$/.test(qs.get('u')) && ['scope', 'type'].includes(key) && !qs.has(param)) return defaults[key];
  return [qs.get(param), prefs[key], defaults[key]].find((v) => allowed.includes(v));
};
const asList = (a) => a.map((v, i) => [i, v]);
const unit = selected('unit', groups, 'u');
let mode = +selected('mode', asList(modes));
const storage = get('words');
let db = validWordDB(storage) ? storage : { scores: {}, added: {} };
const key = (c) => c[0] + '_' + c[1].toLowerCase() + '_' + c[4];
const stats = (c) => db.scores[key(c)] || {};
const save = () => set('words', db);
let all = [],
  deck = [],
  done = 0,
  current = null,
  revealed = false,
  skip = new Set(),
  totalRound = 0;
function select(id, label, items, param) {
  const chose = param || selected(id, items);
  return (
    '<label class="field"><span>' +
    label +
    '</span><select id="' +
    id +
    '" aria-label="' +
    label +
    '">' +
    options(items, chose) +
    '</select></label>'
  );
}
main.innerHTML =
  '<div class="page-title"><div><h1>拾词</h1><p>综合教程 4 的 578 个生词和 82 个短语</p></div><div class="seg modes" role="group" aria-label="练习模式">' +
  modes
    .map((t, i) => '<button data-mode="' + i + '" aria-pressed="' + (mode === i) + '">' + t + '</button>')
    .join('') +
  '</div></div>' +
  planBanner('words') +
  '<div class="two-col word-layout"><div class="word-main"><section class="panel deck">' +
  '<div class="deck-settings"><button id="options" aria-expanded="false" aria-controls="filters">' +
  icon('settings-2', 17) +
  '<span id="opts"></span>' +
  icon('chevron-down', 16) +
  '</button><button class="link" id="mix">' +
  icon('shuffle', 16) +
  '打乱</button></div>' +
  '<div id="filters" hidden>' +
  select('unit', '单元', groups, unit) +
  select('kind', '栏目', asList(kinds), /^[1-6]$/.test(qs.get('u')) && !qs.has('kind') ? '0' : undefined) +
  select('type', '词条类型', asList(['词和短语', '生词', '短语'])) +
  select('scope', '练习范围', scopes) +
  select('limit', '每轮数量', limits) +
  '<button class="btn soft compact" id="apply">收起设置</button></div>' +
  '<div class="round-info"><span id="tag"></span><small id="count"></small><button id="star" aria-label="收藏词卡" class="icon-btn"></button></div><progress id="bar" aria-label="本轮词卡进度"></progress>' +
  '<div class="face"><h2 id="word"></h2><button class="say" id="say">' +
  icon('volume-2', 18) +
  '<span>发音</span></button><input id="spell" type="text" aria-label="拼写英文" autocapitalize="off" autocorrect="off" enterkeyhint="done" autocomplete="off" spellcheck="false" placeholder="输入英文，按回车核对"><div id="detail" hidden><div id="meaning"></div><small id="result" aria-live="polite"></small></div></div>' +
  '<button id="show" class="btn primary wide">查看释义</button><div id="grades" hidden><button id="bad">忘了<small>隔 3 张</small></button><button id="mid">模糊<small>隔 7 张</small></button><button id="good">记得<small id="again"></small></button></div>' +
  '<div id="finished" hidden><button id="more" class="btn primary">下一组</button><button id="change" class="btn quiet">更换范围</button></div><p id="hint" role="status"></p></section>' +
  '<details class="panel vocabulary" id="word-list"><summary>查看词表与搜索 <small id="pool-count"></small></summary><div class="search">' +
  icon('search', 18) +
  '<input type="search" id="find" placeholder="输入英文或中文" aria-label="搜索当前词表"></div><div id="list"></div></details></div>' +
  '<aside class="stack"><section class="panel word-stats"><div class="between"><h2>我的词库</h2><small id="stats"></small></div><progress id="whole" aria-label="整个词库的已练进度"></progress><div id="quick-filters"></div>' +
  '<p>快捷入口会切到全部单元和栏目。进度只存在本机浏览器。</p></section>' +
  '<section class="panel support"><details><summary>复习间隔和快捷键</summary><p>记得的词按 1、3、7、14 天安排复习。忘了或模糊的词会在本轮重现。连续两次在不同复习轮次选“记得”，可移出错词本。</p><p>按空格看释义，按 1、2、3 分别对应忘了、模糊、记得。发音和听写使用设备英语语音。</p></details>' +
  '<details><summary>词库来源与导入</summary><p>按综合教程 4 第三版的 U 校园词卡整理，释义供复习参考。相同词在不同栏目保留各自的释义。未收录专有名词和视听说词汇。</p><p>可导入 UTF-8 的 TXT 或 TSV。每行用制表符分开单元号（1 至 6）、英文、中文和可选的词性。导入后在“全部栏目”里查看。</p><div class="actions"><button id="load" class="link">' +
  icon('upload', 16) +
  '导入词表</button><input type="file" id="file" accept=".txt,.tsv" hidden><button id="save" class="link">' +
  icon('download', 16) +
  '导出筛选词表</button></div></details>' +
  '<details><summary>词卡备份与迁移</summary><p>这里导出兼容旧版拾词的备份。也可在页顶“本机进度”管理全站记录。</p><div class="actions"><button class="link" id="backup">导出词卡进度</button><button class="link" id="import">导入词卡进度</button><input id="importProgress" type="file" accept=".json,application/json" hidden></div></details></section></aside></div>';
wireStep('words');
function scopeMatch(c, k) {
  const s = stats(c);
  switch (k) {
    case 'due':
      return s.seen && !(s.due > Date.now());
    case 'wrong':
      return !!s.wrong;
    case 'star':
      return !!s.star;
    case 'new':
      return !s.seen;
    default:
      return true;
  }
}
function pool() {
  const u = $('unit').value,
    kind = +$('kind').value,
    type = +$('type').value,
    scope = $('scope').value;
  return all.filter(
    (c) =>
      (u === '0' || (u === 'exam' ? c[0] != 5 : c[0] == u)) &&
      (kind === 3 || c[4].startsWith(kinds[kind])) &&
      (!type || c[4].endsWith(type === 1 ? '生词' : '短语')) &&
      scopeMatch(c, scope),
  );
}
function settingsNow() {
  const v = { mode: String(mode) };
  for (const id of ['unit', 'kind', 'scope', 'type', 'limit']) v[id] = $(id).value;
  return v;
}
function persistSettings() {
  const v = settingsNow();
  set('study', { ...get('study'), wordFilters: JSON.stringify(v) });
  const { unit, ...other } = v;
  updateQuery({ ...other, u: unit });
}
function start(shuffle = false, advance = false) {
  if (!advance) skip.clear();
  all = Object.values({ ...Object.fromEntries(cards.map((c) => [key(c), c])), ...db.added });
  const filtered = pool();
  deck = filtered.filter((c) => !skip.has(key(c)));
  if (!deck.length && advance) {
    skip.clear();
    deck = filtered;
    if (deck.length) toast('当前范围已练完，重新开始一轮。');
  }
  if (shuffle) {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  } else deck.sort((a, b) => Number(stats(a).due || 0) - Number(stats(b).due || 0));
  const limit = +$('limit').value;
  if (limit) deck = deck.slice(0, limit);
  done = 0;
  totalRound = deck.length;
  draw();
  list();
}
function updateStats() {
  const seen = all.filter((c) => stats(c).seen).length;
  $('whole').max = all.length;
  $('whole').value = seen;
  $('stats').textContent = '已练 ' + seen + ' / ' + all.length;
  const counts = Object.fromEntries(scopes.map(([k]) => [k, all.filter((c) => scopeMatch(c, k)).length]));
  $('quick-filters').innerHTML = [
    ['due', 'history', '待复习'],
    ['wrong', 'rotate-ccw', '错词本'],
    ['star', 'star', '收藏夹'],
    ['new', 'layers', '未学新词'],
  ]
    .map(
      ([value, i, label]) =>
        '<button data-scope="' +
        value +
        '">' +
        icon(i, 18) +
        label +
        '<b>' +
        counts[value] +
        '</b>' +
        icon('chevron-right', 16) +
        '</button>',
    )
    .join('');
  $('pool-count').textContent = pool().length + ' 张';
}
function star() {
  const starred = !!stats(current).star;
  $('star').innerHTML = icon('star', 21);
  $('star').setAttribute('aria-pressed', String(starred));
  $('star').setAttribute('aria-label', starred ? '取消收藏' : '收藏词卡');
  $('star').title = starred ? '取消收藏' : '收藏词卡';
}
function voice() {
  if (!current) return;
  speak([current[1]], {
    rate: 0.9,
    onError: () => ($('hint').textContent = '设备英语语音不可用，请检查系统语音设置，或切换到看词回忆。'),
  });
}
function draw() {
  stopSpeech();
  current = deck[0];
  revealed = false;
  const c = current,
    u = $('unit').value,
    scope = $('scope').value,
    kind = +$('kind').value;
  $('opts').textContent = [
    u === '0' ? '全册' : u === 'exam' ? '期末单元' : 'U' + u,
    kinds[kind],
    scope === 'all'
      ? +$('limit').value
        ? $('limit').value + ' 张'
        : '不限量'
      : $('scope').selectedOptions[0].text,
  ].join(' / ');
  $('count').textContent = '本轮 ' + done + ' / ' + totalRound;
  $('bar').max = totalRound || 1;
  $('bar').value = done;
  $('tag').textContent = c ? 'U' + c[0] + '　' + c[4] : done ? '本轮结束' : '当前筛选';
  const empty = {
    due: '暂时没有到期词卡',
    wrong: '错词本暂时为空',
    star: '还没有收藏词卡',
    new: '当前没有新词',
  };
  $('word').textContent = c
    ? [c[1], c[2], '听音拼写'][mode]
    : done
      ? '本轮完成'
      : empty[scope] || '当前范围没有词卡';
  $('word').className = c && !mode ? 'en' : 'cn';
  $('word').lang = c && !mode ? 'en' : 'zh-CN';
  for (const id of ['star', 'say', 'show']) $(id).hidden = !c;
  $('grades').hidden = $('detail').hidden = true;
  $('spell').hidden = !c || mode === 0;
  $('spell').value = '';
  $('hint').textContent = c
    ? mode
      ? '拼写错误会自动加入错词本。'
      : '先在心里想一遍，再点单词或下方按钮。'
    : done
      ? '已经记下本轮的复习进度。'
      : '展开筛选，试试其他范围。';
  $('finished').hidden = !!c;
  $('more').hidden = !done || !pool().length;
  $('show').textContent = mode ? '核对答案' : '查看释义';
  updateStats();
  if (!c) return;
  star();
  if (mode === 2) voice();
}
function reveal() {
  if (!current || revealed) return;
  revealed = true;
  const c = current;
  const norm = (s) => s.toLowerCase().trim().replaceAll('’', "'").replaceAll('.', '').replace(/\s+/g, ' ');
  const wrong = mode && norm(c[1]) !== norm($('spell').value);
  if (mode === 2) stopSpeech();
  $('meaning').textContent = mode ? c[1] + '　' + c[2] : [c[3], c[2]].filter(Boolean).join('　');
  $('result').textContent = mode
    ? wrong
      ? '再练一次。你的输入为 ' + ($('spell').value || '（空）')
      : '拼写正确'
    : '你还记得这个词吗？';
  $('spell').blur();
  $('spell').hidden = true;
  $('show').hidden = true;
  $('grades').hidden = $('detail').hidden = false;
  $('good').disabled = !!wrong;
  if (wrong) {
    db.scores[key(c)] = { ...stats(c), wrong: true, level: 0 };
    save();
    updateStats();
  }
  $('again').textContent = [1, 3, 7, 14][Math.min(3, stats(c).level || 0)] + ' 天后';
  $('hint').textContent = '按熟悉程度选择。记不牢的词会在本轮重现。';
}
function grade(g) {
  if (!revealed || !current || (g === 2 && $('good').disabled)) return;
  const c = deck.shift();
  const s = { ...stats(c), seen: true };
  if (g < 2) {
    Object.assign(s, { wrong: true, level: 0, due: 0 });
    deck.splice(g ? 7 : 3, 0, c);
  } else {
    done++;
    skip.add(key(c));
    s.level = Math.min(4, (s.level || 0) + 1);
    s.due = Date.now() + [0, 1, 3, 7, 14][s.level] * 86400000;
    if (s.level >= 2) s.wrong = false;
  }
  db.scores[key(c)] = s;
  save();
  draw();
  list();
  if (mode && current) $('spell').focus({ preventScroll: true });
}
function list() {
  if (!$('word-list').open) return;
  const search = $('find').value.trim().toLowerCase();
  const found = pool().filter((c) => c.join(' ').toLowerCase().includes(search));
  $('list').replaceChildren();
  $('pool-count').textContent = found.length + ' 张';
  if (!found.length) $('list').textContent = '没有找到，试试别的单元或栏目。';
  const fragment = document.createDocumentFragment();
  for (const c of found) {
    const row = document.createElement('div'),
      b = document.createElement('b'),
      s = document.createElement('small'),
      v = document.createElement('button');
    b.textContent = c[1];
    b.lang = 'en';
    s.textContent = 'U' + c[0] + '　' + c[4] + '　' + c[3];
    v.className = 'icon-btn';
    v.innerHTML = icon('volume-2', 17);
    v.setAttribute('aria-label', '朗读 ' + c[1]);
    v.onclick = () =>
      speak([c[1]], {
        onError() {
          toast('暂时无法调用设备英语语音。');
        },
      });
    row.append(b, c[2], s, v);
    fragment.append(row);
  }
  $('list').append(fragment);
}
function openOptions(open) {
  $('filters').hidden = !open;
  $('options').setAttribute('aria-expanded', String(open));
}
function showAll(scope) {
  $('scope').value = scope;
  $('kind').value = '3';
  $('unit').value = '0';
  $('type').value = '0';
  persistSettings();
  start();
  openOptions(false);
  document.querySelector('.deck').scrollIntoView();
}
$('options').onclick = () => openOptions($('filters').hidden);
$('apply').onclick = () => openOptions(false);
$('change').onclick = () => {
  openOptions(true);
  $('unit').focus();
};
$('star').onclick = () => {
  const s = { ...stats(current), star: !stats(current).star };
  db.scores[key(current)] = s;
  star();
  save();
  list();
  updateStats();
  toast(s.star ? '已加入收藏夹' : '已取消收藏');
};
$('quick-filters').onclick = (e) => {
  const b = e.target.closest('[data-scope]');
  if (b) showAll(b.dataset.scope);
};
$('show').onclick = reveal;
$('say').onclick = voice;
$('word').onclick = () => {
  if (!mode) reveal();
};
$('find').oninput = list;
$('word-list').ontoggle = list;
$('more').onclick = () => start(false, true);
$('mix').onclick = () => {
  start(true);
  toast('本轮词卡已打乱');
};
for (const id of ['unit', 'kind', 'scope', 'type', 'limit'])
  $(id).onchange = () => {
    persistSettings();
    start();
  };
document.querySelectorAll('[data-mode]').forEach(
  (btn) =>
    (btn.onclick = () => {
      mode = +btn.dataset.mode;
      document
        .querySelectorAll('[data-mode]')
        .forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
      persistSettings();
      draw();
      if (mode && current) $('spell').focus({ preventScroll: true });
    }),
);
['bad', 'mid', 'good'].forEach((id, i) => ($(id).onclick = () => grade(i)));
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || $('records').open) return;
  if (e.target === $('spell') && e.key === 'Enter') {
    e.preventDefault();
    reveal();
    return;
  }
  if (['INPUT', 'SELECT', 'SUMMARY', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.code === 'Space' && !e.target.closest('button,a')) {
    e.preventDefault();
    reveal();
  }
  if (['1', '2', '3'].includes(e.key)) grade(+e.key - 1);
});
$('load').onclick = () => $('file').click();
$('file').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const added = {};
  try {
    for (const line of (await f.text()).split(/\r?\n/)) {
      const [u, w, z, p = ''] = line.trim().split('\t');
      if (/^[1-6]$/.test(u) && w && z) {
        const c = [+u, w, z, p, '自行导入'];
        added[key(c)] = c;
      }
    }
    const n = Object.keys(added).length;
    if (!n) return toast('未找到词条，请核对文件格式。');
    if (!confirm('将导入 ' + n + ' 张词卡。同单元同名的自建词条会更新，继续吗？')) return;
    db.added = { ...db.added, ...added };
    save();
    showAll('all');
    toast('已导入 ' + n + ' 张词卡。');
  } catch {
    toast('无法读取文件，请使用 UTF-8 编码的词表。');
  } finally {
    e.target.value = '';
  }
};
$('save').onclick = () =>
  download(
    '拾词.tsv',
    '\ufeff' +
      pool()
        .map((c) => c.join('\t'))
        .join('\n'),
    'text/tab-separated-values;charset=utf-8',
  );
$('backup').onclick = () =>
  download('shici-backup.json', JSON.stringify({ format: 'shi4', scores: db.scores, added: db.added }));
$('import').onclick = () => $('importProgress').click();
$('importProgress').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const v = JSON.parse(await f.text());
    if (v.format !== 'shi4' || !validWordDB(v)) throw Error();
    if (!confirm('导入这份进度？相同词条将使用备份记录。')) return;
    db.scores = { ...db.scores, ...v.scores };
    db.added = { ...db.added, ...v.added };
    save();
    start();
    toast('词卡进度已导入');
  } catch {
    toast('请选择拾词导出的词卡进度文件。');
  } finally {
    e.target.value = '';
  }
};
start();
