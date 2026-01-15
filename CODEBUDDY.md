# CODEBUDDY.md This file provides guidance to CodeBuddy when working with code in this repository.

## Project Overview

这是一个基于 React + TypeScript + Vite 的富文本编辑器项目，使用 Slate.js 作为编辑器核心库，styled-components 进行样式管理。

## Common Commands

### Development
- `npm run dev` - 启动开发服务器（支持热重载）
- `npm run build` - 构建生产版本（TypeScript 编译 + Vite 打包）
- `npm run preview` - 预览构建后的生产版本
- `npm run lint` - 运行 ESLint 代码检查

### Installation
- `npm install` - 安装项目依赖

## Architecture

### 技术栈
- **React 18.3.1** - UI 框架
- **TypeScript 5.6.2** - 类型系统
- **Vite 6.0.7** - 构建工具
- **Slate.js** - 编辑器核心（slate, slate-react, slate-history）
- **styled-components** - 样式方案

### 核心架构

项目采用分层架构，核心基于 Slate.js 的不可变数据模型和 React 渲染：

#### 1. 类型系统 (src/types/editor.ts)
定义了编辑器的自定义类型，通过 Slate 的模块扩展机制注入：
- `CustomEditor`: 合成 BaseEditor 和 ReactEditor
- `CustomElement`: 支持段落、标题（H1/H2/H3）、列表（有序/无序）
- `CustomText`: 支持格式化标记（bold, italic, underline）

#### 2. 编辑器核心 (src/components/Editor/)
- **RichTextEditor.tsx**: 主容器组件，管理编辑器状态、字数统计、修改状态
  - 使用 `withHistory(withReact(createEditor()))` 初始化编辑器
  - 通过 Descendant[] 类型管理文档状态
  - 实现字符计数和修改状态跟踪

- **Editor.tsx**: 核心编辑器组件
  - 使用 Slate 上下文提供编辑器实例
  - 通过 renderElement 和 renderLeaf 渲染自定义节点
  - 集成 Toolbar 和 Editable 组件

#### 3. 元素渲染 (src/components/Elements/)
- **Element.tsx**: 块级元素渲染器，根据 element.type 渲染不同标签
  - 支持标题（h1/h2/h3）、段落、列表（ul/ol/li）
  - 使用 styled-components 定义每个元素的样式
- **Leaf.tsx**: 文本节点渲染器，处理内联格式（bold/italic/underline）

#### 4. 工具栏 (src/components/Toolbar/)
- **Toolbar.tsx**: 工具栏容器，组织各类按钮
- **FormatButton.tsx**: 内联格式按钮（B/I/U），使用 useMemo 优化活跃状态检查
- **BlockButton.tsx**: 块级格式按钮（H1/H2/H3/列表），支持切换段落类型
- **HistoryButton.tsx**: 撤销/重做按钮
- 所有按钮使用 styled-components 实现一致样式，通过 onMouseDown 阻止默认行为

#### 5. 工具函数 (src/utils/)
- **editorUtils.ts**: 编辑器操作的核心工具
  - `isMarkActive`: 检查文本格式是否激活
  - `isBlockActive`: 检查块级元素类型
  - `toggleMark`: 切换文本格式
  - `toggleBlock`: 切换块级元素类型（处理列表嵌套逻辑）
- **pasteHandler.ts**: 粘贴处理逻辑

### 关键设计模式

1. **不可变数据流**: 使用 Slate.js 的 Descendant[] 作为单一数据源，通过 onChange 回调更新
2. **组件解耦**: 工具栏按钮通过 editor 实例直接操作，无需复杂的 prop 传递
3. **样式隔离**: 使用 styled-components 避免 CSS 全局污染
4. **性能优化**: 使用 useMemo 缓存活跃状态，减少不必要的重渲染

### 开发注意事项

- Slate.js 的操作都是不可变的，必须使用 `Transforms` API 或 `Editor.addMark/removeMark`
- 按钮的点击事件必须使用 `onMouseDown` 并调用 `e.preventDefault()`，防止编辑器失去焦点
- 自定义元素和文本节点需要通过 `renderElement` 和 `renderLeaf` 传递给 Editable 组件
- 类型扩展通过 Slate 的模块声明实现（见 src/types/editor.ts 第 6-12 行）
