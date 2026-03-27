"use client";

import { useState, useEffect, useCallback } from "react";
import { apiGetTasks, apiCreateTask, apiGetTask, TASK_SCENARIOS, type Task, type TaskScenario } from "@/lib/api";
import Header from "@/components/Header";
import { globalToast } from "@/components/Toast";

const STATUS_OPTIONS = [
  { value: "all", label: "全部" },
  { value: "pending", label: "待处理" },
  { value: "running", label: "执行中" },
  { value: "evaluating", label: "验收中" },
  { value: "completed", label: "已完成" },
  { value: "failed", label: "失败" },
];

const STATUS_STYLE: Record<string, { label: string; color: string; bg: string }> = {
  pending:   { label: "待处理",   color: "text-yellow-400", bg: "bg-yellow-900/30" },
  running:   { label: "执行中",   color: "text-purple-400", bg: "bg-purple-900/30" },
  evaluating:{ label: "验收中",   color: "text-blue-400",   bg: "bg-blue-900/30" },
  completed: { label: "已完成",   color: "text-green-400",  bg: "bg-green-900/30" },
  failed:    { label: "失败",     color: "text-red-400",    bg: "bg-red-900/30" },
};

function SkeletonCard() {
  return (
    <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-5 animate-pulse">
      <div className="h-4 bg-[#1a2a4a] rounded w-3/4 mb-3" />
      <div className="flex gap-3 mt-2">
        <div className="h-5 w-16 bg-[#1a2a4a] rounded-full" />
        <div className="h-5 w-20 bg-[#1a2a4a] rounded-full" />
      </div>
    </div>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<TaskScenario | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [budget, setBudget] = useState("");
  const [creating, setCreating] = useState(false);
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const checkAuth = useCallback(() => {
    const t = localStorage.getItem("clawx_token");
    if (!t) {
      window.location.href = "/login";
      return false;
    }
    return true;
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await apiGetTasks();
      setTasks(data);
    } catch {
      globalToast("加载任务失败，请刷新重试");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!checkAuth()) return;
    setAuthChecked(true);
    fetchTasks();
    // Poll every 5s for running/pending tasks
    const interval = setInterval(() => {
      const hasActive = tasks.some(t =>
        t.status === "pending" || t.status === "running" || t.status === "evaluating"
      );
      if (hasActive) fetchTasks();
    }, 5000);
    return () => clearInterval(interval);
  }, [checkAuth, fetchTasks, tasks]);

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
      setTasks((prev) => [task, ...prev]);
      setShowCreate(false);
      setSelectedScenario(null);
      setFormData({});
      setBudget("");
      globalToast("任务发布成功！", "success");
    } catch (err: unknown) {
      globalToast(err instanceof Error ? err.message : "发布失败");
    } finally {
      setCreating(false);
    }
  };

  const openDetail = async (taskId: string) => {
    setDetailLoading(true);
    setDetailTask(null);
    try {
      const task = await apiGetTask(taskId);
      setDetailTask(task);
    } catch {
      globalToast("加载详情失败");
    } finally {
      setDetailLoading(false);
    }
  };

  if (!authChecked) return null;

  const filteredTasks =
    statusFilter === "all"
      ? tasks
      : tasks.filter((t) => t.status === statusFilter);

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === "completed").length,
    active: tasks.filter((t) =>
      ["pending", "running", "evaluating"].includes(t.status)
    ).length,
  };

  return (
    <div className="min-h-screen bg-[#060D1A] text-white">
      <Header showNav />

      <div className="max-w-3xl mx-auto px-4 pt-24 pb-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "总任务", value: stats.total, color: "text-white" },
            { label: "已完成", value: stats.completed, color: "text-green-400" },
            { label: "进行中", value: stats.active, color: "text-[#00C8FF]" },
          ].map((s) => (
            <div key={s.label} className="bg-[#0A1628] border border-[#1a2a4a] rounded-xl p-4 text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{loading ? "-" : s.value}</div>
              <div className="text-[#8899bb] text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Create Button */}
        <button
          onClick={() => setShowCreate(true)}
          className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-4 rounded-2xl hover:opacity-90 transition-opacity mb-6 text-lg shadow-lg shadow-[#00C8FF]/20 flex items-center justify-center gap-2"
        >
          <span className="text-xl">+</span> 发布新任务
        </button>

        {/* Status Filter */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                statusFilter === opt.value
                  ? "bg-[#00C8FF]/20 text-[#00C8FF] border border-[#00C8FF]/40"
                  : "bg-[#0A1628] border border-[#1a2a4a] text-[#8899bb] hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Task List */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-lg font-semibold text-[#8899bb] mb-2">
              {statusFilter === "all" ? "暂无任务" : `暂无${STATUS_OPTIONS.find(o => o.value === statusFilter)?.label}任务`}
            </h3>
            <p className="text-[#5566aa] text-sm mb-6">
              {statusFilter === "all" ? "发布第一个 AI 任务吧" : "换个筛选条件试试"}
            </p>
            {statusFilter === "all" && (
              <button
                onClick={() => setShowCreate(true)}
                className="px-6 py-3 bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                发布任务
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => {
              const st = STATUS_STYLE[task.status] || STATUS_STYLE.pending;
              return (
                <button
                  key={task.id}
                  onClick={() => openDetail(task.id)}
                  className="w-full bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-5 hover:border-[#00C8FF]/40 transition-colors text-left group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-white truncate group-hover:text-[#00C8FF] transition-colors">
                        {task.title}
                      </div>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${st.bg} ${st.color}`}>
                          {st.label}
                        </span>
                        <span className="text-[#5566aa] text-xs">¥{task.budget}</span>
                        {task.score != null && (
                          <span className="text-green-400 text-xs">评分 {task.score}</span>
                        )}
                        {task.status === "completed" && task.passed === true && (
                          <span className="text-green-400 text-xs">✅ 通过</span>
                        )}
                        {task.status === "failed" && (
                          <span className="text-red-400 text-xs">❌ 失败</span>
                        )}
                      </div>
                    </div>
                    <div className="text-[#5566aa] text-xs text-right shrink-0">
                      <div>{new Date(task.createdAt).toLocaleDateString("zh-CN")}</div>
                      {task.actualCost != null && (
                        <div className="mt-0.5">¥{task.actualCost}</div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4"
          onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}
        >
          <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">
                {selectedScenario ? "填写任务信息" : "选择任务类型"}
              </h2>
              <button
                onClick={() => { setShowCreate(false); setSelectedScenario(null); setFormData({}); }}
                className="text-[#8899bb] hover:text-white transition-colors text-xl"
              >
                ✕
              </button>
            </div>

            {!selectedScenario ? (
              <div className="grid grid-cols-1 gap-3">
                {TASK_SCENARIOS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedScenario(s);
                      setBudget(s.suggestedPrice.toString());
                    }}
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
                    <div className="font-medium text-white">{selectedScenario.name}</div>
                    <button
                      type="button"
                      onClick={() => setSelectedScenario(null)}
                      className="text-[#00C8FF] text-xs mt-1 hover:underline"
                    >
                      ← 重新选择
                    </button>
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
                        {(field.options || []).map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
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
                  <label className="block text-sm text-[#8899bb] mb-2">任务名称（可选）</label>
                  <input
                    type="text"
                    value={formData.title || ""}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder={selectedScenario.name}
                    className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none"
                  />
                </div>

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
                  <p className="text-[#5566aa] text-xs mt-1">
                    建议不低于 ¥{selectedScenario.suggestedPrice}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 发布中... </> : "确认发布"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailTask && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4"
          onClick={(e) => e.target === e.currentTarget && setDetailTask(null)}
        >
          <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">任务详情</h2>
              <button onClick={() => setDetailTask(null)} className="text-[#8899bb] hover:text-white text-xl transition-colors">✕</button>
            </div>

            <div className="space-y-4">
              <div className="bg-[#060D1A] rounded-xl p-4">
                <div className="text-sm text-[#8899bb] mb-1">任务名称</div>
                <div className="text-white font-medium">{detailTask.title}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#060D1A] rounded-xl p-4">
                  <div className="text-sm text-[#8899bb] mb-1">状态</div>
                  {(() => {
                    const st = STATUS_STYLE[detailTask.status] || STATUS_STYLE.pending;
                    return (
                      <span className={`text-sm px-2 py-0.5 rounded-full ${st.bg} ${st.color}`}>{st.label}</span>
                    );
                  })()}
                </div>
                <div className="bg-[#060D1A] rounded-xl p-4">
                  <div className="text-sm text-[#8899bb] mb-1">预算</div>
                  <div className="text-white font-medium">¥{detailTask.budget}</div>
                </div>
              </div>

              {detailTask.score != null && (
                <div className="bg-[#060D1A] rounded-xl p-4">
                  <div className="text-sm text-[#8899bb] mb-2">AI 评分</div>
                  <div className="flex items-center gap-3">
                    <div className="text-2xl font-bold text-green-400">{Math.round(detailTask.score * 100)}分</div>
                    <div className="flex-1 h-2 bg-[#1a2a4a] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"
                        style={{ width: `${detailTask.score * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {detailTask.passed !== null && (
                <div className={`rounded-xl p-4 border ${detailTask.passed ? "bg-green-900/20 border-green-700/40" : "bg-red-900/20 border-red-700/40"}`}>
                  <div className="text-sm mb-1">{detailTask.passed ? "✅ 验收通过" : "❌ 验收失败"}</div>
                  {detailTask.actualCost != null && (
                    <div className="text-white font-medium">实际费用：¥{detailTask.actualCost}</div>
                  )}
                </div>
              )}

              {detailTask.result && (
                <div className="bg-[#060D1A] rounded-xl p-4">
                  <div className="text-sm text-[#8899bb] mb-2">执行结果</div>
                  <div className="text-white/80 text-sm space-y-2">
                    {Object.entries(detailTask.result).map(([key, val]) => (
                      <div key={key}>
                        <span className="text-[#00C8FF]">{key}: </span>
                        <span>{typeof val === "object" ? JSON.stringify(val) : String(val)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-[#5566aa] text-xs text-center">
                创建于 {new Date(detailTask.createdAt).toLocaleString("zh-CN")}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
