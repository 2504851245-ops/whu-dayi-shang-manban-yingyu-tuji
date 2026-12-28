import { $, main, icon, esc, thumb, qs, updateQuery } from './common.js';
import {
  unitNames,
  ranges,
  translations,
  coreUnits,
  international,
  audioUnits,
  scores,
} from '../data/course.js';
import { audioSummary } from './library.js';

const links = (url, label) =>
  '<a class="link" href="' + url + '">' + label + icon('chevron-right', 16) + '</a>';
const broad = [
  {
    id: 'exam',
    group: '考试',
    cls: 'listen',
    icon: 'file-text',
    tag: '先读',
    title: '2026级期末考试说明',
    format: 'Word',
    date: '9 月 20 日',
    desc: '考试范围、听力与阅读各 35 分、翻译与写作各 15 分，以及三类题型样例。',
    html:
      ranges.map(([a, b]) => '<p><b>' + a + '</b>　' + b + '</p>').join('') +
      '<p>文件还附有选词填空、信息匹配和段落翻译样例。样例主题不改变文件列出的单元范围。</p>' +
      links('./study.html?part=exam', '查分值与答题要求'),
  },
  {
    id: 'translation',
    group: '翻译',
    cls: 'translate',
    icon: 'languages',
    tag: '先练',
    title: '2026级单元补充翻译及答案',
    format: 'Word',
    date: '12 月 12 日',
    desc: '5 段中文和配套英文参考译文。与 9 月修订版的中文逐段相同，练一遍即可。',
    html:
      '<p>先遮住英文独立翻译，标出没写出的搭配，再回到老师的答案版核对。以下入口是本站原创仿译句。</p>' +
      '<div class="resource-links">' +
      coreUnits
        .map((n) => links('./study.html?part=translate&u=' + n, 'U' + n + '　' + translations[n].title))
        .join('') +
      '</div>',
  },
  {
    id: 'practice',
    group: '翻译',
    cls: 'translate',
    icon: 'notebook-pen',
    tag: '自测',
    title: '2026级单元补充翻译材料（修订版）',
    format: 'Word',
    date: '9 月 20 日',
    desc: '不含英语答案的练习版，适合用来检验能否独立译出五个主题。',
    html:
      '<p>对应 U1 财商、U2 阅读、U3 传统服饰、U4 新质生产力与机器人、U6 一带一路。没有单独的第六篇材料。</p><p>补充翻译只是范围的一部分，还需复习主课文、拓展阅读和课后翻译。</p>' +
      links('./study.html?part=translate', '进入翻译自测'),
  },
  {
    id: 'international',
    group: '阅读',
    cls: 'read',
    icon: 'book-open',
    tag: '对照用',
    title: '《国际传播大学英语教程》上册参考答案及选文来源',
    format: 'PDF，7 页',
    date: '12 月 13 日',
    desc: '8 个单元、16 篇选文。包含练习答案、参考译文和选文出处，没有整本教材原文。',
    html:
      '<p>按题型查判断、选择、词汇填空、配对和排序等练习答案。下表给出教师 PDF 页码和每篇的主题概括，点击可练习复述。</p><div class="source-grid">' +
      international
        .map(
          ([t, p, a, b], i) =>
            '<a href="./study.html?part=read&book=intl&u=' +
            (i + 1) +
            '"><b>U' +
            (i + 1) +
            '</b><span>' +
            a[0] +
            '<br>' +
            b[0] +
            '</span><small>第 ' +
            p +
            ' 页</small>' +
            icon('chevron-right', 16) +
            '</a>',
        )
        .join('') +
      '</div>',
  },
  ...[1, 2, 3, 4, 6].map((n) => {
    const a = audioUnits[n];
    return {
      id: 'listening-' + n,
      group: '听力',
      cls: 'listen',
      icon: 'headphones',
      tag: '查原文',
      title: '视听说 4 教师用书　U' + n + ' ' + unitNames[n],
      format: 'PDF，' + a.pages + ' 页',
      date: '11 月 4 日',
      desc: a.clips.map(([p, t]) => t).join('、') + '。',
      html: '<p><b>原文件</b>　新标准三版视听说_B4U' + n + '教师用书.pdf</p>' + audioSummary(n, true),
    };
  }),
  {
    id: 'outline',
    group: '课程',
    cls: 'write',
    icon: 'notebook-text',
    tag: '查总评',
    title: '2026级教学大纲',
    format: 'Word',
    date: '9 月 20 日',
    desc: '课程目标、教材、教学时数与成绩构成。期末占总评 50%，线上学习占 10%。',
    html:
      '<p>《大学交际英语 3》是非英语专业一年级提高级别必修课，3 学分、48 学时。大纲同时列出中英文课程简介和各单元学时。</p><div class="source-grid">' +
      scores.map(([a, b]) => '<div class="between">' + a + '<b>' + b + '%</b></div>').join('') +
      '</div>',
  },
  {
    id: 'calendar',
    group: '课程',
    cls: 'write',
    icon: 'calendar-days',
    tag: '查安排',
    title: '2026级教学日历（2026-2027 学年第 1 学期）',
    format: 'Word',
    date: '9 月 20 日',
    desc: '周次、授课内容、课堂活动和考试周安排。期末为闭卷考试。',
    html: '<p>周表列出第 16 周口语测试、第 17 周答疑。页首将答疑与口试合列在第 17 周，实际安排以任课教师通知为准。</p><p>第 18 周为 2027 年 1 月 3 日至 9 日，日历没有给出每个班的具体场次。请以个人考表为准。</p>',
  },
];
const groups = ['全部', '考试', '听力', '阅读', '翻译', '课程'];
let active = groups.includes(qs.get('type')) ? qs.get('type') : '全部';
main.innerHTML =
  '<header class="page-title"><div><h1>补充资料</h1><p>按 U 校园「大学交际英语 3」的 11 份文件整理。点击标题查看内容与复习入口。</p></div></header>' +
  '<div class="two-col resource-layout"><section class="panel source-list"><div class="search">' +
  icon('search', 19) +
  '<input type="search" id="search" aria-label="搜索补充资料" placeholder="查主题、文件名或单元，如 机器人、U3、汉服"></div>' +
  '<nav id="categories" aria-label="资料分类">' +
  groups.map((k) => '<button data-group="' + k + '">' + k + '</button>').join('') +
  '</nav><details class="mobile-extra"><summary>原件位置与视听说 U5</summary><p>登录 U 校园，进入《大学交际英语 3》的“补充资源”按标题查找。本站提供摘要与页码。视听说 U5 没有教师用书，仍在范围内。</p>' +
  links('./study.html?part=listen&u=5', '进入 U5 练习') +
  '</details><div class="between"><b id="found" aria-live="polite"></b><button class="link" id="open-all">全部展开</button></div><div id="library"></div></section>' +
  '<aside class="stack"><section class="handbook"><div class="booklet" aria-hidden="true"><div class="sheet"><span>大学交际英语 3</span><strong>期末复习<br>速查表</strong><i></i></div></div><h2>六页期末速查表</h2><p>备考范围、翻译表达、听力页码和阅读主题，适合保存到手机。</p><div class="actions"><a href="./review.pdf" class="btn primary compact">' +
  icon('file-text', 17) +
  '阅读 PDF</a><a href="./review.pdf" class="link" download="大学交际英语3-期末速查.pdf">' +
  icon('download', 16) +
  '下载</a></div></section>' +
  '<section class="panel guidebook"><h2>原件在哪里</h2><p>登录 U 校园，进入《大学交际英语 3》课程的“补充资源”，按标题查找。此处仅整理要点和页码，课程原件、教师答案与音频留在原平台。</p><p>教师用书含听力原文、语言提示和练习答案。未另附整套 Unit test 答案。</p></section>' +
  '<section class="panel guidebook"><h2>别漏掉视听说 U5</h2><p>健康主题仍在考试范围内。回到课内的 Listening across cultures 和 Extended listening 练习。</p>' +
  links('./study.html?part=listen&u=5', '进入 U5 练习') +
  '</section></aside></div>';
const items = [];
for (const r of broad) {
  const element = document.createElement('details');
  element.className = 'resource ' + r.cls;
  element.id = r.id;
  element.innerHTML =
    '<summary>' +
    thumb(r.icon, r.cls) +
    '<div><div class="source-meta"><span>' +
    r.tag +
    '</span><small>' +
    r.format +
    '</small><small>' +
    r.date +
    '</small></div><h3>' +
    esc(r.title) +
    '</h3><p>' +
    esc(r.desc) +
    '</p></div></summary><div class="material">' +
    r.html +
    '</div>';
  $('library').append(element);
  items.push({
    group: r.group,
    element,
    text: (element.textContent + ' ' + r.group).toLowerCase().replace(/\s/g, ''),
  });
  element.addEventListener('toggle', label);
}
$('library').insertAdjacentHTML(
  'beforeend',
  '<div class="empty" id="noresult" hidden><p>没有找到匹配资料。试试更短的关键词。</p><button id="clear" class="btn soft compact">清除筛选</button></div>',
);
function label() {
  const shown = items.filter((x) => !x.element.hidden);
  $('open-all').hidden = !shown.length;
  $('open-all').textContent = shown.every((x) => x.element.open) ? '全部收起' : '全部展开';
}
function render() {
  const search = $('search').value.toLowerCase().replace(/\s/g, '');
  let found = 0;
  for (const item of items) {
    const show = (item.group === active || active === '全部') && item.text.includes(search);
    item.element.hidden = !show;
    if (show) found++;
  }
  $('found').textContent = found + ' 份资料';
  $('noresult').hidden = found > 0;
  document
    .querySelectorAll('[data-group]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === active)));
  label();
}
$('open-all').onclick = () => {
  const shouldOpen = $('open-all').textContent === '全部展开';
  items.forEach((x) => {
    if (!x.element.hidden) x.element.open = shouldOpen;
  });
  label();
};
function setGroup(g) {
  active = g;
  updateQuery({ type: active === '全部' ? null : active });
  render();
}
$('clear').onclick = () => {
  $('search').value = '';
  setGroup('全部');
};
$('search').oninput = render;
document.querySelectorAll('[data-group]').forEach((b) => (b.onclick = () => setGroup(b.dataset.group)));
function gotoResource() {
  const target = items.find((x) => '#' + x.element.id === location.hash);
  if (!target) return;
  if (target.element.hidden) {
    $('search').value = '';
    setGroup('全部');
  }
  target.element.open = true;
  requestAnimationFrame(() => target.element.scrollIntoView());
}
render();
gotoResource();
window.addEventListener('hashchange', gotoResource);
