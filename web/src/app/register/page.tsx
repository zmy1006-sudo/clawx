"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRegister } from "@/lib/api";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiRegister(email, password, name);
      localStorage.setItem("clawx_token", res.token);
      localStorage.setItem("clawx_user", JSON.stringify(res.user));
      setSuccess(true);
      setTimeout(() => { router.push("/tasks"); }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "注册失败");
      setLoading(false);
    }
  };

  return (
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
            <p className="text-[#8899bb] mb-6">欢迎加入 ClawX！正在跳转到任务大厅...</p>
            <div className="bg-[#060D1A] rounded-xl p-4 text-left space-y-2">
              <div className="text-[#8899bb] text-sm">✅ 已有 128 个任务成功交付</div>
              <div className="text-[#8899bb] text-sm">✅ 平均验收通过率 73%</div>
              <div className="text-[#8899bb] text-sm">✅ 覆盖 14 个行业场景</div>
              <div className="text-[#8899bb] text-sm">✅ 首单最低 ¥0.2 起</div>
            </div>
          </div>
        ) : (
          <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-white mb-6">注册账号</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm text-[#8899bb] mb-2">昵称</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="你的昵称"
                  required
                  className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-[#8899bb] mb-2">邮箱</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-[#8899bb] mb-2">密码</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少6位"
                  required
                  minLength={6}
                  className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none"
                />
              </div>
              {error && (
                <div className="bg-red-900/30 border border-red-700/50 rounded-xl px-4 py-3 text-red-400 text-sm">{error}</div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? "注册中..." : "立即注册"}
              </button>
            </form>
            <div className="mt-5 p-3 bg-[#060D1A] rounded-xl flex justify-between text-center">
              <div><div className="text-[#00C8FF] font-bold">14+</div><div className="text-[#5566aa] text-xs">行业场景</div></div>
              <div><div className="text-[#00C8FF] font-bold">5%</div><div className="text-[#5566aa] text-xs">起抽成</div></div>
              <div><div className="text-[#00C8FF] font-bold">73%</div><div className="text-[#5566aa] text-xs">通过率</div></div>
            </div>
            <p className="text-center text-[#5566aa] text-sm mt-6">
              已有账号？ <Link href="/login" className="text-[#00C8FF] hover:underline">登录</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
