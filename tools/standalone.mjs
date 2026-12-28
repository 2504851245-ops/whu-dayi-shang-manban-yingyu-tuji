// 用网站现有的五个页面生成一份可直接双击的 HTML。只依赖 Node.js 内置模块。
import { readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const data = (file, mime) => 'data:' + mime + ';base64,' + readFileSync(file).toString('base64');
const pages = {
  home: '复习计划',
  study: '考点练习',
  guide: '任务清单',
  words: '拾词',
  resources: '补充资料',
};
const shared = [
  'data/plans',
  'data/course',
  'data/units',
  'data/cards',
  'data/tasks',
  'data/drills',
  'js/icons',
  'js/common',
  'js/library',
  'js/speech',
];
const css = (name) => read('assets/' + name + '.css').replace(/@import url\('\.\/library\.css'\);/g, '');
// 本项目只有静态具名导入。共用模块进入一个闭包，页面各自保持局部作用域。
function source(name) {
  const code = read(name + '.js')
    .replace(/^import \{[^}]+\} from '[^']+';\n/gm, '')
    .replace(/^export (?=(?:function|const) )/gm, '');
  assert.doesNotMatch(code, /^(?:import|export) /m, '请检查模块依赖 ' + name);
  return code;
}
const names = Object.keys(pages);
const styles = Object.fromEntries(names.map((k) => [k, css(k)]));
const assets = {
  './review.pdf': [
    readFileSync('review.pdf').toString('base64'),
    'application/pdf',
    '大学交际英语3-期末速查.pdf',
  ],
  './tasks.tsv': [
    Buffer.from('\ufeff' + read('tasks.tsv').replace(/^\ufeff/, '')).toString('base64'),
    'text/tab-separated-values;charset=utf-8',
    '复习任务清单.tsv',
  ],
};
const mark = data('assets/mark.svg', 'image/svg+xml');
const campus = data('assets/campus.webp', 'image/webp');
const code = [
  '(function(){ "use strict";',
  'const namesByPage=' + JSON.stringify(pages) + ';',
  'const value=new URLSearchParams(location.search).get("view");',
  'const currentView=Object.hasOwn(namesByPage,value)?value:"home";',
  'document.body.dataset.view=currentView;',
  'document.title=namesByPage[currentView]+" | 珞珈英语离线版";',
  'const pageStyles=' + JSON.stringify(styles) + ';',
  'document.getElementById("page-style").textContent=pageStyles[currentView].replaceAll("./campus.webp",' +
    JSON.stringify(campus) +
    ');',
  'const attachments=' + JSON.stringify(assets) + ';',
  shared.map(source).join('\n'),
  // 稍后添加的 PDF、TSV 链接也能在没有服务器时下载。
  "document.addEventListener('click',event=>{const link=event.target.closest('a[href]');if(!link)return;",
  "const file=link.getAttribute('href');if(!Object.hasOwn(attachments,file))return;",
  'event.preventDefault();const [payload,mime,name]=attachments[file];',
  'download(name,Uint8Array.from(atob(payload),c=>c.charCodeAt(0)),mime);},true);',
  ...names.map(
    (k) => 'if (currentView===' + JSON.stringify(k) + ') { (function(){\n' + source('js/' + k) + '\n})(); }',
  ),
  '})();',
]
  .join('\n')
  .replaceAll('./assets/mark.svg', mark)
  .replaceAll('./assets/qr.png', data('assets/qr.png', 'image/png'));
new Script(code);
const page = read('index.html');
const body = page
  .slice(page.indexOf('<body'), page.lastIndexOf('</body>'))
  .trimEnd()
  .replace(
    /<div class="fallback">[\s\S]*?<\/div>/,
    '<div class="fallback"><h1>珞珈英语离线版</h1><p>请用电脑浏览器打开下载的 HTML 文件并启用 JavaScript。</p></div>',
  );
const html = [
  '<!doctype html>\n<!-- 由 tools/standalone.mjs 生成。图标许可附在文件末尾。 -->',
  '<html lang="zh-CN" data-standalone><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
  '<meta name="referrer" content="no-referrer"><title>珞珈英语离线版</title>',
  '<link rel="icon" href="' + mark + '"><style>' + css('site') + css('library') + '</style>',
  '<style id="page-style"></style></head>',
  body,
  '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>',
  '<!--\n' + read('LICENSE-icons.txt').replaceAll('--', '—') + '\n-->',
  '</body></html>\n',
].join('\n');
if (process.argv.includes('--check')) {
  if (read('offline.html') !== html) throw Error('请运行 node tools/standalone.mjs 更新单文件版');
} else writeFileSync('offline.html', html);
console.log('offline.html', Buffer.byteLength(html), 'bytes');
