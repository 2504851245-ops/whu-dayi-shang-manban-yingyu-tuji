import { audioUnits, scriptTypes, unitNames } from '../data/course.js';
import { icon, esc, saveField, get } from './common.js';
import { units } from '../data/units.js';

export function unitOptions(seq = [1, 2, 3, 4, 5, 6]) {
  return seq.map((n) => [n, 'U' + n + '　' + unitNames[n]]);
}
export function audioSummary(n, compact = false) {
  const item = audioUnits[n];
  const split = ['Listening across cultures', 'Extended listening'];
  const rows = item.clips
    .map(
      ([p, t, h], i) =>
        (i === 0 || i === 2 ? '<h4 class="list-part">' + split[Number(i > 0)] + '</h4>' : '') +
        '<div class="clip"><span class="clip-kind">' +
        scriptTypes[i] +
        '</span><div><b>' +
        t +
        '</b><p>' +
        h +
        '</p></div>' +
        (p ? '<span class="pg">第 ' + p + ' 页</span>' : '') +
        '</div>',
    )
    .join('');
  return (
    '<div class="audio-notes"><p class="listen-note">' +
    (item.pages
      ? '下方是 U' + n + ' 教师用书的原文起始页码。先在 U 校园听，再查对应的 Script 或 Scripts。'
      : '视听说 U5 仍在考试范围内。补充资料没有这本教师用书，下列为平台栏目和自练建议。') +
    '</p>' +
    rows +
    (item.more.length
      ? '<details class="other-clips"><summary>情景对话、视频与中国主题</summary>' +
        item.more
          .map(
            ([p, t], i) =>
              '<div class="other-row"><small>' +
              ['Inside view 1', 'Inside view 2', 'Outside view', 'Talking about China'][i] +
              '</small><span>' +
              t +
              '</span><span class="pg">第 ' +
              p +
              ' 页</span></div>',
          )
          .join('') +
        '</details>'
      : '') +
    '<div class="audio-bottom"><span>' +
    units[n - 1][4] +
    '</span><a class="link" href="./guide.html?book=L&u=' +
    n +
    '&goal=exam">查本单元听力任务' +
    icon('chevron-right', 16) +
    '</a>' +
    (compact
      ? '<a class="link" href="./study.html?part=listen&u=' +
        n +
        '">做一道原创听力题' +
        icon('chevron-right', 16) +
        '</a>'
      : '') +
    '</div></div>'
  );
}
export function checkRow(id, text, label = '') {
  return (
    '<label class="save-check"><input type="checkbox" data-record="' +
    esc(id) +
    '" ' +
    (get('study')[id] ? 'checked' : '') +
    '><span>' +
    esc(text) +
    '</span>' +
    (label ? '<small>' + esc(label) + '</small>' : '') +
    '</label>'
  );
}
export function bindChecks(container, cb) {
  container.querySelectorAll('[data-record]').forEach(
    (input) =>
      (input.onchange = () => {
        saveField('study', input.dataset.record, input.checked);
        if (cb) cb();
      }),
  );
}
