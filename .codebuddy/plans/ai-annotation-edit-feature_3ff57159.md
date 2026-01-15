---
name: ai-annotation-edit-feature
overview: 实现AI文档批注修改功能，包括API配置、DeepSeek调用、右侧修改建议面板及采纳/拒绝操作。
design:
  architecture:
    framework: react
    component: shadcn
  styleKeywords:
    - 现代简洁
    - 专业感
    - 蓝色主题
    - 清晰层次
  fontSystem:
    fontFamily: PingFang SC
    heading:
      size: 16px
      weight: 600
    subheading:
      size: 14px
      weight: 500
    body:
      size: 14px
      weight: 400
  colorSystem:
    primary:
      - "#2563EB"
      - "#1D4ED8"
    background:
      - "#F9FAFB"
      - "#FFFFFF"
      - "#F3F4F6"
    text:
      - "#374151"
      - "#6B7280"
      - "#9CA3AF"
    functional:
      - "#10B981"
      - "#EF4444"
      - "#F59E0B"
todos:
  - id: create-types
    content: 创建批注相关类型定义文件
    status: completed
  - id: create-api-modal
    content: 开发API配置弹窗组件
    status: completed
    dependencies:
      - create-types
  - id: create-deepseek-service
    content: 实现DeepSeek API调用服务
    status: completed
    dependencies:
      - create-api-modal
  - id: create-annotation-extractor
    content: 开发批注提取工具函数
    status: completed
  - id: create-ai-button
    content: 开发AI修改按钮并集成到工具栏
    status: completed
    dependencies:
      - create-deepseek-service
      - create-annotation-extractor
  - id: create-suggestion-card
    content: 实现建议卡片组件
    status: completed
    dependencies:
      - create-types
  - id: create-suggestion-panel
    content: 开发右侧建议面板容器
    status: completed
    dependencies:
      - create-suggestion-card
  - id: integrate-suggestion-panel
    content: 将建议面板集成到主编辑器布局
    status: completed
    dependencies:
      - create-suggestion-panel
  - id: deploy-project
    content: 使用[integration:anydev]部署项目到云端
    status: completed
    dependencies:
      - integrate-suggestion-panel
---

## 产品概述

在现有Slate.js富文本编辑器中实现AI文档批注修改功能。用户选中批注文本后，可通过DeepSeek AI获取修改建议，在右侧面板查看建议并选择采纳或拒绝。

## 核心功能

- UI界面配置DeepSeek API密钥（存储到localStorage）
- 选中批注文本后通过DeepSeek API获取AI修改建议
- 右侧面板展示AI建议，包含原文和修改后的文本
- 建议卡片支持采纳（替换文本）和拒绝操作
- 批注文本提取工具，从编辑器中遍历提取所有带批注的文本片段

## 技术栈

- 前端框架：React 18.3.1 + TypeScript 5.6.2
- 编辑器核心：Slate.js（slate, slate-react, slate-history）
- 样式方案：styled-components
- 构建工具：Vite 6.0.7
- HTTP客户端：fetch API（调用DeepSeek API）

## 技术架构

### 系统架构

基于现有分层架构扩展，新增AI服务层和右侧面板展示层：

```mermaid
graph TB
    A[用户操作] --> B[Toolbar按钮]
    B --> C[批注提取工具]
    C --> D[DeepSeek API服务]
    D --> E[建议数据]
    E --> F[右侧建议面板]
    F --> G[建议卡片组件]
    G --> H[采纳/拒绝操作]
    H --> I[Slate编辑器更新]
```

### 模块划分

#### 1. API配置模块

- **文件**：`src/components/Modal/APIConfigModal.tsx`
- **职责**：DeepSeek API密钥配置界面
- **依赖**：无
- **接口**：保存/读取API密钥到localStorage

#### 2. DeepSeek服务模块

- **文件**：`src/services/deepseekService.ts`
- **职责**：调用DeepSeek API获取修改建议
- **依赖**：API配置模块
- **接口**：
- `generateSuggestion(apiKey: string, text: string, annotation: string): Promise<Suggestion>`

#### 3. 批注提取工具模块

- **文件**：`src/utils/annotationExtractor.ts`
- **职责**：从编辑器文档中提取所有批注文本片段
- **依赖**：Slate.js Editor API
- **接口**：
- `extractAnnotations(editor: CustomEditor): AnnotationFragment[]`

#### 4. AI修改按钮

- **文件**：`src/components/Toolbar/AIEditButton.tsx`
- **职责**：触发AI修改流程，集成到Toolbar
- **依赖**：DeepSeek服务、批注提取工具
- **接口**：点击事件 → 调用AI服务 → 更新建议面板

#### 5. 右侧建议面板

- **文件**：`src/components/Panel/SuggestionPanel.tsx`
- **职责**：容器组件，展示所有AI建议
- **依赖**：建议卡片组件
- **接口**：接收建议列表，管理建议状态

#### 6. 建议卡片组件

- **文件**：`src/components/Panel/SuggestionCard.tsx`
- **职责**：单个建议的展示和操作
- **依赖**：无
- **接口**：采纳/拒绝回调

### 数据流

```mermaid
sequenceDiagram
    participant U as 用户
    participant TB as Toolbar
    participant AI as AI按钮
    participant EX as 提取工具
    participant DS as DeepSeek服务
    participant SP as 建议面板
    participant SC as 建议卡片
    participant E as 编辑器

    U->>TB: 点击AI修改按钮
    TB->>AI: 触发修改流程
    AI->>EX: 提取选中文本的批注
    EX-->>AI: 返回批注信息
    AI->>DS: 调用DeepSeek API
    DS-->>AI: 返回建议
    AI->>SP: 添加建议到面板
    SP->>SC: 渲染建议卡片
    U->>SC: 点击采纳
    SC->>E: 更新编辑器内容
    E-->>SC: 更新完成
```

## 实现细节

### 核心目录结构

```
project-root/
├── src/
│   ├── components/
│   │   ├── Modal/
│   │   │   └── APIConfigModal.tsx        # 新增：API配置弹窗
│   │   ├── Panel/
│   │   │   ├── SuggestionPanel.tsx       # 新增：右侧建议面板
│   │   │   └── SuggestionCard.tsx        # 新增：建议卡片
│   │   └── Toolbar/
│   │       └── AIEditButton.tsx          # 新增：AI修改按钮
│   ├── services/
│   │   └── deepseekService.ts            # 新增：DeepSeek服务
│   ├── types/
│   │   └── annotation.ts                 # 新增：批注相关类型定义
│   └── utils/
│       └── annotationExtractor.ts        # 新增：批注提取工具
```

### 关键代码结构

#### 批注片段类型

```typescript
interface AnnotationFragment {
  id: string
  text: string
  annotation: string
  path: number[]  // Slate路径
}
```

#### AI建议类型

```typescript
interface Suggestion {
  id: string
  originalText: string
  suggestedText: string
  annotation: string
  status: 'pending' | 'accepted' | 'rejected'
}
```

#### DeepSeek服务接口

```typescript
class DeepSeekService {
  async generateSuggestion(
    apiKey: string,
    text: string,
    annotation: string
  ): Promise<string>
}
```

#### 批注提取工具

```typescript
export function extractAnnotations(
  editor: CustomEditor
): AnnotationFragment[] {
  // 遍历编辑器节点，提取所有annotation字段
}
```

### 技术实现方案

#### 1. API配置持久化

- 使用localStorage存储API密钥
- 密钥加密存储（简单base64编码）
- 配置弹窗通过Portal渲染到body

#### 2. DeepSeek API调用

- 使用fetch API调用DeepSeek聊天接口
- 请求格式：

```
{
"model": "deepseek-chat",
"messages": [
{
"role": "system",
"content": "你是一个专业的文本编辑助手，根据批注建议修改文本"
},
{
"role": "user",
"content": "原文: {text}\n批注: {annotation}\n请返回修改后的文本"
}
]
}
```

- 错误处理：网络错误、API密钥无效、配额不足

#### 3. 批注提取逻辑

- 使用`Editor.nodes()`遍历所有节点
- 过滤出包含annotation的Text节点
- 记录节点路径以便后续替换

#### 4. 建议应用逻辑

- 采纳时：使用`Transforms.select()`选中原文路径，`Transforms.insertNodes()`替换文本
- 拒绝时：从建议列表中移除该建议
- 批量操作：支持一键采纳所有建议

## 技术考虑

### 性能优化

- API调用防抖（500ms），避免频繁请求
- 建议列表虚拟滚动（超过10条建议时）
- 提取结果缓存，避免重复计算

### 安全措施

- API密钥本地存储，不上传服务器
- API请求HTTPS加密
- 用户可随时清除配置

### 扩展性

- 支持切换AI模型（deepseek-chat、deepseek-coder等）
- 建议历史记录，可回滚操作
- 多语言批注支持

## 设计风格

采用简洁现代风格，与现有编辑器UI保持一致。使用蓝色作为AI功能主色调，搭配浅灰背景营造专业感。

## 页面规划

### 主编辑器页面布局

- 左侧：编辑器区域（70%宽度）
- 右侧：建议面板（30%宽度）
- 顶部：工具栏（包含AI修改按钮）
- 可通过按钮折叠/展开右侧面板

### API配置弹窗页面

- 模态窗口居中显示
- 输入框：API密钥（密码遮罩）
- 按钮：保存、取消、清除
- 提示：密钥使用说明和安全性提示

## 单页块设计

### 编辑器主页面

**顶部工具栏块**

- 包含现有格式按钮（B/I/U/H1/H2/H3/列表/批注）
- 新增AI修改按钮（蓝色高亮，带AI图标）
- 分隔线区分功能区域
- 按钮hover效果，active时下压动画

**左侧编辑器区域**

- 白色背景，保持原有编辑样式
- 批注文本黄色背景高亮
- 点击批注可查看/编辑批注内容

**右侧建议面板块**

- 固定宽度，可折叠
- 面板头部：标题"AI建议" + 收起按钮
- 建议列表区域：垂直滚动
- 每个建议卡片展示：原文、修改文本、操作按钮
- 空状态：无建议时显示引导文案

### API配置弹窗页面

**弹窗容器**

- 深色遮罩背景
- 白色卡片居中
- 圆角8px，阴影效果

**表单区域**

- 标题：配置DeepSeek API
- API密钥输入框（密码类型）
- 显示/隐藏密码切换
- 错误提示（红色文本）

**操作按钮**

- 主按钮：保存（蓝色）
- 次按钮：取消（灰色）
- 危险按钮：清除（红色）

### 建议卡片组件

**卡片容器**

- 浅灰背景，圆角4px
- 边框区分状态
- Hover时阴影加深

**内容展示**

- 原文区域：灰色文本，标签"原文"
- 建议区域：蓝色文本，标签"建议"
- 批注标签：黄色徽章，显示批注内容

**操作按钮**

- 采纳：绿色勾选图标
- 拒绝：红色叉号图标
- Button hover时背景色变化

### 交互细节

- 配置弹窗打开时背景模糊
- 建议面板滑入动画（右侧）
- 卡片采纳/拒绝后淡出效果
- 加载状态：旋转图标提示
- 错误提示：顶部Toast通知

### Integration

- **anydev**
- 用途：部署开发完成的项目到腾讯云开发环境
- 预期结果：项目成功部署，可通过云端访问