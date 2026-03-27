"use client";

import { useState, useEffect, useCallback } from "react";
import { apiGetWallet, apiDeposit, type WalletResponse, type Transaction } from "@/lib/api";
import Header from "@/components/Header";
import { globalToast } from "@/components/Toast";

function SkeletonLine() {
  return <div className="h-4 bg-[#1a2a4a] rounded animate-pulse" />;
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeposit, setShowDeposit] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositing, setDepositing] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const checkAuth = useCallback(() => {
    const t = localStorage.getItem("clawx_token");
    if (!t) {
      window.location.href = "/login";
      return false;
    }
    return true;
  }, []);

  const fetchWallet = useCallback(async () => {
    try {
      const data = await apiGetWallet();
      setWallet(data);
    } catch {
      globalToast("加载钱包失败，请刷新重试");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!checkAuth()) return;
    setAuthChecked(true);
    fetchWallet();
  }, [checkAuth, fetchWallet]);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) return;
    setDepositing(true);
    try {
      const result = await apiDeposit(amount);
      setWallet((prev) =>
        prev
          ? {
              ...prev,
              balance: result.balance,
              transactions: [
                {
                  id: "txn_" + Date.now(),
                  type: "deposit" as const,
                  amount,
                  balanceAfter: result.balance,
                  description: "充值",
                  createdAt: new Date().toISOString(),
                },
                ...prev.transactions,
              ],
            }
          : prev
      );
      setShowDeposit(false);
      setDepositAmount("");
      globalToast(`充值成功！¥${amount.toFixed(2)}已到账`, "success");
    } catch (err: unknown) {
      globalToast(err instanceof Error ? err.message : "充值失败");
    } finally {
      setDepositing(false);
    }
  };

  if (!authChecked) return null;

  const txTypeLabel: Record<Transaction["type"], { label: string; color: string }> = {
    deposit:  { label: "充值",    color: "text-green-400" },
    charge:   { label: "消费",    color: "text-red-400" },
    reward:   { label: "奖励",    color: "text-[#00C8FF]" },
    freeze:   { label: "冻结",   color: "text-yellow-400" },
    unfreeze: { label: "解冻",   color: "text-blue-400" },
  };

  return (
    <div className="min-h-screen bg-[#060D1A] text-white">
      <Header showNav />

      <div className="max-w-3xl mx-auto px-4 pt-24 pb-8">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-[#0A1628] to-[#060D1A] border border-[#1a2a4a] rounded-2xl p-6 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-[#00C8FF]/10 to-transparent rounded-bl-full" />
          <div className="relative">
            <div className="text-[#8899bb] text-sm mb-2">账户余额</div>
            {loading ? (
              <div className="h-10 w-40 bg-[#1a2a4a] rounded animate-pulse" />
            ) : (
              <div className="text-4xl font-bold text-white mb-1">
                ¥{(wallet?.balance ?? 0).toFixed(2)}
              </div>
            )}
            {wallet && (
              <div className="flex gap-6 mt-3">
                <div>
                  <div className="text-[#5566aa] text-xs">冻结中</div>
                  <div className="text-yellow-400 text-sm">¥{wallet.frozenBalance.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[#5566aa] text-xs">累计消费</div>
                  <div className="text-[#8899bb] text-sm">¥{wallet.totalSpent.toFixed(2)}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Deposit Button */}
        <button
          onClick={() => setShowDeposit(true)}
          className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-4 rounded-2xl hover:opacity-90 transition-opacity mb-6 text-lg shadow-lg shadow-[#00C8FF]/20 flex items-center justify-center gap-2"
        >
          <span className="text-xl">+</span> 充值余额
        </button>

        {/* Deposit Modal */}
        {showDeposit && (
          <div
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4"
            onClick={(e) => e.target === e.currentTarget && setShowDeposit(false)}
          >
            <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">充值</h2>
                <button onClick={() => setShowDeposit(false)} className="text-[#8899bb] hover:text-white text-xl transition-colors">✕</button>
              </div>
              <form onSubmit={handleDeposit} className="space-y-4">
                <div>
                  <label className="block text-sm text-[#8899bb] mb-2">充值金额（¥）</label>
                  <input
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="例如：100"
                    min="1"
                    step="1"
                    required
                    autoFocus
                    className="w-full bg-[#060D1A] border border-[#1a2a4a] rounded-xl px-4 py-3 text-white placeholder-[#334466] focus:border-[#00C8FF] focus:outline-none text-xl"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  {[10, 50, 100, 500].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmount(amt.toString())}
                      className="px-4 py-2 bg-[#060D1A] border border-[#1a2a4a] rounded-lg text-sm text-[#8899bb] hover:border-[#00C8FF] hover:text-[#00C8FF] transition-colors"
                    >
                      ¥{amt}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={depositing || !depositAmount}
                  className="w-full bg-gradient-to-r from-[#00C8FF] to-[#0057FF] text-white font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {depositing ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 充值中... </> : "确认充值"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Transaction List */}
        <div className="bg-[#0A1628] border border-[#1a2a4a] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1a2a4a]">
            <h3 className="font-semibold text-white">交易记录</h3>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <SkeletonLine />
                </div>
              ))}
            </div>
          ) : !wallet || wallet.transactions.length === 0 ? (
            <div className="py-12 text-center text-[#5566aa]">
              <div className="text-4xl mb-3">💳</div>
              <p className="text-sm">暂无交易记录</p>
            </div>
          ) : (
            <div className="divide-y divide-[#1a2a4a]/50">
              {wallet.transactions.map((tx) => {
                const style = txTypeLabel[tx.type] || { label: tx.type, color: "text-[#8899bb]" };
                return (
                  <div key={tx.id} className="px-6 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                    <div>
                      <div className="text-white text-sm font-medium">{tx.description}</div>
                      <div className="text-[#5566aa] text-xs mt-0.5">
                        {new Date(tx.createdAt).toLocaleString("zh-CN")}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-semibold ${tx.amount >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {tx.amount >= 0 ? "+" : ""}¥{tx.amount.toFixed(2)}
                      </div>
                      <div className="text-[#5566aa] text-xs">余额 ¥{tx.balanceAfter.toFixed(2)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
