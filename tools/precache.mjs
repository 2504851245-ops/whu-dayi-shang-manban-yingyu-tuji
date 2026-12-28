// 在仓库根目录运行 node tools/precache.mjs。仅列入需要离线访问的公开文件。
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const files = [
  'index.html',
  'study.html',
  'guide.html',
  'resources.html',
  'words.html',
  'manifest.webmanifest',
  'icon.png',
  'review.pdf',
  'tasks.tsv',
  ...['assets', 'data', 'js'].flatMap((dir) =>
    readdirSync(dir)
      .filter((name) => /\.(js|css|svg|png|webp)$/.test(name))
      .map((name) => dir + '/' + name),
  ),
].sort();
const hash = createHash('sha256');
for (const name of files) {
  hash.update(name + '\0');
  if (/\.(html|webmanifest|tsv|js|css|svg)$/.test(name)) {
    hash.update(readFileSync(name, 'utf8').replace(/\r\n/g, '\n'));
  } else hash.update(readFileSync(name));
}
const code = readFileSync('tools/worker.txt', 'utf8').replace(/\r\n/g, '\n');
const id = hash.update(code).digest('hex').slice(0, 14);
const built =
  '// 自动生成。编辑 tools/worker.txt，然后运行 node tools/precache.mjs。\nconst build = ' +
  JSON.stringify(id) +
  ';\nconst files = ' +
  JSON.stringify(files, null, 2) +
  ';\n' +
  code;
if (process.argv.includes('--check')) {
  if (readFileSync('sw.js', 'utf8').replace(/\r\n/g, '\n') !== built) throw Error('需要更新 sw.js');
} else writeFileSync('sw.js', built);
console.log('offline', id, files.length);
