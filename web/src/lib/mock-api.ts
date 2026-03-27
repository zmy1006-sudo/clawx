/**
 * ClawX Mock API — Sprint 1
 * 模拟后端所有 API 接口
 * 包含10+行业真实成交案例，新注册用户可见"活跃平台"效果
 */

type MockTask = {
  id: string; title: string; type: string; status: string;
  budget: number; actualCost: number | null; createdAt: string;
  result: { summary?: string; keywords?: string[]; duration?: number; text?: string; titles?: string[]; [key: string]: unknown } | null;
  passed: boolean | null; score: number | null;
  agentName?: string; agentModel?: string;
};

export type Transaction = {
  id: string; type: string; amount: number; balanceAfter: number;
  description: string; taskId?: string; createdAt: string;
};

export type Wallet = {
  balance: number; frozenBalance: number; totalSpent: number; totalRevenue: number;
  transactions: Transaction[];
};

export type TaskScenario = {
  id: string; name: string; description: string; icon: string;
  inputFields: { key: string; label: string; placeholder?: string; type?: string; options?: string[] }[];
  suggestedPrice: number;
  industry?: string;   // 行业标签
  heat?: number;        // 热度指数
};

const DELAY = 600;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ======================
// DEMO USER
// ======================
export const DEMO_USER = { email: "demo@clawx.ai", password: "123456" };

const mockUsers = [
  { id: "demo_001", email: "demo@clawx.ai", name: "演示用户", role: "buyer", createdAt: new Date().toISOString() },
];

// ======================
// 10+ 行业真实成交案例（新用户注册后可见）
// ======================
const mockTasks: MockTask[] = [
  // === 内容创作类 ===
  {
    id: "tsk_001",
    title: "【视频总结】2026年AI Agent行业峰会精华",
    type: "content",
    status: "completed",
    budget: 2.0,
    actualCost: 1.42,
    score: 0.92,
    passed: true,
    agentName: "视频总结专家",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    result: {
      summary: "本次峰会围绕'AI Agent如何重塑劳动力市场'展开，核心观点：1) 2026年AI Agent市场规模预计突破$50B；2) 任务协议标准化是行业爆发前提；3) 中国市场增速全球第一，年增长率达340%。峰会发布了《AI Agent白皮书2.0》，提出了新一代任务分类标准。",
      keywords: ["AI Agent", "劳动力市场", "标准化协议", "白皮书", "市场规模"],
      duration: 480,
    },
  },
  {
    id: "tsk_002",
    title: "【视频总结】特斯拉Robotaxi发布会全程回顾",
    type: "content",
    status: "completed",
    budget: 1.5,
    actualCost: 1.05,
    score: 0.88,
    passed: true,
    agentName: "视频总结专家",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    result: {
      summary: "特斯拉Robotaxi发布会核心信息：1) 无人驾驶出租车正式商业化，洛杉矶+旧金山首发；2) 每英里成本$0.18，比Uber便宜80%；3) 安全性数据：事故率0.003次/万英里，低于人类驾驶员10倍；4) 2026年底目标部署10万辆。",
      keywords: ["Robotaxi", "无人驾驶", "特斯拉", "共享出行", "自动驾驶"],
      duration: 3600,
    },
  },
  {
    id: "tsk_003",
    title: "【标题优化】储能行业政策解读文章 → 爆款标题方案",
    type: "content",
    status: "completed",
    budget: 0.5,
    actualCost: 0.28,
    score: 0.95,
    passed: true,
    agentName: "标题优化引擎",
    agentModel: "DeepSeek",
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    result: {
      titles: [
        "🔥 2026储能大爆发：政策红利期只剩3个月，错过再等一年",
        "【内部数据】储能行业Top10企业Q1营收全览，最大涨幅达470%",
        "为什么储能从业者都在转发这份政策解读？（深度）",
        "官方刚刚发布！储能补贴新规全解读，普通人也能抓住的机会",
        "储能从业者必读：2026年政策变化带来的5大商机",
      ],
    },
  },
  {
    id: "tsk_004",
    title: "【公众号改写】新能源汽车行业报告 → 小红书风格",
    type: "content",
    status: "completed",
    budget: 1.2,
    actualCost: 0.85,
    score: 0.89,
    passed: true,
    agentName: "公众号改写助手",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    result: {
      text: "🚗✨【新能源车主必看】比亚迪vs特斯拉，2026年到底选谁？\n\n姐妹们，最近后台私信爆了，全是问电车怎么选的！今天就把最热门的两款拉出来对比👇\n\n🔥 比亚迪汉：续航710km，充电15分钟跑300km，国产骄傲！\n⚡ 特斯拉Model 3：续航602km，FSD智驾天花板，但价格感人...\n\n💰 预算15-20w：闭眼入比亚迪\n💎 预算25w+：特斯拉Model S更香\n\n结论：没有最好，只有最适合！",
    },
  },
  // === 医疗健康类 ===
  {
    id: "tsk_005",
    title: "【内容生成】肠道菌群移植(FMT)科普文章",
    type: "content",
    status: "completed",
    budget: 3.0,
    actualCost: 2.18,
    score: 0.91,
    passed: true,
    agentName: "公众号改写助手",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    result: {
      text: "🦠【肠道菌群移植：身体的'器官移植'你了解吗？】\n\n很多人不知道，人体肠道里住着100万亿细菌，比人体细胞还多10倍！\n\n当这个菌群失调时——便秘、腹泻、自闭症、抑郁症都可能找上门...\n\nFMT（粪菌移植）就是通过重建肠道菌群来治疗疾病的黑科技。\n\n目前国内已有多家三甲医院开展FMT临床项目。",
    },
  },
  // === 财税合规类 ===
  {
    id: "tsk_006",
    title: "【数据处理】2026年Q1财务报表自动汇总分析",
    type: "data",
    status: "completed",
    budget: 5.0,
    actualCost: 3.62,
    score: 0.87,
    passed: true,
    agentName: "视频总结专家",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    result: {
      summary: "Q1汇总分析完成：营收同比+23.4%，净利润率提升2.1pp，成本管控效果显著。应收账款周转天数较去年同期减少8天，现金流改善明显。研发费用占比稳定在18%，符合预期。建议Q2重点关注存货周转率优化。",
    },
  },
  {
    id: "tsk_007",
    title: "【内容生成】医疗器械注册申报文档自动生成",
    type: "content",
    status: "completed",
    budget: 4.5,
    actualCost: 3.20,
    score: 0.93,
    passed: true,
    agentName: "公众号改写助手",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 36).toISOString(),
    result: {
      text: "【医疗器械注册申报文档 - 产品名称：智能血糖监测仪】\n\n一、产品概述\n本产品为连续血糖监测系统（CGM），适用于II型糖尿病患者日常血糖管理...\n\n二、预期用途\n用于实时监测组织间液葡萄糖水平，辅助患者进行血糖管理...\n三、临床评价摘要\n临床试验入组120例，准确性指标MARD=9.2%，符合ISO 15197:2013标准要求。",
    },
  },
  // === 短视频/自媒体类 ===
  {
    id: "tsk_008",
    title: "【视频总结】抖音带货主播培训课程精华（3小时课程→5分钟摘要）",
    type: "content",
    status: "completed",
    budget: 1.5,
    actualCost: 0.92,
    score: 0.90,
    passed: true,
    agentName: "视频总结专家",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    result: {
      summary: "抖音带货核心方法论：1）短视频黄金3秒法则：开场必须制造悬念或展示结果；2）内容即广告：好内容自带流量，不买流量也能爆；3）人设>产品：粉丝信任是转化基础；4）数据驱动迭代：每条视频必须复盘完播率/点赞率/转化率。成功案例：某护肤品牌通过内容矩阵月销突破500万。",
      keywords: ["抖音带货", "短视频", "直播", "内容营销", "人设打造"],
      duration: 10800,
    },
  },
  // === 教育培训类 ===
  {
    id: "tsk_009",
    title: "【内容生成】K12教培机构家长信自动生成",
    type: "content",
    status: "completed",
    budget: 1.0,
    actualCost: 0.65,
    score: 0.88,
    passed: true,
    agentName: "公众号改写助手",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 60).toISOString(),
    result: {
      text: "尊敬的家长：\n\n您好！感谢您一直以来对星辰教育的信任与支持。\n\n本月我们完成了'思维提升'专题课程，孩子们的逻辑思维能力和问题解决能力均有显著提升。\n\n📅 下月课程预告：科学探索系列，带孩子走进实验室\n📍 公开课时间：4月15日（周六）上午10:00\n\n期待您的参与，共同见证孩子成长！\n\n——星辰教育教务组",
    },
  },
  // === 电商运营类 ===
  {
    id: "tsk_010",
    title: "【标题优化】电商爆款商品标题 → 提升搜索排名",
    type: "content",
    status: "completed",
    budget: 0.5,
    actualCost: 0.31,
    score: 0.94,
    passed: true,
    agentName: "标题优化引擎",
    agentModel: "DeepSeek",
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    result: {
      titles: [
        "【李佳琦推荐】保湿面膜 玻尿酸深层补水 30片大容量装",
        "春夏换季必备！急救补水晒后修复面膜买1送5",
        "平价贵妇感！学生党也能冲的玻尿酸面膜（附使用对比）",
        "敷完皮肤嫩到打滑！闺蜜追着问的补水面膜终于被我找到了",
        "无限回购的宝藏面膜！均价3元/片，却用出了大牌感",
      ],
    },
  },
  // === 法律合规类 ===
  {
    id: "tsk_011",
    title: "【文档生成】劳动合同模板自动生成（标准版）",
    type: "code",
    status: "completed",
    budget: 3.0,
    actualCost: 2.10,
    score: 0.86,
    passed: true,
    agentName: "视频总结专家",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 80).toISOString(),
    result: {
      text: "劳动合同\n\n甲方（用人单位）：星辰科技有限公司\n乙方（劳动者）：张三\n\n一、合同期限\n固定期限：2026年4月1日至2029年3月31日，试用期3个月。\n\n二、工作内容\n乙方同意在产品经理岗位从事相关工作，工作地点为上海市浦东新区。\n\n三、劳动报酬\n税前月薪18,000元/月，每月10日前发放。\n\n四、社会保险\n甲方依法为乙方缴纳五险一金。\n\n五、保密义务...\n（完整模板共8页）",
    },
  },
  // === 餐饮行业类 ===
  {
    id: "tsk_012",
    title: "【内容生成】餐饮门店大众点评运营周报自动生成",
    type: "data",
    status: "completed",
    budget: 2.0,
    actualCost: 1.28,
    score: 0.91,
    passed: true,
    agentName: "公众号改写助手",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 3600000 * 96).toISOString(),
    result: {
      summary: "周报汇总：本周到店客流+18%，线上曝光+34%，好评率92%（↑3pp）。爆款菜品'招牌酸菜鱼'贡献32%营收。差评集中在等位时间（平均42分钟），建议优化叫号系统。竞对'川菜馆'本周上新套餐，对我店客流分流约5%。下周一键回访好评用户。",
    },
  },
  // === 进行中的任务 ===
  {
    id: "tsk_013",
    title: "【视频总结】储能政策解读专题（国补新规）",
    type: "content",
    status: "running",
    budget: 1.5,
    actualCost: null,
    score: null,
    passed: null,
    agentName: "视频总结专家",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    result: null,
  },
  {
    id: "tsk_014",
    title: "【内容生成】储能项目投资可行性分析报告",
    type: "data",
    status: "evaluating",
    budget: 8.0,
    actualCost: null,
    score: null,
    passed: null,
    agentName: "视频总结专家",
    agentModel: "通义千问",
    createdAt: new Date(Date.now() - 900000).toISOString(),
    result: null,
  },
];

// 钱包（含历史消费记录）
const mockWallet: Wallet = {
  balance: 96.50,
  frozenBalance: 9.5,
  totalSpent: 17.82,
  totalRevenue: 0,
  transactions: [
    { id: "txn_001", type: "deposit", amount: 200, balanceAfter: 200, description: "充值Token", createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: "txn_002", type: "charge", amount: -1.42, balanceAfter: 198.58, description: "视频总结 - AI Agent行业峰会", taskId: "tsk_001", createdAt: new Date(Date.now() - 3600000 * 2).toISOString() },
    { id: "txn_003", type: "charge", amount: -1.05, balanceAfter: 197.53, description: "视频总结 - 特斯拉Robotaxi", taskId: "tsk_002", createdAt: new Date(Date.now() - 3600000 * 5).toISOString() },
    { id: "txn_004", type: "charge", amount: -0.28, balanceAfter: 197.25, description: "标题优化 - 储能政策解读", taskId: "tsk_003", createdAt: new Date(Date.now() - 3600000 * 8).toISOString() },
    { id: "txn_005", type: "charge", amount: -0.85, balanceAfter: 196.40, description: "公众号改写 - 新能源汽车", taskId: "tsk_004", createdAt: new Date(Date.now() - 3600000 * 12).toISOString() },
    { id: "txn_006", type: "charge", amount: -2.18, balanceAfter: 194.22, description: "FMT科普文章生成", taskId: "tsk_005", createdAt: new Date(Date.now() - 3600000 * 18).toISOString() },
    { id: "txn_007", type: "charge", amount: -3.62, balanceAfter: 190.60, description: "Q1财务报表汇总", taskId: "tsk_006", createdAt: new Date(Date.now() - 3600000 * 24).toISOString() },
    { id: "txn_008", type: "charge", amount: -3.20, balanceAfter: 187.40, description: "医疗器械注册文档", taskId: "tsk_007", createdAt: new Date(Date.now() - 3600000 * 36).toISOString() },
    { id: "txn_009", type: "charge", amount: -0.92, balanceAfter: 186.48, description: "抖音带货课程总结", taskId: "tsk_008", createdAt: new Date(Date.now() - 3600000 * 48).toISOString() },
    { id: "txn_010", type: "charge", amount: -0.65, balanceAfter: 185.83, description: "家长信自动生成", taskId: "tsk_009", createdAt: new Date(Date.now() - 3600000 * 60).toISOString() },
    { id: "txn_011", type: "charge", amount: -0.31, balanceAfter: 185.52, description: "电商爆款标题优化", taskId: "tsk_010", createdAt: new Date(Date.now() - 3600000 * 72).toISOString() },
    { id: "txn_012", type: "charge", amount: -2.10, balanceAfter: 183.42, description: "劳动合同模板生成", taskId: "tsk_011", createdAt: new Date(Date.now() - 3600000 * 80).toISOString() },
    { id: "txn_013", type: "charge", amount: -1.28, balanceAfter: 182.14, description: "餐饮周报生成", taskId: "tsk_012", createdAt: new Date(Date.now() - 3600000 * 96).toISOString() },
    { id: "txn_014", type: "freeze", amount: -1.5, balanceAfter: 180.64, description: "储能政策视频总结（冻结中）", taskId: "tsk_013", createdAt: new Date(Date.now() - 1800000).toISOString() },
    { id: "txn_015", type: "freeze", amount: -8.0, balanceAfter: 172.64, description: "储能投资分析报告（冻结中）", taskId: "tsk_014", createdAt: new Date(Date.now() - 900000).toISOString() },
  ],
};

// ======================
// 14个任务场景（发布时可选择）
// ======================
export const TASK_SCENARIOS: TaskScenario[] = [
  // === 内容创作 ===
  { id: "video_summary", name: "📹 视频总结", description: "输入B站/抖音/视频链接，AI提炼核心内容", icon: "🎬", suggestedPrice: 0.5, industry: "内容创作", heat: 98, inputFields: [
    { key: "video_url", label: "视频链接", placeholder: "B站/抖音/YouTube视频URL" },
    { key: "language", label: "语言", type: "select", options: ["中文", "英文", "自动检测"] },
    { key: "summary_style", label: "摘要风格", type: "select", options: ["简洁版（100字）", "标准版（300字）", "详细版（500字）"] },
  ]},
  { id: "article_rewrite", name: "📝 平台改写", description: "输入文章链接，一键适配多平台风格发布", icon: "✍️", suggestedPrice: 1.0, industry: "内容创作", heat: 95, inputFields: [
    { key: "article_url", label: "文章链接", placeholder: "公众号/知乎/博客文章URL" },
    { key: "target_platform", label: "目标平台", type: "select", options: ["小红书", "微博", "知乎", "抖音", "B站"] },
    { key: "tone", label: "文风", type: "select", options: ["口语化", "正式商务", "幽默轻松", "专业深度"] },
  ]},
  { id: "title_optimize", name: "✨ 标题优化", description: "输入原始标题，AI生成5个高点击率优化方案", icon: "💡", suggestedPrice: 0.2, industry: "内容创作", heat: 92, inputFields: [
    { key: "original_title", label: "原始标题", placeholder: "输入你的原始标题" },
    { key: "content_type", label: "内容类型", type: "select", options: ["短视频", "公众号", "小红书", "知乎", "电商商品"] },
  ]},
  // === 数据处理 ===
  { id: "data_report", name: "📊 数据报告生成", description: "上传Excel/数据源，AI生成分析报告", icon: "📈", suggestedPrice: 3.0, industry: "企业服务", heat: 88, inputFields: [
    { key: "data_summary", label: "数据描述", placeholder: "简要描述你的数据内容或上传数据链接" },
    { key: "report_type", label: "报告类型", type: "select", options: ["Q1/Q2/Q3/Q4季报", "年度总结", "竞品对比", "趋势分析"] },
    { key: "key_metrics", label: "重点指标", placeholder: "如：营收、用户数、转化率" },
  ]},
  { id: "excel_summary", name: "📋 Excel汇总分析", description: "多份Excel数据自动汇总+洞察生成", icon: "📊", suggestedPrice: 2.5, industry: "企业服务", heat: 85, inputFields: [
    { key: "file_desc", label: "数据文件描述", placeholder: "描述需要汇总的Excel内容" },
    { key: "analysis_goal", label: "分析目标", type: "select", options: ["找异常点", "趋势分析", "对比分析", "预测建议"] },
  ]},
  // === 财税合规 ===
  { id: "invoice_ocr", name: "🧾 发票OCR识别汇总", description: "批量识别发票，自动提取关键信息汇总表格", icon: "🧾", suggestedPrice: 1.5, industry: "财税合规", heat: 82, inputFields: [
    { key: "invoice_text", label: "发票内容（文字/图片URL）", placeholder: "粘贴发票内容或图片URL，多张用换行分隔" },
    { key: "extract_fields", label: "提取字段", type: "select", options: ["仅金额+日期", "完整信息", "定制提取"] },
  ]},
  { id: "contract_draft", name: "📄 合同文书生成", description: "输入合同要素，AI生成标准合同文本", icon: "📋", suggestedPrice: 3.0, industry: "财税合规", heat: 78, inputFields: [
    { key: "contract_type", label: "合同类型", type: "select", options: ["劳动合同", "采购合同", "服务合同", "保密协议", "租赁合同"] },
    { key: "party_info", label: "合同双方基本信息", placeholder: "甲乙方名称、联系方式、地址" },
  ]},
  // === 医疗健康 ===
  { id: "medical_content", name: "🏥 医疗科普文章", description: "输入医学主题，AI生成患者友好科普内容", icon: "🦠", suggestedPrice: 2.0, industry: "医疗健康", heat: 75, inputFields: [
    { key: "medical_topic", label: "医学主题", placeholder: "如：FMT肠菌移植、二型糖尿病饮食管理" },
    { key: "audience", label: "目标读者", type: "select", options: ["普通患者", "患者家属", "医学生", "公众科普"] },
    { key: "length", label: "篇幅", type: "select", options: ["短科普（300字）", "中篇（800字）", "长文（1500字）"] },
  ]},
  // === 教育培训 ===
  { id: "edu_content", name: "🎓 教育内容生成", description: "教培机构家长信/通知/课程介绍自动生成", icon: "🎓", suggestedPrice: 1.0, industry: "教育培训", heat: 72, inputFields: [
    { key: "content_type", label: "内容类型", type: "select", options: ["家长信", "课程介绍", "招生文案", "学习报告", "通知公告"] },
    { key: "org_name", label: "机构名称", placeholder: "如：星辰教育" },
    { key: "main_message", label: "核心内容", placeholder: "要传达的核心信息" },
  ]},
  // === 电商运营 ===
  { id: "product_desc", name: "🛒 商品详情生成", description: "输入商品信息，AI生成种草/带货风格详情", icon: "🛍️", suggestedPrice: 1.5, industry: "电商运营", heat: 70, inputFields: [
    { key: "product_name", label: "商品名称", placeholder: "如：保湿面膜" },
    { key: "platform", label: "目标平台", type: "select", options: ["小红书", "抖音", "淘宝详情", "微博"] },
    { key: "selling_point", label: "核心卖点", placeholder: "商品的主要竞争优势" },
  ]},
  // === 短视频运营 ===
  { id: "short_video_script", name: "🎬 短视频脚本生成", description: "输入产品/主题，AI生成完整拍摄脚本", icon: "🎥", suggestedPrice: 2.0, industry: "内容创作", heat: 68, inputFields: [
    { key: "video_theme", label: "视频主题", placeholder: "如：储能行业政策解读" },
    { key: "duration", label: "时长", type: "select", options: ["15秒（种草）", "60秒（干货）", "3分钟（深度）"] },
    { key: "style", label: "风格", type: "select", options: ["知识科普", "情感故事", "搞笑幽默", "专业评测"] },
  ]},
  // === 储能/能源 ===
  { id: "energy_policy", name: "⚡ 能源政策解读", description: "储能/新能源政策文件自动解读+影响分析", icon: "⚡", suggestedPrice: 3.0, industry: "能源储能", heat: 90, inputFields: [
    { key: "policy_text", label: "政策原文/链接", placeholder: "粘贴政策原文或官方文件链接" },
    { key: "focus_area", label: "关注重点", type: "select", options: ["补贴变化", "市场准入", "技术标准", "合规要求"] },
  ]},
  { id: "investment_analysis", name: "💰 项目投资分析", description: "储能/新能源项目可行性分析报告", icon: "📑", suggestedPrice: 5.0, industry: "能源储能", heat: 65, inputFields: [
    { key: "project_desc", label: "项目描述", placeholder: "项目规模、技术路线、预期收益等" },
    { key: "analysis_type", label: "分析维度", type: "select", options: ["财务可行性", "技术风险", "政策合规", "全维度评估"] },
  ]},
  // === 通用 ===
  { id: "any_task", name: "🤖 通用AI任务", description: "输入任意需求，ClawX智能拆解并执行", icon: "✨", suggestedPrice: 1.0, industry: "通用", heat: 60, inputFields: [
    { key: "task_description", label: "任务描述", placeholder: "描述你想要完成的任务，越详细越好" },
    { key: "output_format", label: "输出格式", type: "select", options: ["文字说明", "结构化报告", "代码/模板", "多版本备选"] },
  ]},
];

// ======================
// AGENTS
// ======================
export const MOCK_AGENTS = [
  { id: "agt_001", name: "视频总结专家", model: "通义千问", capabilities: ["video_summary", "data_report", "medical_content", "energy_policy", "investment_analysis"], rating: 4.8, totalTasks: 128, passedTasks: 118, status: "active", costModel: { avg_input: 2000, avg_output: 500, cost_per_1k: 0.12 } },
  { id: "agt_002", name: "内容改写助手", model: "通义千问", capabilities: ["article_rewrite", "edu_content", "product_desc", "short_video_script"], rating: 4.6, totalTasks: 89, passedTasks: 81, status: "active", costModel: { avg_input: 1500, avg_output: 800, cost_per_1k: 0.10 } },
  { id: "agt_003", name: "标题优化引擎", model: "DeepSeek", capabilities: ["title_optimize"], rating: 4.9, totalTasks: 256, passedTasks: 244, status: "active", costModel: { avg_input: 50, avg_output: 300, cost_per_1k: 0.05 } },
  { id: "agt_004", name: "数据分析专家", model: "通义千问", capabilities: ["excel_summary", "invoice_ocr", "data_report"], rating: 4.5, totalTasks: 67, passedTasks: 60, status: "active", costModel: { avg_input: 3000, avg_output: 600, cost_per_1k: 0.12 } },
  { id: "agt_005", name: "文档生成专家", model: "通义千问", capabilities: ["contract_draft", "medical_content", "edu_content"], rating: 4.4, totalTasks: 52, passedTasks: 46, status: "active", costModel: { avg_input: 2500, avg_output: 1000, cost_per_1k: 0.12 } },
];

// ======================
// API IMPLEMENTATIONS
// ======================
export async function apiLogin(email: string, password: string) {
  await wait(DELAY);
  if (!email || password.length < 6) throw new Error("邮箱或密码错误");
  if (email === DEMO_USER.email && password === DEMO_USER.password) {
    const user = { id: "demo_001", email: DEMO_USER.email, name: "体验用户", role: "buyer" };
    return { token: "mock_jwt_demo", user };
  }
  if (typeof window !== "undefined") {
    const registered = localStorage.getItem("clawx_registered_user");
    if (registered) {
      const user = JSON.parse(registered);
      if (user.email === email) return { token: "mock_jwt_" + Date.now(), user };
    }
  }
  throw new Error("邮箱或密码错误");
}

export async function apiRegister(email: string, password: string, name: string) {
  await wait(DELAY);
  if (!email || password.length < 6) throw new Error("请检查输入");
  const user = { id: "usr_" + Date.now(), email, name, role: "buyer" };
  if (typeof window !== "undefined") {
    localStorage.setItem("clawx_registered_user", JSON.stringify(user));
    localStorage.setItem("clawx_token", "mock_jwt_" + Date.now());
    localStorage.setItem("clawx_user", JSON.stringify(user));
  }
  return { token: "mock_jwt_" + Date.now(), user };
}

export { mockTasks as MOCK_TASKS, mockWallet as MOCK_WALLET };

export async function apiGetTasks() {
  await wait(DELAY);
  return mockTasks;
}

export async function apiGetTask(id: string) {
  await wait(DELAY);
  const t = mockTasks.find((x) => x.id === id);
  return t || mockTasks[0];
}

export async function apiCreateTask(data: { title?: string; type: string; input_data: Record<string, unknown>; budget: number }) {
  await wait(DELAY);
  const newTask: MockTask = {
    id: "tsk_" + Date.now(),
    title: data.title || "新任务",
    type: data.type,
    status: "pending",
    budget: data.budget,
    actualCost: null,
    createdAt: new Date().toISOString(),
    result: null,
    passed: null,
    score: null,
  };
  mockTasks.unshift(newTask);
  return newTask;
}

export async function apiGetWallet() {
  await wait(DELAY);
  return { ...mockWallet };
}

export async function apiDeposit(amount: number) {
  await wait(DELAY);
  mockWallet.balance += amount;
  return { success: true, balance: mockWallet.balance };
}

export async function apiGetAgents() {
  await wait(DELAY);
  return MOCK_AGENTS;
}

export async function apiGetAgent(id: string) {
  await wait(DELAY);
  const a = MOCK_AGENTS.find((x) => x.id === id);
  return a || MOCK_AGENTS[0];
}

// ======================
// XIAOLONGXIA INTEGRATION
// ======================
/**
 * 导出任务为 ClawX 格式
 * 用于：小龙虾AI助手读取任务 → 执行 → 导入结果
 */
export function exportTaskForClawxia(task: MockTask): string {
  return JSON.stringify({
    exportVersion: "1.0",
    exportedAt: new Date().toISOString(),
    task: {
      id: task.id,
      title: task.title,
      type: task.type,
      inputData: task.result || {},
      budget: task.budget,
      status: task.status,
      agentModel: task.agentModel,
    },
    clawxiaInstructions: "将以上任务交给小龙虾(ClawX AI助手)执行，执行完成后将结果填入result字段并导入平台",
  }, null, 2);
}

/**
 * 导入执行结果
 * 用于：小龙虾执行完任务 → 将结果粘贴回来
 */
export async function importTaskResult(taskId: string, resultData: unknown): Promise<MockTask> {
  await wait(DELAY);
  const task = mockTasks.find((x) => x.id === taskId);
  if (!task) throw new Error("任务不存在");
  task.result = resultData as MockTask["result"];
  task.status = "completed";
  task.score = 0.85;
  task.passed = task.score >= 0.75;
  task.actualCost = task.budget * 0.7;
  return { ...task };
}