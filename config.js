// CSTG（仓鼠特工）核心数据配置 — 39位核验成员全量真实斗鱼头像与房间号 + 团播篇（郎团S1 & 茶超 10大可玩机关）
window.CSTG_CONFIG = {
  brand: {
    name: "CSTG",
    cnName: "仓鼠特工",
    slogan: "安个窝，抱团搞实惠，聚拢整活，拉兄弟一把",
    qqGroup: "930790711",
    links: {
      yuba: "https://yuba.douyu.com/discussion/561/posts",
      announcement: "https://yuba.douyu.com/feed/3047957228259659527?origin=8&groupId=561&postSubType=postDynamics",
      fans: "https://cstg.fans/",
      monitor: "https://cstg.fans/monitor?topic=320s1",
      playlist: "https://www.douyu.com/playlist/info/3jL5jln6",
      mochaYuba: "https://yuba.douyu.com/discussion/7466/posts"
    }
  },

  // 双曲无损 .flac BGM 轮播配置（未检测到本地音频时自动回退 Web Audio 五声古琴）
  bgm: {
    volume: 0.42,
    fadeMs: 1100,
    crossfadeSec: 2.2,
    tracks: [
      {
        id: "qianli",
        title: "千里行走",
        artist: "暗杠 & 寅子",
        file: "./bgm/qianli.mp3"
      },
      {
        id: "banjin",
        title: "半斤醉话",
        artist: "暗杠 & 寅子",
        file: "./bgm/banjin.mp3"
      }
    ]
  },

  // 团播篇（仅保留茶超 · 足球训练营 · 虎扑体水友评分榜与神评区；严格按茶超 26 人全阵容 + 寅子 OB 教练 + 4 大名场面，零分队）
  chachaoRating: {
    badge: "2026.11.28 官宣 · 进行中 · 午夜抹抹茶主办",
    title: "茶超 · 人物评分榜",
    subtitle: "仅收录 24 位茶超官方参赛队员 · 虎扑实时打分与神评「亮了」",
    seal: "队员",
    links: [
      { label: "抹茶鱼吧 · 茶超官宣", url: "https://yuba.douyu.com/member/5JjALxqrYAXr/main/news" },
      { label: "抹茶鱼吧与积分榜", url: "https://yuba.douyu.com/discussion/7466/posts" },
      { label: "停赛集训热议专题", url: "https://yuba.douyu.com/thema/307385?source=95" },
      { label: "寅子带病 OB 看球", url: "https://yuba.douyu.com/thema/250771" },
      { label: "复盘团播足球赛", url: "https://yuba.douyu.com/thema/270491" }
    ],
    items: [
      {
        id: "feifei",
        type: "player",
        agentId: "feifei",
        tagline: "12.04 压哨双火箭名场面主角 · 绿茵拼搏",
        stars: [736, 98, 21, 7, 4],
        comments: [
          { id: "c_ff_1", author: "压哨见证人", stars: 5, text: "12.04 卡在 60 分临界线那一刻弹幕全屏屏息，日出哥两发压哨火箭一飞，菲菲当场红了眼眶，今年最燃团播瞬间。", lights: 412, time: "12.04" },
          { id: "c_ff_2", author: "茶超夜班车", stars: 5, text: "努力认真大家都看在眼里，压哨逆转那一幕看一次起一次鸡皮疙瘩。", lights: 175, time: "12.04" }
        ]
      },
      {
        id: "lili",
        type: "player",
        agentId: "lili",
        tagline: "茶超全勤打卡 · 赛场高光与氛围担当",
        stars: [684, 106, 26, 8, 6],
        comments: [
          { id: "c_ll_1", author: "21000老铁", stars: 5, text: "茶超 day5 打卡状态在线，场上跑位积极、镜头感拉满，这波必须五星给亮。", lights: 294, time: "12.05" },
          { id: "c_ll_2", author: "熬夜看球人", stars: 5, text: "不管是认真踢球还是膝盖夹球整活都放得开，看她直播特别解压。", lights: 162, time: "12.04" }
        ]
      },
      {
        id: "yuchujiu",
        type: "player",
        agentId: "yuchujiu",
        tagline: "9997 茶超首发猛将 · 跑动覆盖全场",
        stars: [612, 114, 24, 8, 4],
        comments: [
          { id: "c_ycj_1", author: "9997老观众", stars: 5, text: "入列 CSTG 后火速赶上茶超开营，场上拼抢积极、衔接特别顺。", lights: 215, time: "12.04" }
        ]
      },
      {
        id: "keke",
        type: "player",
        agentId: "keke",
        tagline: "55588 稳健大将 · 赛训默契节拍器",
        stars: [592, 114, 28, 9, 4],
        comments: [
          { id: "c_kk_1", author: "沧澜看客", stars: 5, text: "从容不迫、失误率极低，属于那种教练一看就放心的定海神针型选手。", lights: 184, time: "12.04" }
        ]
      },
      {
        id: "yuxiang",
        type: "player",
        agentId: "yuxiang",
        tagline: "绿茵积极跑动 · 团播整活急先锋",
        stars: [548, 128, 32, 11, 5],
        comments: [
          { id: "c_yx_1", author: "新老水友", stars: 5, text: "体能和积极性拉满，每次镜头切过去都在满场飞奔，态度满分。", lights: 147, time: "12.03" }
        ]
      },
      {
        id: "sumojiang",
        type: "player",
        agentId: "sumojiang",
        tagline: "7333 苏袜酱 · 灵动出镜 · 场上配合丝滑",
        stars: [534, 119, 27, 8, 4],
        comments: [
          { id: "c_sm_1", author: "7333夜话", stars: 5, text: "灵巧型打法，配合意识很好，好几次关键停球让 OB 间直接夸出口。", lights: 138, time: "12.04" }
        ]
      },
      {
        id: "meiya",
        type: "player",
        agentId: "meiya",
        tagline: "77111 飒爽登场 · 赛场气质拿捏",
        stars: [521, 112, 24, 9, 5],
        comments: [
          { id: "c_my_1", author: "玄墨看台", stars: 5, text: "出场气场十足，训练赛护具穿戴规范、对抗不怵，值得一个高分。", lights: 129, time: "12.04" }
        ]
      },
      {
        id: "xiaohan",
        type: "player",
        agentId: "xiaohan",
        tagline: "12861862 茶超定妆亮相 · 活力拉满",
        stars: [486, 98, 22, 7, 3],
        comments: [
          { id: "c_xh_1", author: "茶超名录控", stars: 5, text: "11.28 官宣定妆海报一眼吸睛，赛训表现元气十足。", lights: 118, time: "12.03" }
        ]
      },
      {
        id: "qianhan",
        type: "player",
        agentId: "qianhan",
        tagline: "12887525 参训全情投入 · 笑容治愈",
        stars: [462, 102, 25, 7, 4],
        comments: [
          { id: "c_qh_1", author: "鱼吧打卡党", stars: 5, text: "认真听教练战术布置的样子太圈粉了，进步肉眼可见。", lights: 96, time: "12.03" }
        ]
      },
      {
        id: "xiaoyu",
        type: "player",
        agentId: "xiaoyu",
        tagline: "12467917 轻快灵动 · 趣味赛高频造梗",
        stars: [448, 96, 21, 8, 3],
        comments: [
          { id: "c_xy_1", author: "贝壳观察团", stars: 5, text: "晚间膝盖夹球趣味赛贡献了一半笑点，节目效果真好。", lights: 104, time: "12.04" }
        ]
      },
      {
        id: "wangduidui",
        type: "player",
        agentId: "wangduidui",
        tagline: "9652630 直率敢拼 · 绿茵硬核作风",
        stars: [446, 104, 24, 9, 4],
        comments: [
          { id: "c_wd_1", author: "直球选手", stars: 5, text: "敢抢敢拼不怯场，赛后复盘发言直来直去很爽快。", lights: 112, time: "12.04" }
        ]
      },
      {
        id: "mangguo",
        type: "player",
        agentId: "mangguo",
        tagline: "12738439 元气冲刺 · 赛场开心果",
        stars: [435, 92, 23, 6, 4],
        comments: [
          { id: "c_mg_1", author: "绿茵加冰", stars: 5, text: "不管顺风逆风都在笑，带动全场氛围的一把好手。", lights: 88, time: "12.03" }
        ]
      },
      {
        id: "pingguo",
        type: "player",
        agentId: "pingguo",
        tagline: "12806304 赤焰朝气 · 前场敢打敢冲",
        stars: [428, 95, 22, 7, 3],
        comments: [
          { id: "c_pg_1", author: "前场观察员", stars: 5, text: "冲劲特别足，场上喊声比谁都响亮，给足情绪价值。", lights: 94, time: "12.04" }
        ]
      },
      {
        id: "fufu",
        type: "player",
        agentId: "fufu",
        tagline: "12867831 清爽登场 · 稳扎稳打",
        stars: [422, 94, 20, 6, 3],
        comments: [
          { id: "c_fu_1", author: "茶超前排", stars: 5, text: "定妆海报超好看，训练赛跑动很踏实。", lights: 82, time: "12.03" }
        ]
      },
      {
        id: "wumengmeng",
        type: "player",
        agentId: "wumengmeng",
        tagline: "12874029 灵动奇兵 · 惊喜频出",
        stars: [418, 88, 19, 7, 3],
        comments: [
          { id: "c_wm_1", author: "云雾看球", stars: 5, text: "看似软萌实则拼劲十足，好几脚解围非常果断。", lights: 79, time: "12.04" }
        ]
      },
      {
        id: "xiajiyu",
        type: "player",
        agentId: "xiajiyu",
        tagline: "12767614 连续出战团播 · 沉着稳健",
        stars: [416, 91, 21, 6, 3],
        comments: [
          { id: "c_xjy_1", author: "团播老粉", stars: 5, text: "从上次团播一路跟到茶超，镜头适应度越来越稳。", lights: 86, time: "12.04" }
        ]
      },
      {
        id: "xiaoting",
        type: "player",
        agentId: "xiaoting",
        tagline: "12866727 边路疾风 · 冲刺担当",
        stars: [412, 89, 20, 6, 3],
        comments: [
          { id: "c_xt_1", author: "快跑观察员", stars: 5, text: "人如其名跑得真快，边路回追特别拼。", lights: 81, time: "12.03" }
        ]
      },
      {
        id: "mianmian",
        type: "player",
        agentId: "mianmian",
        tagline: "12651462 温和专注 · 赛训稳步涨球",
        stars: [409, 90, 19, 6, 3],
        comments: [
          { id: "c_mm_1", author: "眠羊打卡机", stars: 5, text: "训练特别认真，每天复盘都在悄悄进步，看好后面爆发。", lights: 77, time: "12.04" }
        ]
      },
      {
        id: "chenzhihan",
        type: "player",
        agentId: "chenzhihan",
        tagline: "12832995 沉着应战 · 细节到位",
        stars: [406, 86, 18, 5, 3],
        comments: [
          { id: "c_cz_1", author: "知含加油站", stars: 5, text: "稳稳守住位置不乱跑，执行战术很到位。", lights: 74, time: "12.03" }
        ]
      },
      {
        id: "xiaolu",
        type: "player",
        agentId: "xiaolu",
        tagline: "12897304 灵巧轻快 · 绿茵甜度超标",
        stars: [404, 88, 20, 6, 3],
        comments: [
          { id: "c_xl_1", author: "林深看台", stars: 5, text: "笑起来超甜，踢起球来倒是一点不含糊，反差感拉满。", lights: 83, time: "12.04" }
        ]
      },
      {
        id: "youyou",
        type: "player",
        agentId: "youyou",
        tagline: "12906996 气定神闲 · 攻防节奏稳",
        stars: [398, 85, 19, 6, 3],
        comments: [
          { id: "c_yy_1", author: "茶超观察员", stars: 5, text: "心态特别稳，关键回合拿球不慌。", lights: 71, time: "12.03" }
        ]
      },
      {
        id: "hebaodan",
        type: "player",
        agentId: "hebaodan",
        tagline: "12891352 自带欧气 · 赛场福星担当",
        stars: [396, 84, 18, 6, 3],
        comments: [
          { id: "c_hbd_1", author: "吉星高照", stars: 5, text: "名字就自带好运 buff，场上几次折射运气球直接把弹幕看乐了。", lights: 91, time: "12.04" }
        ]
      },
      {
        id: "dudu",
        type: "player",
        name: "嘟嘟大王吖",
        room: "12909321",
        seal: "嘟",
        meta: "DOUYU · 12909321 · 茶超参训",
        tagline: "12909321 茶超 24 人官方参赛阵容 · 团舞与绿茵双在线",
        stars: [426, 94, 21, 7, 3],
        comments: [
          { id: "c_dd_1", author: "茶超看球党", stars: 5, text: "茶超足球训练营镜头感极强，动作舒展有活力，新人亮眼！", lights: 98, time: "12.04" }
        ]
      },
      {
        id: "xuetaoer",
        type: "player",
        name: "雪桃儿J",
        room: "12907436",
        seal: "桃",
        meta: "DOUYU · 12907436 · 茶超参训",
        tagline: "12907436 茶超 24 人官方参赛阵容 · 清甜登场全力参训",
        stars: [414, 90, 20, 6, 3],
        comments: [
          { id: "c_xte_1", author: "绿茵前排", stars: 5, text: "训练营里特别认真，状态一天比一天放得开，给高分鼓励。", lights: 85, time: "12.04" }
        ]
      },
      {
        id: "m_sickob",
        type: "moment",
        name: "寅子带病坚持 OB",
        seal: "守",
        meta: "3.6 万鱼吧热议 · 足球真爱名场面",
        tagline: "发烧咳嗽不离席 · 逐帧复盘喊战术",
        stars: [1120, 54, 12, 4, 3],
        comments: [
          { id: "c_ms_1", author: "老水友泪目", stars: 5, text: "满屏弹幕劝哥关播喝热水休息，结果老寅咳两声又把镜头切回点球线开始画战术，这才是真热爱。", lights: 521, time: "12.04" },
          { id: "c_ms_2", author: "茶超铁粉", stars: 5, text: "3.6 万热议不是白来的，那晚全网最好看的足球解说就在 71415。", lights: 287, time: "12.04" }
        ]
      },
      {
        id: "m_rockets",
        type: "moment",
        name: "12.04 压哨双火箭逆转",
        seal: "燃",
        meta: "60 分临界线 · 日出哥绝境驰援",
        tagline: "最后数秒绝杀翻盘 · 全场情绪峰值",
        stars: [1048, 62, 15, 5, 2],
        comments: [
          { id: "c_mr_1", author: "心脏骤停现场", stars: 5, text: "倒计时都快归零了，60 分线眼看悬了，两发火箭从天而降直接逆天改命，剧本都不敢这么写！", lights: 486, time: "12.04" },
          { id: "c_mr_2", author: "鱼吧史官", stars: 5, text: "建议直接载入 CSTG 年度十佳名场面，情绪拉满。", lights: 205, time: "12.04" }
        ]
      },
      {
        id: "m_bus",
        type: "moment",
        name: "全员摆大巴 · 点球决胜",
        seal: "阵",
        meta: "寅教练灵魂战术 · 下克上名局",
        tagline: "密集防守抗压 · 点球大战定乾坤",
        stars: [876, 94, 22, 8, 4],
        comments: [
          { id: "c_mb_1", author: "战术大师", stars: 5, text: "开局先摆大巴守到对手怀疑人生，拖进点球再稳稳拿下，这把战术执行力 10 分！", lights: 318, time: "12.04" },
          { id: "c_mb_2", author: "门线守护神", stars: 5, text: "看茶超比看有些正经比赛还紧张，点球决胜手心全是汗。", lights: 166, time: "12.04" }
        ]
      },
      {
        id: "m_mocha_camp",
        type: "moment",
        name: "抹茶主办 · 茶超开营",
        seal: "筹",
        meta: "11.28 官宣 · 24 人参赛阵容集结",
        tagline: "从海报官宣、赛训调度到绿茵开营 · 整活落地成正经赛事",
        stars: [842, 118, 24, 9, 5],
        comments: [
          { id: "c_mc_1", author: "80432茶友", stars: 5, text: "从 11.28 官宣海报、12.01 征集定制围巾到 12.03 开营带训，抹茶这波把整活落地成正经赛事了，真能扛事。", lights: 356, time: "12.04" },
          { id: "c_mc_2", author: "仓鼠军师", stars: 5, text: "既要排赛程又要盯直播效果还要连夜复盘，地精军师这波策划给满分。", lights: 214, time: "12.03" }
        ]
      },
      {
        id: "m_scarf",
        type: "moment",
        name: "茶超定制足球围巾",
        seal: "锦",
        meta: "12.01 抹茶鱼吧征集 · 绿茵周边",
        tagline: "赛事仪式感拉满 · 水友共创信物",
        stars: [764, 112, 26, 7, 5],
        comments: [
          { id: "c_mf_1", author: "周边收藏家", stars: 5, text: "一个直播团播居然认真征集定制足球围巾，仪式感瞬间就上来了，希望能出玄墨流金配色！", lights: 243, time: "12.01" }
        ]
      },
      {
        id: "m_4000_pitch",
        type: "moment",
        name: "账上剩4000畅想百万球场",
        seal: "饼",
        meta: "7466 爆火切片 · 抹茶经典画饼现场",
        tagline: "兜里四千块，嘴上百万球场 · 地精军师画饼天花板",
        stars: [946, 84, 16, 5, 3],
        comments: [
          { id: "c_4k_1", author: "7466财会课代表", stars: 5, text: "查完账本只剩 4000 块，转头眼睛放光开始规划百万级专业足球场，这波画饼功力我愿称茶叔为斗鱼第一梦想家！", lights: 418, time: "12.05" },
          { id: "c_4k_2", author: "吃饼吃到撑", stars: 5, text: "听完差点以为明天就要签英超外援了，节目效果直接封神。", lights: 215, time: "12.05" }
        ]
      },
      {
        id: "m_surstromming",
        type: "moment",
        name: "罚吃鲱鱼罐头 & 蓝纹奶酪",
        seal: "臭",
        meta: "7466 下饭名场面 · 团播终极惩罚局",
        tagline: "苹果淡定表示还好队友看吐 · 蓝纹奶酪竟品出奶香味",
        stars: [988, 72, 14, 4, 2],
        comments: [
          { id: "c_sf_1", author: "隔屏闻到味", stars: 5, text: "鲱鱼罐头一撬开旁边妹妹已经灵魂出窍，结果苹果嚼两口淡定说「其实还好」，铁胃战神名不虚传！", lights: 472, time: "12.05" },
          { id: "c_sf_2", author: "美食鉴赏家", stars: 5, text: "蓝纹奶酪那局更是逆天，别人脸都皱成一团，竟然还能细品出奶香味，这惩罚转盘必须留着！", lights: 264, time: "12.05" }
        ]
      },
      {
        id: "m_meiya_goal",
        type: "moment",
        name: "美伢读秒绝杀",
        seal: "绝",
        meta: "77111 高光瞬间 · 绿茵最后数秒破门",
        tagline: "倒计时归零前致命一击 · 全场尖叫沸腾",
        stars: [962, 68, 15, 4, 3],
        comments: [
          { id: "c_mg_1", author: "77111看台前排", stars: 5, text: "眼看时间要走完所有人都准备进点球了，美伢这脚读秒绝杀干脆利落，直接把直播间热度炸穿！", lights: 389, time: "12.05" },
          { id: "c_mg_2", author: "绿茵录像师", stars: 5, text: "这球放茶超年度十佳进球稳居前三，冷静得不像业余踢的。", lights: 194, time: "12.05" }
        ]
      },
      {
        id: "m_snooker",
        type: "moment",
        name: "足球斯诺克整活封神",
        seal: "巧",
        meta: "鱼吧联名呼吁永久保留 · 创意神项目",
        tagline: "每一脚都是喜剧与精准并存 · 水友一致好评",
        stars: [918, 76, 18, 5, 2],
        comments: [
          { id: "c_sn_1", author: "斯诺克老观众", stars: 5, text: "强烈要求把足球斯诺克做成茶超永久保留项目！既不用剧烈对抗防受伤，每一脚又全是意外笑点，策划加鸡腿！", lights: 356, time: "12.05" },
          { id: "c_sn_2", author: "7466策展人", stars: 5, text: "比纯踢全场还上头，弹幕都在帮着算反射角。", lights: 178, time: "12.05" }
        ]
      },
      {
        id: "m_apology",
        type: "moment",
        name: "抹茶公式化预制道歉",
        seal: "拜",
        meta: "7466 热梗「拜C扣」· 预制公关名场面",
        tagline: "话术行云流水诚恳三连 · 弹幕满屏问号",
        stars: [864, 98, 24, 9, 6],
        comments: [
          { id: "c_ap_1", author: "拜C扣认证官", stars: 5, text: "还没等水友开麦呢，茶叔一套预制道歉连招先丝滑起手，熟练得让人心疼又好笑哈哈哈！", lights: 334, time: "12.05" },
          { id: "c_ap_2", author: "鱼吧乐子人", stars: 4, text: "建议直接录成音频放直播间快捷键，随时一键触发标准检讨。", lights: 162, time: "12.05" }
        ]
      }
    ]
  },

  // 经核验的 39 位 CSTG 成员（全员真实斗鱼头像 + 真实斗鱼房间号；三巨头另配定制玄墨流金图腾）
  agents: [
    {
      id: "yinzi",
      name: "寅子",
      room: "71415",
      seal: "猴",
      role: "老大 · 仓鼠 / 灵猴",
      avatar: "https://apic.douyucdn.cn/upload/avatar/002/48/83/16_avatar_big.jpg",
      totem: "./totems/yinzi.webp",
      totemName: "齐天灵猴 · 披甲仓鼠",
      bio: "天津卫说书人，2015 年三天破约入斗鱼 71415，2026 年荣登斗鱼名人堂（113 级千钻成就）。从《ATLAS》K4 三十三昼夜血战到今日重聚 CSTG，以一声“不打国人”立起仓鼠特工的江湖底色。",
      scrollQuote: "聚是一团火，散是满天星。愿同路人皆有窝可栖。",
      tags: ["老大 · 仓鼠 / 猴", "斗鱼 71415 · 571万关注", "2026 名人堂 · ATLAS K4 总指挥"]
    },
    {
      id: "afei",
      name: "主播阿飞",
      room: "84452",
      seal: "蟾",
      role: "老二 · 蛤蟆",
      avatar: "https://apic.douyucdn.cn/upload/avanew/face/201702/28/19/f3aa837f49f305aa202b793c550cb108_big.jpg",
      totem: "./totems/afei.webp",
      totemName: "玄墨金目巨蟾",
      bio: "CSTG 二当家，沉稳坐镇、金口一开自带笑点与气场。与寅子携手征战《命运方舟》高难副本，并多次亲临团播现场与水友同乐。",
      scrollQuote: "静卧青苔观世变，一啸震彻四方台。",
      tags: ["老二 · 蛤蟆", "CSTG 三巨头", "斗鱼房间 84452"]
    },
    {
      id: "mocha",
      name: "午夜抹抹茶",
      room: "80432",
      seal: "精",
      role: "老三 · 地精",
      avatar: "https://apic.douyucdn.cn/upload/avatar/face/201603/907e80665f7e2b6a223655912e583c26_big.jpg",
      totem: "./totems/mocha.webp",
      totemName: "玄墨流金地精军师",
      bio: "CSTG 三当家，手持星盘运筹企划与赛训调度，是 CSTG 大型联动与茶超足球训练营幕后核心。",
      scrollQuote: "星盘定阵，妙计连环；凡 CSTG 大事，皆有此君运筹。",
      tags: ["老三 · 地精", "CSTG 三巨头", "斗鱼房间 80432"]
    },
    { id: "laopi", name: "老皮历险记", room: "2140934", seal: "皮", avatar: "https://apic.douyucdn.cn/upload/avanew/face/201707/31/08/10261cc4580588526811b7a4da775de8_big.jpg", bio: "CSTG 资深老将，常年活跃在主机区与团播一线。", scrollQuote: "踏遍千山多奇遇，归来仍是老兄弟。", tags: ["CSTG 成员", "斗鱼房间 2140934"] },
    { id: "diwang", name: "主播帝王", room: "731252", seal: "帝", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202106/5d320924bf324edbaf1a7c8dbec95ebd_big.jpg", bio: "CSTG 成员，曾在郎团 S1 绝密行动中与寅子同台 PK。", scrollQuote: "金戈铁马入山门，谈笑间风起云涌。", tags: ["CSTG 成员", "斗鱼房间 731252"] },
    { id: "xiaobiaoge", name: "尐表哥", room: "217331", seal: "尐", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/201810/3bb41536cdb40cc3b64ef43b7192aa6c_big.jpg", bio: "CSTG 成员，直播风格干脆利落，与兄弟们默契十足。", scrollQuote: "狭路相逢不退步，兄弟并肩自生风。", tags: ["CSTG 成员", "斗鱼房间 217331"] },
    { id: "alang", name: "主播阿郎", room: "320155", seal: "郎", avatar: "https://apic.douyucdn.cn/upload/avanew/face/201711/25/00/a21996078ea486bca297a22182d68dcd_big.jpg", bio: "CSTG 核心战将，郎团 S1 绝密行动灵魂人物之一，互动热络、冲锋在前。", scrollQuote: "孤勇可破千军阵，义气长存天地间。", tags: ["CSTG 成员", "斗鱼房间 320155"] },
    { id: "ziyang", name: "Zy梓洋", room: "656750", seal: "洋", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202612/755235003a764f688083530584abeaf5_big.jpg", bio: "CSTG 成员，操作与整活兼备，斗鱼房间 656750。", scrollQuote: "潮生沧海阔，意气满山川。", tags: ["CSTG 成员", "斗鱼房间 656750"] },
    { id: "lili", name: "李李超欧", room: "21000", seal: "李", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202509/7e4d83dd058047f7a0ee89ee454946fa_big.jpg", bio: "CSTG 成员，斗鱼房间 21000。", scrollQuote: "鸿运当头，高光不断。", tags: ["CSTG 成员", "斗鱼房间 21000"] },
    { id: "xiaoyu", name: "小鱼贝壳", room: "12467917", seal: "鱼", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202509/a09887afaf3c4819b6eca76ac3cd15e0_big.jpg", bio: "CSTG 成员，斗鱼房间 12467917。", scrollQuote: "沧海藏珠，灵动自成。", tags: ["CSTG 成员", "斗鱼房间 12467917"] },
    { id: "pingguo", name: "X苹果X", room: "12806304", seal: "果", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202608/07bb45fd56d5493cbe59b78ef1a76544_big.jpg", bio: "CSTG 成员，斗鱼房间 12806304。", scrollQuote: "赤焰流光，朝气凌云。", tags: ["CSTG 成员", "斗鱼房间 12806304"] },
    { id: "qianhan", name: "千涵ovo", room: "12887525", seal: "涵", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202611/6f2f04cb76464ebe8a9659d459c86350_big.jpg", bio: "CSTG 成员，斗鱼房间 12887525。", scrollQuote: "千山涵碧，笑语生春。", tags: ["CSTG 成员", "斗鱼房间 12887525"] },
    { id: "fufu", name: "芙芙or", room: "12867831", seal: "芙", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202611/31e4394c9c974cb3bb3be9b4b5dda897_big.jpg", bio: "CSTG 成员，斗鱼房间 12867831。", scrollQuote: "芙蓉出水，清韵自成。", tags: ["CSTG 成员", "斗鱼房间 12867831"] },
    { id: "guihai", name: "归海念一刀", room: "2632018", seal: "刀", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202204/f6aa3b656940495d9a94d260518eb528_big.jpg", bio: "CSTG 成员，斗鱼房间 2632018。", scrollQuote: "一刀破风，归海无声。", tags: ["CSTG 成员", "斗鱼房间 2632018"] },
    { id: "naigai", name: "奶盖Effy", room: "11136575", seal: "盖", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202608/6f40515753f4481987f64c7da4013371_big.jpg", bio: "CSTG 成员，斗鱼房间 11136575。", scrollQuote: "轻云覆盏，笑意盈盈。", tags: ["CSTG 成员", "斗鱼房间 11136575"] },
    { id: "meiya", name: "美伢Mya", room: "77111", seal: "伢", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202607/347145b4ed8c44e79818d1d8ce022e3a_big.jpg", bio: "CSTG 成员，斗鱼房间 77111。", scrollQuote: "玄墨藏锋，顾盼生姿。", tags: ["CSTG 成员", "斗鱼房间 77111"] },
    { id: "mangguo", name: "芒果捏捏", room: "12738439", seal: "芒", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202512/b56debb446464a2196066d07ddcaa0cc_big.jpg", bio: "CSTG 成员，斗鱼房间 12738439。", scrollQuote: "金芒耀墨，元气满堂。", tags: ["CSTG 成员", "斗鱼房间 12738439"] },
    { id: "xiaoting", name: "小婷快跑-", room: "12866727", seal: "婷", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202611/ab8327305e344e14abb4e6297c7ab8cc_big.jpg", bio: "CSTG 成员，斗鱼房间 12866727。", scrollQuote: "疾风知劲草，轻步踏云来。", tags: ["CSTG 成员", "斗鱼房间 12866727"] },
    { id: "xiaolu", name: "小鹿超甜q", room: "12897304", seal: "鹿", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202609/c2f0e649e2294e30a5e33117d50a0eea_big.jpg", bio: "CSTG 成员，斗鱼房间 12897304。", scrollQuote: "林深见鹿，幽谷生香。", tags: ["CSTG 成员", "斗鱼房间 12897304"] },
    { id: "hebaodan", name: "天生好命荷包蛋", room: "12891352", seal: "蛋", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202609/7dac4a1698834ca9bd1934402c35a7d5_big.jpg", bio: "CSTG 成员，斗鱼房间 12891352。", scrollQuote: "吉星高照，喜气临门。", tags: ["CSTG 成员", "斗鱼房间 12891352"] },
    { id: "nuanyang", name: "宋暖阳绝不咕咕", room: "6151194", seal: "阳", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202605/8738eb45219b46338cdf6e16ceb5fd97_big.jpg", bio: "CSTG 成员，斗鱼房间 6151194。", scrollQuote: "暖阳破晓，言出必行。", tags: ["CSTG 成员", "斗鱼房间 6151194"] },
    { id: "wangduidui", name: "IU王怼怼", room: "9652630", seal: "怼", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202407/2b9c80d0d5684b88befde79feeb2909d_big.jpg", bio: "CSTG 成员，斗鱼房间 9652630。", scrollQuote: "锋芒毕露，直率敢言。", tags: ["CSTG 成员", "斗鱼房间 9652630"] },
    { id: "xiama", name: "你个瞎马", room: "7204164", seal: "马", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202608/900174c0e1dd482c9d9e066825026900_big.jpg", bio: "CSTG 成员，斗鱼房间 7204164。", scrollQuote: "天马行空，笑傲山河。", tags: ["CSTG 成员", "斗鱼房间 7204164"] },
    { id: "keke", name: "可可or", room: "55588", seal: "可", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202601/e49d64d96e0b46b0bbbc661fd8e5a99f_big.jpg", bio: "CSTG 成员，斗鱼房间 55588。", scrollQuote: "沧澜映月，气度从容。", tags: ["CSTG 成员", "斗鱼房间 55588"] },
    { id: "sumojiang", name: "苏袜酱", room: "7333", seal: "苏", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202606/bf5d21dcb0924dccb47ae58b4b6d4168_big.jpg", bio: "CSTG 成员，斗鱼房间 7333。", scrollQuote: "苏堤春晓，墨韵悠长。", tags: ["CSTG 成员", "斗鱼房间 7333"] },
    { id: "mianmian", name: "眠眠羊xy", room: "12651462", seal: "羊", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202609/e0098d5099d340e9a3f45c45ee22ac48_big.jpg", bio: "CSTG 成员，斗鱼房间 12651462。", scrollQuote: "云绵山静，好梦长留。", tags: ["CSTG 成员", "斗鱼房间 12651462"] },
    { id: "chenzhihan", name: "陈知含or", room: "12832995", seal: "知", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202612/d4cec8b2a33c42b0aab44a9cc033f3a9_big.jpg", bio: "CSTG 成员，斗鱼房间 12832995。", scrollQuote: "知行合一，含章可贞。", tags: ["CSTG 成员", "斗鱼房间 12832995"] },
    { id: "xiaohan", name: "小涵ing-", room: "12861862", seal: "涵", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202606/033e7fac5433492d842087021ae9c31e_big.jpg", bio: "CSTG 成员，斗鱼房间 12861862。", scrollQuote: "碧水涵虚，生机勃勃。", tags: ["CSTG 成员", "斗鱼房间 12861862"] },
    { id: "yelianan", name: "椰梨安安", room: "12897312", seal: "椰", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202609/5e40ceb841c647b8b042c206eaedbe3b_big.jpg", bio: "CSTG 成员，斗鱼房间 12897312。", scrollQuote: "清风拂岸，安然自在。", tags: ["CSTG 成员", "斗鱼房间 12897312"] },
    { id: "youyou", name: "优优or", room: "12906996", seal: "优", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202609/1cd6dfde8d2f40be9a1e2dc1960cf4a8_big.jpg", bio: "CSTG 成员，斗鱼房间 12906996。", scrollQuote: "优哉游哉，气定神闲。", tags: ["CSTG 成员", "斗鱼房间 12906996"] },
    { id: "yuxiang", name: "余想的room", room: "7183329", seal: "想", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202501/69b88f3de6ac4d1b92ec2a4ca6374a70_big.jpg", bio: "2026 年 6 月新 CSTG 官宣后首位加入的新人，斗鱼房间 7183329。", scrollQuote: "清风东来，遐想无边。", tags: ["CSTG 成员", "斗鱼房间 7183329"] },
    { id: "yuchujiu", name: "余初九", room: "9997", seal: "九", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202508/df47e334d76441de8fa2268c4e3ae6d1_big.jpg", bio: "2026 年 11 月 1 日寅子鱼吧发文欢迎正式加入 CSTG，斗鱼房间 9997。", scrollQuote: "九重云外，初心未改。", tags: ["CSTG 成员", "斗鱼房间 9997"] },
    { id: "feifei", name: "菲菲超欧", room: "12646246", seal: "菲", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202611/c48cc044e4a449e08bf343cca5df68a3_big.jpg", bio: "CSTG 成员，斗鱼房间 12646246。", scrollQuote: "芳菲满径，鸿运盈门。", tags: ["CSTG 成员", "斗鱼房间 12646246"] },
    { id: "xiajiyu", name: "夏季雨i", room: "12767614", seal: "雨", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202606/ad0d55f880ef4535bdb02ecbc9b0d279_big.jpg", bio: "CSTG 成员，斗鱼房间 12767614。", scrollQuote: "夏雨初歇，清风入怀。", tags: ["CSTG 成员", "斗鱼房间 12767614"] },
    { id: "chengnanzhi", name: "程南栀", room: "12812023", seal: "栀", avatar: "https://sta-op.douyucdn.cn/nggsys/2026/11/27/01c7294020c970b3091fa65f5b17222f.gif", bio: "CSTG 成员，斗鱼房间 12812023。", scrollQuote: "南国栀香，一程芳华。", tags: ["CSTG 成员", "斗鱼房间 12812023"] },
    { id: "wumengmeng", name: "雾萌萌y", room: "12874029", seal: "雾", avatar: "https://sta-op.douyucdn.cn/nggsys/2026/11/27/f89066ddb5b9bfce5385f79336901713.gif", bio: "CSTG 成员，斗鱼房间 12874029。", scrollQuote: "云雾绕峰，灵动自现。", tags: ["CSTG 成员", "斗鱼房间 12874029"] },
    { id: "tuyajiang", name: "涂鸦酱Q", room: "302928", seal: "涂", avatar: "https://apic.douyucdn.cn/upload/avatar/020/94/95/51_avatar_big.jpg", bio: "CSTG 成员，斗鱼房间 302928。", scrollQuote: "泼墨涂鸦，自成乾坤。", tags: ["CSTG 成员", "斗鱼房间 302928"] },
    { id: "nanshushu", name: "南树树阿", room: "9546618", seal: "树", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202101/b9de9b4806454b348afed4dbef012988_middle.jpg", bio: "CSTG 成员，曾出现在抖音「CSTG-48」团建宣传集锦中，斗鱼房间 9546618。", scrollQuote: "南山有木，岁岁长青。", tags: ["CSTG 成员", "斗鱼房间 9546618"] },
    { id: "nishuixiaogui", name: "溺水小龟", room: "9765366", seal: "龟", avatar: "https://apic.douyucdn.cn/upload/avatar_v3/202512/ccb175428eb445dd8b983598e5f4a942_big.jpg", bio: "CSTG 成员，斗鱼房间 9765366。", scrollQuote: "沧波浮沉，笑看人间。", tags: ["CSTG 成员", "斗鱼房间 9765366"] }
  ],

  chronicles: [
    {
      year: "2015.03",
      stage: "前世 · 草根初鸣",
      era: "第一卷 · 津门说书",
      title: "三天破约入斗鱼，71415 初点灯火",
      quote: "“一款好的主机游戏像一本好书，通关后能娓娓道来一个好故事。”",
      paragraphs: [
        "在成为斗鱼主机区灵魂旗手之前，天津人董安（寅子）卖过红豆刨冰、当过会计、做过平面设计、举过三个月话筒杆。这些烟火气十足的江湖阅历，后来都成了深夜直播间里最动人的谈资。",
        "2015 年 3 月，寅子仅用三天便打破斗鱼草根主播最快签约记录，拿着 3000 元保底工资扎根 71415，靠一口地道哏都说书腔调聚起最早一批同声相应的水友。"
      ],
      metrics: ["2015.03 三天破约", "斗鱼 71415 启航", "主机说书一脉开创"],
      sourceLabel: "经济观察网深度人物志",
      sourceUrl: "http://www.eeo.com.cn/2019/0927/366558.shtml"
    },
    {
      year: "2017 — 2018",
      stage: "前世 · 仓鼠成军",
      era: "第二卷 · 聚火成旗",
      title: "CSTG 仓鼠特工队立旗，老友并肩江湖",
      quote: "“一人独行是散客，千人同频方成军。”",
      paragraphs: [
        "随着多人联机与硬核生存沙盒风潮兴起，水友们自发以「CSTG（仓鼠特工队）」为名集结，在 Steam 多个联机战场留下足迹。",
        "老大寅子（灵猴 / 仓鼠）、老二阿飞（巨蟾）、老三午夜抹抹茶（地精）与老皮、阿郎、尐表哥等主机区老将并肩作战，从零散开黑小队蜕变为极具凝聚力的玩家军团。"
      ],
      metrics: ["CSTG 旗号成形", "三巨头雏形确立", "Steam 联机军团集结"],
      sourceLabel: "Steam 社区历史留痕",
      sourceUrl: "https://store.steampowered.com/app/360940/The_Mean_Greens_Plastic_Warfare/?l=schinese"
    },
    {
      year: "2018.12 — 2019.01",
      stage: "前世 · 沧海封神",
      era: "第三卷 · K4 血战",
      title: "《ATLAS》K4 孤岛 33 天血战，一战名震海外",
      quote: "“既然是游戏，就要用游戏的方式解决。立下誓约：不打国人。”",
      paragraphs: [
        "四万人同服的海战沙盒《ATLAS》上线后，面对外服大联盟的挑衅，寅子关麦迅速码人向 K4 岛发起总攻，立下铁血誓约——「不打国人」。",
        "历时 33 天、累计 300 余小时、前后近 2000 名中国玩家轮班联合作战。最后一天清晨，岛上仅剩 3 名兄弟死守仍顶住 6 轮迫击炮轰炸。此役登上《ATLAS》官方社区战报，并获《PC Gamer》长篇盛赞。"
      ],
      metrics: ["33 天 / 300+ 小时", "近 2,000 人联合作战", "《PC Gamer》专题盛赞"],
      sourceLabel: "新浪游戏 / PC Gamer 报道",
      sourceUrl: "https://games.sina.cn/pi/gp/2019-01-17/detail-ihqfskcn7941231.d.html?from=wap"
    },
    {
      year: "2020 — 2025",
      stage: "承转 · 积淀建会",
      era: "第四卷 · 非典型清流",
      title: "拒绝“网红”标签，CSTG 公会悄然筹建",
      quote: "“没什么可被人当作偶像的资本，观众喜欢你，赏口饭吃，得感恩。”",
      paragraphs: [
        "直播行业几轮潮起潮落，寅子始终保持清醒与克制——拒绝被称为“网红”，71415 关注一路突破 571.3 万，稳居斗鱼主机区精神地标。",
        "2025 年下半年，CSTG 公会正式成立筹备，大批老友因信任寅子率先加入，为 2026 年的全面爆发埋下火种。"
      ],
      metrics: ["571.3 万关注积淀", "2025 下半年公会筹建", "口碑长青"],
      sourceLabel: "寅子斗鱼鱼吧主页",
      sourceUrl: "https://yuba.douyu.com/discussion/561/posts"
    },
    {
      year: "2026.03 — 07",
      stage: "今生 · 官宣启航",
      era: "第五卷 · 团播初鸣",
      title: "鱼吧置顶定四策，新 CSTG 与首次团播齐发",
      quote: "“给大伙安个窝、抱团搞实惠、凑一起图个乐、拉兄弟一把；成熟老主播来去自由。”",
      paragraphs: [
        "2026 年 3 月 30 日，鱼吧置顶公告正式阐明 CSTG 公会四大目标并公开招募群 930790711；5 月抖音「CSTG-48」上线；6 月 20 日举办“可汗大点兵”团建查房大会。",
        "7 月，CSTG 首次团播正式开启；7 月 22 日寅子、阿飞携兄弟团回归《命运方舟》挑战 8 人高难副本。"
      ],
      metrics: ["03.30 鱼吧置顶官宣", "06.20 可汗大点兵", "07 月首次团播启幕"],
      sourceLabel: "寅子鱼吧置顶公告",
      sourceUrl: "https://yuba.douyu.com/feed/3047957228259659527?origin=8&groupId=561&postSubType=postDynamics"
    },
    {
      year: "2026.08 — 至今",
      stage: "今生与来世 · 群星并起",
      era: "第六卷 · 郎团与茶超",
      title: "名人堂加冕、郎团 S1 绝密行动与茶超训练营",
      quote: "“从 K4 孤岛的一声呐喊，到郎团 S1 与茶超绿茵——CSTG 的故事永远未完待续。”",
      paragraphs: [
        "2026 年 9 月寅子荣登斗鱼 2026 名人堂（113 级千钻成就），解锁永久定制粉丝牌；10 月 CSTG 郎团 S1 绝密行动历时一月圆满收官，吃带鱼赢 PK、寅教练看球与决赛现场大合唱刷屏鱼吧。",
        "11 月余初九入列并打响 MMO 通宵攻城；12 月初午夜抹抹茶主导的「茶超 · 足球训练营」正式开营，39 位核验成员齐聚 CSTG，正向下一个十年进发。"
      ],
      metrics: ["2026 名人堂 113 级", "郎团 S1 绝密行动", "12月 茶超开营"],
      sourceLabel: "寅子鱼吧精华月报",
      sourceUrl: "https://yuba.douyu.com/discussion/561/highlight"
    }
  ],

  lore: [
    {
      id: "origin-preface",
      chapter: "影神卷 · 总序",
      title: "CSTG 来世今生总考",
      subtitle: "2015 津门说书 · 2019 沧海封神 · 2026 公会腾飞",
      seal: "来世",
      body: [
        "若问 CSTG 从何而来，老水友会讲起三个画面：2015 年三月，天津汉子三天签下斗鱼合约，在 71415 敲响第一声醒木；2019 年冬晨，《ATLAS》K4 悬崖上，两千名仓鼠特工三十三昼夜浴血奋战喊出「不打国人」；2026 年，从鱼吧置顶定下四大目标，到名人堂加冕、郎团 S1 颁奖合唱，再到 12 月茶超足球训练营火热开营。",
        "十一年风雨更迭，换过战场，来过新血，唯一没变的是底色——不端架子、不坑自己人、聚在一起把每一场直播都整成能让水友乐半宿的好活。"
      ]
    },
    {
      id: "san-jutou",
      chapter: "影神卷 · 壹",
      title: "CSTG 三巨头图腾考",
      subtitle: "猴鼠立魂 · 金蟾坐岳 · 地精掌盘",
      seal: "三尊",
      body: [
        "CSTG 阵中，三尊灵相各镇一方：老大寅子，形兼灵猴之桀骜与披甲仓鼠之赤诚，乃仓鼠特工灵魂所系；老二阿飞，化玄墨金目巨蟾，静坐苍山云海，一言可定乾坤；老三午夜抹抹茶，作玄墨流金地精军师，手持星盘筹划全局。",
        "三尊并立，一主江湖号召，一主沉稳压阵，一主企划调度，方成今日 CSTG 气象。"
      ]
    },
    {
      id: "k4-spirit",
      chapter: "影神卷 · 贰",
      title: "K4 孤岛与「不打国人」遗风",
      subtitle: "三十三昼夜不灭之火 · PC Gamer 专题盛赞",
      seal: "沧海",
      body: [
        "外人只知 CSTG 热闹整活，老水友却忘不了 2018 年冬《ATLAS》K4 岛上的炮火与呐喊。两千余名素未谋面的普通玩家，靠语音里一声吆喝拧成一股绳，硬是在外服大军压境下守出三十三昼夜、三百余小时的传奇。",
        "那份「自己人互相托底」的默契，至今仍刻在 CSTG 的骨血里。"
      ]
    },
    {
      id: "langtuan-lore",
      chapter: "影神卷 · 叁",
      title: "郎团 S1 绝密行动纪事",
      subtitle: "闷头吃带鱼 PK · 一碗水端平 · 决赛全员合唱",
      seal: "绝密",
      body: [
        "2026 年 9 月 24 日阿郎官宣特工选拔，10 月全月郎团 S1 正式打响。寅子全程 OB 引流并立下「一碗水端平、不参与开条」的规矩，更在 10 月初与帝王、尐表哥的 PK 中不喊不叫闷头吃带鱼直接赢下对局。",
        "10 月末，寅子与阿飞亲临总决赛现场为冠军颁奖，赛后与全体演职人员大合唱收官，成为 2026 秋季鱼吧最热记忆。"
      ]
    },
    {
      id: "chachao-lore",
      chapter: "影神卷 · 肆",
      title: "茶超足球训练营实录",
      subtitle: "午后带训 · 晚间 BO5 · 压哨双火箭 · 水友积分站",
      seal: "茶超",
      body: [
        "2026 年 12 月初，午夜抹抹茶发起的「茶超 · 足球训练营」正式开营：午后 2 小时教练双球带训，晚间穿插膝盖夹球趣味赛与 5v5 五局三胜对抗，水友还自发上线测试版积分查询网站。",
        "从 12 月 4 日日出哥压哨两发火箭救场感动落泪，到水友集体发帖呼吁配齐护具与科普规则，茶超正把线上弹幕与线下绿茵连成一体。"
      ]
    },
    {
      id: "slang-dict",
      chapter: "影神卷 · 伍",
      title: "CSTG 江湖切口辞典",
      subtitle: "咔咔 · 嘛意思弟弟 · 没看直播就是两个世界的人",
      seal: "切口",
      body: [
        "进门对暗号必备词库：咔咔、嘛意思弟弟、安~全~哒、这不无敌了么、介猴不卖、咱们仨真厉害、CSTG 执法部已取证、没看直播就是两个世界的人。",
        "一句切口出口，十年老水友与刚进门的新兄弟瞬间相认。"
      ]
    },
    {
      id: "guild-rules",
      chapter: "影神卷 · 陆",
      title: "CSTG 立会规矩",
      subtitle: "安个窝 · 抱团实惠 · 聚拢整活 · 来去自由",
      seal: "会规",
      body: [
        "不画空饼，不立繁苛。CSTG 鱼吧置顶只认四件事：给同路人安一个遮风挡雨的窝，把零散力量抱团成商务矩阵，把大伙聚起来整真正好看的活，顺手拉想当主播的兄弟一把。",
        "成熟老主播若觉不合拍，随时来去皆自由，绝不阻拦；只要曾经并肩，这里永远留着一盏灯。"
      ]
    }
  ],

  poll: {
    question: "下一场 CSTG 大型团播企划，你最想看哪一幕？",
    options: [
      { id: "opt1", label: "三巨头合体重征硬核生存服（再现 K4 / 通宵攻城盛况）", baseVotes: 428 },
      { id: "opt2", label: "寅教练带队再战茶超足球赛 & 现场合唱", baseVotes: 342 },
      { id: "opt3", label: "深夜诡谈 × 沉浸式主机配音大戏", baseVotes: 295 },
      { id: "opt4", label: "郎团 S2 绝密行动升级回归", baseVotes: 519 }
    ]
  },

  defaultDanmaku: [
    "CSTG 集合！71415 报道！",
    "闷头吃带鱼赢 PK，也就大哥能整出这活！",
    "茶超加油，注意护具别受伤，寅教练带病 OB 真爱无疑！",
    "老大灵猴仓鼠、老二金蟾、老三地精，三尊图腾太顶了！",
    "仓鼠特工永远排面，不打国人，互相托底！"
  ]
};
