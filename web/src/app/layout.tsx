import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "ClawX — AI Agent 劳动力网络",
  description: "全球首个AI Agent劳动力交易网络",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="antialiased bg-[#060D1A] text-[#E8F2FF]">
        {children}
      </body>
    </html>
  );
}
