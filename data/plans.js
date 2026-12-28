// 每一档的时间为自习建议，单位是分钟。学习步骤进度按档位分开保存。
export const parts = {
  listen: { name: '听力', score: 35, icon: 'headphones', info: '新闻 7 分、长对话 8 分、短文 20 分' },
  read: { name: '阅读', score: 35, icon: 'book-open', info: '选词 5 分、匹配 10 分、仔细阅读 20 分' },
  translate: { name: '翻译', score: 15, icon: 'languages', info: '把一段中文译成英文' },
  write: { name: '写作', score: 15, icon: 'pen-line', info: '30 分钟内按提纲写至少 120 词' },
  words: { name: '词汇', icon: 'layers-3', info: '按单元练习，复习错词' },
};

export const budgets = ['30', '90', '720'];
export const duration = (m) => (m >= 60 && m % 60 === 0 ? m / 60 + ' 小时' : m + ' 分钟');
export const names = { 30: '30 分钟', 90: '90 分钟', 720: '12 小时' };
export const plans = {
  30: [
    ['listen', 10, '听一篇短文', '只听一遍，记下主旨和两个细节，再检查漏听的词。'],
    ['translate', 8, '练一句汉译英', '从五个主题选一个，先自己写，再对照关键表达。'],
    ['read', 7, '精读一段课文', '在原文找出一句能支持主旨的证据，换个说法复述。'],
    ['words', 5, '复习 10 张词卡', '先回忆，再翻看释义。忘记的词会在本轮重现。'],
  ],
  90: [
    ['listen', 35, '听力精练', '从分值最高的短文开始，再听长对话和新闻，核对错题。'],
    ['translate', 25, '五段翻译', '每个主题挑一句难句试译，记下不熟悉的表达。'],
    ['read', 20, '两本教材选读', '综合教程和国际传播各选一篇，找主旨、转折和证据。'],
    ['write', 10, '写一份作文提纲', '选一个课文主题，用英语写出观点、例子和结论。'],
  ],
  720: [
    ['translate', 120, '练完五段补充翻译', '先独立完成每段，再对照课程答案改写，复习课后翻译。'],
    ['listen', 180, '听力逐单元复盘', '过完六个单元，对照听力原文订正，再补练综合教程听力。'],
    ['read', 120, '综合教程 15 篇', '按主课文、拓展和延伸三个栏目，梳理主旨与证据。', 'core'],
    ['read', 120, '国际传播 16 篇', '每单元读 A、B 两篇，练习同义改写和段落定位。', 'intl'],
    ['write', 60, '写一篇限时作文', '先列五个主题的提纲，再限时 30 分钟写一篇并修改。'],
    ['words', 120, '词汇查漏补缺', '先练主课文生词和短语，再复习错词与到期词卡。'],
  ],
};
export function stepUrl(p, i) {
  const [part, , , , book] = plans[p][i];
  const qs = new URLSearchParams({ plan: p, step: i + 1 });
  if (part === 'words') {
    qs.set('u', 'exam');
    qs.set('scope', 'all');
    qs.set('kind', '0');
    qs.set('type', '0');
    qs.set('mode', '0');
    if (p === '30') qs.set('limit', '10');
    return './words.html?' + qs;
  }
  qs.set('part', part);
  if (book) qs.set('book', book);
  return './study.html?' + qs;
}
