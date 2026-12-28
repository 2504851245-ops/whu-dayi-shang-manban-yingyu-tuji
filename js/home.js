import {
  $,
  main,
  icon,
  thumb,
  qs,
  get,
  saveField,
  set,
  checkedTotal,
  planDone,
  planProgress,
  toast,
  updateQuery,
} from './common.js';
import { parts, plans, names, duration, stepUrl, budgets } from '../data/plans.js';

let active = [qs.get('plan'), get('plan').active, '90'].find((p) => budgets.includes(p));
const scoreBox = Object.entries(parts)
  .filter(([, v]) => v.score)
  .map(
    ([k, v]) =>
      '<a href="./study.html?part=' +
      k +
      '" class="' +
      k +
      '"><i></i>' +
      v.name +
      '<b>' +
      v.score +
      ' <span>分</span></b></a>',
  )
  .join('');
main.innerHTML =
  '<section class="campus">' +
  '<div class="hero-copy"><div class="course">' +
  icon('graduation-cap', 19) +
  '大学交际英语 3<span></span><i>2026 级上学期</i></div>' +
  '<h1>武汉大学大一上<span>慢班英语突击</span></h1>' +
  '<p id="hero-text"></p><div class="actions"><a href="./study.html" id="start" class="btn primary"></a><a href="./study.html?part=exam" class="btn syllabus">' +
  icon('file-text', 18) +
  '考试范围</a></div></div></section>' +
  '<div class="two-col dashboard"><section class="panel route" id="route">' +
  '<div class="section-head"><h2>复习路线</h2><div class="seg" role="group" aria-label="可用复习时间">' +
  budgets.map((p) => '<button type="button" data-plan="' + p + '">' + names[p] + '</button>').join('') +
  '</div></div>' +
  '<div class="progress-label"><span id="route-status" aria-live="polite"></span><button id="restart">' +
  icon('rotate-ccw', 14) +
  '重置本轮</button></div><progress id="steps-progress" aria-label="本轮复习进度"></progress>' +
  '<ol id="step-list"></ol><div class="route-tip">' +
  icon('lightbulb', 17) +
  '<span id="tip"></span></div></section>' +
  '<aside class="stack"><section class="panel scores"><div class="between"><h2>试卷分值</h2><a href="./study.html?part=exam" class="link">查看题型' +
  icon('chevron-right', 16) +
  '</a></div>' +
  '<div class="scores-inner"><div class="donut" aria-hidden="true"><div><strong>100</strong><small>卷面总分</small></div></div><div class="score-links">' +
  scoreBox +
  '</div></div>' +
  '<p class="scope-note"><b>综合教程跳过 U5</b>，视听说和国际传播均考全册。</p></section>' +
  '<section class="panel fast"><h2>常用入口</h2><div id="shortcuts"></div></section></aside></div>';
function shortcut(url, ic, cls, title, detail) {
  return (
    '<a class="shortcut" href="' +
    url +
    '">' +
    thumb(ic, cls) +
    '<div><b>' +
    title +
    '</b><small>' +
    detail +
    '</small></div>' +
    icon('chevron-right', 17) +
    '</a>'
  );
}
function quick() {
  const scores = Object.values(get('words').scores || {}),
    seen = scores.filter((x) => x.seen).length;
  const taskCount = checkedTotal(get('tasks'));
  $('shortcuts').innerHTML =
    shortcut(
      './words.html',
      'layers',
      'listen',
      '拾词练习',
      seen ? '本机已练 ' + seen + ' 张' : '660 张词卡',
    ) +
    shortcut(
      './guide.html',
      'list-checks',
      'read',
      '任务清单',
      taskCount ? '本机已复习 ' + taskCount + ' / 586 项' : '586 项任务及优先级',
    ) +
    shortcut('./resources.html', 'folder-open', 'translate', '补充资料', '11 份资料与听力页码') +
    shortcut('./review.pdf', 'file-down', 'write', '期末速查表', '6 页 PDF，可保存到手机');
}
function render() {
  const steps = plans[active],
    done = planProgress(active),
    count = done.filter(Boolean).length;
  const remaining = steps.reduce((m, step, i) => m + (done[i] ? 0 : step[1]), 0);
  document
    .querySelectorAll('[data-plan]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plan === active)));
  const next = done.indexOf(false);
  $('steps-progress').max = steps.length;
  $('steps-progress').value = count;
  $('route-status').innerHTML =
    '<b>已完成 ' +
    count +
    ' / ' +
    steps.length +
    ' 步</b>' +
    (next >= 0 ? '<span>剩余约 ' + duration(remaining) + '</span>' : '<span>本轮已完成</span>');
  $('restart').hidden = !count;
  const hasWrong = Object.values(get('words').scores || {}).some((s) => s.wrong);
  $('hero-text').textContent =
    next < 0
      ? hasWrong
        ? '这轮复习已完成。趁记忆清晰，回看一下错词。'
        : '这轮复习已完成。再看一遍重点，查漏补缺。'
      : count
        ? '接着上次，从“' + steps[next][2] + '”继续。'
        : active === '720'
          ? '分六步复习三本教材，按自己的节奏分天完成。'
          : active === '30'
            ? '半小时，听一篇短文、译一句话，再练阅读和词汇。'
            : '用 90 分钟串起听力、翻译、阅读和写作。';
  $('start').innerHTML =
    icon(next < 0 ? (hasWrong ? 'layers' : 'file-text') : 'play', 17) +
    (next < 0 ? (hasWrong ? '复习错词' : '查看速查表') : count ? '继续复习' : '开始复习');
  $('start').href =
    next < 0
      ? hasWrong
        ? './words.html?scope=wrong&u=0&kind=3&type=0'
        : './review.pdf'
      : stepUrl(active, next);
  $('tip').textContent =
    active === '720'
      ? '12 小时是一轮复习的建议用时，可以分几天完成。'
      : '时间可以按薄弱项调整。切换时长会保留各自的进度。';
  $('step-list').innerHTML = steps
    .map(
      ([k, min, title, action], i) =>
        '<li class="step ' +
        k +
        (done[i] ? ' complete' : '') +
        '">' +
        '<label class="step-check" title="' +
        (done[i] ? '取消完成' : '标记完成') +
        '"><input type="checkbox" data-i="' +
        i +
        '" aria-label="完成第 ' +
        (i + 1) +
        ' 步，' +
        title +
        '" ' +
        (done[i] ? 'checked' : '') +
        '><span>' +
        icon('check', 15) +
        '</span></label>' +
        '<a class="step-link" href="' +
        stepUrl(active, i) +
        '">' +
        thumb(parts[k].icon, k) +
        '<div class="step-copy"><div class="step-title"><h3>' +
        title +
        '</h3><span>' +
        icon('clock-3', 14) +
        duration(min) +
        '</span></div><p>' +
        action +
        '</p></div>' +
        '<span class="step-go"><span>' +
        (done[i] ? '回看' : i === next && count ? '继续' : '去练习') +
        '</span>' +
        icon('chevron-right', 17) +
        '</span></a></li>',
    )
    .join('');
}
document.querySelectorAll('[data-plan]').forEach(
  (b) =>
    (b.onclick = () => {
      active = b.dataset.plan;
      saveField('plan', 'active', active);
      updateQuery({ plan: active });
      render();
    }),
);
$('step-list').onchange = (e) => {
  const i = +e.target.dataset.i;
  if (!Number.isInteger(i)) return;
  planDone(active, i, e.target.checked);
  render();
  document.querySelector('[data-i="' + i + '"]').focus({ preventScroll: true });
  if (planProgress(active).every(Boolean)) toast('这轮复习已完成。');
};
$('restart').onclick = () => {
  if (!confirm('清除“' + names[active] + '”的步骤勾选？词卡、练习和任务记录都会保留。')) return;
  const db = get('plan');
  plans[active].forEach((_, i) => delete db[active + '-' + i]);
  set('plan', db);
  render();
};
function refresh() {
  render();
  quick();
}
if (get('plan').active !== active) saveField('plan', 'active', active);
refresh();
if (location.hash === '#route') requestAnimationFrame(() => $('route').scrollIntoView());
window.addEventListener('pageshow', (e) => {
  if (e.persisted) refresh();
});
window.addEventListener('storage', refresh);
