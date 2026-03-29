# 实施计划：AI 智能翻译工具

## 概述

基于 Next.js 15 App Router 构建 AI 智能翻译工具全栈应用。采用增量实现策略：先搭建项目基础和核心类型，再实现后端核心模块（验证、语言检测、Prompt 引擎、JSON 解析、速率限制），然后构建 Gemini API 集成和 SSE 流式 API 路由，最后实现前端组件和交互功能。每个阶段配合属性测试和单元测试确保正确性。

## 任务

- [x] 1. 搭建项目基础结构与核心类型定义
  - [x] 1.1 初始化 Next.js 15 项目并配置开发环境
    - 使用 `create-next-app` 初始化项目（TypeScript + Tailwind CSS + App Router）
    - 安装依赖：`@google/generative-ai`、`vitest`、`fast-check`、`@testing-library/react`
    - 配置 `vitest.config.ts`
    - _需求: 1.1, 9.2_

  - [x] 1.2 定义核心 TypeScript 类型
    - 创建 `types/index.ts`，定义 `TranslateRequest`、`TranslationResult`、`VocabularyNote`、`HistoryEntry`、`ModelConfig`、`DetectionResult`、`ErrorResponse`、`RateLimitEntry` 等接口
    - _需求: 6.1, 6.2, 6.4, 10.1, 13.1_

  - [x] 1.3 创建模型配置文件
    - 创建 `config/models.ts`，导出 `ModelConfig[]` 数组，默认包含 `gemini-2.5-flash` 和 `gemini-2.5-pro`
    - 导出辅助函数 `getModelIds()` 和 `isValidModel(id: string)`
    - _需求: 13.1, 13.2_

- [x] 2. 实现后端核心工具模块
  - [x] 2.1 实现语言检测模块 `lib/language-detector.ts`
    - 实现 `detectLanguage(text: string): DetectionResult` 函数
    - 基于 CJK 统一表意文字范围（U+4E00-U+9FFF）计算中文字符占比
    - 占比超过 30% 时方向为 `zh2en`，否则为 `en2zh`
    - confidence 值等于实际 CJK 字符占比
    - _需求: 2.1, 2.2, 2.3_

  - [ ]* 2.2 编写属性测试：语言检测方向一致性
    - **Property 1: 语言检测方向一致性**
    - **验证: 需求 2.1, 2.2, 2.3**

  - [x] 2.3 实现请求参数校验模块 `lib/validators.ts`
    - 实现 `validateTranslateRequest(body: unknown)` 函数
    - 验证 text 非空且长度 ≤ 5000
    - 验证 style 为 "technical" 或 "casual"
    - 验证 model 在配置列表中
    - 验证 direction 为 "zh2en" 或 "en2zh"
    - casual 风格时验证 intensity 为 "mild" 或 "spicy"（可选）
    - 返回验证结果或描述性错误信息
    - _需求: 3.2, 3.3, 3.4, 3.5, 1.4_

  - [ ]* 2.4 编写属性测试：文本长度验证
    - **Property 2: 文本长度验证**
    - **验证: 需求 1.4, 3.2**

  - [ ]* 2.5 编写属性测试：请求参数枚举验证
    - **Property 3: 请求参数枚举验证**
    - **验证: 需求 3.3, 3.4**

  - [x] 2.6 实现 Prompt 模板引擎 `lib/prompt-engine.ts`
    - 实现 `buildPrompt(params)` 函数
    - Style_A（technical）模板：指导精准翻译 IT/前端/后端/数据库/API/云计算术语
    - Style_B（casual）模板：指导以洛杉矶年轻人聊天风格翻译
    - 根据 direction 设定翻译方向指示
    - 要求 AI 返回结构化 JSON 格式（translation、explanation、notes）
    - casual 风格时根据 intensity（mild/spicy）调整口语尺度指示
    - _需求: 4.1, 4.2, 4.3, 4.4, 4.5, 12.2, 12.3_

  - [ ]* 2.7 编写属性测试：Prompt 生成完整性
    - **Property 4: Prompt 生成完整性**
    - **验证: 需求 4.3, 4.4**

  - [ ]* 2.8 编写属性测试：Prompt 口语尺度控制
    - **Property 5: Prompt 口语尺度控制**
    - **验证: 需求 12.2, 12.3**

- [x] 3. 检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请向用户确认。

- [x] 4. 实现 JSON 解析与速率限制模块
  - [x] 4.1 实现 JSON 容错解析模块 `lib/json-parser.ts`
    - 实现 `parseTranslationResult(raw: string): TranslationResult` 函数
    - 支持直接解析有效 JSON
    - 支持从 ` ```json ... ``` ` 代码块中提取 JSON
    - 解析失败时降级：translation 为原始文本，explanation 为空字符串，notes 为空数组
    - 验证解析结果结构完整性（translation 非空字符串、notes 数组每项含 term 和 explain）
    - _需求: 14.1, 14.2, 14.3, 6.1, 6.7_

  - [ ]* 4.2 编写属性测试：JSON 容错解析——有效输入
    - **Property 6: JSON 容错解析——有效输入**
    - **验证: 需求 14.1, 14.2**

  - [ ]* 4.3 编写属性测试：JSON 容错解析——降级处理
    - **Property 7: JSON 容错解析——降级处理**
    - **验证: 需求 14.3, 6.7**

  - [ ]* 4.4 编写属性测试：TranslationResult 序列化往返一致性
    - **Property 8: TranslationResult 序列化往返一致性**
    - **验证: 需求 14.4**

  - [ ]* 4.5 编写属性测试：TranslationResult 结构完整性
    - **Property 9: TranslationResult 结构完整性**
    - **验证: 需求 6.1, 6.2, 6.4**

  - [x] 4.6 实现速率限制模块 `lib/rate-limiter.ts`
    - 实现 `checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number }` 函数
    - 使用 `Map<string, RateLimitEntry>` 存储 IP 请求计数
    - 60 秒窗口内允许最多 20 次请求
    - 窗口过期后自动重置计数
    - _需求: 11.1_

  - [ ]* 4.7 编写属性测试：速率限制执行
    - **Property 10: 速率限制执行**
    - **验证: 需求 11.1**

- [x] 5. 检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请向用户确认。

- [x] 6. 实现 Gemini API 集成与 SSE 流式 API 路由
  - [x] 6.1 实现 Gemini 客户端封装 `lib/gemini-client.ts`
    - 实现 `streamTranslation(params: { prompt: string; model: string }): AsyncGenerator<string>` 函数
    - 使用 `@google/generative-ai` SDK
    - 从环境变量 `GEMINI_API_KEY` 读取 API 密钥
    - 密钥未配置时抛出明确错误
    - 使用 AbortController 实现 30 秒超时
    - _需求: 5.1, 5.2, 5.3, 5.4, 5.5, 11.3_

  - [x] 6.2 实现翻译 API 路由 `app/api/translate/route.ts`
    - 实现 POST Route Handler
    - 调用 validators 验证请求参数
    - 调用 rate-limiter 检查速率限制
    - 调用 prompt-engine 生成 Prompt
    - 调用 gemini-client 流式获取翻译结果
    - 通过 SSE 返回流式响应（event: chunk / done / error）
    - 翻译完成后调用 json-parser 解析结构化结果
    - 统一错误处理：400/429/500/502/504 状态码
    - _需求: 3.1, 3.5, 3.6, 5.4, 6.1, 6.7, 7.2, 11.1, 11.3, 14.1, 14.2, 14.3_

- [x] 7. 实现前端 Hooks
  - [x] 7.1 实现翻译请求 Hook `hooks/useTranslation.ts`
    - 管理翻译请求状态（loading、streaming、result、error）
    - 发送 POST 请求并处理 SSE 流式响应
    - 逐步更新 streamingText 状态
    - 流完成后解析最终结构化结果
    - 网络错误通过 try-catch 捕获并设置友好错误信息
    - _需求: 3.1, 7.1, 7.3, 7.4, 11.2_

  - [x] 7.2 实现历史记录 Hook `hooks/useHistory.ts`
    - 管理 localStorage 中的翻译历史
    - 实现 addEntry、getHistory、clearHistory 函数
    - 按时间戳降序排列，最多保存 50 条
    - 超出时移除最旧记录
    - _需求: 10.1, 10.2, 10.4_

  - [ ]* 7.3 编写属性测试：历史记录保存与排序
    - **Property 11: 历史记录保存与排序**
    - **验证: 需求 10.1, 10.2**

  - [x] 7.4 实现主题 Hook `hooks/useTheme.ts`
    - 管理亮色/暗色模式状态
    - 首次访问时根据 `prefers-color-scheme` 自动选择
    - 将用户选择保存到 localStorage
    - 切换时更新 `document.documentElement` 的 class
    - _需求: 9.3, 9.4_

- [x] 8. 实现前端页面与组件
  - [x] 8.1 实现根布局 `app/layout.tsx` 和全局样式 `app/globals.css`
    - 配置 HTML lang 属性、字体
    - 集成主题 Provider（暗色模式 class 策略）
    - 配置 Tailwind 暗色模式和全局样式
    - _需求: 9.1, 9.3_

  - [x] 8.2 实现翻译表单组件 `components/TranslatorForm.tsx`
    - 多行文本输入框，实时字符计数（上限 5000）
    - 超限时显示提示并禁用翻译按钮
    - 翻译风格选择（technical / casual）
    - casual 时显示口语尺度开关（mild / spicy）
    - AI 模型下拉选择（从配置读取）
    - 语言方向自动检测并显示（调用 language-detector）
    - 翻译进行中禁用按钮
    - _需求: 1.1, 1.2, 1.3, 1.4, 1.5, 2.4, 12.1, 12.4, 7.4, 13.1_

  - [ ]* 8.3 编写属性测试：字符计数显示准确性
    - **Property 12: 字符计数显示准确性**
    - **验证: 需求 1.5**

  - [x] 8.4 实现翻译结果组件 `components/TranslationResult.tsx`
    - 流式文本逐步渲染
    - 翻译完成后展示 translation、explanation、notes
    - 一键复制按钮（复制 translation 字段），成功后显示"已复制"提示 2 秒
    - 重新生成按钮
    - 无结果时禁用复制和重新生成按钮
    - _需求: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 7.3, 8.1, 8.2, 8.3, 8.4_

  - [x] 8.5 实现历史记录面板 `components/HistoryPanel.tsx`
    - 按时间倒序展示最近 50 条记录
    - 点击回填输入参数
    - 清空历史按钮
    - _需求: 10.2, 10.3, 10.4_

  - [x] 8.6 实现主题切换和错误提示组件
    - 创建 `components/ThemeToggle.tsx`：暗色模式切换按钮
    - 创建 `components/ErrorToast.tsx`：统一错误提示组件，显示用户友好的错误信息
    - _需求: 9.3, 11.2, 11.4_

  - [x] 8.7 实现首页 `app/page.tsx`，组装所有组件
    - 集成 TranslatorForm、TranslationResult、HistoryPanel、ThemeToggle、ErrorToast
    - 使用 useTranslation、useHistory、useTheme Hooks 连接状态
    - 翻译完成后自动保存到历史记录
    - 响应式布局（移动端 + 桌面端）
    - 模型列表为空时显示"无可用模型"提示
    - _需求: 9.1, 9.2, 9.5, 10.1, 13.3_

- [x] 9. 最终检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请向用户确认。

- [x] 10. 页面布局重构：左右结构改为上下垂直布局
  - [x] 10.1 修改 `app/page.tsx` 布局结构
    - 将 `max-w-7xl` 改为 `max-w-3xl`
    - 移除 `grid grid-cols-1 gap-6 lg:grid-cols-2`，改为垂直堆叠（`flex flex-col gap-6` 或 `space-y-6`）
    - 输入区域（TranslatorForm）在上方，翻译结果（TranslationResult）在下方
    - Header 中的 `max-w-7xl` 也相应调整为 `max-w-3xl`
    - _需求: 9.1, 9.5_

  - [x] 10.2 更新 `components/TranslationResult.tsx` 空状态提示文案
    - 将"在左侧输入文本，点击翻译"改为"在上方输入文本，点击翻译"（适配垂直布局）
    - _需求: 9.1_

- [x] 11. TranslationResult 组件重构：拆分为 Translation_Card 和 Explanation_Section
  - [x] 11.1 重构 `components/TranslationResult.tsx`
    - 将组件内部拆分为两个逻辑区域：Translation_Card（翻译文本卡片）和 Explanation_Section（翻译说明与重点词汇）
    - Translation_Card：展示流式文本 / 最终 translation 文本 + 复制按钮 + 重新生成按钮
    - Explanation_Section：仅在翻译完成后显示（流式阶段不显示），展示 explanation（翻译说明）和 notes（重点词汇列表）
    - 不显示原始 JSON，只展示格式化后的内容
    - Translation_Card 和 Explanation_Section 之间使用间距分隔
    - _需求: 6.1, 6.2, 6.3, 6.4, 7.3, 8.1_

- [x] 12. Prompt Engine 优化：中文撰写指示与精简模板
  - [x] 12.1 更新 `lib/prompt-engine.ts` 的 `buildPrompt` 函数
    - 在所有风格的 Prompt 中添加中文撰写指示：要求 AI 使用中文撰写 explanation 和 notes.explain 字段
    - 精简 Prompt 模板：去除冗余英文描述，使用更直接简洁的指令格式
    - technical 风格模板参考：`专业技术翻译。精准翻译 IT/前端/后端/数据库/API/云计算术语。翻译方向：{direction}。不自然的翻译请自动重写。用中文写 explanation 和 notes.explain。返回 JSON：{format}。翻译内容：{text}`
    - casual 风格模板参考：`洛杉矶年轻人聊天风格翻译。用缩写和非正式表达。翻译方向：{direction}。{intensity指示}。不自然的翻译请自动重写。用中文写 explanation 和 notes.explain。返回 JSON：{format}。翻译内容：{text}`
    - 确保精简后的 Prompt 仍包含：翻译方向、JSON 格式要求、中文撰写指示
    - _需求: 4.1, 4.2, 4.3, 4.4, 4.5, 6.3, 6.4_

  - [x] 12.2 更新 `__tests__/lib/prompt-engine.test.ts` 单元测试
    - 更新现有测试用例以适配精简后的 Prompt 格式（中文指令替代英文指令）
    - 验证所有风格的 Prompt 包含中文撰写指示（如"用中文写"或"中文撰写"）
    - 验证 Prompt 包含翻译方向、JSON 格式要求
    - 验证 casual 风格的 intensity 控制仍然有效
    - _需求: 4.3, 4.4, 6.3, 6.4_

  - [ ]* 12.3 更新属性测试 Property 4：验证 Prompt 包含中文撰写指示
    - **Property 4: Prompt 生成完整性与中文撰写指示**
    - 验证所有 style × direction × intensity 组合生成的 Prompt 同时包含：(a) 翻译方向指示，(b) JSON 格式要求，(c) 中文撰写 explanation 和 notes.explain 的指示
    - **验证: 需求 4.3, 4.4, 6.3, 6.4**

- [x] 13. 检查点 - 确保 Prompt 相关测试通过
  - 确保所有测试通过，如有问题请向用户确认。

- [x] 14. Apple 风格视觉设计：渐变背景、毛玻璃效果、光晕效果
  - [x] 14.1 更新 `app/globals.css` 全局样式
    - 添加柔和渐变背景 CSS 变量和类（亮色模式：蓝紫渐变；暗色模式：深色渐变）
    - 添加毛玻璃效果辅助类（`backdrop-blur-xl` + 半透明背景）
    - 添加微妙光晕效果类（渐变阴影、发光边框）
    - _需求: 9.1_

  - [x] 14.2 更新 `app/page.tsx` 页面样式
    - 页面背景添加柔和渐变效果（如 `bg-gradient-to-br from-blue-50/50 via-white to-violet-50/30`，暗色模式对应深色渐变）
    - Header 使用毛玻璃效果（`backdrop-blur-xl` + 半透明背景）
    - _需求: 9.1_

  - [x] 14.3 更新 `components/TranslationResult.tsx` 卡片样式
    - Translation_Card 添加 Apple 风格设计：柔和渐变边框、毛玻璃背景、微妙光晕（如 `shadow-blue-500/10`）
    - 统一使用 `rounded-2xl` 大圆角 + 柔和阴影
    - 交互状态使用平滑过渡（`transition-all duration-200`）
    - _需求: 9.1_

  - [x] 14.4 更新 `components/TranslatorForm.tsx` 表单样式
    - 表单卡片添加毛玻璃背景和柔和阴影
    - 与 TranslationResult 视觉风格保持一致
    - _需求: 9.1, 9.2_

- [x] 15. 组件集成与最终连接
  - [x] 15.1 确保 `app/page.tsx` 中所有组件正确连接
    - 验证垂直布局下 TranslatorForm 和 TranslationResult 的间距和对齐
    - 验证 Apple 风格渐变效果在亮色和暗色模式下均正常显示
    - 确保移动端和桌面端布局一致
    - _需求: 9.1, 9.2, 9.5_

- [x] 16. 最终检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请向用户确认。

## 备注

- 标记 `*` 的任务为可选任务，可跳过以加速 MVP 开发
- 每个任务引用了具体的需求编号以确保可追溯性
- 检查点任务确保增量验证
- 属性测试验证通用正确性属性，单元测试验证具体示例和边界情况
- 任务 1-9 为初始实现（已完成），任务 10-16 为优化重构（新增）
