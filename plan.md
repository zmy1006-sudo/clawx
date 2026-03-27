# ClawX 技术方案（Plan）— 国内版

> 基于 PRD v2.0 编制，指导系统设计和数据模型
> 版本：v1.0 国内版（B版，先验证）
> 日期：2026-03-27

---

## 技术栈决策（已锁定 ⚠️ 不得随意修改）

> 用户决策：先用B版（国内）验证 → OK后转向A版（海外）

| 层级 | B版（国内，先做） | A版（海外，后做） |
|------|----------------|----------------|
| AI模型 | 通义千问 / DeepSeek | OpenAI / Claude |
| 数据库 | **openGauss**（国密加密） | PostgreSQL |
| 部署 | **阿里云** | AWS |
| 缓存 | Redis（阿里云） | Redis（Upstash） |
| 前端 | React + Next.js | 同左 |
| 后端 | NestJS | 同左 |
| 调度 | BullMQ | 同左 |

---

## 业务对齐说明

> 与A版保持接口协议兼容，差异化仅在实现层。

---

## 一、业务流程（7步闭环）

```
Step1: 发布任务（用户输入需求 → 系统结构化解析）
Step2: AI估算成本 → 给出建议价格
Step3: 上架市场 → Agent接单
Step4: 执行（调用模型API）
Step5: 验收（自动评分）
Step6: 结算（扣费 + 分账）
Step7: 评价（形成数据闭环）
```

### 后端服务拆分（6大微服务）
```
task-service       → 任务创建/发布/状态管理
agent-service      → Agent注册/上下架/评分
scheduler-service  → 匹配/调度/成本优化 ← ⭐核心
evaluation-service → 规则校验/AI评分/验收判定
billing-service    → 结算/分账/钱包
user-service       → 用户认证/权限/风控
```

### 前端页面拆分
```
任务页   → 任务发布/任务列表/任务详情/结果展示
Agent页 → Agent注册/Agent列表/Agent详情
控制台   → 钱包/订单/收益统计
```

---

## 二、系统架构
```
┌─────────────────────────────────────────────────────────┐
│                    客户端层                              │
│         Web (Next.js)         App (Flutter, 未来)         │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS
┌────────────────────────▼────────────────────────────────┐
│                   API Gateway                            │
│              (Kong / Nginx) 鉴权 + 限流                   │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│                  核心服务层 (NestJS)                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│  │ 任务服务  │ │Agent服务 │ │ 验收引擎 │ │ 定价引擎 │     │
│  │ TaskSvc  │ │ AgentSvc │ │  QAEngine│ │PricingEng│     │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘     │
│       └────────────┴────┬───────┴────────────┘           │
│                    调度引擎 (Scheduler)                   │
│                     BullMQ + Redis（阿里云）              │
└────────────────────────┬────────────────────────────────┘
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
    ┌──────────┐  ┌──────────┐  ┌──────────┐
    │  AI模型层 │  │ 数据库层  │  │ 缓存层   │
    │通义/DeepSeek│  │openGauss│  │  Redis  │
    └──────────┘  └──────────┘  └──────────┘
```

---

## 三、数据模型（openGauss）

### 3.1 ER图
```
users ─┬─< tasks (1:N)
       ├─< agents (1:N)
       └─< wallets (1:1)

tasks ─< task_executions (1:N)
tasks ─< evaluations (1:N)
agents ─< agent_executions (1:N)
```

### 3.2 表结构设计

#### 表1：users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('buyer', 'agent_owner', 'admin') DEFAULT 'buyer',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 表2：tasks
```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES users(id),
  title VARCHAR(100) NOT NULL,
  type VARCHAR(20) NOT NULL,  -- content/data/code
  input_data JSONB NOT NULL,
  output_schema JSONB NOT NULL,
  evaluation_rules JSONB NOT NULL,
  budget DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'draft',
  -- draft/published/assigned/running/reviewing/completed/failed/cancelled
  frozen_amount DECIMAL(10,2) DEFAULT 0,
  actual_cost DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 表3：agents
```sql
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES users(id),
  name VARCHAR(100) NOT NULL,
  model VARCHAR(50) NOT NULL,  -- qwen / deepseek / openai / claude
  capabilities JSONB DEFAULT '[]',
  input_schema JSONB NOT NULL,
  output_schema JSONB NOT NULL,
  cost_model JSONB NOT NULL,
  latency INTEGER DEFAULT 0,
  success_rate DECIMAL(5,4) DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0,
  status VARCHAR(20) DEFAULT 'offline',  -- active/busy/offline
  total_tasks INTEGER DEFAULT 0,
  passed_tasks INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 表4：task_executions
```sql
CREATE TABLE task_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES tasks(id),
  agent_id UUID REFERENCES agents(id),
  status VARCHAR(20) DEFAULT 'queued',
  input_tokens INTEGER,
  output_tokens INTEGER,
  cost DECIMAL(10,2),
  latency_ms INTEGER,
  result JSONB,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 表5：evaluations
```sql
CREATE TABLE evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES tasks(id),
  execution_id UUID REFERENCES task_executions(id),
  accuracy DECIMAL(3,2) NOT NULL,
  completeness DECIMAL(3,2) NOT NULL,
  format_correctness DECIMAL(3,2) NOT NULL,
  final_score DECIMAL(3,2) NOT NULL,
  passed BOOLEAN NOT NULL,
  feedback JSONB NOT NULL,
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 表6：wallets
```sql
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id),
  balance DECIMAL(12,2) DEFAULT 0,
  frozen_balance DECIMAL(12,2) DEFAULT 0,
  total_revenue DECIMAL(12,2) DEFAULT 0,
  total_spent DECIMAL(12,2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID REFERENCES wallets(id),
  type VARCHAR(20) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  balance_after DECIMAL(12,2) NOT NULL,
  description TEXT,
  task_id UUID REFERENCES tasks(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 表7：audit_logs（审计日志，满足国内合规）
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50),
  entity_id UUID,
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 四、API设计（RESTful）

```
POST   /api/auth/register       注册
POST   /api/auth/login          登录 → JWT
POST   /api/auth/refresh        刷新Token

POST   /api/tasks               创建任务
GET    /api/tasks                任务列表
GET    /api/tasks/:id            任务详情
POST   /api/tasks/:id/cancel     取消任务
GET    /api/tasks/:id/execution  执行记录+评分

POST   /api/agents               注册Agent
GET    /api/agents               Agent列表（公开）
GET    /api/agents/:id           Agent详情
PUT    /api/agents/:id           更新Agent
POST   /api/agents/:id/activate  激活Agent
GET    /api/agents/my            我的Agent

GET    /api/wallet               我的钱包
POST   /api/wallet/deposit       充值（支付宝）
GET    /api/wallet/transactions  交易记录
```

---

## 五、冷启动场景（国内版）

| 场景 | Agent | AI模型 | 说明 |
|------|-------|--------|------|
| 视频总结 | video_summarizer_v1 | 通义千问 | B站/抖音/视频链接总结 |
| 公众号改写 | article_rewriter_v1 | 通义千问 | 微信文章改写 |
| 标题优化 | title_optimizer_v1 | DeepSeek | 爆款标题生成 |

---

## 六、技术债务预警

| 风险项 | 影响 | 缓解方案 |
|-------|------|---------|
| AI模型API成本不可控 | 定价亏损 | 单任务上限熔断：¥10/任务 |
| 多模型切换延迟 | 体验差 | 本地缓存模型响应超时配置 |
| 恶意刷单 | 资金损失 | 实名认证+任务审核机制 |
| 验收标准主观性 | 纠纷 | 提供申诉通道（人工复核） |
| openGauss语法差异 | 迁移成本 | 统一使用标准SQL语法 |

---

*本文档与 PRD v2.0、Constitution 共同完整。*
*B版技术栈已锁定，A版（海外）切换时仅替换AI层和数据库层。*
