# 技术设计文档：AI 智能翻译工具

## 概述

AI 智能翻译工具是一个基于 Next.js 15 App Router 的全栈应用，使用 TypeScript 和 Tailwind CSS 构建前端，通过 Route Handlers 实现后端 API，集成 Google Gemini API 提供多风格中英互译能力。

系统核心流程：用户输入文本 → 自动检测语言方向 → 选择翻译风格和模型 → 调用 Gemini API → 流式返回结构化 JSON 结果（翻译文本 + 优化说明 + 重点词汇）。

界面采用上下垂直布局：输入区域在上方，翻译结果在下方。翻译结果区域分为两个独立模块——Translation_Card（翻译文本卡片）和 Explanation_Section（翻译说明与重点词汇）。视觉风格融入 Apple 风格渐变效果，包括柔和渐变背景、毛玻璃效果（backdrop-blur）和微妙的光晕效果，营造精致现代的使用体验。

### 关键设计决策

1. **上下垂直布局**：输入区域在上、翻译结果在下，符合自然阅读流（从上到下），移动端和桌面端体验一致，避免左右布局在窄屏下的折叠问题
2. **翻译结果模块化拆分**：Translation_Card 独立展示翻译文本（不显示原始 JSON），Explanation_Section 展示翻译说明和重点词汇，职责清晰，便于独立复用和样式定制
3. **中文撰写说明与词汇解释**：Prompt 指示 AI 使用中文撰写 explanation 和 notes.explain 字段，面向中文母语的英语学习者，降低理解门槛
4. **精简 Prompt 模板**：优化 Prompt 指令，减少冗余描述，使用更直接的格式要求，缩短 token 消耗以加快 AI 响应速度
5. **Apple 风格视觉设计**：柔和渐变背景、毛玻璃效果（backdrop-blur）、微妙光晕，提升视觉品质感
6. **纯客户端语言检测**：Language Detector 在浏览器端基于 Unicode 范围判断，无需服务端调用，响应即时
7. **SSE 流式输出**：使用 Server-Sent Events 而非 WebSocket，因为翻译是单向数据流，SSE 更轻量且与 Next.js Route Handlers 天然兼容
8. **localStorage 历史记录**：无需数据库，降低部署复杂度，适合个人工具场景
9. **集中配置文件**：模型列表通过 `config/models.ts` 管理，前后端共享同一配置源
10. **内存速率限制**：使用 Map 存储 IP 请求计数，适合单实例部署场景

## 架构

### 系统架构图

```mermaid
graph TB
    subgraph Browser["浏览器"]
        UI[Translator App<br/>React Components]
        TC[Translation Card<br/>翻译文本卡片]
        ES[Explanation Section<br/>说明与词汇]
        LD[Language Detector<br/>Unicode 检测]
        HS[History Store<br/>localStorage]
    end

    subgraph NextJS["Next.js Server"]
        API["/api/translate<br/>Route Handler"]
        RL[Rate Limiter<br/>内存 Map]
        PE[Prompt Engine<br/>精简模板生成]
        GC[Gemini Client<br/>SDK 封装]
        JP[JSON Parser<br/>容错解析]
    end

    subgraph External["外部服务"]
        GEMINI[Google Gemini API]
    end

    UI -->|POST /api/translate| API
    UI --> LD
    UI --> HS
    UI --> TC
    UI --> ES
    API --> RL
    API --> PE
    API --> GC
    GC -->|Streaming| GEMINI
    API --> JP
    API -.->|SSE Stream| UI
```

### 请求流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant App as Translator App
    participant Det as Language Detector
    participant API as /api/translate
    participant RL as Rate Limiter
    participant PE as Prompt Engine
    participant GC as Gemini Client
    participant G as Gemini API

    U->>App: 输入文本
    App->>Det: 检测语言
    Det-->>App: 语言方向 (zh→en / en→zh)
    U->>App: 点击翻译
    App->>API: POST {text, style, model, direction, intensity?}
    API->>RL: 检查速率限制
    RL-->>API: 通过/拒绝
    API->>PE: 生成精简 Prompt
    PE-->>API: 完整 Prompt（含中文撰写指示）
    API->>GC: 调用模型 (streaming)
    GC->>G: generateContentStream()
    G-->>GC: 流式 chunks
    GC-->>API: 流式文本
    API-->>App: SSE events
    App-->>U: Translation_Card 逐步渲染
    API->>API: 解析完整 JSON
    API-->>App: 最终结构化结果
    App-->>U: Explanation_Section 展示说明与词汇
```

### 页面布局结构

```mermaid
graph TD
    subgraph Page["page.tsx - 垂直布局"]
        Header[Header<br/>Logo + 历史按钮 + 主题切换]
        Form[TranslatorForm<br/>输入区域 - 上方]
        Card[Translation_Card<br/>翻译文本卡片 - 中间]
        Explain[Explanation_Section<br/>翻译说明 + 重点词汇 - 下方]
    end
    Header --> Form
    Form --> Card
    Card --> Explain
```

### 项目目录结构

```text
ai-translator/
├── app/
│   ├── layout.tsx              # 根布局，主题 Provider
│   ├── page.tsx                # 首页，垂直布局翻译主界面
│   ├── globals.css             # 全局样式 + Tailwind + Apple 渐变效果
│   └── api/
│       └── translate/
│           └── route.ts        # 翻译 API Route Handler
├── components/
│   ├── TranslatorForm.tsx      # 输入表单（文本框 + 风格 + 模型选择）
│   ├── TranslationResult.tsx   # 翻译结果容器（包含 Translation_Card + Explanation_Section）
│   ├── HistoryPanel.tsx        # 历史记录面板
│   ├── ThemeToggle.tsx         # 暗色模式切换
│   └── ErrorToast.tsx          # 错误提示组件
├── lib/
│   ├── language-detector.ts    # 语言检测
│   ├── prompt-engine.ts        # 精简 Prompt 模板引擎
│   ├── gemini-client.ts        # Gemini API 封装
│   ├── json-parser.ts          # JSON 容错解析
│   ├── rate-limiter.ts         # 速率限制
│   └── validators.ts           # 请求参数校验
├── config/
│   └── models.ts               # 模型配置
├── types/
│   └── index.ts                # TypeScript 类型定义
├── hooks/
│   ├── useTranslation.ts       # 翻译请求 Hook
│   ├── useHistory.ts           # 历史记录 Hook
│   └── useTheme.ts             # 主题 Hook
└── public/
    └── ...
```

## 组件与接口

### 前端组件

#### TranslatorForm

负责用户输入收集和参数选择。位于页面上方。

```typescript
interface TranslatorFormProps {
  onSubmit: (params: TranslateRequest) => void;
  isLoading: boolean;
  defaults?: Partial<TranslateRequest>;
}
```

- 多行文本输入框，实时字符计数（上限 5000）
- 翻译风格选择：technical / casual
- 当风格为 casual 时，显示口语尺度开关：mild / spicy
- AI 模型下拉选择
- 语言方向自动检测并显示（如"中文 → English"）

#### TranslationResult（容器组件）

翻译结果展示容器，内部分为两个逻辑区域：Translation_Card 和 Explanation_Section。不显示原始 JSON。

```typescript
interface TranslationResultProps {
  result: TranslationResult | null;
  streamingText: string;
  isStreaming: boolean;
  onCopy: () => void;
  onRegenerate: () => void;
}
```

**Translation_Card 区域**（翻译文本卡片）：
- 流式文本逐步渲染，带打字光标动画
- 翻译完成后展示最终 translation 文本
- 一键复制按钮（复制 translation 字段）
- 重新生成按钮
- Apple 风格卡片设计：柔和渐变边框、毛玻璃背景、微妙光晕

**Explanation_Section 区域**（翻译说明与重点词汇）：
- 位于 Translation_Card 下方
- 展示 explanation（翻译说明，中文撰写）
- 展示 notes（重点词汇列表，explain 字段为中文）
- 仅在翻译完成后显示（流式阶段不显示）

#### HistoryPanel

翻译历史记录面板。

```typescript
interface HistoryPanelProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
  open: boolean;
  onClose: () => void;
}
```

- 按时间倒序展示最近 50 条记录
- 点击回填输入参数
- 清空历史按钮

### page.tsx 布局设计

页面采用垂直堆叠布局（替代原有的左右 grid-cols-2 布局）：

```tsx
<main className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-8">
  {/* 输入区域 - 上方 */}
  <TranslatorForm ... />

  {/* 翻译结果 - 下方 */}
  <TranslationResult ... />
</main>
```

关键布局变更：
- `max-w-7xl` + `grid-cols-2` → `max-w-3xl` + 垂直堆叠（单列）
- 输入和结果之间使用 `gap-6` 间距
- 移动端和桌面端布局一致，无需响应式断点切换

### Apple 风格视觉设计

全局视觉增强：

- **渐变背景**：页面背景使用柔和的多色渐变（如 `bg-gradient-to-br from-blue-50/50 via-white to-violet-50/30`），暗色模式下使用深色渐变
- **毛玻璃效果**：Header 和卡片组件使用 `backdrop-blur-xl` + 半透明背景色
- **光晕效果**：Translation_Card 使用微妙的渐变边框或 `shadow` 光晕（如 `shadow-blue-500/10`）
- **圆角与阴影**：统一使用 `rounded-2xl` 大圆角 + 柔和阴影
- **过渡动画**：所有交互状态使用平滑过渡（`transition-all duration-200`）

### 后端接口

#### POST /api/translate

```typescript
// 请求体
interface TranslateRequest {
  text: string;          // 待翻译文本，1-5000 字符
  style: 'technical' | 'casual';
  model: string;         // 模型 ID，需在配置列表中
  direction: 'zh2en' | 'en2zh';
  intensity?: 'mild' | 'spicy';  // 仅 casual 风格时有效
}

// SSE 流式响应
// event: chunk, data: { text: string }
// event: done, data: { result: TranslationResult }
// event: error, data: { message: string }

// 错误响应
interface ErrorResponse {
  error: string;
  code: number;
}
```

### 核心模块接口

#### Language Detector

```typescript
interface DetectionResult {
  direction: 'zh2en' | 'en2zh';
  confidence: number;  // 中文字符占比
}

function detectLanguage(text: string): DetectionResult;
```

#### Prompt Engine（精简版）

```typescript
function buildPrompt(params: {
  text: string;
  style: 'technical' | 'casual';
  direction: 'zh2en' | 'en2zh';
  intensity?: 'mild' | 'spicy';
}): string;
```

优化后的 Prompt 策略：

- **精简指令**：去除冗余描述，使用简洁直接的指令格式
- **中文撰写指示**：明确要求 AI 使用中文撰写 explanation 和 notes.explain 字段
- **紧凑 JSON 格式要求**：使用简短的格式说明替代冗长的字段描述
- **减少 token 消耗**：优化后的 Prompt 长度更短，加快 AI 响应速度

精简 Prompt 模板示例（technical 风格）：

```text
专业技术翻译。精准翻译 IT/前端/后端/数据库/API/云计算术语。
翻译方向：中文→英文
不自然的翻译请自动重写。
用中文写 explanation 和 notes.explain。
返回 JSON：{"translation":"...","explanation":"...","notes":[{"term":"...","explain":"..."}]}
翻译内容：
{text}
```

精简 Prompt 模板示例（casual 风格，mild）：

```text
洛杉矶年轻人聊天风格翻译。用缩写和非正式表达。
翻译方向：英文→中文
保持温和，避免 dirty words。
不自然的翻译请自动重写。
用中文写 explanation 和 notes.explain。
返回 JSON：{"translation":"...","explanation":"...","notes":[{"term":"...","explain":"..."}]}
翻译内容：
{text}
```

#### Gemini Client

```typescript
function streamTranslation(params: {
  prompt: string;
  model: string;
}): AsyncGenerator<string>;
```

#### JSON Parser

```typescript
function parseTranslationResult(raw: string): TranslationResult;
```

#### Rate Limiter

```typescript
function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number };
```

## 数据模型

### TranslationResult 数据结构

```typescript
interface TranslationResult {
  translation: string;    // 翻译文本
  explanation: string;    // 优化说明（中文撰写）
  notes: VocabularyNote[]; // 重点词汇（explain 字段中文撰写）
}

interface VocabularyNote {
  term: string;    // 术语/短语
  explain: string; // 解释（中文撰写）
}
```

### HistoryEntry

```typescript
interface HistoryEntry {
  id: string;                    // 唯一 ID (crypto.randomUUID)
  text: string;                  // 原文
  style: 'technical' | 'casual';
  model: string;
  direction: 'zh2en' | 'en2zh';
  intensity?: 'mild' | 'spicy';
  result: TranslationResult;
  timestamp: number;             // Unix 时间戳
}
```

### ModelConfig

```typescript
interface ModelConfig {
  id: string;     // API 模型名称，如 "gemini-2.5-flash"
  label: string;  // 显示名称，如 "Gemini 2.5 Flash"
}
```

### RateLimitEntry

```typescript
interface RateLimitEntry {
  count: number;
  resetTime: number;  // 窗口重置时间戳
}
// 存储结构：Map<string, RateLimitEntry>，key 为 IP 地址
```

### localStorage 存储格式

```typescript
// key: "ai-translator-history"
// value: JSON.stringify(HistoryEntry[])
// 最多保存 50 条，超出时移除最旧记录

// key: "ai-translator-theme"
// value: "light" | "dark"
```

## 正确性属性

*正确性属性是指在系统所有有效执行中都应成立的特征或行为——本质上是对系统应做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。*

### Property 1: 语言检测方向一致性

*For any* 非空文本字符串，Language Detector 检测到的方向应为 `zh2en` 当且仅当文本中 CJK 统一表意文字（U+4E00-U+9FFF）占比超过 30%；否则方向应为 `en2zh`。同时，返回的 confidence 值应等于实际的 CJK 字符占比。

**Validates: Requirements 2.1, 2.2, 2.3**

### Property 2: 文本长度验证

*For any* 字符串，当其长度为 0 或超过 5000 个字符时，API 请求验证应拒绝该输入并返回 400 状态码；当长度在 1-5000 之间时，文本验证应通过。

**Validates: Requirements 1.4, 3.2**

### Property 3: 请求参数枚举验证

*For any* style 参数值，仅当其为 "technical" 或 "casual" 时验证通过；*For any* model 参数值，仅当其存在于配置文件的模型 ID 列表中时验证通过。所有不合法的参数值应导致 400 错误。

**Validates: Requirements 3.3, 3.4**

### Property 4: Prompt 生成完整性与中文撰写指示

*For any* 有效的翻译参数组合（style × direction × intensity），Prompt Engine 生成的 Prompt 应同时包含：(a) 正确的翻译方向指示（源语言和目标语言），(b) 结构化 JSON 输出格式要求（含 translation、explanation、notes 字段），(c) 要求 AI 使用中文撰写 explanation 和 notes.explain 字段的指示。

**Validates: Requirements 4.3, 4.4, 6.3, 6.4**

### Property 5: Prompt 口语尺度控制

*For any* casual 风格的 Prompt 生成请求，当 intensity 为 "mild" 时，生成的 Prompt 应包含限制非正式用语的指示；当 intensity 为 "spicy" 时，生成的 Prompt 应包含允许强烈口语表达的指示。两种尺度生成的 Prompt 内容应不同。

**Validates: Requirements 12.2, 12.3**

### Property 6: JSON 容错解析——有效输入

*For any* 有效的 TranslationResult JSON 字符串（无论是裸 JSON 还是包裹在 ` ```json ... ``` ` 代码块中），JSON Parser 应成功提取并返回包含 translation（字符串）、explanation（字符串）和 notes（VocabularyNote 数组）的对象。

**Validates: Requirements 14.1, 14.2**

### Property 7: JSON 容错解析——降级处理

*For any* 无法解析为有效 TranslationResult 的字符串，JSON Parser 应返回一个对象，其 translation 字段为原始输入文本，explanation 为空字符串，notes 为空数组。

**Validates: Requirements 14.3, 6.7**

### Property 8: TranslationResult 序列化往返一致性

*For any* 有效的 TranslationResult 对象，`JSON.parse(JSON.stringify(result))` 应产生与原始对象深度相等的对象。

**Validates: Requirements 14.4**

### Property 9: TranslationResult 结构完整性

*For any* 由 JSON Parser 成功解析的 TranslationResult 对象，它必须包含：translation（非空字符串）、explanation（字符串）、notes（数组，每项包含 term 和 explain 字符串字段）。

**Validates: Requirements 6.1, 6.2, 6.4**

### Property 10: 速率限制执行

*For any* IP 地址，在 60 秒窗口内，前 20 次请求应被允许（`allowed: true`），第 21 次及之后的请求应被拒绝（`allowed: false`）。窗口重置后，计数应归零。

**Validates: Requirements 11.1**

### Property 11: 历史记录保存与排序

*For any* 历史记录列表，条目应按时间戳降序排列，且总数不超过 50 条。当添加新记录导致超过 50 条时，最旧的记录应被移除。

**Validates: Requirements 10.1, 10.2**

### Property 12: 字符计数显示准确性

*For any* 输入文本，显示的字符计数应精确等于该文本的 `.length` 值。

**Validates: Requirements 1.5**

## 错误处理

### 错误分类与响应

| 错误场景 | HTTP 状态码 | 错误信息 | 处理方式 |
| -------- | ---------- | -------- | -------- |
| 请求参数无效（text/style/model） | 400 | 描述性错误信息（如"文本不能为空"） | 前端显示 ErrorToast |
| 速率限制超出 | 429 | "请求过于频繁，请稍后再试" | 前端显示 ErrorToast + 倒计时 |
| API 密钥未配置 | 500 | "服务配置错误，请联系管理员" | 前端显示 ErrorToast |
| Gemini API 调用失败 | 502 | "翻译服务暂时不可用，请稍后重试" | 前端显示 ErrorToast + 重试按钮 |
| Gemini API 超时（>30s） | 504 | "翻译请求超时，请重试" | 中止请求 + 前端显示 ErrorToast |
| 网络连接失败 | - | "网络连接失败，请检查网络后重试" | 前端捕获 fetch 异常 |

### 前端错误处理策略

- 所有 API 错误通过 `ErrorToast` 组件统一展示，避免浏览器默认错误页面
- 错误提示包含用户友好的描述和重试建议
- 网络错误在 `useTranslation` Hook 中通过 try-catch 捕获
- SSE 流中断时，显示已接收的部分内容并提示用户

### 后端错误处理策略

- 请求验证在 Route Handler 入口处统一执行，验证失败立即返回
- Gemini API 调用使用 AbortController 实现 30 秒超时
- JSON 解析失败时使用降级策略（原始文本作为 translation）
- 所有错误响应遵循统一的 `ErrorResponse` 格式

## 测试策略

### 双重测试方法

本项目采用单元测试 + 属性测试的双重测试策略，确保全面覆盖。

### 属性测试（Property-Based Testing）

**测试库**：[fast-check](https://github.com/dubzzz/fast-check)（TypeScript 生态最成熟的 PBT 库）

**配置要求**：

- 每个属性测试最少运行 100 次迭代
- 每个测试必须通过注释引用设计文档中的属性编号
- 标签格式：`Feature: ai-translator, Property {number}: {property_text}`
- 每个正确性属性由一个属性测试实现

**属性测试覆盖范围**：

| 属性 | 测试目标模块 | 生成器策略 |
| ---- | ----------- | --------- |
| Property 1 | `language-detector.ts` | 生成含不同 CJK 占比的随机字符串 |
| Property 2 | `validators.ts` | 生成不同长度的随机字符串（0, 1-5000, >5000） |
| Property 3 | `validators.ts` | 生成随机字符串作为 style/model 参数 |
| Property 4 | `prompt-engine.ts` | 枚举所有 style × direction 组合，验证中文撰写指示 |
| Property 5 | `prompt-engine.ts` | 枚举 casual + mild/spicy 组合 |
| Property 6 | `json-parser.ts` | 生成随机有效 TranslationResult 并包裹/不包裹代码块 |
| Property 7 | `json-parser.ts` | 生成随机非 JSON 字符串 |
| Property 8 | `types/index.ts` | 生成随机有效 TranslationResult 对象 |
| Property 9 | `json-parser.ts` | 生成随机有效 JSON 并验证解析结果结构 |
| Property 10 | `rate-limiter.ts` | 生成随机 IP 和请求序列 |
| Property 11 | `hooks/useHistory.ts` | 生成随机 HistoryEntry 列表 |
| Property 12 | 字符计数逻辑 | 生成随机 Unicode 字符串 |

### 单元测试

**测试框架**：Vitest（与 Next.js 生态兼容，速度快）

**单元测试覆盖范围**：

- 具体示例：翻译风格选择 UI 渲染、模型下拉列表渲染、暗色模式切换
- 边界情况：空模型配置列表、API 密钥缺失、Gemini API 超时
- 集成点：POST 请求格式、SSE 事件格式、localStorage 读写
- 错误条件：网络失败、502 响应、429 响应
- 组件渲染：Translation_Card 和 Explanation_Section 区域的正确渲染、垂直布局验证

### 测试文件组织

```text
__tests__/
├── lib/
│   ├── language-detector.test.ts    # Property 1
│   ├── validators.test.ts           # Property 2, 3
│   ├── prompt-engine.test.ts        # Property 4, 5
│   ├── json-parser.test.ts          # Property 6, 7, 8, 9
│   └── rate-limiter.test.ts         # Property 10
├── hooks/
│   └── useHistory.test.ts           # Property 11
└── components/
    ├── TranslatorForm.test.tsx       # 单元测试
    ├── TranslationResult.test.tsx    # 单元测试（含 Translation_Card + Explanation_Section）
    └── HistoryPanel.test.tsx         # 单元测试
```
