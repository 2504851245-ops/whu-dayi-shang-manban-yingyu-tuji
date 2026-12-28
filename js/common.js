import { icons } from './icons.js';
import { plans, names, stepUrl, duration } from '../data/plans.js';

export const $ = (id) => document.getElementById(id);
export const main = $('main');
export const qs = new URLSearchParams(location.search);
export const project = 'https://github.com/2504851245-ops/whu-dayi-shang-manban-yingyu-tuji';
const standalone = document.documentElement.hasAttribute('data-standalone');
// 单文件版用同一份 HTML 的查询参数切换页面，链接可以随文件一起改名或移动。
function pageUrl(href) {
  if (!standalone || !href.startsWith('./')) return href;
  const url = new URL(href, location.href);
  const page = url.pathname.split('/').pop() || 'index.html';
  if (!page.endsWith('.html')) return href;
  url.searchParams.set('view', page === 'index.html' ? 'home' : page.slice(0, -5));
  return '?' + url.searchParams + url.hash;
}
export const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export function icon(name, size = 20) {
  return (
    '<svg class="icon" aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
    (icons[name] || '') +
    '</svg>'
  );
}
export function thumb(name, type = '') {
  return '<span class="thumb ' + type + '">' + icon(name, 24) + '</span>';
}
export function options(items, selected) {
  return items
    .map(
      ([v, t]) =>
        '<option value="' +
        esc(v) +
        '"' +
        (String(v) === String(selected) ? ' selected' : '') +
        '>' +
        esc(t) +
        '</option>',
    )
    .join('');
}
export function updateQuery(params) {
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === '') qs.delete(k);
    else qs.set(k, v);
  }
  if (location.protocol !== 'file:') {
    history.replaceState(null, '', location.pathname + (qs.size ? '?' + qs : '') + location.hash);
  }
}
let timeout;
export function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  clearTimeout(timeout);
  timeout = setTimeout(() => $('toast').classList.remove('visible'), 3300);
}
export const keys = {
  words: 'whuWords4_v1',
  tasks: 'shici-tasks-v1',
  study: 'luojia-study-v1',
  plan: 'luojia-plan-v1',
};
const memory = new Map();
let available = true;
try {
  localStorage.setItem('luojia-storage-test', '1');
  localStorage.removeItem('luojia-storage-test');
} catch {
  available = false;
}
export function get(store, fallback = {}) {
  if (memory.has(store)) return memory.get(store);
  try {
    const obj = JSON.parse(localStorage.getItem(keys[store]));
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : fallback;
  } catch {
    return fallback;
  }
}
export function set(store, value) {
  try {
    if (!available) throw Error();
    localStorage.setItem(keys[store], JSON.stringify(value));
    memory.delete(store);
  } catch {
    available = false;
    memory.set(store, value);
    if ($('storage')) $('storage').textContent = '本次临时保存，请及时导出';
    toast('当前浏览器无法保存。请在关闭页面前导出进度。');
  }
}
export function saveField(store, key, value) {
  set(store, { ...get(store), [key]: value });
}
export function download(name, content, type = 'application/json') {
  const blob = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = blob;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blob), 15000);
}
export function checkedTotal(map, keyPrefix = '') {
  return Object.keys(map).filter((k) => k.startsWith(keyPrefix) && map[k] === true).length;
}
export function planProgress(p) {
  return plans[p].map((_, i) => Boolean(get('plan')[p + '-' + i]));
}
export function planDone(p, i, checked) {
  saveField('plan', p + '-' + i, checked);
}
export function currentStep(part) {
  const p = qs.get('plan'),
    i = Number(qs.get('step')) - 1;
  if (!Object.hasOwn(plans, p) || !Number.isInteger(i) || !plans[p][i] || plans[p][i][0] !== part)
    return null;
  return { p, i, step: plans[p][i] };
}
export function planBanner(part) {
  const s = currentStep(part);
  if (!s) return '';
  const { p, i, step } = s;
  return (
    '<div class="plan-banner"><div><a href="./?plan=' +
    p +
    '#route">' +
    icon('chevron-left', 17) +
    names[p] +
    '计划</a><span>第 ' +
    (i + 1) +
    ' / ' +
    plans[p].length +
    ' 步</span></div><b>' +
    step[2] +
    '<small>' +
    duration(step[1]) +
    '</small></b><span>' +
    step[3] +
    '</span><button class="btn primary compact" id="step-finish">完成并继续</button></div>'
  );
}
export function wireStep(part) {
  const s = currentStep(part);
  if (!s || !$('step-finish')) return;
  const { p, i } = s;
  if (get('plan').active !== p) saveField('plan', 'active', p);
  const following = () => planProgress(p).findIndex((done, index) => !done && index > i);
  function finish() {
    planDone(p, i, true);
    const next = following();
    location.href = pageUrl(next < 0 ? './?plan=' + p + '#route' : stepUrl(p, next));
  }
  const next = following();
  const top = $('step-finish');
  top.innerHTML =
    (planProgress(p)[i] ? '已完成，' : '完成并') + (next < 0 ? '返回计划' : '继续') + icon('arrow-right', 16);
  top.onclick = finish;
  $('step-end')?.remove();
  main.insertAdjacentHTML(
    'beforeend',
    '<div class="step-end" id="step-end"><div><a class="link" href="./?plan=' +
      p +
      '#route">' +
      icon('chevron-left', 16) +
      names[p] +
      '计划</a><span>' +
      (next < 0 ? '回到复习路线查看进度' : '下一步　' + plans[p][next][2]) +
      '</span></div><button class="btn primary compact" id="finish-bottom">' +
      top.innerHTML +
      '</button></div>',
  );
  $('finish-bottom').onclick = finish;
}
export function validWordDB(obj) {
  const plain = (x) => x && typeof x === 'object' && !Array.isArray(x);
  return (
    plain(obj) &&
    plain(obj.scores) &&
    plain(obj.added) &&
    Object.entries(obj.scores).every(
      ([k, s]) =>
        /^[1-6]_/.test(k) &&
        plain(s) &&
        ['seen', 'star', 'wrong'].every((f) => s[f] === undefined || typeof s[f] === 'boolean') &&
        ['level', 'due'].every((f) => s[f] === undefined || Number.isFinite(s[f])),
    ) &&
    Object.entries(obj.added).every(
      ([k, c]) =>
        Array.isArray(c) &&
        c.length >= 5 &&
        /^[1-6]$/.test(c[0]) &&
        c.slice(1, 5).every((v) => typeof v === 'string') &&
        k === c[0] + '_' + c[1].toLowerCase() + '_' + c[4],
    )
  );
}
function backupAll() {
  const stores = {};
  for (const k of Object.keys(keys)) stores[k] = get(k, k === 'words' ? { scores: {}, added: {} } : {});
  download('珞珈英语-复习进度.json', JSON.stringify({ format: 'luojia-study-1', stores }));
}
async function importAll(e) {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const file = JSON.parse(await f.text());
    const old = file.format === 'shi4';
    const data = old ? { words: file } : file.stores;
    if ((!old && file.format !== 'luojia-study-1') || !data || !validWordDB(data.words)) throw Error();
    for (const k of ['tasks', 'study', 'plan']) {
      if (old) break;
      if (
        !data[k] ||
        typeof data[k] !== 'object' ||
        Array.isArray(data[k]) ||
        !Object.entries(data[k]).every(
          ([id, val]) =>
            /^[a-zA-Z0-9._:-]+$/.test(id) && ['string', 'number', 'boolean'].includes(typeof val),
        )
      )
        throw Error();
    }
    if (
      !confirm(
        (old ? '将导入旧版拾词记录。' : '将合并复习步骤、任务、词卡和练习草稿。') +
          '相同项目采用备份里的记录，继续吗？',
      )
    )
      return;
    if (!available) {
      $('import-info').textContent = '本机存储不可用，无法导入。';
      return;
    }
    const db = get('words');
    set('words', {
      scores: { ...db.scores, ...data.words.scores },
      added: { ...db.added, ...data.words.added },
    });
    if (!old) for (const k of ['tasks', 'study', 'plan']) set(k, { ...get(k), ...data[k] });
    if (available) location.reload();
  } catch {
    $('import-info').textContent = '文件无法识别，请选择本站导出的进度 JSON。';
  } finally {
    e.target.value = '';
  }
}
const routes = [
  ['home', './', '复习计划', 'map'],
  ['study', './study.html', '考点练习', 'book-open'],
  ['words', './words.html', '背单词', 'layers'],
  ['guide', './guide.html', '任务清单', 'list-checks'],
  ['resources', './resources.html', '补充资料', 'folder-open'],
];
async function enableOffline() {
  const output = $('status');
  output.textContent = '正在准备离线资料';
  try {
    const registration = await navigator.serviceWorker.register('./sw.js');
    const worker = registration.installing || registration.waiting || registration.active;
    if (!worker) throw Error();
    const update = () => {
      if (worker.state === 'activated') output.textContent = '离线已就绪';
      else if (worker.state === 'redundant') failure();
    };
    worker.addEventListener('statechange', update);
    update();
  } catch {
    failure();
  }
  function failure() {
    output.innerHTML = '离线资料未备齐　<button type="button" class="link">重试</button>';
    output.querySelector('button').onclick = enableOffline;
  }
}
function renderShell() {
  const key = document.body.dataset.view;
  const header = $('site-header');
  const nav = routes
    .map(
      ([id, url, text, ico]) =>
        '<a href="' +
        url +
        '" ' +
        (id === key ? 'aria-current="page"' : '') +
        '>' +
        icon(ico, 21) +
        '<span>' +
        text +
        '</span></a>',
    )
    .join('');
  header.innerHTML =
    '<div class="wrap topbar"><a class="brand" aria-label="珞珈英语，返回复习计划" href="./"><img src="./assets/mark.svg" alt="" width="37" height="37">珞珈英语</a><nav class="tabs" aria-label="主导航">' +
    nav +
    '</nav><div class="tools"><button id="manage">' +
    icon('monitor-smartphone', 18) +
    '本机进度</button><a class="project" target="_blank" rel="noopener" aria-label="打开 GitHub 项目" href="' +
    project +
    '">GitHub' +
    icon('arrow-up-right', 16) +
    '</a></div></div>';
  $('site-footer').innerHTML =
    '<div class="wrap foot"><span>武汉大学大一上慢班英语突击</span><span id="storage">' +
    (available ? '记录保存在本机浏览器' : '本次临时保存，请及时导出') +
    '</span><span id="status">正在准备离线资料</span><a target="_blank" rel="noopener" href="' +
    project +
    '">GitHub ' +
    icon('external-link', 13) +
    '</a></div>';
  $('manage').onclick = showRecords;
  const m = $('records');
  m.addEventListener('click', (e) => {
    if (e.target === m) m.close();
  });
  if (standalone) {
    $('status').textContent = '单文件离线版';
    document.addEventListener(
      'click',
      (event) => {
        const link = event.target.closest('a[href^="./"]');
        if (link) link.href = pageUrl(link.getAttribute('href'));
      },
      true,
    );
  } else if ('serviceWorker' in navigator) {
    enableOffline();
  } else $('status').textContent = '当前浏览器仅支持在线使用';
}
function showRecords() {
  const m = $('records'),
    p = get('plan').active;
  const n = Object.hasOwn(plans, p) ? p : '90';
  const w = get('words', { scores: {} }).scores || {};
  m.innerHTML =
    '<div class="modal-body"><button id="close" class="icon-btn" aria-label="关闭">' +
    icon('x') +
    '</button><h2 id="records-title">本机进度</h2><p>复习记录和草稿只保存在当前浏览器。换手机或清除网站数据前，请先导出备份。</p><div class="record-stats">' +
    [
      [names[n] + '计划', planProgress(n).filter(Boolean).length + ' / ' + plans[n].length],
      ['任务清单', checkedTotal(get('tasks')) + ' / 586'],
      ['练过的词卡', Object.values(w).filter((x) => x.seen).length + ' 张'],
    ]
      .map(([t, v]) => '<div><span>' + t + '</span><b>' + v + '</b></div>')
      .join('') +
    '</div><div class="actions"><button id="all-save" class="btn primary">' +
    icon('download', 17) +
    '导出全部进度</button><button id="all-load" class="btn quiet">' +
    icon('upload', 17) +
    '导入备份</button><input type="file" id="all-file" accept=".json,application/json" hidden></div><p role="status" id="import-info"></p><h3>在 iPhone 上使用</h3><p>用 Safari 打开本站，等页脚显示“离线已就绪”，再从分享菜单添加到主屏幕。不同浏览器或主屏幕应用的记录可能独立，换入口可手动导入备份。</p><div class="share-web"><img src="./assets/qr.png" width="116" height="116" alt="本站首页二维码"><p>扫码打开同一个网站。<br>二维码不含你的学习记录。</p></div></div>';
  if (!standalone) {
    m.querySelector('.modal-body').insertAdjacentHTML(
      'beforeend',
      '<div class="actions extras"><a class="link" href="./share.jpg" download="珞珈英语-复习路线与二维码.jpg">' +
        icon('download', 16) +
        '保存转发图</a><a class="link" href="./offline.html" download="珞珈英语-离线版.html">' +
        icon('download', 16) +
        '下载电脑离线版</a></div>',
    );
  }
  $('close').onclick = () => m.close();
  $('all-save').onclick = backupAll;
  $('all-load').onclick = () => $('all-file').click();
  $('all-file').onchange = importAll;
  m.showModal();
}
renderShell();
