"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * AuthRouter — 根路径自动跳转
 * 有 token → /tasks
 * 无 token → /login
 * 已注册 → /tasks
 */
export default function AuthRouter() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("clawx_token");
    if (token) {
      router.replace("/tasks");
    } else {
      router.replace("/login");
    }
  }, [router]);

  // Loading screen while redirecting
  return (
    <div className="min-h-screen bg-[#060D1A] flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-pulse">🦞</div>
        <div className="text-[#8899bb]">跳转中...</div>
      </div>
    </div>
  );
}
