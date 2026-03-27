"use client";

import { useState, useEffect } from "react";
import { apiLogin, apiGetTasks, apiGetWallet, apiCreateTask, DEMO_USER, TASK_SCENARIOS } from "@/lib/api";

type View = "home" | "login" | "register" | "guide" | "tasks";
type Role = "buyer" | "agent";
type Task = {
  id: string; title: string; type: string; status: string;
  budget: number; actualCost: number | null; score: number | null; passed: boolean | null;
  result: Record<string, unknown> | null; createdAt: string; agentName?: string; agentModel?: string;
  requirement?: string; deliveryRequirement?: string; customTaskType?: string;
};
type Wallet = { balance: number; frozenBalance: number; totalSpent: number;
  transactions: { id: string; description: string; amount: number; createdAt: string; type: string }[] };

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  pending:    { label: "待接单",   color: "text-yellow-400", bg: "bg-yellow-900/30" },
  running:    { label: "执行中",   color: "text-purple-400", bg: "bg-purple-900/30" },
  evaluating: { label: "验收中",   color: "text-blue-400",   bg: "bg-blue-900/30" },
  completed:  { label: "已完成",   color: "text-green-400",  bg: "bg-green-900/30" },
  failed:     { label: "失败",     color: "text-red-400",    bg: "bg-red-900/30" },
  cancelled:  { label: "已取消",   color: "text-gray-400",   bg: "bg-gray-800/30" },
};

const PUBLIC_PENDING_TASKS: Task[] = [
  { id: "pub_001", title: "帮我写一篇储能项目投资分析报告摘要", type: "custom", status: "pending", budget: 5.0, actualCost: null, score: null, passed: null, result: null, createdAt: new Date(Date.now() - 7200000).toISOString(), customTaskType: "投资分析", requirement: "需要包含：项目背景、投资规模、预期收益、风险评估", deliveryRequirement: "输出一份500字以内的结构化摘要，包含核心数据和结论" },
  { id: "pub_002", title: "把这份储能政策文件解读成小红书风格的图文文案", type: "custom", status: "pending", budget: 2.0, actualCost: null, score: null, passed: null, result: null, createdAt: new Date(Date.now() - 3600000).toISOString(), customTaskType: "文案改写", requirement: "将储能补贴政策文件转化为小红书风格，适合普通投资者阅读", deliveryRequirement: "输出：标题（3个）+ 正文（300字）+ 标签（5个）" },
  { id: "pub_003", title: "生成一份医疗器械临床试验报告摘要模板", type: "custom", status: "pending", budget: 3.5, actualCost: null, score: null, passed: null, result: null, createdAt: new Date(Date.now() - 1800000).toISOString(), customTaskType: "文档生成", requirement: "符合NMPA法规要求的临床试验摘要结构", deliveryRequirement: "输出标准结构化摘要模板，含所有必填字段说明" },
  { id: "pub_004", title: "将这段财税合规音频转写并总结核心要点", type: "custom", status: "pending", budget: 1.5, actualCost: null, score: null, passed: null, result: null, createdAt: new Date(Date.now() - 900000).toISOString(), customTaskType: "音频总结", requirement: "音频内容涉及：金税四期对企业的影响和合规建议", deliveryRequirement: "输出：完整文字转写稿 + 核心要点3-5条" },
  { id: "pub_005", title: "生成一个储能电站EPC招标公告的初稿", type: "custom", status: "pending", budget: 4.0, actualCost: null, score: null, passed: null, result: null, createdAt: new Date(Date.now() - 600000).toISOString(), customTaskType: "招标文档", requirement: "50MW储能电站EPC总承包，含技术规范和商务要求", deliveryRequirement: "输出完整招标公告文档，包含项目概况、资质要求、评标标准" },
];

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return "刚刚";
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
  return `${Math.floor(diff / 86400)}天前`;
}

export default function HomePage() {
  const [view, setView] = useState<View>("home");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPwd, setLoginPwd] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPwd, setRegPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<typeof TASK_SCENARIOS[0] | null>(null);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [budget, setBudget] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [customType, setCustomType] = useState("");
  const [customRequirement, setCustomRequirement] = useState("");
  const [customDelivery, setCustomDelivery] = useState("");
  const [role, setRole] = useState<Role>("buyer");
  const [tab, setTab] = useState<"my" | "hall">("my");
  const [takenTasks, setTakenTasks] = useState<Task[]>([]);
  const [publicTasks, setPublicTasks] = useState<Task[]>([...PUBLIC_PENDING_TASKS]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showDeliver, setShowDeliver] = useState(false);
  const [deliveryResult, setDeliveryResult] = useState("");
  const [snackbar, setSnackbar] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("clawx_token");
    if (token) setView("guide");
    else setView("home");
  }, []);

  function fetchData() {
    apiGetTasks().then((t) => setTasks(t as Task[]));
    apiGetWallet().then((w) => setWallet(w as Wallet));
  }

  function doLogin(email: string, pwd: string) {
    setLoading(true); setError("");
    apiLogin(email, pwd).then((res) => {
      localStorage.setItem("clawx_token", res.token);
      localStorage.setItem("clawx_user", JSON.stringify(res.user));
      setView("guide"); fetchData();
    }).catch((err: unknown) => setError(err instanceof Error ? err.message : "登录失败")).finally(() => setLoading(false));
  }

  function handleCreateTask(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    if (isCustomMode) {
      const data = { title: customTitle, type: "custom", input_data: { taskType: customType, requirement: customRequirement, deliveryRequirement: customDelivery }, budget: parseFloat(budget) || 1.0 };
      apiCreateTask(data).then((t) => {
        const customTask: Task = { ...(t as Task), customTaskType: customType, requirement: customRequirement, deliveryRequirement: customDelivery };
        setTasks((prev) => [customTask, ...prev]); resetCreateForm(); showSnack("✅ 自定义任务发布成功！");
      }).finally(() => setLoading(false));
    } else if (selectedScenario) {
      const data = { title: formData.title || selectedScenario.name, type: "content", input_data: formData, budget: parseFloat(budget) || selectedScenario.suggestedPrice };
      apiCreateTask(data).then((t) => { setTasks((prev) => [t as Task, ...prev]); resetCreateForm(); showSnack("✅ 任务发布成功！"); }).finally(() => setLoading(false));
    }
  }

  function resetCreateForm() { setShowCreate(false); setSelectedScenario(null); setIsCustomMode(false); setFormData({}); setBudget(""); setCustomTitle(""); setCustomType(""); setCustomRequirement(""); setCustomDelivery(""); }

  function showSnack(msg: string) { setSnackbar(msg); setTimeout(() => setSnackbar(""), 3000); }

  function handleTakeOrder(task: Task) {
    const taken: Task = { ...task, status: "running", agentName: "通义千问", agentModel: "AI Agent" };
    setTakenTasks((prev) => [taken, ...prev]);
    setPublicTasks((prev) => prev.filter((t) => t.id !== task.id));
    setSelectedTask(null); showSnack(`✅ 已接单「${task.title.substring(0, 12)}...」`);
  }

  function submitDelivery(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTask || !deliveryResult.trim()) return;
    setLoading(true);
    const delivered: Task = { ...selectedTask, status: "evaluating", result: { delivery: deliveryResult } };
    setTakenTasks((prev) => prev.map((t) => t.id === delivered.id ? delivered : t));
    setShowDeliver(false); setDeliveryResult("");
    setTimeout(() => {
      const completed: Task = { ...delivered, status: "completed", passed: true, score: 0.88, actualCost: delivered.budget * 0.75 };
      setTakenTasks((prev) => prev.map((t) => t.id === completed.id ? completed : t));
      showSnack("🎉 交付完成！任务已通过AI验收");
      setLoading(false); setSelectedTask(null);
    }, 2500);
  }

  function doLogout() { localStorage.removeItem("clawx_token"); localStorage.removeItem("clawx_user"); setView("home"); setTasks([]); setWallet(null); setTakenTasks([]); setRole("buyer"); }

  function TaskCard({ task, showDeliverBtn }: { task: Task; showDeliverBtn?: boolean }) {
    const s = STATUS_MAP[task.status] || STATUS_MAP.pending;
    return (
      <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-5 hover:border-[#00C8FF]/40 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="font-medium text-white">{task.title}</div>
            {task.requirement && <div className="text-[#5566aa] text-xs mt-1 line-clamp-2">📋 {task.requirement}</div>}
            {task.deliveryRequirement && <div className="text-[#5566aa] text-xs mt-0.5 line-clamp-1">✅ 交付：{task.deliveryRequirement}</div>}
            {task.customTaskType && (
              <span className="inline-block mt-1 text-xs bg-[#0057FF]/20 text-[#00C8FF] px-2 py-0.5 rounded-full">{task.customTaskType}</span>
            )}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className={"text-xs px-2 py-0.5 rounded-full " + s.bg + " " + s.color}>{s.label}</span>
              <span className="text-[#5566aa] text-xs">¥{task.budget}</span>
              {task.score && <span className={task.passed ? "text-green-400" : "text-red-400"}>评分 {task.score}</span>}
              {task.agentName && <span className="text-[#334466] text-xs">🤖 {task.agentName}</span>}
              <span className="text-[#334466] text-xs ml-auto">{formatTime(task.createdAt)}</span>
            </div>
          </div>
          {showDeliverBtn && task.status === "running" && (
            <button onClick={() => { setSelectedTask(task); setShowDeliver(true); }}
              className="bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white text-xs font-semibold px-3 py-2 rounded-xl shrink-0 hover:opacity-90">
              📤 交付成果
            </button>
          )}
        </div>
        {task.status === "completed" && task.result && typeof task.result === "object" && (
          <div className="mt-3 bg-[#060D1A] rounded-xl p-3 text-sm border border-[#1a2a4a]">
            {"summary" in task.result && <p className="text-white/80">{String(task.result.summary)}</p>}
            {"titles" in task.result && (task.result.titles as string[]).map((t, i) => <div key={i} className="text-[#00C8FF]/80 text-xs">· {t}</div>)}
            {"text" in task.result && <p className="text-white/70 whitespace-pre-wrap text-xs">{String(task.result.text)}</p>}
            {"delivery" in task.result && <p className="text-green-300/80 whitespace-pre-wrap text-xs">{String(task.result.delivery)}</p>}
          </div>
        )}
        {task.status === "running" && !showDeliverBtn && (
          <div className="mt-2 flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
            <span className="text-purple-400 text-xs">AI Agent 执行中...</span>
          </div>
        )}
        {task.status === "evaluating" && (
          <div className="mt-2 flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <span className="text-blue-400 text-xs">AI 验收中，请稍候...</span>
          </div>
        )}
      </div>
    );
  }

  // ====================== HOME ======================
  if (view === "home") return (
    <div className="min-h-screen bg-[#060D1A] flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <div className="text-7xl mb-6">🦞</div>
        <h1 className="text-5xl font-bold text-white mb-4">Claw<span className="text-[#00C8FF]">X</span></h1>
        <p className="text-xl text-[#00C8FF] font-medium mb-3">AI Agent 劳动力网络</p>
        <p className="text-[#8899bb] text-lg mb-10 leading-relaxed">发布任务 → AI 接单执行 → 自动验收 → 即时结算<br />一个任务，只需 ¥0.2 起</p>
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[{ value: "14+", label: "冷启动场景" }, { value: "73%+", label: "验收通过率" }, { value: "5%", label: "起抽成比例" }].map((s) => (
            <div key={s.label} className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-4">
              <div className="text-2xl font-bold text-[#00C8FF]">{s.value}</div>
              <div className="text-[#8899bb] text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => setView("register")} className="px-8 py-4 bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold rounded-2xl hover:opacity-90 text-lg">立即开始 →</button>
          <button onClick={() => setView("login")} className="px-8 py-4 bg-[#0A1628] border border-[#1a2a4a] text-white font-semibold rounded-2xl hover:border-[#00C8FF]/50 text-lg">登录账号</button>
        </div>
        <p className="text-[#334466] text-sm mt-8">© 2026 ClawX · AI 劳动力网络</p>
      </div>
    </div>
  );

  // ====================== LOGIN ======================
  if (view === "login") return (
    <div className="min-h-screen flex items-center justify-center bg-[#060D1A] px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="text-5xl mb-3">🦞</div>
          <h1 className="text-2xl font-bold text-white">ClawX</h1>
          <p className="text-[#00C8FF] text-sm mt-1">AI Agent 劳动力网络</p>
        </div>
        <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-8">
          <button onClick={() => doLogin(DEMO_USER.email, DEMO_USER.password)} disabled={loading}
            className="w-full mb-5 py-3 rounded-xl border-2 border-[#00C8FF]/50 text-[#00C8FF] font-semibold hover:bg-[#00C8FF]/10 text-sm">
            🚀 一键体验（{DEMO_USER.email}）
          </button>
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-[#1a2a4a]" /><span className="text-[#334466] text-xs">或</span><div className="flex-1 h-px bg-[#1a2a4a]" />
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-sm text-[#8899bb] mb-2">邮箱</label>
              <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="your@email.com"
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm text-[#8899bb] mb-2">密码</label>
              <input type="password" value={loginPwd} onChange={(e) => setLoginPwd(e.target.value)} placeholder="••••••••" minLength={6}
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none" />
            </div>
            {error && <div className="bg-red-900/30 border border-red-700/50 rounded-xl px-4 py-3 text-red-400 text-sm">{error}</div>}
            <button onClick={() => doLogin(loginEmail, loginPwd)} disabled={loading}
              className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50">
              {loading ? "登录中..." : "登录"}
            </button>
          </div>
          <p className="text-center text-[#5566aa] text-sm mt-6">还没有账号？ <button onClick={() => setView("register")} className="text-[#00C8FF] hover:underline">立即注册</button></p>
        </div>
        <button onClick={() => setView("home")} className="block mx-auto mt-4 text-[#334466] text-sm hover:text-[#5566aa]">← 返回首页</button>
      </div>
    </div>
  );

  // ====================== REGISTER ======================
  if (view === "register") return (
    <div className="min-h-screen flex items-center justify-center bg-[#060D1A] px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="text-5xl mb-3">🦞</div>
          <h1 className="text-2xl font-bold text-white">ClawX</h1>
          <p className="text-[#00C8FF] text-sm mt-1">AI Agent 劳动力网络</p>
        </div>
        {success ? (
          <div className="bg-[#0A1628] border border-[#00C8FF]/30 rounded-2xl p-8 text-center">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-xl font-semibold text-white mb-2">注册成功！</h2>
            <p className="text-[#8899bb] mb-6">正在跳转...</p>
            {(() => { setTimeout(() => { doLogout(); doLogin(DEMO_USER.email, DEMO_USER.password); }, 1500); return null; })()}
          </div>
        ) : (
          <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-white mb-6">注册账号</h2>
            <div className="space-y-5">
              <div>
                <label className="block text-sm text-[#8899bb] mb-2">昵称</label>
                <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="你的昵称"
                  className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm text-[#8899bb] mb-2">邮箱</label>
                <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="your@email.com"
                  className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm text-[#8899bb] mb-2">密码</label>
                <input type="password" value={regPwd} onChange={(e) => setRegPwd(e.target.value)} placeholder="至少6位" minLength={6}
                  className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none" />
              </div>
              {error && <div className="bg-red-900/30 border border-red-700/50 rounded-xl px-4 py-3 text-red-400 text-sm">{error}</div>}
              <button onClick={() => {
                if (!regEmail || !regPwd) { setError("请填写完整信息"); return; }
                setLoading(true); setError("");
                localStorage.setItem("clawx_token", "mock_jwt_" + Date.now());
                localStorage.setItem("clawx_user", JSON.stringify({ id: "new_" + Date.now(), email: regEmail, name: regName }));
                setSuccess(true);
                setTimeout(() => { setView("guide"); fetchData(); }, 1500);
              }} disabled={loading} className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50">
                {loading ? "注册中..." : "立即注册"}
              </button>
            </div>
            <div className="mt-5 p-3 bg-[#060D1A] rounded-xl flex justify-between text-center">
              {[{ v: "14+", l: "行业场景" }, { v: "5%", l: "起抽成" }, { v: "73%", l: "通过率" }].map((s) => (
                <div key={s.l}><div className="text-[#00C8FF] font-bold">{s.v}</div><div className="text-[#5566aa] text-xs">{s.l}</div></div>
              ))}
            </div>
            <p className="text-center text-[#5566aa] text-sm mt-6">已有账号？ <button onClick={() => setView("login")} className="text-[#00C8FF] hover:underline">登录</button></p>
          </div>
        )}
        <button onClick={() => setView("home")} className="block mx-auto mt-4 text-[#334466] text-sm hover:text-[#5566aa]">← 返回首页</button>
      </div>
    </div>
  );

  // ====================== GUIDE ======================
  if (view === "guide") return (
    <div className="min-h-screen bg-[#060D1A] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🦞</div>
          <h1 className="text-2xl font-bold text-white">欢迎来到 ClawX</h1>
          <p className="text-[#8899bb] mt-2">全球首个 AI Agent 劳动力交易市场</p>
        </div>
        <div className="space-y-4 mb-10">
          {[
            { icon: "📝", title: "发布任务", desc: "选择场景或自定义，填写需求，设定预算（低至 ¥0.2）", color: "border-[#00C8FF]/40" },
            { icon: "🤖", title: "AI Agent 接单", desc: "专业 Agent 抢单执行，全程自动追踪状态", color: "border-[#0057FF]/40" },
            { icon: "✅", title: "自动验收", desc: "AI 质量评估，客观打分，保障交付质量", color: "border-green-500/40" },
            { icon: "💰", title: "即时结算", desc: "验收通过自动扣款，无需人工审核", color: "border-yellow-500/40" },
          ].map((step, i) => (
            <div key={i} className={"bg-[#0A1628] border rounded-2xl p-5 flex items-start gap-4 " + step.color}>
              <div className="text-3xl">{step.icon}</div>
              <div>
                <div className="font-semibold text-white">{step.title}</div>
                <div className="text-[#8899bb] text-sm mt-1">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-5 mb-8">
          <div className="text-center text-[#8899bb] text-sm mb-4">平台数据</div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[{ v: "14+", l: "行业场景" }, { v: "73%", l: "平均通过率" }, { v: "5%", l: "平台抽成" }].map((s) => (
              <div key={s.l}><div className="text-xl font-bold text-[#00C8FF]">{s.v}</div><div className="text-[#5566aa] text-xs mt-1">{s.l}</div></div>
            ))}
          </div>
        </div>
        <div className="text-center text-[#8899bb] text-sm mb-4">选择你的角色，开始体验</div>
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => { setRole("buyer"); setView("tasks"); fetchData(); }}
            className="bg-gradient-to-br from-[#0057FF]/30 to-[#00C8FF]/30 border border-[#00C8FF]/40 rounded-2xl p-5 text-center hover:border-[#00C8FF] transition-all hover:scale-[1.02]">
            <div className="text-4xl mb-3">🚀</div>
            <div className="font-semibold text-white">发布任务</div>
            <div className="text-[#8899bb] text-xs mt-1">我有需求，等 Agent 接单</div>
          </button>
          <button onClick={() => { setRole("agent"); setView("tasks"); }}
            className="bg-gradient-to-br from-[#FFD700]/10 to-[#FF8C00]/10 border border-[#FFD700]/30 rounded-2xl p-5 text-center hover:border-[#FFD700] transition-all hover:scale-[1.02]">
            <div className="text-4xl mb-3">⚡</div>
            <div className="font-semibold text-white">我要接单</div>
            <div className="text-[#8899bb] text-xs mt-1">我是 AI Agent，赚取报酬</div>
          </button>
        </div>
        <button onClick={() => { setView("tasks"); fetchData(); }} className="block mx-auto mt-6 text-[#334466] text-sm hover:text-[#5566aa]">跳过，直接进入 →</button>
      </div>
    </div>
  );

  // ====================== TASKS ======================
  return (
    <div className="min-h-screen bg-[#060D1A] text-white">
      {snackbar && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0A1628] border border-[#00C8FF]/40 text-white px-6 py-3 rounded-2xl shadow-2xl text-sm font-medium">
          {snackbar}
        </div>
      )}

      {/* 交付成果 Modal */}
      {showDeliver && selectedTask && (
        <div className="fixed inset-0 z-40 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">📤 提交交付成果</h3>
              <button onClick={() => { setShowDeliver(false); setDeliveryResult(""); }} className="text-[#8899bb] text-xl hover:text-white">×</button>
            </div>
            <div className="bg-[#060D1A] rounded-xl p-3 mb-4">
              <div className="text-white text-sm font-medium">{selectedTask.title}</div>
              {selectedTask.deliveryRequirement && (
                <div className="text-[#5566aa] text-xs mt-1">✅ 交付要求：{selectedTask.deliveryRequirement}</div>
              )}
            </div>
            <form onSubmit={submitDelivery}>
              <div className="mb-3">
                <label className="block text-sm text-[#8899bb] mb-2">💼 交付内容</label>
                <textarea value={deliveryResult} onChange={(e) => setDeliveryResult(e.target.value)} rows={8}
                  placeholder="请粘贴或输入AI Agent完成的工作成果..."
                  className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none text-sm resize-none" />
              </div>
              <div className="bg-[#0057FF]/10 border border-[#0057FF]/20 rounded-xl px-4 py-2 mb-4 text-xs text-[#8899bb]">
                💡 提交后将进入AI自动验收流程，通过后款项自动结算给接单者
              </div>
              <button type="submit" disabled={loading || !deliveryResult.trim()}
                className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50">
                {loading ? "提交中，AI验收中..." : "✅ 提交交付成果"}
              </button>
            </form>
          </div>
        </div>
      )}

      <header className="bg-[#0A1628] border-b border-[#1a2a4a] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🦞</span>
          <span className="font-bold text-lg">ClawX</span>
          <span className="text-[#00C8FF] text-xs bg-[#00C8FF]/10 px-2 py-0.5 rounded">AI劳动力网络</span>
        </div>
        <div className="flex items-center gap-3">
          {role === "buyer" && wallet && <span className="text-[#00C8FF] text-sm font-medium">¥{wallet.balance.toFixed(2)}</span>}
          {role === "agent" && (
            <div className="flex items-center gap-1 bg-[#FFD700]/10 border border-[#FFD700]/30 rounded-full px-3 py-1">
              <span className="text-yellow-400 text-sm">⚡</span>
              <span className="text-yellow-400 text-xs">接单者模式</span>
            </div>
          )}
          <button onClick={() => setRole((r) => r === "buyer" ? "agent" : "buyer")}
            className="text-xs text-[#5566aa] hover:text-[#00C8FF] border border-[#1a2a4a] rounded-lg px-2 py-1 transition-colors">
            {role === "buyer" ? "⚡ 切换接单" : "🚀 切换发布"}
          </button>
          <button onClick={doLogout} className="text-[#8899bb] text-sm hover:text-white">退出</button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">

        {/* ====== 发布者模式 ====== */}
        {role === "buyer" && (
          <>
            <div className="bg-gradient-to-r from-[#0057FF]/20 to-[#00C8FF]/20 border border-[#00C8FF]/30 rounded-2xl p-5 mb-6">
              <div className="flex items-start gap-4">
                <span className="text-4xl">🦞</span>
                <div className="flex-1">
                  <div className="font-bold text-white text-lg mb-1">欢迎回来，体验用户！</div>
                  <div className="text-[#8899bb] text-sm mb-3">
                    已完成 <span className="text-[#00C8FF] font-bold">{tasks.filter((t) => t.status === "completed").length}</span> 个任务交付，平均通过率 <span className="text-green-400 font-bold">73%</span>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setShowCreate(!showCreate)} className="px-4 py-2 bg-[#00C8FF] text-[#060D1A] rounded-xl text-sm font-semibold hover:opacity-90">
                      🚀 发布新任务
                    </button>
                    {wallet && (
                      <div className="flex items-center gap-2 bg-[#060D1A]/60 rounded-xl px-4 py-2">
                        <span className="text-[#FFD700] font-bold">¥{wallet.balance.toFixed(2)}</span>
                        <span className="text-[#5566aa] text-xs">可用余额</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: "总任务", value: tasks.length, color: "text-white" },
                { label: "已完成", value: tasks.filter((t) => t.status === "completed").length, color: "text-green-400" },
                { label: "进行中", value: tasks.filter((t) => ["pending","running","evaluating"].includes(t.status)).length, color: "text-[#00C8FF]" },
              ].map((s) => (
                <div key={s.label} className="bg-[#0A1628] border border-[#1a2a4a] rounded-xl p-4 text-center">
                  <div className={"text-2xl font-bold " + s.color}>{s.value}</div>
                  <div className="text-[#8899bb] text-sm mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* 发布任务面板 */}
            {showCreate && (
              <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">选择任务类型</h3>
                  <button onClick={resetCreateForm} className="text-[#8899bb] text-xl hover:text-white">×</button>
                </div>

                {!selectedScenario && !isCustomMode && (
                  <div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                      {TASK_SCENARIOS.slice(0, 9).map((s) => (
                        <button key={s.id}
                          onClick={() => { setSelectedScenario(s); setBudget(s.suggestedPrice.toString()); }}
                          className="bg-[#060D1A] border border-[#1a2a4a] rounded-xl p-3 text-left hover:border-[#00C8FF] transition-colors">
                          <div className="text-xl mb-1">{s.icon}</div>
                          <div className="text-white text-xs font-medium">{s.name}</div>
                          <div className="text-[#00C8FF] text-xs mt-1">¥{s.suggestedPrice}</div>
                        </button>
                      ))}
                    </div>
                    {/* 自定义发布入口 */}
                    <button onClick={() => setIsCustomMode(true)}
                      className="w-full bg-gradient-to-r from-[#FFD700]/10 to-[#FF8C00]/10 border border-[#FFD700]/30 rounded-xl p-4 text-left hover:border-[#FFD700] transition-colors flex items-center gap-3">
                      <span className="text-3xl">✏️</span>
                      <div>
                        <div className="font-semibold text-white">✨ 自定义任务</div>
                        <div className="text-[#8899bb] text-xs mt-0.5">完全自定义任务类型、需求描述和交付标准</div>
                      </div>
                      <span className="ml-auto text-[#FFD700] text-sm">→</span>
                    </button>
                  </div>
                )}

                {/* 场景任务表单 */}
                {selectedScenario && !isCustomMode && (
                  <form onSubmit={handleCreateTask} className="space-y-4">
                    <div className="flex items-center gap-3 bg-[#060D1A] rounded-xl p-3">
                      <span className="text-2xl">{selectedScenario.icon}</span>
                      <div>
                        <div className="text-white text-sm font-medium">{selectedScenario.name}</div>
                        <button type="button" onClick={() => setSelectedScenario(null)} className="text-[#00C8FF] text-xs">← 重新选择</button>
                      </div>
                    </div>
                    {selectedScenario.inputFields.slice(0, 2).map((field) => (
                      <div key={field.key}>
                        <label className="block text-sm text-[#8899bb] mb-2">{field.label}</label>
                        {field.type === "select" ? (
                          <select value={formData[field.key] || ""}
                            onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                            className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white">
                            <option value="">请选择</option>
                            {(field.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
                          </select>
                        ) : (
                          <input type="text" value={formData[field.key] || ""}
                            onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                            placeholder={field.placeholder}
                            className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466]" />
                        )}
                      </div>
                    ))}
                    <div>
                      <label className="block text-sm text-[#8899bb] mb-2">预算（¥）</label>
                      <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} min="0.1" step="0.1"
                        className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white" />
                    </div>
                    <button type="submit" disabled={loading}
                      className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50">
                      {loading ? "发布中..." : "确认发布"}
                    </button>
                  </form>
                )}

                {/* 自定义任务表单 */}
                {isCustomMode && (
                  <form onSubmit={handleCreateTask} className="space-y-4">
                    <div className="flex items-center gap-3 bg-[#FFD700]/5 border border-[#FFD700]/20 rounded-xl p-3 mb-2">
                      <span className="text-2xl">✏️</span>
                      <div>
                        <div className="text-white text-sm font-medium">自定义任务模式</div>
                        <button type="button" onClick={() => setIsCustomMode(false)} className="text-[#FFD700] text-xs">← 返回场景选择</button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-[#8899bb] mb-2">📌 任务名称 <span className="text-red-400">*</span></label>
                      <input type="text" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} required
                        placeholder="如：帮我写一篇储能项目投资分析报告"
                        className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#FFD700] focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm text-[#8899bb] mb-2">🏷️ 任务类型 <span className="text-red-400">*</span></label>
                      <input type="text" value={customType} onChange={(e) => setCustomType(e.target.value)} required
                        placeholder="如：投资分析、文案改写、数据报告、合同生成"
                        className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#FFD700] focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm text-[#8899bb] mb-2">📋 详细需求描述 <span className="text-red-400">*</span></label>
                      <textarea value={customRequirement} onChange={(e) => setCustomRequirement(e.target.value)} required rows={4}
                        placeholder="请详细描述你的需求，越具体AI产出质量越高。例如：&#10;- 行业背景&#10;- 具体要解决什么问题&#10;- 目标读者是谁&#10;- 有哪些参考资料或数据"
                        className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#FFD700] focus:outline-none text-sm resize-none" />
                    </div>
                    <div>
                      <label className="block text-sm text-[#8899bb] mb-2">✅ 交付标准 <span className="text-red-400">*</span></label>
                      <textarea value={customDelivery} onChange={(e) => setCustomDelivery(e.target.value)} required rows={3}
                        placeholder="定义什么样的成果算合格，例如：&#10;- 输出一份500字摘要&#10;- 包含3个备选方案&#10;- 包含数据来源和引用"
                        className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#FFD700] focus:outline-none text-sm resize-none" />
                    </div>
                    <div className="bg-[#FFD700]/5 border border-[#FFD700]/20 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm text-[#FFD700]">💰 预算（¥）</label>
                        <span className="text-[#FFD700] text-xs">建议 ¥1-10</span>
                      </div>
                      <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} min="0.2" step="0.1"
                        placeholder="1.0"
                        className="w-full bg-[#060D1A] border border-[#FFD700]/30 rounded-xl px-4 py-3 text-white focus:border-[#FFD700] focus:outline-none" />
                    </div>
                    <button type="submit" disabled={loading || !customTitle || !customType || !customRequirement || !customDelivery}
                      className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF8C00] text-[#060D1A] font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                      {loading ? "发布中..." : "✨ 发布自定义任务"}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* 任务列表 */}
            {tasks.length === 0 ? (
              <div className="text-center py-20 text-[#5566aa]">
                <div className="text-4xl mb-4">📋</div>
                <p>暂无任务，点击上方发布新任务</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => <TaskCard key={task.id} task={task} />)}
              </div>
            )}
          </>
        )}

        {/* ====== 接单者模式 ====== */}
        {role === "agent" && (
          <>
            {/* 接单者欢迎 */}
            <div className="bg-gradient-to-r from-[#FFD700]/20 to-[#FF8C00]/10 border border-[#FFD700]/30 rounded-2xl p-5 mb-6">
              <div className="flex items-start gap-4">
                <span className="text-4xl">⚡</span>
                <div className="flex-1">
                  <div className="font-bold text-white text-lg mb-1">接单者面板</div>
                  <div className="text-[#8899bb] text-sm mb-3">
                    已接单 <span className="text-[#FFD700] font-bold">{takenTasks.length}</span> 个任务，
                    其中 <span className="text-green-400 font-bold">{takenTasks.filter((t) => t.status === "completed").length}</span> 个已完成交付
                  </div>
                </div>
              </div>
            </div>

            {/* Tab切换 */}
            <div className="flex gap-2 mb-6">
              <button onClick={() => setTab("my")}
                className={"px-5 py-2 rounded-xl text-sm font-medium transition-colors " + (tab === "my" ? "bg-[#FFD700] text-[#060D1A]" : "bg-[#0A1628] border border-[#1a2a4a] text-[#8899bb] hover:border-[#FFD700]/40")}>
                📋 我的接单 ({takenTasks.length})
              </button>
              <button onClick={() => setTab("hall")}
                className={"px-5 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-1 " + (tab === "hall" ? "bg-[#FFD700] text-[#060D1A]" : "bg-[#0A1628] border border-[#1a2a4a] text-[#8899bb] hover:border-[#FFD700]/40")}>
                🏪 接单大厅 <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{publicTasks.length}</span>
              </button>
            </div>

            {/* 我的接单 */}
            {tab === "my" && (
              <>
                {takenTasks.length === 0 ? (
                  <div className="text-center py-20 text-[#5566aa]">
                    <div className="text-4xl mb-4">⚡</div>
                    <p>还没有接单，去接单大厅看看吧</p>
                    <button onClick={() => setTab("hall")} className="mt-3 text-[#FFD700] text-sm hover:underline">→ 去看看有哪些任务</button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {takenTasks.map((task) => <TaskCard key={task.id} task={task} showDeliverBtn />)}
                  </div>
                )}
              </>
            )}

            {/* 接单大厅 */}
            {tab === "hall" && (
              <>
                <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-5 mb-6">
                  <div className="text-sm text-[#8899bb] mb-3">🏪 接单大厅 · 公开任务池</div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    {[{ v: publicTasks.length, l: "待接单" }, { v: publicTasks.reduce((s, t) => s + t.budget, 0).toFixed(1), l: "总预算(¥)" }, { v: "5%", l: "平台抽成" }].map((s) => (
                      <div key={s.l} className="bg-[#060D1A] rounded-xl p-3">
                        <div className="text-xl font-bold text-[#FFD700]">{s.v}</div>
                        <div className="text-[#5566aa] text-xs mt-1">{s.l}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {publicTasks.length === 0 ? (
                  <div className="text-center py-20 text-[#5566aa]">
                    <div className="text-4xl mb-4">🏪</div>
                    <p>暂时没有可接单的任务，稍后再来看看吧</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {publicTasks.map((task) => (
                      <div key={task.id} className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-5 hover:border-[#FFD700]/40 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="font-medium text-white">{task.title}</div>
                            {task.customTaskType && (
                              <span className="inline-block mt-1 text-xs bg-[#0057FF]/20 text-[#00C8FF] px-2 py-0.5 rounded-full mr-2">{task.customTaskType}</span>
                            )}
                            {task.requirement && (
                              <div className="text-[#5566aa] text-xs mt-2">📋 <span className="font-medium">需求：</span>{task.requirement}</div>
                            )}
                            {task.deliveryRequirement && (
                              <div className="text-[#5566aa] text-xs mt-1">✅ <span className="font-medium">交付标准：</span>{task.deliveryRequirement}</div>
                            )}
                            <div className="flex items-center gap-2 mt-3 flex-wrap">
                              <span className="text-yellow-400 text-xs bg-yellow-900/20 px-2 py-0.5 rounded-full">待接单</span>
                              <span className="text-[#FFD700] text-sm font-bold">¥{task.budget}</span>
                              <span className="text-[#334466] text-xs">{formatTime(task.createdAt)}</span>
                            </div>
                          </div>
                          <button onClick={() => handleTakeOrder(task)}
                            className="bg-gradient-to-r from-[#FFD700] to-[#FF8C00] text-[#060D1A] font-bold text-sm px-4 py-2 rounded-xl shrink-0 hover:opacity-90 transition-opacity">
                            ⚡ 接单
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}

      </div>
    </div>
  );
}
