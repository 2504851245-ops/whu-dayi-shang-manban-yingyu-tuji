// 据 2026 级第一学期课程文件归纳。练习提示、示例句和自测题由本站编写。
export const coreUnits = [1, 2, 3, 4, 6];
export const unitNames = [
  '',
  '金钱与理财',
  '书籍与阅读',
  '服饰与时尚',
  '人工智能',
  '健康与生活',
  '历史与当下',
];
export const readingSections = ['Active Reading', 'Further Exploration', 'Extended Reading'];
export const readingLabels = ['主课文', '拓展阅读', '延伸阅读'];
export const coreTitles = {
  1: ['Look after yourself', 'Enjoy studying in China on a budget', 'Tuesdays with Morrie'],
  2: ['Danger! Books may change your life', 'The old man and the sea', 'The art of slow reading'],
  3: [
    'Been there, done that, got the T-shirt',
    'Tied up in knots',
    'Circular fashion: The shopping concept that could save the planet',
  ],
  4: [
    'How cities should prepare for artificial intelligence',
    'Should robots be given the same rights as humans in the future?',
    'How AI will change us',
  ],
  6: ['China’s underwater history', 'Central Asia on the Silk Road', 'Why historians disagree'],
};
export const examFacts = [
  [
    '听力',
    35,
    '3 则新闻 7 分，2 段长对话 8 分，3 篇听力短文 20 分。',
    '共 25 道单选题，材料和问题均只播一遍。约 20 分来自视听说全册及综合教程部分听力，约 15 分来自课外。',
  ],
  [
    '阅读',
    35,
    '选词填空 5 分，信息匹配 10 分，两篇单选共 20 分。',
    '综合教程和国际传播各抽一篇，另两篇来自课外。考试说明没有指定哪种题型对应哪本教材。',
  ],
  [
    '翻译',
    15,
    '将一段中文译成英文。',
    '综合教程所学单元的 Active Reading、Further Exploration、课后翻译和补充翻译均在范围内。没有承诺直接考原题。',
  ],
  ['写作', 15, '根据提纲写命题作文。', '主题与所学课文相关，30 分钟内写至少 120 个英文单词。'],
];
export const ranges = [
  ['综合教程 4', '第三版，只考 U1、U2、U3、U4、U6。阅读包括主课文、拓展阅读和延伸阅读。'],
  ['视听说 4', '第三版，全册 6 个单元。U5 没有配套教师用书，仍在范围内。'],
  ['国际传播大学英语教程', '上册全书 8 个单元，建议复习各单元的 Text A 和 Text B。'],
];
export const scores = [
  ['期末考试', 50],
  ['iWrite 写作', 10],
  ['课堂展示', 10],
  ['口语测试', 5],
  ['出勤', 5],
  ['线上学习', 10],
  ['随堂测验与课堂参与', 10],
];

// 跨文化新闻、短文；拓展新闻 1、新闻 2、对话、短文。页码指对应单元教师用书的原文起始页。
export const scriptTypes = ['新闻', '短文', '新闻 1', '新闻 2', '对话', '短文'];
export const audioUnits = {
  1: {
    pages: 27,
    skill: '分辨利弊和决策理由',
    clips: [
      [12, '年轻人购买临期食品', '折扣和按需购买分别解决什么问题？'],
      [13, '超市为何通宵营业', '夜间成本增加，便利的营业时间却有助于留住顾客。'],
      [22, '银发消费者网购', '分清退货、物流上的困难和商家可提供的服务。'],
      [23, '中国消费者的财商', '留意调查涉及的人数，以及家庭应急开支的准备情况。'],
      [24, '货币的演变', '按以物易物、金属、硬币、纸币的顺序记时间与地点。'],
      [26, '大学生理财', '听清信用卡、折扣、预算和提前规划四条建议。'],
    ],
    more: [
      [2, '更改见面时间'],
      [4, '英格兰银行博物馆'],
      [8, '礼物经济'],
      [17, '乡村产业振兴'],
    ],
  },
  2: {
    pages: 29,
    skill: '听出选择某地的原因',
    clips: [
      [13, '中国古籍数字化', '区分新上线数量、累计数量和推广传统文化的意义。'],
      [14, '英国文学之旅', '把伦敦、牛津、湖区等地点与作家和作品一一对应。'],
      [24, 'Z 世代数字阅读', '留意最喜欢的题材和常用阅读时段。'],
      [25, '非洲儿童基础读写能力', '听出地区差距，并找出课程改革与教师培训两项措施。'],
      [26, '读书会怎样运行', '成员多久见一次？由谁选定下一本书？'],
      [28, '朗读重新流行', '分清过去与现在的用途，包括娱乐、治疗与社交。'],
    ],
    more: [
      [2, '策划书评栏目'],
      [4, '狄更斯与伦敦'],
      [8, '电子书与出版业'],
      [19, '豪山图书馆'],
    ],
  },
  3: {
    pages: 25,
    skill: '从语境和语气推断含义',
    clips: [
      [10, '传统元素融入设计', '鲁班锁和《梁祝》分别启发了什么设计？'],
      [11, '穿着传达的社会信息', '注意相同的穿着在不同场合、年代里如何改变含义。'],
      [20, '胶囊衣橱', '为什么需要记录自己最常穿的单品？'],
      [21, '数字服装', '留意三维建模、环保需求和虚拟试穿的关系。'],
      [22, '工作与社交穿搭', '区分面试、日常工作和外出活动的不同要求。'],
      [23, '快时尚的代价', '从制造和上新速度，追到频繁购买与丢弃。'],
    ],
    more: [
      [2, '跳蚤市场相遇'],
      [3, '伦敦时装周'],
      [8, '服装行业减排'],
      [16, '美国女孩与汉服'],
    ],
  },
  4: {
    pages: 28,
    skill: '识别各方观点与论据',
    clips: [
      [12, '拟人化 AI 与信任', '为什么研究者建议保留能识别机器身份的声音特征？'],
      [12, 'AI 绘画的伦理争议', '留意创作价值、训练素材、署名与报酬。'],
      [23, 'VALL-E 语音模型', '区分短样本模仿声音的能力与冒用身份的风险。'],
      [24, 'AI 在金融行业的应用', '处理速度带来便利，数据偏差会怎样影响结论？'],
      [25, 'AI 如何改变企业管理', '结合库存预测的例子区分决策支持和节省时间。'],
      [26, '图灵测试', '听清参与者、通过条件和荒谬问题揭示的局限。'],
    ],
    more: [
      [2, '游戏节与科技栏目'],
      [4, '电子阅读器与工作失误'],
      [8, '动作迁移技术'],
      [17, '中国机器人'],
    ],
  },
  5: {
    pages: null,
    skill: '根据上下文理解生词',
    clips: [
      [null, 'News report', '首听记录人物、事件和结果。'],
      [null, 'Passage', '按上下文猜词，听完再用原句验证。'],
      [null, 'News report 1', '记录数字与单位。'],
      [null, 'News report 2', '听清问题、原因与解决建议。'],
      [null, 'Conversation', '记下两人的观点分别如何变化。'],
      [null, 'Passage', '写一句主旨和两条依据。'],
    ],
    more: [],
  },
  6: {
    pages: 26,
    skill: '串联人名、年代和事件',
    clips: [
      [13, '埃及狮身人面像', '哪些线索有助于辨认雕像代表的统治者？'],
      [13, '伊丽莎白一世', '按家庭关系、继位和击败西班牙舰队梳理时间线。'],
      [22, '玛雅文明展览', '把展品数量、城市、建筑、天文和历法归类。'],
      [22, '苏美尔考古发现', '宫殿与记录政务的泥板能帮人们了解什么？'],
      [24, '庞贝古城', '听清火山灰如何掩埋古城，又让遗迹保存下来。'],
      [25, '为什么学习历史', '分别找出理解当下、辨析证据和认识身份的理由。'],
    ],
    more: [
      [2, '大本钟'],
      [4, '英国议会'],
      [8, '欧洲城堡'],
      [18, '京杭大运河'],
    ],
  },
};

export const international = [
  [
    '科技与生活',
    '1',
    ['无障碍影视', 'AI 解说、字幕和音频优化分别方便了哪些观众？', 'accessible', '可使用的，无障碍的'],
    ['智能家居与物联网', '找出智能设备如何影响生活成本和能源消耗的例子。', 'device', '设备'],
  ],
  [
    '银发经济',
    '1-2',
    ['中国银发经济', '区分老年人参与消费的新机遇和数字鸿沟等障碍。', 'silver economy', '银发经济'],
    ['长寿与财务保障', '寿命延长如何改变退休储蓄和经济安全问题？', 'inequality', '不平等'],
  ],
  [
    '终身学习',
    '2-3',
    ['中国高校与终身学习', '找出高校推动终身学习的策略与限制。', 'disparity', '差距'],
    ['数字时代的学习', '新的传播方式如何扩大机会？谁又容易被忽略？', 'marginalized', '被边缘化的'],
  ],
  [
    '科技与研究',
    '3-4',
    ['中国科技创新', '概括科研投入、体制改革和交流合作各自的作用。', 'initiative', '倡议，主动性'],
    ['树蛙与环境变化', '找出研究问题、观察到的体色差异和研究者的解释。', 'evolution', '演化'],
  ],
  [
    '守护与发现',
    '4-5',
    ['敦煌文物修复', '按顺序梳理修复过程，说明为什么强调尊重原作。', 'preservation', '保护，保存'],
    ['珍妮·古道尔与黑猩猩', '哪些研究发现受到质疑？她又怎样推动动物保护？', 'skepticism', '怀疑态度'],
  ],
  [
    '生态保护',
    '5-6',
    ['城市生物多样性', '把交通、照明等干扰与相应的改善措施配对。', 'biodiversity', '生物多样性'],
    ['欧洲再野化', '对照生态恢复的目标与荷兰案例中的争议。', 'rewilding', '再野化'],
  ],
  [
    '跨国合作',
    '6',
    ['中欧贸易与物流', '一件商品从工厂到欧洲商铺，哪些环节让交易更方便？', 'dispatch', '发货，派遣'],
    ['全球治理与合作', '把和平、气候行动和数字合作分别对应到具体主张。', 'inclusion', '包容'],
  ],
  [
    '文学选读',
    '6-7',
    ['三毛《撒哈拉的故事》', '抓住毯子和家人的细节，想想动作描写如何传递感情。', 'hospitality', '热情好客'],
    ['《走出非洲》', '风声与雨声有何区别？作者如何写期待一次次落空？', 'at stake', '处于风险中'],
  ],
];

export const translations = {
  1: {
    title: '财商与理性消费',
    map: '定义财商，说明学生为什么需要它，再提出数字支付时代的教育建议。',
    terms: [
      ['财商', 'financial literacy'],
      ['经济独立', 'be financially independent'],
      ['制定预算', 'make a budget'],
      ['防范财务风险', 'guard against financial risks'],
    ],
    prompt: '学会制定每月预算，能帮助尚未经济独立的学生养成理性消费的习惯。',
    sample:
      'Learning to make a monthly budget can help students who are not yet financially independent develop sensible spending habits.',
    hint: '用动名词短语作主语，who 引导定语从句，修饰 students。',
  },
  2: {
    title: '传统阅读为何式微',
    map: '从手机和电子书写起，解释生活节奏与短视频如何影响阅读习惯和专注力。',
    terms: [
      ['纸质书籍', 'printed books'],
      ['刷短视频', 'scroll through short videos'],
      ['注意力持续时间', 'attention span'],
      ['深度阅读', 'deep reading'],
    ],
    prompt: '如果我们把刷短视频的一部分时间留给深度阅读，就可能更容易保持专注。',
    sample:
      'If we set aside some of the time we spend scrolling through short videos for deep reading, we may find it easier to concentrate.',
    hint: '先写 if 条件句。spend time doing 表示花时间做某事，set aside time for 表示为某事留出时间。',
  },
  3: {
    title: '传统服饰重新流行',
    map: '分析文化自信、社交媒体、节日和影视的影响，最后点出文化传承与个性表达。',
    terms: [
      ['传统民族服饰', 'traditional ethnic clothing'],
      ['重新流行', 'regain popularity'],
      ['文化自信', 'cultural confidence'],
      ['激发兴趣', 'spark interest'],
    ],
    prompt: '年轻人在社交媒体上分享汉服照片，这既激发了公众的兴趣，也展现了他们的文化自信。',
    sample:
      'By sharing photos of themselves in hanfu on social media, young people both spark public interest and show their cultural confidence.',
    hint: '用 by doing 表示方式。both 和 and 后面使用平行的动词短语。',
  },
  4: {
    title: '新质生产力与机器人',
    map: '从具身智能讲到工业、护理和家庭应用，再概括技术创新与产业升级的关系。',
    terms: [
      ['新质生产力', 'new quality productive forces'],
      ['人形机器人', 'humanoid robots'],
      ['具身智能', 'embodied intelligence'],
      ['产业升级', 'industrial upgrading'],
    ],
    prompt: '借助具身智能，人形机器人可以实时感知周围的变化，并调整自己的动作。',
    sample:
      'With the help of embodied intelligence, humanoid robots can sense changes in their surroundings in real time and adjust their movements.',
    hint: '主语采用复数。sense 和 adjust 共用情态动词 can，in real time 表示实时。',
  },
  6: {
    title: '丝绸之路与“一带一路”',
    map: '对比古今贸易与文化交流，解释基础设施和政策沟通如何促进互联互通与就业。',
    terms: [
      ['“一带一路”倡议', 'the Belt and Road Initiative'],
      ['基础设施建设', 'infrastructure construction'],
      ['互联互通', 'connectivity'],
      ['文化交流', 'cultural exchanges'],
    ],
    prompt: '自 2013 年以来，“一带一路”倡议推动了基础设施建设，为参与国创造了新的就业机会。',
    sample:
      'Since 2013, the Belt and Road Initiative has promoted infrastructure development and created new job opportunities in participating countries.',
    hint: 'since 加过去时间点，主句用现在完成时。两项成果用 and 连接。',
  },
};

export const essays = {
  1: [
    'A Smarter Way to Spend on Campus',
    '你会建议新生怎样管理有限的生活费？',
    ['描述一次冲动消费的诱因', '提出两个可执行的理财习惯', '用一个具体例子说明效果'],
    'Keeping track of small purchases can reveal where our money goes.',
  ],
  2: [
    'Making Time for Deep Reading',
    '数字阅读盛行时，怎样保持深度阅读？',
    ['写出碎片化阅读的一个便利', '说明深度阅读仍然重要的原因', '给出一个可坚持的阅读计划'],
    'One way to protect our attention is to set aside time without screens.',
  ],
  3: [
    'Tradition in Everyday Fashion',
    '传统服饰为什么重新吸引年轻人？',
    ['描述一种穿衣现象', '分析文化认同和个人表达的作用', '举例说明传统与现代如何结合'],
    'For many students, clothing is a way to express a sense of belonging.',
  ],
  4: [
    'Preparing for a Future with AI',
    '大学生应怎样为人工智能时代做准备？',
    ['提出你的观点', '举例说明一种机会和一种风险', '说明应当培养什么能力'],
    'The value of a tool depends in part on how carefully we check its output.',
  ],
  6: [
    'What History Can Teach Us',
    '历史为什么与今天的生活有关？',
    ['引出一种历史现象', '解释它与当下生活的关系', '说明哪些经验值得借鉴'],
    'Looking at the same event from different perspectives helps us question our assumptions.',
  ],
};
