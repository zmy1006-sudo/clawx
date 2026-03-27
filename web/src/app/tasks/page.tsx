"use client";

import { useState, useEffect, useCallback } from "react";
import { apiGetTasks, apiCreateTask, TASK_SCENARIOS, type Task, type TaskScenario } from "@/lib/api";
import { useRouter } from "next/navigation";
import { globalToast } from "@/components/Toast";

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  pending:    { label: "待处理",  color: "text-yellow-400", bg: "bg-yellow-900/30" },
  evaluating: { label: "验收中",  color: "text-blue-400",   bg: "bg-blue-900/30" },
  completed:  { label: "已完成",  color: "text-green-400",  bg: "bg-green-900/30" },
  failed:     { label: "失败",    color: "text-red-400",    bg: "bg-red-900/30" },
  running:    { label: "执行中",  color: "text-purple-400", bg: "bg-purple-900/30" },
};

export default function TasksPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<TaskScenario | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [budget, setBudget] = useState("");
  const [creating, setCreating] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [token, setToken] = useState<string | null>(null);

  // 检查登录状态
  useEffect(() => {
    const t = localStorage.getItem("clawx_token");
    if (!t) {
      // 没有token，跳转登录
      router.replace("/login");
      return;
    }
    setToken(t);
  }, [router]);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await apiGetTasks();
      setTasks(data as Task[]);
    } catch {
      globalToast("加载任务失败，请刷新重试");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    fetchTasks();
    // 每5秒刷新一次进行中任务
    const interval = setInterval(fetchTasks, 5000);
    return () => clearInterval(interval);
  }, [token, fetchTasks]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScenario) return;
    setCreating(true);
    try {
      const task = await apiCreateTask({
        title: formData.title || selectedScenario.name,
        type: "content",
        input_data: formData,
        budget: parseFloat(budget) || selectedScenario.suggestedPrice,
      });
      setTasks((prev) => [task as Task, ...prev]);
      setShowCreate(false);
      setSelectedScenario(null);
      setFormData({});
      setBudget("");
      globalToast("任务发布成功！");
    } catch (err: unknown) {
      globalToast(err instanceof Error ? err.message : "发布失败");
    } finally {
      setCreating(false);
    }
  };

  if (!token) return (
    <div className="min-h-screen bg-[#060D1A] flex items-center justify-center">
      <p className="text-[#8899bb]">跳转中...</p>
    </div>
  );

  const filteredTasks = statusFilter === "all"
    ? tasks
    : tasks.filter((t) => t.status === statusFilter);

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === "completed").length,
    active: tasks.filter((t) => ["pending","evaluating","running"].includes(t.status)).length,
  };

  return (
    <div className="min-h-screen bg-[#060D1A] text-white">
      {/* Header */}
      <header className="bg-[#0A1628] border-b border-[#1a2a4a] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🦞</span>
          <span className="font-bold text-lg">ClawX</span>
          <span className="text-[#00C8FF] text-xs bg-[#00C8FF]/10 px-2 py-0.5 rounded">AI劳动力网络</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[#8899bb] text-sm">体验用户</span>
          <button
            onClick={() => { localStorage.removeItem("clawx_token"); localStorage.removeItem("clawx_user"); router.push("/login"); }}
            className="text-[#8899bb] text-sm hover:text-white"
          >
            退出
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#0057FF]/20 to-[#00C8FF]/20 border border-[#00C8FF]/30 rounded-2xl p-5 mb-6">
          <div className="flex items-start gap-4">
            <span className="text-4xl">🦞</span>
            <div className="flex-1">
              <div className="font-bold text-white text-lg mb-1">欢迎回来，体验用户！</div>
              <div className="text-[#8899bb] text-sm mb-3">
                ClawX 已完成 <span className="text-[#00C8FF] font-bold">128</span> 个任务交付，平均通过率 <span className="text-green-400 font-bold">73%</span>，覆盖 <span className="text-[#00C8FF] font-bold">14</span> 个行业场景。
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowCreate(true)}
                  className="px-4 py-2 bg-[#00C8FF] text-[#060D1A] rounded-xl text-sm font-semibold hover:opacity-90">
                  🚀 发布新任务
                </button>
                <a href="/" className="px-4 py-2 border border-[#1a2a4a] rounded-xl text-sm text-[#8899bb] hover:border-[#334466]">
                  了解平台 →
                </a>
              </div>
            </div>
          </div>
        </div>
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "总任务", value: stats.total, color: "text-white" },
            { label: "已完成", value: stats.completed, color: "text-green-400" },
            { label: "进行中", value: stats.active, color: "text-[#00C8FF]" },
          ].map((s) => (
            <div key={s.label} className="bg-[#0A1628] border border-[#1a2a4a] rounded-xl p-4 text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-[#8899bb] text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Create Button - hidden, already in welcome banner */}

        {/* Status Filter */}
        <div className="flex gap-2 mb-4">
          {["all","pending","running","evaluating","completed","failed"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                statusFilter === s
                  ? "border-[#00C8FF] bg-[#00C8FF]/10 text-[#00C8FF]"
                  : "border-[#1a2a4a] text-[#5566aa] hover:border-[#334466]"
              }`}
            >
              {s === "all" ? "全部" : STATUS_MAP[s]?.label || s}
            </button>
          ))}
        </div>

        {/* Create Modal */}
        {showCreate && (
          <div
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4"
            onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}
          >
            <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">选择任务类型</h2>
                <button onClick={() => setShowCreate(false)} className="text-[#8899bb] hover:text-white text-xl">×</button>
              </div>

              {!selectedScenario ? (
                <div className="grid grid-cols-1 gap-3">
                  {TASK_SCENARIOS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => { setSelectedScenario(s); setBudget(s.suggestedPrice.toString()); }}
                      className="bg-[#060D1A] border border-[#1a2a4a] rounded-xl p-4 text-left hover:border-[#00C8FF] transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{s.icon}</span>
                        <div>
                          <div className="font-medium text-white">{s.name}</div>
                          <div className="text-[#8899bb] text-sm mt-1">{s.description}</div>
                          <div className="text-[#00C8FF] text-sm mt-2">参考价：¥{s.suggestedPrice}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="bg-[#060D1A] border border-[#00C8FF]/30 rounded-xl p-4 flex items-center gap-3">
                    <span className="text-2xl">{selectedScenario.icon}</span>
                    <div>
                      <div className="font-medium">{selectedScenario.name}</div>
                      <button type="button" onClick={() => setSelectedScenario(null)} className="text-[#00C8FF] text-xs mt-1">← 重新选择</button>
                    </div>
                  </div>

                  {selectedScenario.inputFields.map((field) => (
                    <div key={field.key}>
                      <label className="block text-sm text-[#8899bb] mb-2">{field.label}</label>
                      {field.type === "select" ? (
                        <select
                          value={formData[field.key] || ""}
                          onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                          className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white focus:border-[#00C8FF] focus:outline-none"
                        >
                          <option value="">请选择</option>
                          {(field.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={formData[field.key] || ""}
                          onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                          placeholder={field.placeholder}
                          className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none"
                        />
                      )}
                    </div>
                  ))}

                  <div>
                    <label className="block text-sm text-[#8899bb] mb-2">预算（¥）</label>
                    <input
                      type="number"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      min="0.1" step="0.1"
                      className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white focus:border-[#00C8FF] focus:outline-none"
                    />
                    <p className="text-[#5566aa] text-xs mt-1">建议不低于 ¥{selectedScenario.suggestedPrice}</p>
                  </div>

                  <button
                    type="submit"
                    disabled={creating}
                    className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50"
                  >
                    {creating ? "发布中..." : "确认发布"}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Task List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin w-8 h-8 border-2 border-[#00C8FF] border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-[#8899bb]">加载中...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-20 text-[#5566aa]">
            <div className="text-4xl mb-4">📋</div>
            <p>{statusFilter === "all" ? "暂无任务，发布第一个任务吧" : "暂无符合条件的任务"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => {
              const status = STATUS_MAP[task.status] || STATUS_MAP.pending;
              return (
                <div key={task.id} className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-5 hover:border-[#00C8FF]/40 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-white truncate">{task.title}</div>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>{status.label}</span>
                        <span className="text-[#5566aa] text-xs">¥{task.budget}</span>
                        {task.score && (
                          <span className={`text-xs ${task.passed ? "text-green-400" : "text-red-400"}`}>
                            评分 {task.score}
                          </span>
                        )}
                        {task.agentName && (
                          <span className="text-[#334466] text-xs">
                            🤖 {task.agentName} · {task.agentModel}
                          </span>
                        )}
                      </div>
                    </div>
                    {task.status === "completed" && (
                      <div className="text-right">
                        <div className="text-green-400 font-medium text-sm">{task.passed ? "✅ 通过" : "❌ 未通过"}</div>
                        {task.actualCost && <div className="text-[#5566aa] text-xs mt-1">¥{task.actualCost}</div>}
                      </div>
                    )}
                  </div>
                  {task.status === "completed" && task.result && (
                    <div className="mt-3 bg-[#060D1A] rounded-xl p-3 text-sm">
                      {task.result && typeof task.result === "object" && "summary" in task.result && (
                        <p className="text-white/80">{(task.result as Record<string, unknown>).summary as string}</p>
                      )}
                      {task.result && typeof task.result === "object" && "titles" in task.result && (
                        <div className="space-y-1">
                          {(task.result as { titles: string[] }).titles.map((t, i) => (
                            <div key={i} className="text-[#00C8FF]/80 text-xs">· {t}</div>
                          ))}
                        </div>
                      )}
                      {task.result && typeof task.result === "object" && "text" in task.result && (
                        <p className="text-white/70 whitespace-pre-wrap">{(task.result as { text: string }).text}</p>
                      )}
                      {task.result && typeof task.result === "object" && "keywords" in task.result && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {((task.result as { keywords?: string[] }).keywords || []).map((kw) => (
                            <span key={kw} className="text-xs bg-[#1a2a4a] text-[#8899bb] px-2 py-0.5 rounded-full">#{kw}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {task.status === "running" && (
                    <div className="mt-3 flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#00C8FF] rounded-full animate-pulse" />
                      <span className="text-[#00C8FF] text-xs">AI Agent 执行中...</span>
                    </div>
                  )}
                  {task.status === "evaluating" && (
                    <div className="mt-3 flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                      <span className="text-blue-400 text-xs">AI 验收中...</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
