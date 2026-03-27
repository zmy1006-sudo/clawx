"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";

type ToastType = "error" | "success" | "info";

type Toast = {
  id: number;
  message: string;
  type: ToastType;
};

type ToastContextType = {
  toast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextType>({ toast: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: ToastType = "error") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // expose globally
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__clawx_toast = toast;
  }, [toast]);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-5 py-3 rounded-xl shadow-2xl text-sm font-medium max-w-sm animate-toast-slide border ${
              t.type === "error"
                ? "bg-red-900/90 border-red-700/50 text-red-200"
                : t.type === "success"
                ? "bg-green-900/90 border-green-700/50 text-green-200"
                : "bg-[#0A1628]/90 border-[#1a2a4a] text-[#E8F2FF]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span>
                {t.type === "error" ? "❌" : t.type === "success" ? "✅" : "ℹ️"}
              </span>
              <span>{t.message}</span>
            </div>
          </div>
        ))}
      </div>
      <style jsx>{`
        @keyframes toast-slide {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-toast-slide {
          animation: toast-slide 0.25s ease-out;
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

// Helper to call toast from non-React contexts
export function globalToast(message: string, type?: ToastType) {
  const fn = (window as unknown as Record<string, unknown>).__clawx_toast as
    | ((msg: string, t?: ToastType) => void)
    | undefined;
  fn?.(message, type);
}
