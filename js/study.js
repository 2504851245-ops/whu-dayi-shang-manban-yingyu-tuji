import {
  $,
  main,
  icon,
  thumb,
  esc,
  qs,
  options,
  get,
  saveField,
  toast,
  planBanner,
  wireStep,
  currentStep,
  updateQuery,
  download,
} from './common.js';
import { parts, plans } from '../data/plans.js';
import { units } from '../data/units.js';
import {
  coreUnits,
  unitNames,
  readingSections,
  readingLabels,
  coreTitles,
  examFacts,
  ranges,
  scores,
  audioUnits,
  international,
  translations,
  essays,
} from '../data/course.js';
import { audioSummary, unitOptions, checkRow, bindChecks } from './library.js';
import { speak, stopSpeech } from './speech.js';
import { drills } from '../data/drills.js';

const sections = ['exam', 'listen', 'read', 'translate', 'write'];
const ids = [1, 2, 3, 4, 5, 6];
const part = sections.includes(qs.get('part')) ? qs.get('part') : 'exam';
const outlineOnly = currentStep('write')?.p === '90' && part === 'write';
let book = (currentStep('read')?.step[4] || qs.get('book')) === 'intl' ? 'intl' : 'core',
  unit;
let ticker;
const record = (k, v) => saveField('study', k, v);
const stored = (k, fb = '') => get('study')[k] ?? fb;
const title = (k) => (k === 'exam' ? '考试说明' : parts[k].name);
const nav =
  '<nav class="study-nav" aria-label="练习类型">' +
  sections
    .map(
      (k) =>
        '<a ' +
        (k === part ? 'aria-current="page"' : '') +
        ' href="./study.html?part=' +
        k +
        '">' +
        icon(k === 'exam' ? 'file-text' : parts[k].icon, 19) +
        title(k) +
        '</a>',
    )
    .join('') +
  '</nav>';
function note(key, label, hint, rows = 3) {
  return (
    '<label class="draft" for="answer"><span>' +
    label +
    '<small id="saved">本机草稿</small></span></label><textarea rows="' +
    rows +
    '" id="answer" placeholder="' +
    esc(hint) +
    '">' +
    esc(stored(key)) +
    '</textarea>'
  );
}
function autosave(key, callback = () => {}) {
  $('answer').oninput = (e) => {
    record(key, e.target.value);
    $('saved').textContent = '已在本机更新';
    callback();
  };
  callback();
}
function render() {
  clearInterval(ticker);
  stopSpeech();
  main.innerHTML =
    '<section class="study-head"><h1>考点练习</h1>' +
    nav +
    '</section>' +
    planBanner(part) +
    '<div id="lesson"></div>';
  wireStep(part);
  if (part === 'exam') return exam();
  if (part === 'read') return reading();
  const seq = part === 'listen' ? ids : coreUnits;
  const last = Number(stored('last-' + part));
  const shortFirst =
    part === 'listen' && ['30', '90'].includes(currentStep('listen')?.p) && drills[last]?.type !== '短文';
  unit = [Number(qs.get('u')), shortFirst ? 1 : last, 1].find((n) => seq.includes(n));
  const tag = title(part);
  const intro = {
    listen: '先听一遍再选择，订正时对照英文原稿。',
    translate: '从一句话开始，练完后回教材翻译完整段落。',
    write: outlineOnly
      ? '本步用 10 分钟列提纲。考试时需在 30 分钟内写至少 120 词。'
      : '练习题由本站拟写。按提纲写至少 120 词，限时 30 分钟。',
  }[part];
  $('lesson').innerHTML =
    '<div class="two-col lesson-layout"><div id="work-area" class="stack"></div><aside class="stack study-aside"><section class="panel choose"><div class="between"><h2>选择单元</h2><span class="badge blue">' +
    tag +
    ' ' +
    parts[part].score +
    ' 分</span></div><div class="unit-list">' +
    seq
      .map(
        (n) =>
          '<button data-unit="' +
          n +
          '" ' +
          (n === unit ? 'aria-pressed="true"' : 'aria-pressed="false"') +
          '><span>U' +
          n +
          '</span>' +
          unitNames[n] +
          icon('chevron-right', 17) +
          '</button>',
      )
      .join('') +
    '</div><p>' +
    intro +
    '</p></section><div id="related" class="panel related"></div></aside></div>';
  const switcher =
    '<label class="mobile-unit"><span>选择单元</span><select id="sel-unit" aria-label="选择单元">' +
    options(unitOptions(seq), unit) +
    '</select></label>';
  $('work-area').insertAdjacentHTML('beforebegin', switcher);
  function change(n) {
    record('last-' + part, n);
    updateQuery({ u: n });
    render();
    $('lesson').scrollIntoView();
  }
  $('sel-unit').onchange = (e) => change(+e.target.value);
  document.querySelectorAll('[data-unit]').forEach((b) => (b.onclick = () => change(+b.dataset.unit)));
  if (part === 'listen') listen();
  if (part === 'translate') translate();
  if (part === 'write') write();
}
function exam() {
  $('lesson').innerHTML =
    '<div class="two-col"><div class="stack">' +
    '<section class="panel exam-grid"><div class="section-head"><h2>期末卷面 100 分</h2><span class="badge blue">闭卷考试</span></div>' +
    examFacts
      .map(([k, n, what, scope], i) => {
        const a = sections[i + 1];
        return (
          '<section class="paper-row ' +
          a +
          '">' +
          thumb(parts[a].icon, a) +
          '<div><div class="between"><h3>' +
          k +
          '<span>' +
          n +
          ' 分</span></h3><a class="link" href="./study.html?part=' +
          a +
          '">去练习' +
          icon('chevron-right', 15) +
          '</a></div><b>' +
          what +
          '</b><p>' +
          scope +
          '</p></div></section>'
        );
      })
      .join('') +
    '</section>' +
    '<section class="panel exam-grid"><h2>各题怎么做</h2><p class="panel-lead">下面是复习建议。考试文件附选词填空、信息匹配和段落翻译样例。</p>' +
    [
      [
        '听力单选',
        '先浏览选项，标出人名、数字和相反态度。注意转折后的最终决定。每篇短文有 3 至 4 题，每题 2 分。',
      ],
      ['选词填空', '先判词性，再看时态和搭配。10 个空每空 0.5 分，同一个词最多使用一次。'],
      ['信息匹配', '先找专名、时间和数字，再核对同义改写。10 题每题 1 分，同一段可以重复使用。'],
      ['仔细阅读', '两篇共 10 题，每题 2 分。回到相邻句找证据，注意选项是否扩大范围或调换因果。'],
      ['翻译与写作', '先圈出主语、动作和逻辑关系。翻译检查漏译，作文逐条核对提纲并留几分钟检查词数。'],
    ]
      .map(([a, b]) => '<div class="tip-pair"><b>' + a + '</b><p>' + b + '</p></div>')
      .join('') +
    '</section></div>' +
    '<aside class="stack"><section class="panel"><h2>三本教材的范围</h2>' +
    ranges.map(([a, b]) => '<div class="tip-pair"><b>' + a + '</b><p>' + b + '</p></div>').join('') +
    '<a class="link" href="./resources.html">查补充资料和页码' +
    icon('arrow-right', 16) +
    '</a></section>' +
    '<section class="panel grade"><h2>课程总评</h2>' +
    scores.map(([a, b]) => '<div class="between"><span>' + a + '</span><b>' + b + '%</b></div>').join('') +
    '<p class="caption">依据 2026 级《大学交际英语 3》教学大纲与期末考试说明整理。具体考试时间请看个人考表。</p></section>' +
    '<a href="./review.pdf" class="btn quiet">' +
    icon('file-down', 18) +
    '打开 6 页复习速查表</a></aside></div>';
}
function intro(titleText, context) {
  return (
    '<div class="exercise-title"><div class="kicker">U' +
    unit +
    '　' +
    units[unit - 1][0] +
    '</div><h2>' +
    titleText +
    '</h2><p>' +
    context +
    '</p></div>'
  );
}
function related(t, content, links) {
  $('related').innerHTML =
    '<h3>' +
    t +
    '</h3><p>' +
    content +
    '</p>' +
    links
      .map(([href, t]) => '<a class="link" href="' + href + '">' + t + icon('chevron-right', 16) + '</a>')
      .join('');
}
function listen() {
  const d = drills[unit],
    a = audioUnits[unit];
  const wave = Array.from(
    { length: 46 },
    (_, i) => '<i style="height:' + (13 + Math.abs(Math.sin(i * 0.72) * Math.cos(i * 0.17)) * 82) + '%"></i>',
  ).join('');
  $('work-area').innerHTML =
    '<section class="panel exercise">' +
    intro(d.title, '原创' + d.type + '练习，使用设备英语语音朗读。课程原音请在 U 校园播放。') +
    '<div class="wave"><button id="speak" class="btn primary" aria-label="播放练习">' +
    icon('play', 18) +
    '播放</button><div class="bars" aria-hidden="true">' +
    wave +
    '</div><select id="speed" aria-label="朗读速度">' +
    options(
      [
        ['0.8', '0.8 倍'],
        ['1', '1 倍'],
        ['1.2', '1.2 倍'],
        ['1.5', '1.5 倍'],
        ['2', '2 倍'],
      ],
      '1',
    ) +
    '</select></div><div role="status" id="sound-status"></div>' +
    '<h3 class="question" lang="en">' +
    d.question +
    '</h3><div id="answers">' +
    d.choices
      .map(
        (t, i) =>
          '<button data-choice="' +
          i +
          '"><b>' +
          String.fromCharCode(65 + i) +
          '</b><span lang="en">' +
          t +
          '</span></button>',
      )
      .join('') +
    '</div>' +
    '<div id="feedback" aria-live="polite"></div><details id="transcript" class="transcript"><summary>查看自测原文</summary>' +
    d.script
      .map(
        (line, i) =>
          '<p lang="en">' + (d.type === '对话' ? '<b>' + (i % 2 ? 'B' : 'A') + '　</b>' : '') + line + '</p>',
      )
      .join('') +
    '</details></section>' +
    '<section id="scripts" class="panel scripts"><div class="between"><h2>U' +
    unit +
    ' 教材听力索引</h2><span class="badge">' +
    (a.pages ? '教师用书 ' + a.pages + ' 页' : '回 U 校园练') +
    '</span></div>' +
    audioSummary(unit) +
    '</section>';
  related('这一单元听什么', a.skill + '。' + units[unit - 1][4], [
    ['#scripts', '查原文和页码'],
    ['./guide.html?goal=exam&book=L&u=' + unit, '打开听力任务'],
  ]);
  let playing = false;
  const btn = $('speak');
  function stop(message = '') {
    playing = false;
    btn.innerHTML = icon('play', 18) + '播放';
    btn.setAttribute('aria-label', '播放练习');
    $('speed').disabled = false;
    document.querySelector('.wave').classList.remove('playing');
    $('sound-status').textContent = message;
  }
  btn.onclick = () => {
    if (playing) {
      stopSpeech();
      stop();
      return;
    }
    playing = true;
    btn.setAttribute('aria-label', '停止朗读');
    btn.innerHTML = icon('pause', 18) + '停止';
    $('speed').disabled = true;
    $('sound-status').textContent = '正在准备英语语音…';
    speak([...d.script, d.question], {
      rate: Number($('speed').value),
      dialogue: d.type === '对话',
      onStart() {
        document.querySelector('.wave').classList.add('playing');
        $('sound-status').textContent = '正在朗读材料和问题';
      },
      onEnd() {
        stop('播放结束，选出你听到的答案。');
      },
      onError() {
        stop('设备英语语音不可用。可展开下方自测原文继续练习。');
      },
    });
  };
  function answer(i) {
    const hit = i === d.correct;
    document.querySelectorAll('[data-choice]').forEach((b) => {
      const j = +b.dataset.choice;
      b.className = j === d.correct ? 'right' : j === i ? 'miss' : '';
      b.disabled = true;
      b.setAttribute('aria-pressed', String(j === i));
    });
    $('feedback').innerHTML =
      '<div class="explain"><h3>' +
      (hit ? '答对了' : '再听听这句话') +
      ' · ' +
      String.fromCharCode(65 + d.correct) +
      '</h3><blockquote lang="en">' +
      d.evidence +
      '</blockquote><p>' +
      d.why +
      '</p><button class="link" id="retry">' +
      icon('rotate-ccw', 16) +
      '再练一次</button></div>';
    $('retry').onclick = () => {
      record('listen-' + unit, -1);
      record('rate-' + unit, $('speed').value);
      stopSpeech();
      listen();
      $('speak').focus();
    };
  }
  if (stored('rate-' + unit)) $('speed').value = stored('rate-' + unit);
  document.querySelectorAll('[data-choice]').forEach(
    (b) =>
      (b.onclick = () => {
        stopSpeech();
        stop();
        const i = +b.dataset.choice;
        record('listen-' + unit, i);
        answer(i);
      }),
  );
  const last = stored('listen-' + unit, -1);
  if (Number.isInteger(last) && last >= 0 && last < 4) answer(last);
}
function translate() {
  const item = translations[unit],
    k = 'translation-' + unit;
  $('work-area').innerHTML =
    '<section class="panel exercise">' +
    intro(item.title, item.map) +
    '<div class="translate-sentence"><b>原创仿译句</b><p>' +
    item.prompt +
    '</p></div>' +
    note(k, '你的译文', '先写英文，再展开参考表达。', 4) +
    '<details class="reveal"><summary>核对参考译法</summary><p class="english" lang="en">' +
    item.sample +
    '</p><div class="notice">' +
    item.hint +
    '</div></details>' +
    checkRow('done-translation-' + unit, '已独立翻译并订正') +
    '</section>' +
    '<section class="panel terms"><div class="section-head"><h2>关键表达</h2><button class="link" id="cover">' +
    icon('eye-off', 17) +
    '遮住英文</button></div>' +
    item.terms
      .map(
        ([a, b]) =>
          '<div class="term"><span>' +
          a +
          '</span><button aria-label="朗读 ' +
          esc(b) +
          '" data-word="' +
          esc(b) +
          '"><span lang="en">' +
          b +
          '</span>' +
          icon('volume-2', 17) +
          '</button></div>',
      )
      .join('') +
    '</section>';
  autosave(k);
  bindChecks($('work-area'));
  $('cover').onclick = () => {
    const hidden = document.querySelector('.terms').classList.toggle('covered');
    $('cover').innerHTML = icon(hidden ? 'eye' : 'eye-off', 17) + (hidden ? '显示英文' : '遮住英文');
    document.querySelectorAll('[data-word]').forEach((b) => {
      b.disabled = hidden;
      b.setAttribute('aria-label', hidden ? '英文已隐藏' : '朗读 ' + b.dataset.word);
    });
  };
  document.querySelectorAll('[data-word]').forEach(
    (b) =>
      (b.onclick = () =>
        speak([b.dataset.word], {
          onError() {
            toast('暂时无法调用设备英语语音。');
          },
        })),
  );
  related(
    '继续练整段',
    'U 校园的 9 月练习版与 12 月答案版中文相同。先做 U' +
      unit +
      ' 的完整段落，再对照答案。本站示例为独立编写。',
    [
      ['./resources.html#translation', '找两份补充翻译'],
      ['./words.html?u=' + unit, '练本单元词卡'],
      ['./study.html?part=write&u=' + unit, '同主题写作'],
    ],
  );
}
function write() {
  const [name, prompt, outline, stem] = essays[unit],
    k = (outlineOnly ? 'outline-' : 'essay-') + unit;
  const minutes = outlineOnly ? 10 : 30,
    seconds = minutes * 60;
  $('work-area').innerHTML =
    '<section class="panel exercise">' +
    intro(name, prompt) +
    '<ol class="outline">' +
    outline.map((t) => '<li>' + t + '</li>').join('') +
    '</ol>' +
    (outlineOnly
      ? '<p class="notice">这一步只写提纲。按上面的要求，用英语写出观点、例子和结论。正式考试要求 30 分钟内写至少 120 词。</p>'
      : '') +
    '<div class="timer"><span>' +
    icon('timer', 18) +
    '<time id="clock">' +
    minutes +
    ':00</time></span><button id="timer-btn" class="btn soft compact">开始计时</button><button id="timer-reset" class="link">重置计时</button></div>' +
    note(
      k,
      outlineOnly ? '我的英文提纲' : '我的英文草稿',
      outlineOnly ? 'Main idea…\nExample…\nConclusion…' : 'Write your essay here…',
      outlineOnly ? 6 : 10,
    ) +
    '<div class="between countbar"><span id="word-count">0 / 120 词</span><button class="link" id="copy-draft">' +
    icon('download', 16) +
    '保存为文本</button></div>' +
    '<details class="reveal"><summary>查看示例句和写作提示</summary><p class="english" lang="en">' +
    stem +
    '</p><p>' +
    units[unit - 1][5] +
    '</p></details></section>';
  const checks = ['我回应了提纲里的每一项', '有一个具体例子支持观点', '已检查时态、主谓一致及拼写'];
  if (outlineOnly) checks[2] = '结论能回应开头的观点';
  const outlineText = stored('outline-' + unit);
  $('related').innerHTML =
    '<h3>' +
    (outlineOnly ? '检查提纲' : '交卷前检查') +
    '</h3>' +
    checks
      .map((s, i) => checkRow((outlineOnly ? 'outline-check-' : 'essay-check-') + unit + '-' + i, s))
      .join('') +
    (outlineOnly
      ? '<a class="link" href="./study.html?part=write&u=' +
        unit +
        '">用这份提纲练 30 分钟作文' +
        icon('chevron-right', 16) +
        '</a>'
      : '') +
    '<a href="./study.html?part=translate&u=' +
    unit +
    '" class="link">复习同主题表达' +
    icon('chevron-right', 16) +
    '</a>';
  if (!outlineOnly && outlineText)
    document
      .querySelector('.timer')
      .insertAdjacentHTML(
        'beforebegin',
        '<details class="reveal"><summary>查看我的 10 分钟提纲</summary><p class="saved-outline" lang="en">' +
          esc(outlineText) +
          '</p></details>',
      );
  bindChecks($('related'));
  autosave(k, () => {
    const count = ($('answer').value.match(/[a-zA-Z]+(?:['’-][a-zA-Z]+)*/g) || []).length;
    $('word-count').textContent = outlineOnly
      ? '提纲约 ' + count + ' 词'
      : count >= 120
        ? '约 ' + count + ' 词，已达 120 词'
        : '约 ' + count + ' / 120 词';
    $('word-count').classList.toggle('enough', !outlineOnly && count >= 120);
    $('copy-draft').disabled = !$('answer').value.trim();
  });
  $('copy-draft').onclick = () =>
    download(
      'U' + unit + (outlineOnly ? '-提纲.txt' : '-英语作文.txt'),
      name + '\n\n' + $('answer').value,
      'text/plain;charset=utf-8',
    );
  const suffix = outlineOnly ? k : unit;
  const endKey = 'until-' + suffix,
    leftKey = 'time-' + suffix;
  let end = Number(stored(endKey, 0)),
    left = Number(stored(leftKey, seconds));
  const now = () => (end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : left);
  function sync() {
    record(endKey, end);
    record(leftKey, left);
  }
  function tick() {
    const t = now();
    if (end && t <= 0) {
      end = 0;
      left = 0;
      sync();
      toast(minutes + ' 分钟已到。草稿已保留，可以继续修改。');
    }
    $('clock').textContent =
      String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
    $('timer-btn').textContent = end ? '暂停计时' : !t ? '重新开始' : t < seconds ? '继续计时' : '开始计时';
  }
  $('timer-btn').onclick = () => {
    if (end) {
      left = now();
      end = 0;
    } else end = Date.now() + (left || seconds) * 1000;
    sync();
    tick();
  };
  $('timer-reset').onclick = () => {
    end = 0;
    left = seconds;
    sync();
    tick();
  };
  tick();
  ticker = setInterval(tick, 500);
}
function reading() {
  const intl = book === 'intl',
    seq = intl ? [1, 2, 3, 4, 5, 6, 7, 8] : coreUnits;
  unit = [Number(qs.get('u')), Number(stored('last-' + book)), 1].find((n) => seq.includes(n));
  const [subject, pages, ...pair] = international[unit - 1];
  const entries = intl ? pair : coreTitles[unit].map((t, i) => [t, units[unit - 1][i + 1]]);
  const key = 'read-' + book + '-',
    count = intl ? 16 : 15;
  const title = intl ? subject : unitNames[unit];
  const countFor = (n) => entries.filter((_, i) => stored(key + n + '-' + i) === true).length;
  $('lesson').innerHTML =
    '<div class="two-col lesson-layout"><div class="reading panel"><div class="reading-toolbar"><div class="seg" role="group" aria-label="选择教材">' +
    [
      ['core', '综合教程 15 篇'],
      ['intl', '国际传播 16 篇'],
    ]
      .map(([k, t]) => '<button data-book="' + k + '" aria-pressed="' + (k === book) + '">' + t + '</button>')
      .join('') +
    '</div><select id="read-unit" aria-label="选择阅读单元">' +
    options(
      seq.map((n) => [n, 'U' + n + '　' + (intl ? international[n - 1][0] : unitNames[n])]),
      unit,
    ) +
    '</select></div>' +
    '<div class="between reading-title"><h2>U' +
    unit +
    '　' +
    title +
    '</h2><small id="read-progress"></small></div><progress id="read-bar" aria-label="本书已读篇数" max="' +
    count +
    '"></progress>' +
    '<p class="caption">' +
    (intl
      ? '请在上册教材读原文。教师的答案与来源 PDF 对应第 ' + pages + ' 页。'
      : '请在综合教程 4 第三版读原文。三篇都属于阅读范围，前两栏也在翻译范围内。') +
    '</p>' +
    entries
      .map(
        ([t, h, word, meaning], i) =>
          '<section class="reading-item"><small>' +
          (intl ? 'Text ' + (i ? 'B' : 'A') : readingSections[i] + '　' + readingLabels[i]) +
          '</small><h3>' +
          esc(t) +
          '</h3><p>' +
          esc(h) +
          '</p>' +
          (intl
            ? '<div class="chip-term"><span lang="en">' + esc(word) + '</span>' + esc(meaning) + '</div>'
            : '') +
          '<div class="between">' +
          checkRow(key + unit + '-' + i, '已读并复述') +
          (!intl
            ? '<a class="link" href="./words.html?u=' +
              unit +
              '&kind=' +
              i +
              '">练本篇词卡' +
              icon('chevron-right', 16) +
              '</a>'
            : '') +
          '</div></section>',
      )
      .join('') +
    '<div class="between read-bottom"><button class="btn quiet compact" id="r-prev" ' +
    (unit === 1 ? 'disabled' : '') +
    '>' +
    icon('chevron-left', 16) +
    '上一单元</button><button id="r-next" class="btn soft compact">' +
    (unit === seq.at(-1) ? (intl ? '查看全书进度' : '读国际传播') : '下一单元') +
    icon('chevron-right', 16) +
    '</button></div></div>' +
    '<aside class="stack"><section class="panel"><h2 id="book-progress">各单元进度</h2><div class="read-stats"></div></section><section class="panel"><h3>怎样复述一篇课文</h3><p class="panel-lead">合上课本，先说一句主旨，再给两个支持细节。找出一道题的答案句，圈出它和题干之间的同义替换。</p><a class="link" href="' +
    (intl ? './resources.html#international' : './guide.html?goal=exam&book=R&u=' + unit) +
    '">' +
    (intl ? '查答案及选文来源' : '查综合教程任务') +
    icon('chevron-right', 16) +
    '</a></section></aside></div>';
  function select(b, n) {
    const active = currentStep('read');
    let step = qs.get('step');
    if (active?.step[4] && book !== b) {
      step = plans[active.p].findIndex((x) => x[0] === 'read' && x[4] === b) + 1;
    }
    book = b;
    record('last-' + book, n);
    updateQuery({ u: n, book: b, step });
    render();
    $('lesson').scrollIntoView();
  }
  function stats() {
    let total = seq.reduce((a, n) => a + countFor(n), 0);
    $('read-bar').value = total;
    $('read-progress').textContent = '已读 ' + total + ' / ' + count + ' 篇';
    const list = document.querySelector('.read-stats');
    list.innerHTML = seq
      .map(
        (n) =>
          '<button data-read="' +
          n +
          '" ' +
          (unit === n ? 'aria-current="true"' : '') +
          '><b>U' +
          n +
          '</b>' +
          (intl ? international[n - 1][0] : unitNames[n]) +
          '<span>' +
          countFor(n) +
          ' / ' +
          entries.length +
          '</span></button>',
      )
      .join('');
    list.querySelectorAll('button').forEach((b) => (b.onclick = () => select(book, +b.dataset.read)));
  }
  stats();
  bindChecks($('lesson'), stats);
  $('read-unit').onchange = (e) => select(book, +e.target.value);
  document.querySelectorAll('[data-book]').forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.book !== book) select(b.dataset.book, Number(stored('last-' + b.dataset.book, 1)));
      }),
  );
  $('r-prev').onclick = () => select(book, seq[seq.indexOf(unit) - 1]);
  $('r-next').onclick = () => {
    if (unit !== seq.at(-1)) return select(book, seq[seq.indexOf(unit) + 1]);
    if (intl) $('book-progress').scrollIntoView();
    else select('intl', 1);
  };
}
render();
