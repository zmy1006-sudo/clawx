"use client";

import { useState } from "react";
import { apiLogin } from "@/lib/mock-api";
import Link from "next/link";

export default function LoginPage() {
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
      window.location.href = "/tasks";
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "登录失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060D1A] px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-3">🦞</div>
          <h1 className="text-2xl font-bold text-white">ClawX</h1>
          <p className="text-[#00C8FF] text-sm mt-1">AI Agent 劳动力网络</p>
        </div>

        {/* Form */}
        <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-8">
          <h2 className="text-xl font-semibold text-white mb-6">登录账号</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-[#8899bb] mb-2">邮箱</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none focus:ring-1 focus:ring-[#00C8FF] transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm text-[#8899bb] mb-2">密码</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none focus:ring-1 focus:ring-[#00C8FF] transition-colors"
              />
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-700/50 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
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
            <Link href="/register" className="text-[#00C8FF] hover:underline">
              立即注册
            </Link>
          </p>
        </div>

        {/* Demo hint */}
        <p className="text-center text-[#334466] text-xs mt-6">
          演示模式：任意邮箱 + 6位密码即可登录
        </p>
      </div>
    </div>
  );
}
