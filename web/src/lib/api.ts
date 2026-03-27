/**
 * ClawX API Client — Sprint 1
 * 真实API + Mock Fallback 双模式
 *
 * NEXT_PUBLIC_USE_MOCK=true  → 使用Mock数据（演示模式）
 * NEXT_PUBLIC_API_URL        → 真实后端地址
 */

import { MOCK_TASKS, MOCK_WALLET, MOCK_AGENTS, DEMO_USER, apiLogin as mockLogin, apiRegister as mockRegister, apiGetTasks as mockGetTasks, apiGetWallet as mockGetWallet, apiDeposit as mockDeposit, apiCreateTask as mockCreateTask, apiGetAgents as mockGetAgents, exportTaskForClawxia as mockExportTask, importTaskResult as mockImportResult } from './mock-api';

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ======================
// TYPES
// ======================
export type TaskStatus = 'pending' | 'running' | 'evaluating' | 'completed' | 'failed' | 'cancelled';

export type Task = {
  id: string; title: string; type: string; status: TaskStatus;
  budget: number; actualCost: number | null; score: number | null;
  passed: boolean | null; result: Record<string, unknown> | null; createdAt: string;
  agentName?: string; agentModel?: string;
};

export type Agent = {
  id: string; name: string; model: string; capabilities: string[];
  rating: number; totalTasks: number; passedTasks: number; status: string; costModel?: Record<string, unknown>;
};

export type AuthResponse = {
  token: string;
  user: { id: string; email: string; name: string; role: string };
};

export type WalletResponse = {
  balance: number; frozenBalance: number; totalSpent: number;
  transactions: { id: string; type: string; amount: number; balanceAfter: number; description: string; createdAt: string }[];
  totalRevenue: number;
};

export type DepositResponse = { success: boolean; balance: number };

// ======================
// HELPERS
// ======================
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('clawx_token');
}

function getHeaders(): Record<string, string> {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...getHeaders(), ...(options?.headers as Record<string, string> || {}) },
  });

  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('clawx_token');
      window.location.href = '/login';
    }
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const err = await res.text().catch(() => 'Unknown error');
    throw new Error(err);
  }

  return res.json() as Promise<T>;
}

// ======================
// AUTH
// ======================
export async function apiLogin(email: string, password: string): Promise<AuthResponse> {
  if (USE_MOCK) return mockLogin(email, password) as Promise<AuthResponse>;
  return apiFetch<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function apiRegister(email: string, password: string, name: string): Promise<AuthResponse> {
  if (USE_MOCK) return mockRegister(email, password, name) as Promise<AuthResponse>;
  return apiFetch<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

export async function apiGetMe() {
  if (USE_MOCK) return { id: 'mock', email: 'demo@clawx.ai', name: '演示用户', role: 'buyer' };
  return apiFetch('/api/users/me');
}

// ======================
// WALLET
// ======================
export async function apiGetWallet(): Promise<WalletResponse> {
  if (USE_MOCK) return mockGetWallet() as unknown as WalletResponse;
  return apiFetch<WalletResponse>('/api/wallet');
}

export async function apiDeposit(amount: number): Promise<DepositResponse> {
  if (USE_MOCK) return mockDeposit(amount) as Promise<DepositResponse>;
  return apiFetch<DepositResponse>('/api/wallet/deposit', {
    method: 'POST',
    body: JSON.stringify({ amount }),
  });
}

export async function apiGetTransactions() {
  if (USE_MOCK) return { transactions: MOCK_WALLET.transactions };
  return apiFetch('/api/wallet/transactions');
}

// ======================
// TASKS
// ======================
export async function apiGetTasks(): Promise<Task[]> {
  if (USE_MOCK) return MOCK_TASKS as Task[];
  return apiFetch<Task[]>('/api/tasks');
}

export async function apiGetTask(id: string): Promise<Task> {
  if (USE_MOCK) {
    const t = MOCK_TASKS.find((x) => x.id === id);
    return (t || MOCK_TASKS[0]) as Task;
  }
  return apiFetch<Task>(`/api/tasks/${id}`);
}

export async function apiCreateTask(data: {
  title: string; type: string; input_data: Record<string, unknown>; budget: number;
}): Promise<Task> {
  if (USE_MOCK) {
    const t = mockCreateTask(data);
    return t as Promise<Task>;
  }
  return apiFetch<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(data) });
}

export async function apiCancelTask(id: string) {
  if (USE_MOCK) return { success: true, id };
  return apiFetch(`/api/tasks/${id}/cancel`, { method: 'POST' });
}

// ======================
// AGENTS
// ======================
export async function apiGetAgents(): Promise<Agent[]> {
  if (USE_MOCK) return MOCK_AGENTS as Agent[];
  return apiFetch<Agent[]>('/api/agents');
}

export async function apiGetAgent(id: string): Promise<Agent> {
  if (USE_MOCK) {
    const a = MOCK_AGENTS.find((x) => x.id === id);
    return (a || MOCK_AGENTS[0]) as Agent;
  }
  return apiFetch<Agent>(`/api/agents/${id}`);
}

// ======================
// ENV INFO
// ======================
export const ENV = { useMock: USE_MOCK, apiBase: API_BASE };

// Re-export TASK_SCENARIOS from mock-api
export { TASK_SCENARIOS, DEMO_USER } from './mock-api';
export type { TaskScenario } from './mock-api';
export type { Wallet, Transaction } from './mock-api';
