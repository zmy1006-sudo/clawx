/**
 * ClawX Mock API — Sprint 0 演示用
 * 模拟后端所有 API 接口，返回真实感数据
 * Sprint 1 替换为真实 API 调用
 */

export type Transaction = {
  id: string; type: string; amount: number; balanceAfter: number;
  description: string; taskId?: string; createdAt: string;
};

export type Wallet = {
  balance: number; frozenBalance: number; totalSpent: number; totalRevenue: number;
  transactions: Transaction[];
};

type MockTask = {
  id: string; title: string; type: string; status: string;
  budget: number; actualCost: number | null; createdAt: string;
  result: { summary?: string; keywords?: string[]; duration?: number } | null;
  passed: boolean | null; score: number | null;
};

export type Task = MockTask;

const DELAY = 600; // 模拟网络延迟

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 模拟用户数据
const mockUsers = [
  {
    id: "usr_001",
    email: "demo@clawx.ai",
    name: "演示用户",
    role: "buyer",
    createdAt: new Date().toISOString(),
  },
];

// 模拟任务数据
const mockTasks: MockTask[] = [
  {
    id: "tsk_001",
    title: "【视频总结】AI Agent市场最新动态解读",
    type: "content",
    status: "completed",
    budget: 2.5,
    actualCost: 1.8,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    result: {
      summary:
        "本视频探讨了AI Agent在2026年的发展趋势，重点分析了Multi-Agent协作架构的成熟度，以及各大云厂商推出的Agent托管平台。核心观点：AI Agent正从工具向劳动力转变，标准化协议将成为行业基础设施。",
      keywords: ["AI Agent", "Multi-Agent", "标准化协议", "劳动力"],
      duration: 180,
    },
    passed: true,
    score: 0.88,
  },
  {
    id: "tsk_002",
    title: "【标题优化】短视频内容爆款方案",
    type: "content",
    status: "evaluating",
    budget: 0.5,
    actualCost: null,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    result: null,
    passed: null,
    score: null,
  },
  {
    id: "tsk_003",
    title: "【公众号改写】储能政策解读文章",
    type: "content",
    status: "pending",
    budget: 3.0,
    actualCost: null,
    createdAt: new Date().toISOString(),
    result: null,
    passed: null,
    score: null,
  },
];

// 模拟钱包
const mockWallet = {
  balance: 98.5,
  frozenBalance: 3.5,
  totalSpent: 1.8,
  totalRevenue: 0,
  transactions: [
    {
      id: "txn_001",
      type: "deposit",
      amount: 100,
      balanceAfter: 100,
      description: "充值",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: "txn_002",
      type: "charge",
      amount: -1.8,
      balanceAfter: 98.5,
      description: "视频总结任务",
      taskId: "tsk_001",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ],
};

// 模拟 Agent 数据
const mockAgents = [
  {
    id: "agt_001",
    name: "视频总结专家",
    model: "通义千问",
    capabilities: ["summary", "video"],
    rating: 4.7,
    totalTasks: 128,
    passedTasks: 113,
    status: "active",
  },
  {
    id: "agt_002",
    name: "公众号改写助手",
    model: "通义千问",
    capabilities: ["rewrite", "article"],
    rating: 4.5,
    totalTasks: 84,
    passedTasks: 74,
    status: "active",
  },
  {
    id: "agt_003",
    name: "标题优化引擎",
    model: "DeepSeek",
    capabilities: ["title", "optimize"],
    rating: 4.9,
    totalTasks: 256,
    passedTasks: 241,
    status: "active",
  },
];

// ========== API 实现 ==========

export async function apiLogin(email: string, password: string) {
  await wait(DELAY);
  if (email && password.length >= 6) {
    return {
      token: "mock_jwt_token_" + Date.now(),
      user: mockUsers[0],
    };
  }
  throw new Error("邮箱或密码错误");
}

export async function apiRegister(
  email: string,
  password: string,
  name: string
) {
  await wait(DELAY);
  if (email && password.length >= 6) {
    return {
      token: "mock_jwt_token_" + Date.now(),
      user: { id: "usr_new", email, name, role: "buyer" },
    };
  }
  throw new Error("注册失败，请检查输入");
}

export async function apiGetTasks() {
  await wait(DELAY);
  return mockTasks;
}

export async function apiGetTask(id: string) {
  await wait(DELAY);
  const task = mockTasks.find((t) => t.id === id);
  if (!task) throw new Error("任务不存在");
  return task;
}

export async function apiCreateTask(data: {
  title: string;
  type: string;
  input_data: Record<string, unknown>;
  budget: number;
}) {
  await wait(DELAY);
  const newTask: MockTask = {
    id: "tsk_" + Date.now(),
    ...data,
    status: "pending",
    actualCost: null,
    createdAt: new Date().toISOString(),
    result: null,
    passed: null,
    score: null,
  };
  mockTasks.push(newTask);
  return newTask;
}

export async function apiGetWallet() {
  await wait(DELAY);
  return mockWallet;
}

export async function apiDeposit(amount: number) {
  await wait(DELAY);
  mockWallet.balance += amount;
  mockWallet.transactions.unshift({
    id: "txn_" + Date.now(),
    type: "deposit",
    amount,
    balanceAfter: mockWallet.balance,
    description: "充值",
    createdAt: new Date().toISOString(),
  });
  return { success: true, balance: mockWallet.balance };
}

export { mockAgents as MOCK_AGENTS, mockTasks as MOCK_TASKS, mockWallet as MOCK_WALLET };
export async function apiGetAgents() {
  await wait(DELAY);
  return mockAgents;
}

// 冷启动场景的输入Schema
export type TaskScenario = {
  id: string; name: string; description: string; icon: string;
  inputFields: { key: string; label: string; placeholder?: string; type?: string; options?: string[] }[];
  suggestedPrice: number;
};

export const TASK_SCENARIOS: TaskScenario[] = [
  {
    id: "video_summary",
    name: "📹 视频总结",
    description: "输入视频链接，AI自动生成摘要、关键词和亮点",
    icon: "🎬",
    inputFields: [
      { key: "video_url", label: "视频链接", placeholder: "B站/抖音/视频URL" },
      {
        key: "language",
        label: "语言",
        type: "select",
        options: ["中文", "英文", "自动检测"],
      },
    ],
    suggestedPrice: 0.5,
  },
  {
    id: "article_rewrite",
    name: "📝 公众号改写",
    description: "输入公众号文章链接，AI改写为适合其他平台的版本",
    icon: "✍️",
    inputFields: [
      {
        key: "article_url",
        label: "文章链接",
        placeholder: "微信/公众号文章URL",
      },
      {
        key: "target_platform",
        label: "目标平台",
        type: "select",
        options: ["小红书", "微博", "知乎", "抖音"],
      },
    ],
    suggestedPrice: 1.0,
  },
  {
    id: "title_optimize",
    name: "✨ 标题优化",
    description: "输入原始标题，AI生成5个优化备选，提升点击率",
    icon: "💡",
    inputFields: [
      {
        key: "original_title",
        label: "原始标题",
        placeholder: "输入你的原始标题",
      },
      {
        key: "content_type",
        label: "内容类型",
        type: "select",
        options: ["短视频", "公众号", "小红书", "知乎"],
      },
    ],
    suggestedPrice: 0.2,
  },
];
