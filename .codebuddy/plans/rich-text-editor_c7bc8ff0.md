---
name: rich-text-editor
overview: 使用 Vite + TypeScript + React + Slate.js + Styled Components 开发富文本编辑器，实现加粗、斜体、下划线、标题层级、列表、Undo/Redo 和粘贴功能
design:
  architecture:
    framework: react
    component: shadcn
  styleKeywords:
    - Modern
    - Clean
    - Professional
    - Minimalist
  fontSystem:
    fontFamily: PingFang SC
    heading:
      size: 24px
      weight: 600
    subheading:
      size: 16px
      weight: 500
    body:
      size: 14px
      weight: 400
  colorSystem:
    primary:
      - "#2563EB"
      - "#1D4ED8"
    background:
      - "#FFFFFF"
      - "#F9FAFB"
      - "#F3F4F6"
    text:
      - "#1F2937"
      - "#4B5563"
      - "#9CA3AF"
    functional:
      - "#10B981"
      - "#EF4444"
      - "#F59E0B"
      - "#E5E7EB"
todos:
  - id: init-project
    content: 初始化 Vite + React + TypeScript 项目
    status: completed
  - id: install-deps
    content: 安装 Slate.js 和 Styled Components 依赖
    status: completed
    dependencies:
      - init-project
  - id: create-types
    content: 定义编辑器类型和接口
    status: completed
    dependencies:
      - install-deps
  - id: create-editor-components
    content: 创建编辑器核心组件（RichTextEditor、Editor、Element、Leaf）
    status: completed
    dependencies:
      - create-types
  - id: implement-formatting
    content: 实现文本格式化功能（加粗、斜体、下划线）
    status: completed
    dependencies:
      - create-editor-components
  - id: implement-blocks
    content: 实现块级元素功能（标题、列表）
    status: completed
    dependencies:
      - create-editor-components
  - id: implement-history
    content: 实现撤销和重做功能
    status: completed
    dependencies:
      - create-editor-components
  - id: create-toolbar
    content: 创建完整的工具栏组件
    status: completed
    dependencies:
      - implement-formatting
      - implement-blocks
      - implement-history
  - id: implement-paste
    content: 实现粘贴文本处理功能
    status: completed
    dependencies:
      - create-editor-components
  - id: add-styles
    content: 使用 Styled Components 添加所有样式
    status: completed
    dependencies:
      - create-toolbar
  - id: integrate-app
    content: 整合所有组件到 App.tsx
    status: completed
    dependencies:
      - add-styles
  - id: test-functions
    content: 测试所有功能并优化体验
    status: completed
    dependencies:
      - integrate-app
---

## 产品概述

一个基于 React 和 Slate.js 开发的富文本编辑器，提供完整的文本编辑体验，支持基本格式化、结构化编辑和历史操作功能。

## 核心功能

- 基础文本格式：加粗、斜体、下划线
- 标题层级：支持 H1、H2、H3 三级标题
- 列表功能：无序列表和有序列表
- 历史操作：支持撤销和重做
- 粘贴支持：支持从外部粘贴文本并保持格式
- 工具栏：提供直观的格式化工具栏

## 技术栈

- 构建工具：Vite
- 前端框架：React 18 + TypeScript
- 富文本引擎：Slate.js
- 样式方案：Styled Components

## 技术架构

### 系统架构

采用组件化架构，分层设计：

- 表示层：React 组件和 Styled Components 样式
- 逻辑层：Slate.js 编辑器逻辑和自定义插件
- 数据层：Slate.js 的 Value 模型管理编辑器状态

```mermaid
graph TB
    A[用户交互] --> B[工具栏组件]
    A --> C[编辑器组件]
    B --> D[Slate 编辑器实例]
    C --> D
    D --> E[自定义插件]
    E --> F[格式化操作]
    E --> G[列表操作]
    E --> H[历史管理]
    D --> I[Value 状态]
```

### 模块划分

- **核心编辑器模块**：基于 Slate.js 的编辑器实例和基础配置
- **工具栏模块**：包含所有格式化按钮和工具栏布局
- **插件模块**：自定义 Slate 插件实现特定功能（标题、列表、粘贴处理）
- **样式模块**：Styled Components 定义的所有样式
- **类型模块**：TypeScript 类型定义和接口

### 数据流

用户操作工具栏 → 触发 Slate 命令 → 更新编辑器状态 → 组件重新渲染 → Value 同步更新

```mermaid
flowchart LR
    A[用户点击工具栏] --> B{操作类型}
    B -->|格式化| C[调用 toggleMark]
    B -->|标题| D[调用 toggleBlock]
    B -->|列表| E[调用 toggleBlock]
    B -->|撤销| F[调用 Editor.undo]
    B -->|重做| G[调用 Editor.redo]
    C --> H[更新 Editor.value]
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I[React 组件重新渲染]
```

## 实现细节

### 核心目录结构

```
rich-text-editor/
├── src/
│   ├── components/
│   │   ├── Editor/
│   │   │   ├── RichTextEditor.tsx      # 主编辑器组件
│   │   │   ├── Editor.tsx              # Slate 编辑器包装组件
│   │   │   └── index.ts
│   │   ├── Toolbar/
│   │   │   ├── Toolbar.tsx             # 工具栏主组件
│   │   │   ├── FormatButton.tsx        # 格式化按钮组件
│   │   │   ├── BlockButton.tsx         # 块级元素按钮
│   │   │   └── index.ts
│   │   └── Elements/
│   │       ├── Leaf.tsx                # 叶子节点（文本格式）
│   │       ├── Element.tsx             # 块级节点（标题、列表等）
│   │       └── index.ts
│   ├── plugins/
│   │   ├── withMarkdownShortcuts.ts    # Markdown 快捷键插件
│   │   └── index.ts
│   ├── utils/
│   │   ├── hotkeys.ts                  # 快捷键处理
│   │   └── index.ts
│   ├── types/
│   │   ├── editor.ts                   # 编辑器类型定义
│   │   └── index.ts
│   ├── styles/
│   │   ├── editorStyles.ts             # 编辑器样式
│   │   ├── toolbarStyles.ts            # 工具栏样式
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 关键代码结构

**Editor 类型定义**：扩展 Slate 基础类型

```typescript
import { BaseEditor } from 'slate'
import { ReactEditor } from 'slate-react'

type CustomEditor = BaseEditor & ReactEditor
```

**自定义 Element 类型**：定义支持的块级元素

```typescript
type ParagraphElement = { type: 'paragraph'; children: CustomText[] }
type HeadingElement = { type: 'heading-one' | 'heading-two' | 'heading-three'; children: CustomText[] }
type ListItemElement = { type: 'list-item'; children: CustomText[] }
type CustomElement = ParagraphElement | HeadingElement | ListItemElement
```

**格式化函数**：核心工具函数

```typescript
// 切换 mark（加粗、斜体、下划线）
const toggleMark = (editor: CustomEditor, format: string) => {
  const isActive = isMarkActive(editor, format)
  Transforms.setNodes(
    editor,
    { [format]: isActive ? null : true },
    { match: n => Text.isText(n), split: true }
  )
}

// 切换 block（标题、列表）
const toggleBlock = (editor: CustomEditor, format: string) => {
  const isActive = isBlockActive(editor, format)
  const newType = isActive ? 'paragraph' : format
  Transforms.setNodes(editor, { type: newType })
}
```

**自定义 Element 组件**：渲染不同类型的块级元素

```typescript
const Element = ({ attributes, children, element }: RenderElementProps) => {
  switch (element.type) {
    case 'heading-one':
      return <h1 {...attributes}>{children}</h1>
    case 'heading-two':
      return <h2 {...attributes}>{children}</h2>
    case 'heading-three':
      return <h3 {...attributes}>{children}</h3>
    case 'list-item':
      return <li {...attributes}>{children}</li>
    default:
      return <p {...attributes}>{children}</p>
  }
}
```

### 技术实现计划

#### 1. Slate.js 编辑器初始化

- 问题：配置 Slate.js 编辑器实例和基本设置
- 解决方案：使用 createEditor 创建编辑器，配置可编辑区域和基本渲染
- 关键技术：slate, slate-react
- 实现步骤：创建编辑器实例 → 配置可编辑组件 → 注册自定义渲染器

#### 2. 格式化功能实现

- 问题：实现加粗、斜体、下划线的切换
- 解决方案：使用 Slate 的 Transforms.setNodes 操作 mark 节点
- 关键技术：Slate mark 系统
- 实现步骤：定义 mark 类型 → 创建 toggleMark 函数 → 实现工具栏按钮 → 绑定点击事件

#### 3. 标题和列表功能

- 问题：实现不同层级的标题和列表类型切换
- 解决方案：使用 Element 类型的 block 节点，通过 toggleBlock 切换类型
- 关键技术：Slate Element 系统
- 实现步骤：定义 Element 类型 → 创建 Element 渲染组件 → 实现 toggleBlock 函数 → 创建工具栏按钮

#### 4. 撤销和重做功能

- 问题：实现编辑历史管理
- 解决方案：使用 Slate 内置的 History 插件
- 关键技术：@slatejs/history 插件
- 实现步骤：引入 withHistory 插件 → 创建编辑器时应用插件 → 工具栏添加撤销/重做按钮 → 绑定快捷键

#### 5. 粘贴功能处理

- 问题：处理外部粘贴文本并保持合理格式
- 解决方案：监听 Slate 的 insertData 事件，过滤和转换粘贴内容
- 关键技术：Slate insertData 处理
- 实现步骤：注册 insertData 处理函数 → 解析粘贴内容 → 过滤 HTML 标签 → 转换为纯文本或保留基础格式

### 集成点

- Vite 提供 HMR 和快速构建
- TypeScript 提供类型安全
- Styled Components 与 React 组件集成
- Slate.js 通过 React 渲染层与组件通信

## 技术考量

### 性能优化

- 使用 React.memo 优化工具栏组件渲染
- Slate.js 内置的虚拟化渲染减少 DOM 操作
- 延迟加载非核心功能

### 安全措施

- 粘贴内容过滤，防止 XSS 攻击
- 输入验证和清理
- 限制粘贴内容的大小

### 可扩展性

- 插件化架构支持添加新功能
- 清晰的类型定义便于扩展新的节点类型
- 模块化组件设计便于复用

## 设计风格

采用现代简洁的专业工具风格，注重功能性和可用性。界面以内容为中心，工具栏布局清晰直观，通过视觉反馈增强交互体验。

### 设计内容描述

#### 编辑器主页面

**顶部导航块**

- 显示编辑器标题和图标
- 简洁的标题栏，高度 50px
- 背景色使用深色系，与编辑区域区分

**工具栏块**

- 完整的格式化工具栏，高度 45px
- 分组排列：文本格式（加粗、斜体、下划线）、标题层级（H1、H2、H3）、列表（无序、有序）、历史操作（撤销、重做）
- 每个按钮都有悬停效果和激活状态高亮
- 图标按钮，简洁直观
- 工具栏与编辑器之间有细微的分隔线

**编辑区域块**

- 占据主要空间，白底黑字
- 优雅的占位符文本
- 光标显示和选中效果清晰
- 支持段落间距和行高优化
- 响应式宽度，自适应容器

**状态指示块**

- 底部显示当前字数统计
- 显示当前编辑状态（已修改/未修改）
- 保存提示（如有自动保存）