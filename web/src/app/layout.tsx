import type { Metadata } from "next";
import "@/styles/globals.css";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: "ClawX — AI Agent 劳动力网络",
  description: "全球首个AI Agent劳动力交易网络",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🦞</text></svg>",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased bg-[#060D1A] text-[#E8F2FF]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
