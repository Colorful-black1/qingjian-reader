/*
 * 青简（com.qingjian.novel）UI 原型数据
 * 书源名称/URL 与首页书目取自参考 APK 的 assets（已剔除广告、18+ 与低俗内容）
 * 仅用于原型展示，最终以 Legado 本地书源引擎真实数据为准
 */
window.QJ_DATA = {
  app: {
    name: '青简',
    pkg: 'com.qingjian.novel',
    slogan: '一卷书香，慢渡时光',
    version: '1.0.0'
  },

  /* 干净的热门搜索词（参考 APK 的 Hot_Search.json 含低俗词，已剔除） */
  hotSearch: ['玄幻', '都市', '穿越', '重生', '系统', '悬疑', '科幻', '历史', '言情', '仙侠', '脑洞', '末世'],

  books: [
    /* ---------------- 男频 ---------------- */
    {
      id: 'b01', title: '最强战神归来', author: '夜听雨', gender: 'male', kind: '都市',
      tags: ['杀伐果断', '强者回归', '战神', '古武', '复仇', '热血', '爽文', '都市'],
      desc: '五年前，他血染军装，远走边疆；五年后，他携一身荣耀归来。风云再起，热血重燃，这座城市的风云，该换人来写了。',
      reads: '1.1万人看过', words: '128万字', status: '连载中', cover: 3
    },
    {
      id: 'b02', title: '间客', author: '猫腻', gender: 'male', kind: '科幻',
      tags: ['技术流', '星际', '机甲', '科幻', '智商在线', '逆袭', '正剧'],
      desc: '星际时代，东林少年带着一身的秘密与倔强，走进最繁华也最危险的联邦。星海辽阔，他想守住的东西却很简单。',
      reads: '1.7万人看过', words: '310万字', status: '已完结', cover: 2
    },
    {
      id: 'b03', title: '太监凶猛', author: '青衫客', gender: 'male', kind: '历史',
      tags: ['历史', '权谋', '穿越', '逆袭'],
      desc: '一觉醒来，他成了宫里最不起眼的小太监。可谁也没想到，这个看似卑微的人，竟一步步搅动了整座朝堂的风云。',
      reads: '0.8万人看过', words: '156万字', status: '连载中', cover: 0
    },
    {
      id: 'b04', title: '从军行', author: '北望', gender: 'male', kind: '历史',
      tags: ['历史', '战争', '热血', '家国'],
      desc: '塞外狼烟起，少年辞家去。从一介小卒到一代名将，他用十年时间，守住了身后的万里山河。',
      reads: '0.9万人看过', words: '203万字', status: '已完结', cover: 4
    },
    {
      id: 'b05', title: '网游之开局获得成长天赋', author: '落日', gender: 'male', kind: '游戏',
      tags: ['游戏', '网游', '天赋', '爽文', '逆袭'],
      desc: '别人开局一把木剑，他开局就拿到了可以无限成长的天赋。副本、公会、国战，这个游戏世界，他注定要站上巅峰。',
      reads: '0.6万人看过', words: '88万字', status: '连载中', cover: 5
    },
    {
      id: 'b06', title: '渡劫之王', author: '无罪', gender: 'male', kind: '仙侠',
      tags: ['仙侠', '修真', '爽文', '热血'],
      desc: '别人渡劫靠天时地利，他渡劫靠的是一身胆气。九重雷劫一路硬闯，仙路之上，他偏要走出自己的道。',
      reads: '2.3万人看过', words: '260万字', status: '已完结', cover: 6
    },
    {
      id: 'b07', title: '太荒吞天诀', author: '铁马飞桥', gender: 'male', kind: '玄幻',
      tags: ['玄幻', '吞噬', '升级流', '热血'],
      desc: '天生废脉的少年偶得吞天古诀，从此吞噬万物、逆天改命。太荒之大，挡不住他一步步踏上巅峰。',
      reads: '3.1万人看过', words: '340万字', status: '连载中', cover: 3
    },
    {
      id: 'b08', title: '夜无疆', author: '辰东', gender: 'male', kind: '玄幻',
      tags: ['玄幻', '黑暗', '史诗', '悬疑'],
      desc: '长夜无边，星光稀薄。一个自黑暗中走出的少年，带着满身谜团，去寻找关于这片天地的答案。',
      reads: '5.2万人看过', words: '198万字', status: '连载中', cover: 7
    },

    /* ---------------- 女频 ---------------- */
    {
      id: 'b09', title: '宠妃天下', author: '花落无声', gender: 'female', kind: '古代言情',
      tags: ['甜宠', '医妃', '宅斗', '打脸虐渣', '腹黑', '复仇', '王爷', '古代', '重生'],
      desc: '为一人，她赌上整个家族，却换来满门倾覆。再睁眼时，她重回及笄之年，这一世，她只为自己和在乎的人而活。',
      reads: '1.2万人看过', words: '178万字', status: '已完结', cover: 4
    },
    {
      id: 'b10', title: '皇城第一娇', author: '凤轻', gender: 'female', kind: '古代言情',
      tags: ['古代言情', '宫廷', '甜宠', '权谋'],
      desc: '她是悬壶济世的小医女，他是隐姓埋名的少年将军。一纸婚约，把两个不愿被命运摆布的人绑在了一起。',
      reads: '2.8万人看过', words: '141万字', status: '已完结', cover: 1
    },
    {
      id: 'b11', title: '玄妙大唐', author: 'Loeva', gender: 'female', kind: '历史',
      tags: ['历史', '大唐', '穿越时空', '经商种田', '轻松'],
      desc: '带着现代的记忆，她走进大唐长安的街巷。小小的铺子慢慢开成了大生意，日子也过成了自己想要的模样。',
      reads: '1.9万人看过', words: '220万字', status: '已完结', cover: 6
    },
    {
      id: 'b12', title: '最开始我只想退婚', author: '是桃子呀', gender: 'female', kind: '现代言情',
      tags: ['现代言情', '退婚', '打脸', '甜宠'],
      desc: '一场家族安排的订婚，她本来只想体体面面地把婚退了。谁知对方不但不走，反而搬进了她家隔壁。',
      reads: '0.9万人看过', words: '96万字', status: '连载中', cover: 1
    },
    {
      id: 'b13', title: '刚想艺考，你说我跑了半辈子龙套？', author: '榴莲冰淇淋', gender: 'female', kind: '现代言情',
      tags: ['现代言情', '娱乐圈', '逆袭', '搞笑'],
      desc: '一觉醒来，她从艺考现场穿越到了片场。没人知道，这个默默无闻的龙套，身体里其实住着一个老戏骨。',
      reads: '3.6万人看过', words: '120万字', status: '连载中', cover: 5
    },
    {
      id: 'b14', title: '将门医女', author: '苏小九', gender: 'female', kind: '古代言情',
      tags: ['古代言情', '医术', '复仇', '甜宠', '女强'],
      desc: '将门蒙冤，她带着一身医术从边关归来。救人、查案、翻旧案，谁说女子不能撑起一片天。',
      reads: '1.8万人看过', words: '164万字', status: '已完结', cover: 0
    },
    {
      id: 'b15', title: '豪门千金的马甲', author: '南方有雨', gender: 'female', kind: '现代言情',
      tags: ['豪门总裁', '马甲', '逆袭', '甜宠'],
      desc: '她白天是豪门里不受重视的千金，晚上是让无数人头疼的神秘大佬。直到有一天，马甲一个接一个掉了。',
      reads: '2.2万人看过', words: '102万字', status: '连载中', cover: 2
    },
    {
      id: 'b16', title: '锦绣长歌', author: '云归', gender: 'female', kind: '古代言情',
      tags: ['古代言情', '权谋', '女强', '宫廷'],
      desc: '从落魄庶女到权倾朝野的女子，她踏着风雨而来。长歌一曲，锦绣河山，皆在棋局之中。',
      reads: '1.5万人看过', words: '188万字', status: '已完结', cover: 7
    }
  ],

  /* 首页标签（对应参考 APK 的 rvCategory：全部 / 历史 / 重生 / 穿越 / 复仇…） */
  chips: {
    male: ['全部', '历史', '穿越', '复仇', '都市', '玄幻', '悬疑', '科幻', '仙侠', '游戏'],
    female: ['全部', '重生', '穿越', '甜宠', '宅斗', '宫斗', '豪门', '逆袭', '权谋', '女强']
  },

  /* 本地书源（取自参考 APK assets/defaultData/bookSources.json 的真实条目，共 1744 条中展示 16 条） */
  sources: [
    { id: 's01', name: '🍊 腐小说', url: 'http://www.fuxsb.cc', enabled: true },
    { id: 's02', name: '🔥 腐小说网', url: 'http://www.fxsw.cc', enabled: true },
    { id: 's03', name: '久久小说④[9191]', url: 'http://m.9191net.com/', enabled: true },
    { id: 's04', name: '⚡笔趣阁c25', url: 'http://www.ibiqu.net', enabled: true },
    { id: 's05', name: '📖 布咕阅读', url: 'http://www.bgwxc.com/', enabled: true },
    { id: 's06', name: '晋江', url: 'http://app.jjwxc.org', enabled: true },
    { id: 's07', name: '精品小说', url: 'http://m.jingp.com', enabled: true },
    { id: 's08', name: '优书🔹书评', url: 'https://api.yousuu.com', enabled: true },
    { id: 's09', name: '笔趣阁[b520]', url: 'http://www.b520.cc/', enabled: true },
    { id: 's10', name: '🔖花生小说', url: 'https://api.wan123x.com', enabled: true },
    { id: 's11', name: '🥛米读小说 1101', url: 'http://api.midukanshu.com', enabled: false },
    { id: 's12', name: '爱你中文(默认内置)', url: 'http://www.20zw.com#', enabled: false },
    { id: 's13', name: '笔趣阁(默认内置)', url: 'http://www.biqu.ge', enabled: false },
    { id: 's14', name: '多看阅读🎃(默认内置)', url: 'https://www.duokan.com#', enabled: true },
    { id: 's15', name: '独步小说(默认内置)', url: 'https://www.dbxsn.com', enabled: true },
    { id: 's16', name: '全本小说 ip', url: 'http://119.45.176.116:5006', enabled: true }
  ],

  /* 书源总数（用于提示「共 1744 个书源」） */
  totalSources: 1744,

  /* RSS 订阅源（取自 APK assets/defaultData/rssSources.json） */
  rssSources: [
    { id: 'r1', name: '使用说明', url: 'https://www.yuque.com/legado', group: 'legado' },
    { id: 'r2', name: '小说拾遗', url: 'https://example.com/rss/novel-picks', group: '精选' },
    { id: 'r3', name: 'Meow云', url: 'https://pan.miaogongzi.net', group: '精选' },
    { id: 'r4', name: '烏雲净化', url: 'https://www.lanzoux.com/b0bw8jwoh', group: '工具' }
  ],
  rssArticles: [
    { id: 'a1', title: '青简使用指南：从导入第一本书源开始', source: '使用说明', time: '2 小时前' },
    { id: 'a2', title: '本周好书推荐：五本值得一读的完结长篇', source: '小说拾遗', time: '昨天' },
    { id: 'a3', title: '书源规则速查：常见字段与调试方法', source: 'Meow云', time: '3 天前' },
    { id: 'a4', title: '如何优雅地清理失效书源', source: '烏雲净化', time: '上周' }
  ],

  /* 替换净化规则示例 */
  replaceRules: [
    { id: 'rp1', name: '去除章节广告尾缀', pattern: '(本章完|请收藏本站).*$', replacement: '', scope: '章节内容', enabled: true },
    { id: 'rp2', name: '合并重复标点', pattern: '([。！？!?]){2,}', replacement: '$1', scope: '章节内容', enabled: true },
    { id: 'rp3', name: '统一引号', pattern: '“|”', replacement: '「」', scope: '章节内容', enabled: false }
  ],

  /* 阅读器示例文本（原创占位，仅用于原型演示；最终阅读内容来自书源/本地文件） */
  chapterTitles: [
    '初入江湖', '山雨欲来', '风雪夜归人', '旧识', '暗潮', '长街灯火',
    '破局', '故人重逢', '夜色如墨', '无名之辈', '风起青萍', '棋局',
    '一步之遥', '山高水长', '归途', '星火', '月下独行', '无声处',
    '落子无悔', '大梦初醒', '长夜将明', '前路', '云开', '尾声'
  ],
  chapterCount: 24,

  prose: [
    '夜色渐深，远山像一幅未干的水墨，慢慢隐入天边的暮色里。',
    '风从长街尽头吹来，卷起几片落叶，也卷起了许多年前的旧事。',
    '檐下的灯轻轻晃了一下，他停下脚步，听见远处传来更声。',
    '世间许多事，往往在转身之后，才显出它真正的分量。',
    '她把信折好收进袖中，抬头时，眼里已看不出半点波澜。',
    '长街两旁的铺子陆续打烊，只余一家茶肆还亮着灯。',
    '有些路一旦踏上，就再也没有回头的余地，这一点他早就明白。',
    '雨丝斜斜地落下来，打在青石板上，溅起一地细碎的光。',
    '他伸手推开那扇旧门，门轴发出一声悠长的轻响。',
    '故事要从很多年前说起，那时候这里还只是一座无人问津的小城。',
    '窗外的风吹动书页，烛火跳了跳，将两个人的影子拉得很长。',
    '她忽然笑了一下，像是想起了什么很久以前的事情。',
    '有些答案并不在书里，而在每一次选择之后留下的脚印里。',
    '天边泛起一线鱼肚白，漫长的一夜终于走到了尽头。',
    '他低头看着掌心的旧物，良久，才缓缓收紧手指。',
    '远处有马蹄声由远及近，惊起了林中一群栖鸟。',
    '所有人都以为故事已经结束，只有他知道，真正的开始才刚刚到来。'
  ]
};
