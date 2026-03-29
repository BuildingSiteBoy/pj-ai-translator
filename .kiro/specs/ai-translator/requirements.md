# 需求文档：AI 智能翻译工具

## 简介

AI 智能翻译工具是一个基于 Next.js（App Router）的全栈应用，集成 Google Gemini API，提供多风格中英互译能力。系统支持专业技术翻译和美式口语翻译两种风格，自动识别语言方向，输出结构化翻译结果（含重点词汇解释和优化说明）。项目采用 TypeScript + Tailwind CSS 构建，具备流式输出、暗色模式、历史记录等增强功能，界面采用上下垂直布局并融入 Apple 风格渐变视觉效果，面向英语学习者和技术工作者。

## 术语表

- **Translator_App**: AI 智能翻译工具的前端应用界面，负责用户交互、输入收集和结果展示
- **Translate_API**: 后端 API 路由（/api/translate），负责接收翻译请求、调用 Gemini API 并返回结构化结果
- **Gemini_Client**: 封装 Google Gemini API 调用的客户端模块，负责模型切换和请求发送
- **Language_Detector**: 语言检测模块，基于 Unicode 范围判断输入文本的语言类型（中文或英文）
- **Prompt_Engine**: Prompt 模板引擎，根据翻译风格和语言方向生成对应的 AI Prompt
- **Translation_Result**: 翻译结果的结构化 JSON 对象，包含 translation、explanation 和 notes 字段
- **Translation_Card**: 翻译结果独立展示卡片，仅显示翻译文本，不显示原始 JSON 或其他结构化数据
- **Explanation_Section**: 翻译说明与重点词汇区域，位于 Translation_Card 下方，使用中文撰写
- **Style_A**: 专业技术翻译风格，精准翻译 IT/前端/后端/数据库/API/云计算等术语
- **Style_B**: 美式口语翻译风格（Casual American English），模拟洛杉矶年轻人聊天风格
- **Streaming_Response**: 流式输出响应，服务端逐步返回翻译结果以提升用户体验
- **Translation_History**: 存储在 localStorage 中的翻译历史记录
- **Apple_Style_UI**: 类似 Apple 官网的视觉设计风格，包含渐变背景、毛玻璃效果和柔和的色彩过渡

## 需求

### 需求 1：文本输入与参数选择

**用户故事：** 作为翻译工具的用户，我希望能够输入待翻译文本并选择翻译风格和 AI 模型，以便获得符合预期的翻译结果。

#### 验收标准

1. THE Translator_App SHALL 提供一个多行文本输入框，支持中文和英文文本输入
2. THE Translator_App SHALL 提供翻译风格下拉选择框，包含 Style_A（专业技术翻译）和 Style_B（美式口语）选项
3. THE Translator_App SHALL 提供 AI 模型下拉选择框，模型列表从配置文件读取，默认包含 gemini-2.5-flash 和 gemini-2.5-pro
4. WHEN 用户输入文本超过 5000 个字符时, THE Translator_App SHALL 显示字符数超限提示并禁用翻译按钮
5. THE Translator_App SHALL 在文本输入框下方实时显示当前字符数和最大字符数限制

### 需求 2：语言自动检测与翻译方向

**用户故事：** 作为用户，我希望系统能自动识别输入语言并确定翻译方向，以便无需手动选择源语言和目标语言。

#### 验收标准

1. WHEN 用户输入文本时, THE Language_Detector SHALL 使用 Unicode 范围检测判断文本的主要语言（中文或英文）
2. WHEN 检测到输入文本主要为中文（CJK Unified Ideographs 范围 U+4E00-U+9FFF 占比超过 30%）时, THE Language_Detector SHALL 将翻译方向设定为中文到英文
3. WHEN 检测到输入文本主要为英文时, THE Language_Detector SHALL 将翻译方向设定为英文到中文
4. THE Translator_App SHALL 在界面上显示当前检测到的语言方向（如"中 → 英"或"英 → 中"）

### 需求 3：翻译请求处理

**用户故事：** 作为用户，我希望点击翻译按钮后系统调用 AI 完成翻译，以便获得高质量的翻译结果。

#### 验收标准

1. WHEN 用户点击翻译按钮时, THE Translator_App SHALL 向 Translate_API 发送包含 text、style 和 model 参数的 POST 请求
2. WHEN Translate_API 收到翻译请求时, THE Translate_API SHALL 验证 text 参数非空且长度不超过 5000 个字符
3. WHEN Translate_API 收到翻译请求时, THE Translate_API SHALL 验证 style 参数为 "technical" 或 "casual" 之一
4. WHEN Translate_API 收到翻译请求时, THE Translate_API SHALL 验证 model 参数为配置中允许的模型名称之一
5. IF 请求参数验证失败, THEN THE Translate_API SHALL 返回 HTTP 400 状态码和描述性错误信息
6. IF Gemini API 调用失败, THEN THE Translate_API SHALL 返回 HTTP 502 状态码和用户友好的错误提示

### 需求 4：Prompt 模板与风格系统

**用户故事：** 作为用户，我希望不同翻译风格使用专门设计的精简 Prompt，以便获得风格一致且快速返回的高质量翻译。

#### 验收标准

1. THE Prompt_Engine SHALL 为 Style_A（专业技术翻译）维护独立的精简 Prompt 模板，指导 AI 精准翻译 IT、前端、后端、数据库、API、云计算等术语，使用工程师真实表达方式
2. THE Prompt_Engine SHALL 为 Style_B（美式口语）维护独立的精简 Prompt 模板，指导 AI 以洛杉矶年轻人聊天风格翻译，允许使用缩写和适度非正式用语
3. WHEN 生成 Prompt 时, THE Prompt_Engine SHALL 根据 Language_Detector 的检测结果自动设定翻译方向
4. THE Prompt_Engine SHALL 在 Prompt 中要求 AI 返回结构化 JSON 格式：{"translation": "...", "explanation": "...", "notes": [{"term": "...", "explain": "..."}]}
5. THE Prompt_Engine SHALL 在 Prompt 中指示 AI 对不自然的翻译进行自动重写，并在 explanation 字段中用中文解释优化原因
6. THE Prompt_Engine SHALL 在 Prompt 中明确要求 AI 使用中文撰写 explanation 字段和 notes 中每项的 explain 字段
7. THE Prompt_Engine SHALL 保持 Prompt 精简，避免冗余指令，以减少 AI 响应时间

### 需求 5：Gemini API 集成与模型切换

**用户故事：** 作为用户，我希望能够切换不同的 Gemini 模型，以便在翻译速度和质量之间做出选择。

#### 验收标准

1. THE Gemini_Client SHALL 使用 Google Gemini API 官方 SDK 进行 API 调用
2. WHEN 收到翻译请求时, THE Gemini_Client SHALL 使用请求中指定的模型名称初始化 Gemini 模型实例
3. THE Gemini_Client SHALL 从环境变量 GEMINI_API_KEY 读取 API 密钥
4. IF GEMINI_API_KEY 环境变量未设置, THEN THE Translate_API SHALL 返回 HTTP 500 状态码并提示 API 密钥未配置
5. THE Gemini_Client SHALL 支持流式输出（Streaming），逐步返回生成内容

### 需求 6：结构化翻译结果输出

**用户故事：** 作为英语学习者，我希望翻译结果包含中文词汇解释和中文优化说明，以便更好地理解翻译内容。

#### 验收标准

1. THE Translate_API SHALL 返回符合 Translation_Result 格式的 JSON 响应，包含 translation、explanation 和 notes 三个字段
2. THE Translation_Result 的 translation 字段 SHALL 包含完整的翻译文本
3. THE Translation_Result 的 explanation 字段 SHALL 包含使用中文撰写的翻译优化说明，以朋友式口吻解释翻译选择的原因
4. THE Translation_Result 的 notes 字段 SHALL 包含重点词汇/短语数组，每项包含 term（术语）和 explain（使用中文撰写的解释）
5. WHEN 翻译风格为 Style_A 时, THE Translation_Result 的 notes SHALL 重点解释技术术语和专业表达，explain 字段使用中文
6. WHEN 翻译风格为 Style_B 时, THE Translation_Result 的 notes SHALL 重点解释俚语、非正式用语和口语表达，explain 字段使用中文
7. IF AI 返回的内容无法解析为有效 JSON, THEN THE Translate_API SHALL 尝试从响应文本中提取 JSON 内容，提取失败时返回原始文本作为 translation 字段的值

### 需求 7：流式输出与加载体验

**用户故事：** 作为用户，我希望翻译过程中能看到实时进度，翻译结果在独立模块中逐步呈现，以便获得流畅的使用体验。

#### 验收标准

1. WHEN 翻译请求正在处理时, THE Translator_App SHALL 显示加载动画指示翻译进行中
2. THE Translate_API SHALL 支持通过 Server-Sent Events（SSE）进行流式输出
3. WHEN 收到流式响应时, THE Translator_App SHALL 在 Translation_Card 独立模块中逐步渲染翻译结果文本
4. WHILE 翻译正在进行时, THE Translator_App SHALL 禁用翻译按钮防止重复提交
5. THE Translator_App SHALL 在流式输出过程中仅在 Translation_Card 中显示翻译文本，不显示原始 JSON 数据

### 需求 8：翻译结果交互功能

**用户故事：** 作为用户，我希望能够复制翻译结果和重新生成翻译，以便灵活使用翻译内容。

#### 验收标准

1. WHEN 用户点击"一键复制"按钮时, THE Translator_App SHALL 将 translation 字段的内容复制到系统剪贴板
2. WHEN 复制成功时, THE Translator_App SHALL 显示短暂的"已复制"提示反馈（持续 2 秒）
3. WHEN 用户点击"重新生成"按钮时, THE Translator_App SHALL 使用相同的输入参数重新发送翻译请求
4. WHILE 没有翻译结果时, THE Translator_App SHALL 禁用"一键复制"和"重新生成"按钮

### 需求 9：前端 UI 设计

**用户故事：** 作为用户，我希望界面采用上下垂直布局，融入 Apple 风格渐变效果，以便获得现代、精致的使用体验。

#### 验收标准

1. THE Translator_App SHALL 采用上下垂直布局（而非左右并排），输入区域在上方，翻译结果区域在下方
2. THE Translator_App SHALL 使用 Tailwind CSS 实现所有样式，遵循响应式设计原则
3. THE Translator_App SHALL 支持亮色模式和暗色模式切换
4. WHEN 用户首次访问时, THE Translator_App SHALL 根据系统偏好自动选择亮色或暗色模式
5. THE Translator_App SHALL 在移动端和桌面端均提供可用的布局
6. THE Translator_App SHALL 应用 Apple_Style_UI 视觉效果，包含渐变背景色、毛玻璃（backdrop-blur）效果和柔和的色彩过渡动画
7. THE Translator_App SHALL 将翻译结果（translation 文本）展示在独立的 Translation_Card 中，与翻译说明和词汇解释在视觉上明确分离
8. THE Translator_App SHALL 将 Explanation_Section（翻译说明和重点词汇解释）放置在 Translation_Card 下方，作为独立的展示区域

### 需求 10：翻译历史记录

**用户故事：** 作为用户，我希望能够查看之前的翻译记录，以便回顾和复用翻译结果。

#### 验收标准

1. WHEN 翻译完成时, THE Translator_App SHALL 将翻译记录（输入文本、风格、模型、翻译结果、时间戳）保存到 localStorage
2. THE Translator_App SHALL 提供历史记录面板，按时间倒序展示最近 50 条翻译记录
3. WHEN 用户点击某条历史记录时, THE Translator_App SHALL 将该记录的输入文本和参数回填到输入区域
4. WHEN 用户点击清空历史按钮时, THE Translator_App SHALL 清除所有 localStorage 中的翻译历史数据

### 需求 11：错误处理与速率限制

**用户故事：** 作为用户，我希望系统能优雅地处理错误并防止滥用，以便获得稳定可靠的服务。

#### 验收标准

1. IF Translate_API 在 60 秒内收到同一 IP 超过 20 次请求, THEN THE Translate_API SHALL 返回 HTTP 429 状态码和"请求过于频繁，请稍后再试"提示
2. IF 网络请求失败, THEN THE Translator_App SHALL 显示用户友好的错误提示，包含重试建议
3. IF Gemini API 返回超时（超过 30 秒无响应）, THEN THE Translate_API SHALL 终止请求并返回超时错误
4. THE Translator_App SHALL 对所有错误响应显示可视化的错误提示组件，而非浏览器默认错误

### 需求 12：口语尺度控制

**用户故事：** 作为用户，我希望能够控制美式口语翻译中非正式用语的尺度，以便根据场景调整翻译风格。

#### 验收标准

1. WHEN 翻译风格选择为 Style_B 时, THE Translator_App SHALL 显示口语尺度控制开关（mild / spicy 两档）
2. WHEN 口语尺度设为 mild 时, THE Prompt_Engine SHALL 在 Prompt 中限制 AI 仅使用轻度非正式表达，避免 dirty words
3. WHEN 口语尺度设为 spicy 时, THE Prompt_Engine SHALL 在 Prompt 中允许 AI 使用适度的 dirty words 和强烈口语表达
4. WHILE 翻译风格为 Style_A 时, THE Translator_App SHALL 隐藏口语尺度控制开关

### 需求 13：模型配置管理

**用户故事：** 作为开发者，我希望模型列表可通过配置文件管理，以便在不修改代码的情况下添加或移除可用模型。

#### 验收标准

1. THE Translator_App SHALL 从集中配置文件读取可用模型列表，每个模型包含 id（API 名称）和 label（显示名称）
2. THE Translate_API SHALL 使用相同的配置文件验证请求中的模型参数
3. WHEN 配置文件中模型列表为空时, THE Translator_App SHALL 显示"无可用模型"提示

### 需求 14：JSON 解析与容错

**用户故事：** 作为用户，我希望即使 AI 返回格式不完美的结果，系统也能正常展示翻译内容，且界面上不显示原始 JSON 数据。

#### 验收标准

1. WHEN Gemini API 返回有效的 Translation_Result JSON 时, THE Translate_API SHALL 直接解析并返回该 JSON
2. WHEN Gemini API 返回的文本包含 JSON 代码块标记（如 ```json ... ```）时, THE Translate_API SHALL 提取代码块内的 JSON 内容并解析
3. IF JSON 解析失败, THEN THE Translate_API SHALL 将原始响应文本作为 translation 字段值，explanation 设为空字符串，notes 设为空数组
4. FOR ALL 有效的 Translation_Result JSON 对象, 序列化后再解析 SHALL 产生等价的对象（往返一致性）
5. THE Translator_App SHALL 仅向用户展示解析后的翻译文本、说明和词汇，不显示原始 JSON 结构或代码
