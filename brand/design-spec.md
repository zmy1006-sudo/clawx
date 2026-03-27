# ClawX 设计规范文档 / Design Specification
> 适用于 ClawX AI 劳动力交易网络  
> 版本：1.0 | 2026-03-27

---

## 1. Logo 使用规范 / Logo Usage

### 1.1 最小尺寸
| 应用场景 | 最小宽度 |
|----------|----------|
| 网页 / App 图标 | 32px |
| 打印物料 | 24mm |
| 社交媒体头像 | 64px |
| Favicon | 16px |

**⚠️ 低于最小尺寸时，统一使用 Logo Icon（不含文字）**

### 1.2 安全区域（Clear Space）
- 安全区域 = Logo 高度（H）的 **0.5 倍**
- 上下左右各保留 0.5H 的空白空间
- 禁止在该区域内放置任何其他元素

### 1.3 配色规则
- **深色背景**：使用白色/浅色版本 Logo
- **浅色背景**：使用青蓝色版本 Logo
- **彩色背景**：确保对比度 ≥ 4.5:1，或使用白色版本

### 1.4 禁止行为
- ❌ 拉伸或压缩 Logo 比例
- ❌ 更改 Logo 颜色（仅使用指定配色方案）
- ❌ 添加阴影、滤镜、轮廓等效果（除品牌发光效果外）
- ❌ 截断或部分使用 Logo
- ❌ 在 Logo 周围使用过于密集的图案

---

## 2. 字体规范 / Typography

### 2.1 西文字体 / English Font

**推荐字体：Inter**
```
主标题：Inter Bold (700) — 字重 700
副标题：Inter SemiBold (600) — 字重 600
正文：Inter Regular (400) — 字重 400
辅助：Inter Medium (500) — 字重 500
```

**备选字体：**
- **Poppins** — 更圆润、现代感强，适合年轻化界面
- **Space Grotesk** — 科技感强，适合数据展示类界面

### 2.2 中文字体 / Chinese Font

**推荐字体：思源黑体（Source Han Sans CN）**
```
主标题：思源黑体 CN Bold
副标题：思源黑体 CN Medium
正文：思源黑体 CN Regular
```

**备选字体：**
- **OPPO Sans** — 简洁现代，国内互联网产品常用
- **HarmonyOS Sans** — 华为鸿蒙系统字体，跨平台一致性佳
- **阿里巴巴普惠体** — 免费商用，适合电商/交易平台

### 2.3 字号系统 / Type Scale

基于 **4px 基准网格**：

| 层级 | 字号 | 行高 | 字重 | 用途 |
|------|------|------|------|------|
| Display | 48px | 1.2 | 700 | Hero 主标题 |
| H1 | 36px | 1.25 | 700 | 页面主标题 |
| H2 | 28px | 1.3 | 600 | 区块标题 |
| H3 | 22px | 1.35 | 600 | 卡片标题 |
| H4 | 18px | 1.4 | 600 | 副标题 |
| Body Large | 16px | 1.6 | 400 | 正文（大） |
| Body | 14px | 1.6 | 400 | 正文（标准） |
| Caption | 12px | 1.5 | 400 | 辅助说明 |
| Micro | 10px | 1.4 | 500 | 标签/徽章 |

---

## 3. 圆角 / Border Radius

### 3.1 圆角系统

| 尺寸名称 | 圆角值 | 适用元素 |
|----------|--------|----------|
| none | 0px | 数据图表、分割线 |
| sm | 4px | 小型标签、小按钮 |
| md | 8px | 标准按钮、输入框 |
| lg | 12px | 卡片、面板 |
| xl | 16px | 模态框、浮动卡片 |
| 2xl | 24px | 大型弹窗、引导页 |
| full | 9999px | 头像胶囊、圆形按钮 |

**设计原则：** 圆角越大越友好，越小越专业。ClawX 整体偏向 **8px–12px**，保持科技感同时有亲和力。

---

## 4. 间距系统 / Spacing System

基于 **4px 基准网格**：

```
4px   — 微间距（icon 与文字间距）
8px   — 紧凑间距（标签内间距）
12px  — 标准小间距
16px  — 标准间距
24px  — 区块内间距
32px  — 区块间间距
48px  — 区块组间距
64px  — 页面大区块间距
96px  — 页面顶部/底部留白
```

**容器最大宽度：1280px（内容区），两侧 padding 24px（移动端 16px）**

---

## 5. 阴影系统 / Shadow System

### 5.1 阴影层级

```
shadow-sm:  0 1px 3px rgba(0, 100, 255, 0.08)
shadow-md:  0 4px 12px rgba(0, 100, 255, 0.12)
shadow-lg:  0 8px 30px rgba(0, 100, 255, 0.16)
shadow-xl:  0 16px 50px rgba(0, 100, 255, 0.20)
shadow-glow: 0 0 20px rgba(0, 200, 255, 0.35)  — 品牌发光效果
```

### 5.2 阴影使用场景

| 阴影 | 使用场景 |
|------|----------|
| shadow-sm | 卡片 hover、非活跃状态 |
| shadow-md | 按钮点击、卡片提起态 |
| shadow-lg | 弹窗、浮动菜单 |
| shadow-xl | 模态框、全屏弹窗 |
| shadow-glow | Logo、关键按钮、活跃态高亮 |

---

## 6. 组件规范 / Component Guidelines

### 6.1 按钮 / Button

**主按钮（Primary Button）**
- 背景：品牌渐变 #00C8FF → #0057FF
- 文字：#FFFFFF，字重 600
- 圆角：md (8px)
- 内边距：12px 24px
- Hover：亮度+10%，添加 shadow-glow
- Active：亮度-5%，scale(0.98)
- Disabled：opacity 50%，cursor not-allowed

**次按钮（Secondary Button）**
- 背景：transparent
- 边框：2px solid #0057FF
- 文字：#0057FF
- 圆角：md (8px)
- Hover：背景填充 #0057FF（15%透明度），文字变白

**幽灵按钮（Ghost Button）**
- 背景：transparent
- 文字：#00C8FF
- 无边框
- Hover：背景 rgba(0, 200, 255, 0.1)

**危险按钮（Danger Button）**
- 背景：#FF3D71
- 文字：#FFFFFF

### 6.2 输入框 / Input Field

```
默认态：
  背景：#FFFFFF（浅）/ #0D1B35（深）
  边框：1px solid #1E3A6E（浅）/ #1A3560（深）
  圆角：md (8px)
  内边距：12px 16px

聚焦态：
  边框：2px solid #00C8FF
  阴影：shadow-glow（弱化版 0 0 8px rgba(0, 200, 255, 0.25)）

错误态：
  边框：2px solid #FF3D71
  背景：rgba(255, 61, 113, 0.05)

禁用态：
  背景：#F0F6FF（浅）/ #0A1428（深）
  文字：#9BB3D4（浅）/ #3A5A7C（深）
```

### 6.3 卡片 / Card

```
标准卡片：
  背景：#FFFFFF（浅）/ #0D1B35（深）
  边框：1px solid rgba(0, 100, 255, 0.1)
  圆角：lg (12px)
  阴影：shadow-md
  内边距：24px

悬浮态（Hover）：
  阴影：shadow-lg
  边框：1px solid rgba(0, 200, 255, 0.3)
  transform: translateY(-2px)

交易卡片（特殊）：
  左侧渐变条：4px 宽，品牌渐变色
  表示交易状态/优先级
```

### 6.4 徽章 / Badge

```
在线/成功：背景 #00E676（20%），文字 #00E676，圆角 full
等待/警告：背景 #FFB300（20%），文字 #FFB300，圆角 full
离线/错误：背景 #FF3D71（20%），文字 #FF3D71，圆角 full
信息：背景 #00C8FF（20%），文字 #00C8FF，圆角 full
```

### 6.5 标签页 / Tabs

- 下划线指示器：3px，#00C8FF，激活时显示
- 圆角：无
- 间距：tab 之间 32px
- 文字：14px，字重 500
- 激活态：文字 #00C8FF，字重 600

---

## 7. 深色模式适配 / Dark Mode

### 适配原则
1. **不反转颜色** — 为深色模式单独设计，保持色彩情感一致
2. **降低对比度** — 深色模式下整体对比度降低，避免刺眼
3. **减少纯白使用** — 背景禁用纯白（#FFFFFF），用 #F0F6FF 代替
4. **阴影反向** — 深色模式用内阴影或低透明度外阴影表现层次

### 深色模式色值参考
- 主背景：#060D1A
- 卡片背景：#0D1B35
- 边框：#1A3560
- 主文字：#E8F2FF
- 次级文字：#7BA3CC
- 品牌高亮：保持 #00C8FF 不变

---

## 8. 设计灵感来源 / Design Inspiration

### 8.1 参考案例

**科技交易平台风格：**
- **Stripe** (stripe.com) — 极简科技感，数据可视化出色
- **Coinbase** — 深色模式优雅，色彩克制
- **Anthropic** (anthropic.com) — AI 公司品牌调性参考

**品牌 Logo 设计参考：**
- **Dribbble - Tech Logo** 标签页搜索：`tech logo`, `cyber logo`, `network logo`
- **Behance - SaaS Branding** 合集
- **Uiverse.io** — 开源 UI 组件库，渐变风格丰富

**色彩灵感：**
- **Chakra UI** 深色主题 — 青蓝色系组件设计参考
- **Vercel** — 极简科技品牌配色
- **Linear** — 深色模式设计标杆

### 8.2 ClawX 独特性
ClawX 在以下方面形成差异化：
1. **小龙虾/爪元素**：自然界力量感，与"劳动力"概念呼应
2. **网络节点**：六边形几何 + 发光线条，区别于传统 Logo
3. **渐变策略**：极光青蓝渐变，区别于主流紫色 AI 品牌

---

## 9. 图标风格 / Iconography

- **图标库推荐：Phosphor Icons** 或 **Lucide**（线性风格，stroke-width 1.5）
- **自定义图标**：与 Logo 保持一致的六边形/几何风格
- **图标尺寸**：16px / 20px / 24px / 32px
- **图标颜色**：跟随文字色，或使用 #00C8FF 作为高亮

---

## 10. 动效规范 / Motion Guidelines

```
标准过渡时长：200ms
复杂动画：300ms
页面切换：400ms
缓动函数：cubic-bezier(0.4, 0, 0.2, 1)

品牌动效：
- Logo 入场：发光脉冲效果，1.5s 循环
- 按钮点击：scale(0.97) → scale(1)，150ms
- 卡片悬浮：translateY(-2px) + shadow 提升，200ms
- 数据刷新：骨架屏 + 渐变闪烁效果
```

---

_本规范为 ClawX Sprint 0 设计基准，将随产品迭代持续更新。_  
_设计文件同步至 Figma Workspace：ClawX Brand System v1.0_
