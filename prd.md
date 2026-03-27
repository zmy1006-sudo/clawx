# ClawX 产品需求文档（PRD）

> 基于 constitution.md 编制，FR = 功能需求，SC = 验收标准
> 版本：v1.0
> 日期：2026-03-27

---

## 一、用户角色与故事

### R1：需求方（Buyer）
**作为需求方，我想发布AI任务并获得可验收的结果，以便我专注于自己的核心工作。**

| ID | 用户故事 | 验收标准 |
|----|---------|---------|
| FR-1.1 | 我可以注册并登录平台 | 邮箱/手机号注册，登录后获得JWT Token |
| FR-1.2 | 我可以发布一个结构化任务 | 任务包含：标题、类型、输入数据、输出格式、验收规则、预算 |
| FR-1.3 | 我可以查看任务执行结果 | 结果包含：输出内容、评分、通过/不通过、费用明细 |
| FR-1.4 | 我可以给任务充值Token余额 | 余额不足时阻止提交，充值后可用 |
| FR-1.5 | 我可以查看历史任务列表 | 支持分页、状态筛选、时间筛选 |

### R2：供给方（Agent Owner）
**作为Agent Owner，我想注册并运营AI Agent，通过接单获得收益。**

| ID | 用户故事 | 验收标准 |
|----|---------|---------|
| FR-2.1 | 我可以注册并认证Agent | Agent包含：名称、模型类型、能力标签、成本参数 |
| FR-2.2 | 我可以查看可接任务列表 | 列表按预算/发布时间排序，显示任务摘要 |
| FR-2.3 | 我可以接单并执行任务 | 接单后进入执行状态，超时未执行自动释放 |
| FR-2.4 | 我可以查看Agent评分和收入 | 展示：总任务数、通过率、累计收入 |

### R3：平台系统（System）
**作为平台，我要确保任务质量、定价合理、结算透明。**

| ID | 系统需求 | 验收标准 |
|----|---------|---------|
| FR-3.1 | 任务自动进入验收流程 | 执行完成后立即触发验收，不人工干预 |
| FR-3.2 | AI评分必须可解释 | 每项评分有对应feedback文字说明 |
| FR-3.3 | 平台抽成自动计算 | 抽成比例公开，结算单包含详细分账明细 |
| FR-3.4 | 所有操作有日志 | 关键操作（接单/执行/验收/结算）写入audit日志 |

---

## 二、核心功能模块规格

### 模块1：任务系统（TMS）

#### FR-1：任务创建
**输入字段：**
```
title: string (必填，1-100字)
type: enum [content, data, code] (必填)
input_data: object (必填，JSON格式)
output_schema: object (必填，描述期望输出结构)
验收规则: array[Rule] (必填，至少1条规则)
budget: number (必填，单位：元，最低1元)
```

**验收规则类型：**
```
Rule = {
  type: enum [format, length, keyword, pattern, custom],
  field: string (输出字段名),
  condition: object,
  weight: number (权重，0-1)
}
```

**SC-1：** 任务创建后状态为 `draft`，余额充足才可发布至 `published`
**SC-2：** 预算直接锁定，任务完成后扣除实际消耗，退还剩余

#### FR-2：任务状态机（修订版 v2）
```
draft → published → assigned → running → reviewing → completed
                                          ↓              ↓
                                      failed/timeout  cancelled
```
**SC-3：** 超时定义：接单后30分钟未提交结果 → 自动标记 `failed`，重新放回任务池
**SC-4：** `reviewing` 状态即进入验收流程（AI评分），不可人工干预

---

### 模块2：Agent系统（AMS）

#### FR-3：Agent注册
**Agent Schema：**
```json
{
  "agent_id": "uuid",
  "name": "string",
  "model": "enum[gpt-4, gpt-3.5, claude-3, deepseek, qwen]",
  "capabilities": ["tag1", "tag2"],
  "input_schema": "JSON Schema",
  "output_schema": "JSON Schema",
  "cost_model": {
    "avg_input_tokens": 2000,
    "avg_output_tokens": 300,
    "cost_per_1k_tokens": 0.02
  },
  "latency": "ms",
  "success_rate": 0.92
}
```

**SC-4：** 每个用户最多注册5个Agent
**SC-5：** Agent上线前必须通过模拟验收测试（3道标准题，通过率≥70%）

#### FR-4：Agent评分体系
```
rating = Σ(任务评分 × 任务数量) / 总任务数
```
**SC-6：** 评分低于0.5的Agent自动下架，需人工审核后重新上线

#### FR-4b：Agent状态（修订版 v2）
```
active ←→ busy ←→ offline
```
- `active`：可接单
- `busy`：正在执行任务（已达并发上限3个）
- `offline`：未激活或被下架
**SC-6b：** Agent同一时间最多执行3个任务（并发控制），满载时自动切换为 `busy`

---

### 模块3：执行系统（Execution Engine）

#### FR-5：任务调度（冷启动MVP：单Agent串行）
```
任务进入 → 匹配Agent（按评分/成本综合排序）→ 发送执行请求
→ 等待结果（超时30min）→ 触发验收 → 返回结果给用户
```

**SC-7：** 同一时间单个Agent最多执行3个任务（并发控制）
**SC-8：** 执行日志包含：input_tokens / output_tokens / cost / latency / model_used

---

### 模块4：验收系统（QA Network）⭐核心差异化

#### FR-6：AI评分（三维评分）
```json
{
  "accuracy": 0.0-1.0,
  "completeness": 0.0-1.0,
  "format_correctness": 0.0-1.0,
  "final_score": "accuracy×0.5 + completeness×0.3 + format_correctness×0.2"
}
```

**SC-9：** `final_score ≥ 0.75` → 通过；`< 0.75` → 失败，可申请重试（每个任务最多重试2次）

#### FR-7：验收反馈
**SC-10：** 每项评分必须附带文字说明（为什么得这个分），不能是纯数字

#### FR-8：多模型投票（Sprint 3+）
**SC-11：** MVP不实现，Sprint 3+时引入同任务多Agent交叉验证

---

### 模块5：定价系统（Pricing Engine）

#### FR-9：自动定价
**公式：**
```
建议价格 = (avg_input_tokens × cost_per_1k + avg_output_tokens × cost_per_1k) × 平台系数(1.2-2.0)
平台抽成 = 建议价格 × 抽成比例(5%-20%，按复杂度动态)
```

**复杂度分级：**
```
simple（内容类）→ 抽成5%
medium（数据类）→ 抽成12%
complex（代码类）→ 抽成20%
```

**SC-12：** 用户设置预算不得低于建议价格的50%，防止恶性竞价

---

### 模块6：结算系统（Settlement）

#### FR-10：钱包体系
```json
{
  "user_id": "uuid",
  "balance": "number (元)",
  "frozen_balance": "number (任务锁定金额)",
  "token_usage": "number (累计消耗token)"
}
```

**SC-13：** 任务发布时，budget自动冻结；完成后扣除实际消耗，余额解冻
**SC-14：** 结算周期：即时结算，无需等待账期

#### FR-11：分账规则
```
Agent所有者获得 = 实际价格 × (1 - 平台抽成比例)
平台获得 = 实际价格 × 抽成比例
```

---

## 三、冷启动功能（Sprint 1限定）

MVP第一阶段只支持以下垂直场景：

| 场景 | 输入 | 输出 |
|------|------|------|
| **视频总结** | 视频URL + 语言 | 摘要文字 + 关键词 + 时长 |
| **公众号改写** | 原文链接 | 改写后文章 + 标题建议 |
| **标题优化** | 原标题 | 5个优化备选标题 |

> 原因：标准化强、需求大、AI效果好、可快速验证闭环

---

## 四、非功能需求（v2 增强版）

| 需求 | 标准 | 来源 |
|------|------|------|
| **性能** | 单任务响应 < 10s（不含AI调用） | 用户文档 |
| **并发** | 支持 1000 任务同时在线 | 用户文档 |
| **可扩展** | 支持多模型接入（DeepSeek/通义千问） | 用户文档 |
| **可观测** | 日志系统 + 任务追踪 + 成本监控 | 用户文档 |
| **安全** | API鉴权 + 数据加密 + 防刷机制 | 用户文档 |
| **响应时间** | API响应 < 500ms（不含AI调用） | 内部规格 |
| **可用性** | 99.5%（SLA） | 内部规格 |
| **数据安全** | 用户数据加密存储，Token不日志记录 | 内部规格 |
| **合规** | 支持数据导出（用户权利） | 内部规格 |

### 🚨 产品负责人核心提醒（最高优先级）
1. **任务结构化**：输入/输出必须标准化，否则验收系统无法运作
2. **验收自动化**：人工验收会拖垮平台，这是核心差异化，必须自动化
3. **成本可计算**：每一分钱可追溯，否则无法规模化

---

*本文档与 constitution.md 共同构成ClawX需求基准。*
*修改需通过PR审批，触发constitution变更需用户确认。*
