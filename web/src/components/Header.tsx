"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Header({ showNav = false }: { showNav?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("clawx_token");
    localStorage.removeItem("clawx_user");
    router.push("/login");
  };

  const navLinks = [
    { href: "/tasks", label: "任务" },
    { href: "/wallet", label: "钱包" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled ? "bg-[#0A1628]/95 backdrop-blur-sm border-b border-[#1a2a4a]" : "bg-transparent"
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/tasks" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <span className="text-2xl">🦞</span>
          <span className="font-bold text-lg text-white">
            Claw<span className="text-[#00C8FF]">X</span>
          </span>
        </Link>

        {/* Nav */}
        {showNav && (
          <nav className="flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? "bg-[#00C8FF]/10 text-[#00C8FF]"
                    : "text-[#8899bb] hover:text-white hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Right */}
        <div className="flex items-center gap-3">
          {showNav ? (
            <button
              onClick={handleLogout}
              className="text-[#8899bb] text-sm hover:text-white transition-colors"
            >
              退出
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[#8899bb] text-sm hover:text-white transition-colors"
              >
                登录
              </Link>
              <Link
                href="/register"
                className="px-4 py-1.5 bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
              >
                开始
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
