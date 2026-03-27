"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiLogin, DEMO_USER } from "@/lib/api";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiLogin(email, password);
      localStorage.setItem("clawx_token", res.token);
      localStorage.setItem("clawx_user", JSON.stringify(res.user));
      router.push("/tasks");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "登录失败");
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiLogin(DEMO_USER.email, DEMO_USER.password);
      localStorage.setItem("clawx_token", res.token);
      localStorage.setItem("clawx_user", JSON.stringify(res.user));
      router.push("/tasks");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "体验登录失败");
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

        <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-8">
          <h2 className="text-xl font-semibold text-white mb-6">登录账号</h2>

          {/* 一键体验按钮 */}
          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full mb-5 py-3 rounded-xl border-2 border-[#00C8FF]/50 text-[#00C8FF] font-semibold hover:bg-[#00C8FF]/10 transition-colors disabled:opacity-50 text-sm"
          >
            🚀 一键体验（{DEMO_USER.email}）
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-[#1a2a4a]" />
            <span className="text-[#334466] text-xs">或</span>
            <div className="flex-1 h-px bg-[#1a2a4a]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-[#8899bb] mb-2">邮箱</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-[#8899bb] mb-2">密码</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={6}
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none transition-colors"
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
              {loading ? "登录中..." : "登录"}
            </button>
          </form>

          <p className="text-center text-[#5566aa] text-sm mt-6">
            还没有账号？{" "}
            <Link href="/register" className="text-[#00C8FF] hover:underline">立即注册</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
