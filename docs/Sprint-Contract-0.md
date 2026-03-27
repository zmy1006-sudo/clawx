# Sprint Contract #0 — 项目初始化

## 任务目标
完成 ClawX 项目骨架搭建，包含后端API、前端Web、CI/CD、品牌标识，使项目可被团队成员克隆并本地运行。

## 验收标准（Evaluator 逐项 Playwright + API 测试）

| # | 标准 | 检查方式 | 硬门槛 |
|---|------|---------|--------|
| 1 | GitHub 仓库创建成功（clawx-api + clawx-web） | GitHub API 验证仓库存在 | ✅ |
| 2 | 后端 `npm run start:dev` 无报错，监听端口 3000 | 实际执行 + curl localhost:3000 | ✅ |
| 3 | 前端 `npm run dev` 无报错，监听端口 5173 | 实际执行 + Playwright 访问 | ✅ |
| 4 | Swagger 文档可访问（GET /api/docs） | Playwright 截图验证 | ✅ |
| 5 | 用户注册 API 成功（POST /api/auth/register） | curl/Playwright 调用，返回 JWT | ✅ |
| 6 | 用户登录 API 成功（POST /api/auth/login） | curl/Playwright 调用，返回 JWT | ✅ |
| 7 | ClawX Logo 图片文件存在（SVG/PNG，<100KB） | stat 验证文件存在 | ✅ |
| 8 | 品牌色定义文件存在（brand/colors.ts 或 similar） | 文件存在且含 # 或 rgb | ✅ |
| 9 | CI/CD Pipeline 可触发（GitHub Actions workflow 文件存在） | ls .github/workflows/ | ✅ |
| 10 | Docker 配置存在（Dockerfile） | ls Dockerfile 根目录 | ✅ |

## 技术约束

| 约束 | 内容 |
|------|------|
| 后端框架 | NestJS + TypeORM + openGauss（连接字符串可配置） |
| 前端框架 | Next.js + TypeScript + TailwindCSS |
| AI接入层 | AI Gateway 预留接口（通义千问 / DeepSeek 可切换） |
| 代码质量 | TypeScript strict，提交前 ESLint 通过 |
| 环境变量 | 全部通过 .env.example 管理，不硬编码密钥 |

## 签署
- [x] Architect（一休）已签字 — Sprint 0 Contract 产出
- [ ] Coder 签字确认 — 理解全部验收标准
- [ ] Evaluator 已收到 — 开始 Playwright 验收倒计时

## Sprint 0 详细任务

### T-002 创建 GitHub 仓库
- 创建 `zmy1006-sudo/clawx-api`（NestJS）
- 创建 `zmy1006-sudo/clawx-web`（Next.js）

### T-003 后端初始化
- `nest new clawx-api`（禁用 git 初始化，手动 push）
- 配置 TypeORM + openGauss（或 PostgreSQL 兼容模式）
- 配置 JWT 认证模块（Passport + @nestjs/jwt）
- 配置 BullMQ + Redis 连接
- 配置 AI Gateway（通义千问 + DeepSeek 客户端封装）
- 配置 Swagger（/api/docs）
- 创建 7 张数据库表对应 entities
- 编写 .env.example（含全部环境变量）

### T-004 前端初始化
- `npx create-next-app@latest clawx-web`（TypeScript + Tailwind + App Router）
- 配置 API Base URL（VITE_API_URL）
- 搭建基础 layout（导航栏 + 底部 Tab / 侧边栏）
- 实现登录 / 注册页面
- 实现任务发布页面（3 个冷启动场景）
- 实现任务列表页面
- 实现钱包页面（充值 UI）

### T-005 CI/CD
- `.github/workflows/ci.yml`：lint + test + build
- `.github/workflows/deploy.yml`：通过验收后自动部署
- Dockerfile（后端 + 前端分离）

### T-012 品牌设计（Designer）
- ClawX Logo（SVG，透明背景，<100KB）
- 品牌色系（至少 5 色，含主色/辅色/背景/文字/强调）
- 字体建议
- 设计源文件（Sketch/Figma/AI）
