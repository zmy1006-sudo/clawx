"use client";

import { useState, useEffect } from "react";
import { apiGetTasks, apiCreateTask, TASK_SCENARIOS } from "@/lib/mock-api";
import { useRouter } from "next/navigation";

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: "待处理", color: "text-yellow-400", bg: "bg-yellow-900/30" },
  evaluating: { label: "验收中", color: "text-blue-400", bg: "bg-blue-900/30" },
  completed: { label: "已完成", color: "text-green-400", bg: "bg-green-900/30" },
  failed: { label: "失败", color: "text-red-400", bg: "bg-red-900/30" },
  running: { label: "执行中", color: "text-purple-400", bg: "bg-purple-900/30" },
};

export default function TasksPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<{
    id: string; title: string; type: string; status: string;
    budget: number; actualCost: number | null; score: number | null;
    passed: boolean | null; result: Record<string, unknown> | null;
    createdAt: string;
  }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<typeof TASK_SCENARIOS[0] | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [budget, setBudget] = useState("");
  const [creating, setCreating] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const t = localStorage.getItem("clawx_token");
    if (!t) { router.push("/login"); return; }
    setToken(t);
    apiGetTasks().then((data) => { setTasks(data as typeof tasks); setLoading(false); }).catch(() => setLoading(false));
  }, [router]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScenario) return;
    setCreating(true);
    try {
      const task = await apiCreateTask({
        title: formData.title || selectedScenario.name,
        type: "content",
        inputData: formData,
        budget: parseFloat(budget) || selectedScenario.suggestedPrice,
      }) as {
        id: string; title: string; type: string; status: string;
        budget: number; actualCost: number | null; score: number | null;
        passed: boolean | null; result: Record<string, unknown> | null;
        createdAt: string;
      };
      setTasks((prev) => [task, ...prev]);
      setShowCreate(false);
      setSelectedScenario(null);
      setFormData({});
      setBudget("");
    } finally {
      setCreating(false);
    }
  };

  if (!token) return null;

  return (
    <div className="min-h-screen bg-[#060D1A] text-white">
      {/* Header */}
      <header className="bg-[#0A1628] border-b border-[#1a2a4a] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🦞</span>
          <span className="font-bold text-lg">ClawX</span>
          <span className="text-[#00C8FF] text-xs bg-[#00C8FF]/10 px-2 py-0.5 rounded">AI劳动力网络</span>
        </div>
        <button
          onClick={() => { localStorage.removeItem("clawx_token"); router.push("/login"); }}
          className="text-[#8899bb] text-sm hover:text-white"
        >
          退出
        </button>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "总任务", value: tasks.length, color: "text-white" },
            { label: "已完成", value: tasks.filter((t) => t.status === "completed").length, color: "text-green-400" },
            { label: "进行中", value: tasks.filter((t) => ["pending", "evaluating", "running"].includes(t.status as string)).length, color: "text-[#00C8FF]" },
          ].map((s) => (
            <div key={s.label} className="bg-[#0A1628] border border-[#1a2a4a] rounded-xl p-4 text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-[#8899bb] text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Create Button */}
        <button
          onClick={() => setShowCreate(true)}
          className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-4 rounded-2xl hover:opacity-90 transition-opacity mb-6 text-lg"
        >
          + 发布新任务
        </button>

        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4" onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}>
            <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">选择任务类型</h2>
                <button onClick={() => setShowCreate(false)} className="text-[#8899bb] hover:text-white">✕</button>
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
                          required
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
                      min="0.1"
                      step="0.1"
                      required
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
          <div className="text-center py-20 text-[#8899bb]">加载中...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-20 text-[#8899bb]">
            <div className="text-4xl mb-4">📋</div>
            <p>暂无任务，发布第一个任务吧</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => {
              const status = STATUS_MAP[task.status as string] || STATUS_MAP.pending;
              return (
                <div key={task.id} className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-5 hover:border-[#00C8FF]/40 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-white truncate">{task.title as string}</div>
                      <div className="flex items-center gap-3 mt-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>{status.label}</span>
                        <span className="text-[#5566aa] text-xs">¥{task.budget as number}</span>
                        {task.score && (
                          <span className="text-green-400 text-xs">评分 {task.score as number}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-[#5566aa] text-xs text-right">
                      {task.status === "completed" ? (
                        <div>
                          <div className="text-green-400 font-medium">✅ 通过</div>
                          <div className="mt-1">¥{task.actualCost ?? 0}</div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                  {task.status === "completed" && task.result && (
                    <div className="mt-3 bg-[#060D1A] rounded-xl p-3 text-sm text-[#8899bb]">
                      {task.result && typeof task.result === "object" && "summary" in task.result && (
                        <p className="text-white/80">{String(task.result.summary ?? "")}</p>
                      )}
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
