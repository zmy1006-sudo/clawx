"use client";

import { useState, useEffect } from "react";
import { apiGetWallet, apiDeposit } from "@/lib/mock-api";
import { useRouter } from "next/navigation";

export default function WalletPage() {
  const router = useRouter();
  const [wallet, setWallet] = useState<{
    balance: number;
    frozenBalance: number;
    totalSpent: number;
    transactions: {
      id: string;
      type: string;
      amount: number;
      balanceAfter: number;
      description: string;
      createdAt: string;
    }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeposit, setShowDeposit] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositing, setDepositing] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("clawx_token");
    if (!t) { router.push("/login"); return; }
    apiGetWallet().then((data) => { setWallet(data); setLoading(false); }).catch(() => setLoading(false));
  }, [router]);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) return;
    setDepositing(true);
    try {
      const res = await apiDeposit(amount);
      setWallet((prev) => prev ? { ...prev, balance: res.balance } : null);
      setShowDeposit(false);
      setDepositAmount("");
      // 刷新完整数据
      const data = await apiGetWallet();
      setWallet(data);
    } finally {
      setDepositing(false);
    }
  };

  if (!wallet) return (
    <div className="min-h-screen bg-[#060D1A] flex items-center justify-center text-[#8899bb]">
      {loading ? "加载中..." : "钱包加载失败"}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#060D1A] text-white">
      {/* Header */}
      <header className="bg-[#0A1628] border-b border-[#1a2a4a] px-6 py-4 flex items-center gap-3">
        <span className="text-2xl">🦞</span>
        <span className="font-bold text-lg">ClawX</span>
        <span className="text-[#00C8FF] text-xs bg-[#00C8FF]/10 px-2 py-0.5 rounded ml-2">AI劳动力网络</span>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-[#0057FF]/20 to-[#00C8FF]/20 border border-[#00C8FF]/30 rounded-3xl p-6 mb-6">
          <div className="text-[#8899bb] text-sm mb-2">账户余额</div>
          <div className="text-4xl font-bold text-white mb-1">
            ¥{wallet.balance.toFixed(2)}
          </div>
          <div className="flex items-center gap-4 text-sm text-[#8899bb] mt-2">
            <span>冻结：¥{wallet.frozenBalance.toFixed(2)}</span>
            <span>已消费：¥{wallet.totalSpent.toFixed(2)}</span>
          </div>
          <button
            onClick={() => setShowDeposit(true)}
            className="mt-5 bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold px-8 py-3 rounded-xl hover:opacity-90 transition-opacity"
          >
            充值 Token
          </button>
        </div>

        {/* Quick amounts */}
        {showDeposit && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4" onClick={(e) => e.target === e.currentTarget && setShowDeposit(false)}>
            <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-semibold mb-4">充值 Token</h2>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[10, 50, 100, 200].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setDepositAmount(amt.toString())}
                    className={`py-2 rounded-xl text-sm font-medium border ${depositAmount === amt.toString() ? "border-[#00C8FF] bg-[#00C8FF]/10 text-[#00C8FF]" : "border-[#1a2a4a] text-[#8899bb] hover:border-[#334466]"}`}
                  >
                    ¥{amt}
                  </button>
                ))}
              </div>
              <form onSubmit={handleDeposit} className="space-y-4">
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="输入金额"
                  min="1"
                  step="1"
                  required
                  autoFocus
                  className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white text-lg focus:border-[#00C8FF] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={depositing}
                  className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50"
                >
                  {depositing ? "充值中..." : "确认充值"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Transaction List */}
        <div>
          <h2 className="text-base font-semibold text-white mb-4">交易记录</h2>
          {wallet.transactions.length === 0 ? (
            <div className="text-center py-10 text-[#5566aa]">暂无交易记录</div>
          ) : (
            <div className="space-y-2">
              {wallet.transactions.map((txn) => (
                <div key={txn.id} className="bg-[#0A1628] border border-[#1a2a4a] rounded-xl px-4 py-3 flex items-center justify-between">
                  <div>
                    <div className="text-white text-sm font-medium">{txn.description}</div>
                    <div className="text-[#5566aa] text-xs mt-0.5">
                      {new Date(txn.createdAt).toLocaleString("zh-CN")}
                    </div>
                  </div>
                  <div className={`font-semibold text-sm ${txn.amount > 0 ? "text-green-400" : "text-red-400"}`}>
                    {txn.amount > 0 ? "+" : ""}¥{Math.abs(txn.amount).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
