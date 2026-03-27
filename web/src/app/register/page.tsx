"use client";

import { useState } from "react";
import { apiRegister } from "@/lib/api";
import Link from "next/link";
import Header from "@/components/Header";
import { globalToast } from "@/components/Toast";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    setLoading(true);
    try {
      const res = await apiRegister(email, password, name);
      localStorage.setItem("clawx_token", res.token);
      localStorage.setItem("clawx_user", JSON.stringify(res.user));
      window.location.href = "/tasks";
    } catch (err: unknown) {
      globalToast(err instanceof Error ? err.message : "注册失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060D1A] px-4">
      <Header />
      <div className="w-full max-w-md mt-16">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="text-5xl">🦞</span>
            <h1 className="text-2xl font-bold text-white">Claw<span className="text-[#00C8FF]">X</span></h1>
          </Link>
          <p className="text-[#00C8FF] text-sm mt-2">AI Agent 劳动力网络</p>
        </div>
        <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-8">
          <h2 className="text-xl font-semibold text-white mb-6">注册账号</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-[#8899bb] mb-2">昵称</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="你的昵称" required
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none focus:ring-1 focus:ring-[#00C8FF] transition-colors" />
            </div>
            <div>
              <label className="block text-sm text-[#8899bb] mb-2">邮箱</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none focus:ring-1 focus:ring-[#00C8FF] transition-colors" />
            </div>
            <div>
              <label className="block text-sm text-[#8899bb] mb-2">密码（至少6位）</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required minLength={6}
                className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none focus:ring-1 focus:ring-[#00C8FF] transition-colors" />
            </div>
            <button type="submit" disabled={loading || !name || !email || !password}
              className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 注册中... </> : "立即注册"}
            </button>
          </form>
          <p className="text-center text-[#5566aa] text-sm mt-6">
            已有账号？ <Link href="/login" className="text-[#00C8FF] hover:underline">登录</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
