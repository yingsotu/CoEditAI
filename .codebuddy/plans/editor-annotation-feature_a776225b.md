---
name: editor-annotation-feature
overview: 实现富文本编辑器的批注功能，包括选中文字添加批注、虚线包裹渲染、点击编辑/删除批注。
design:
  architecture:
    framework: react
    component: tdesign
  styleKeywords:
    - 现代简洁
    - 一致性
    - 清晰的视觉反馈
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
      - "#FFFFFF"
      - "#FEF3C7"
      - "#FDE68A"
    text:
      - "#374151"
      - "#6B7280"
    functional:
      - "#F59E0B"
      - "#EF4444"
      - "#10B981"
todos:
  - id: extend-types
    content: 扩展 CustomText 类型添加 annotation 字段
    status: completed
  - id: create-annotation-utils
    content: 添加批注操作工具函数
    status: completed
    dependencies:
      - extend-types
  - id: create-annotation-modal
    content: 创建 AnnotationModal 弹窗组件
    status: completed
    dependencies:
      - extend-types
  - id: extend-leaf-styles
    content: 修改 Leaf 组件添加批注样式渲染
    status: completed
    dependencies:
      - extend-types
  - id: create-annotation-button
    content: 创建 AnnotationButton 工具栏按钮
    status: completed
    dependencies:
      - create-annotation-utils
  - id: integrate-to-toolbar
    content: 在 Toolbar 添加批注按钮
    status: completed
    dependencies:
      - create-annotation-button
  - id: integrate-modal-to-editor
    content: 在 Editor 组件集成批注弹窗交互
    status: completed
    dependencies:
      - create-annotation-modal
      - extend-leaf-styles
---

## 产品概述

为现有的 Slate.js 富文本编辑器添加批注功能，允许用户对选中文本添加批注、以虚线样式渲染批注文本、并通过弹窗编辑或删除批注内容。

## 核心功能

- 选中文字点击工具栏按钮添加批注
- 批注文本以黄色虚线边框和浅黄色背景高亮显示
- 点击批注文本弹出批注管理弹窗
- 弹窗支持编辑批注内容和删除批注
- 批注内容作为 mark 属性直接嵌入文档数据中

## 技术栈

- 前端框架：React 18.3.1 + TypeScript 5.6.2
- 编辑器核心：Slate.js (slate, slate-react, slate-history)
- 样式方案：styled-components
- 弹窗管理：React Portal + styled-components

## 技术架构

### 系统架构

采用 Slate.js 的 Mark 机制实现批注功能，通过扩展 CustomText 类型和 Leaf 组件渲染批注样式，使用弹窗组件管理批注编辑和删除操作。

### 模块划分

- **类型扩展模块**：在 CustomText 添加 annotation 字段
- **批注操作模块**：批注相关的工具函数
- **批注弹窗模块**：AnnotationModal 组件，管理批注编辑/删除
- **批注渲染模块**：扩展 Leaf 组件支持批注样式
- **批注按钮模块**：AnnotationButton 组件，触发添加批注

### 数据流

```mermaid
flowchart TD
    A[用户选中文本] --> B[点击批注按钮]
    B --> C[弹出批注输入框]
    C --> D[输入批注内容]
    D --> E[应用 annotation mark]
    E --> F[Leaf 组件渲染虚线样式]
    F --> G[点击批注文本]
    G --> H[显示批注编辑弹窗]
    H --> I{编辑或删除}
    I -->|编辑| J[更新批注内容]
    I -->|删除| K[移除 annotation mark]
```

## 实现细节

### 核心目录结构

```
project-root/
├── src/
│   ├── types/
│   │   └── editor.ts              # 修改：扩展 CustomText 添加 annotation 字段
│   ├── components/
│   │   ├── Editor/
│   │   │   └── Editor.tsx         # 修改：集成 AnnotationModal
│   │   ├── Elements/
│   │   │   └── Leaf.tsx           # 修改：添加批注样式渲染
│   │   ├── Toolbar/
│   │   │   ├── Toolbar.tsx        # 修改：添加批注按钮
│   │   │   └── AnnotationButton.tsx  # 新增：批注按钮组件
│   │   └── Modal/
│   │       └── AnnotationModal.tsx   # 新增：批注管理弹窗
│   └── utils/
│       └── editorUtils.ts         # 修改：添加批注操作函数
```

### 关键代码结构

**扩展 CustomText 类型**：添加 annotation 字段用于存储批注内容和唯一标识

```typescript
type CustomText = {
  bold?: boolean
  italic?: boolean
  underline?: boolean
  annotation?: {
    id: string
    content: string
  }
}
```

**批注操作函数**：添加批注、移除批注、获取当前选中的批注

```typescript
// 添加或更新批注
export const addAnnotation = (editor: CustomEditor, content: string): void

// 移除批注
export const removeAnnotation = (editor: CustomEditor): void

// 检查选区是否在批注中
export const isInAnnotation = (editor: CustomEditor): boolean
```

**批注弹窗组件**：包含输入框和编辑/删除操作按钮

```typescript
type AnnotationModalProps = {
  visible: boolean
  position: { x: number; y: number }
  annotation: { id: string; content: string } | null
  onSave: (content: string) => void
  onDelete: () => void
  onClose: () => void
}
```

**Leaf 组件扩展**：添加批注样式（虚线边框 + 浅黄背景）

```typescript
const StyledLeaf = styled.span<{ ...; $annotation?: boolean }>`
  ...
  border: ${props => props.$annotation ? '1px dashed #F59E0B' : 'none'};
  background: ${props => props.$annotation ? '#FEF3C7' : 'transparent'};
  cursor: ${props => props.$annotation ? 'pointer' : 'text'};
`
```

### 技术实现计划

1. **类型扩展**：在 CustomText 添加 annotation 字段，包含 id 和 content
2. **批注样式**：在 Leaf 组件使用 styled-components 添加虚线边框和背景色
3. **弹窗定位**：使用 getBoundingClientRect 计算批注文本位置，通过 Portal 渲染弹窗
4. **交互逻辑**：监听 Leaf 的 onClick 事件，触发弹窗显示
5. **状态管理**：在 Editor 组件维护弹窗状态（visible, position, currentAnnotation）

### 集成点

- **类型系统**：扩展现有 CustomText，不破坏现有 mark 结构
- **工具栏**：参考 FormatButton 实现 AnnotationButton，保持样式一致
- **编辑器**：在 Editor 组件添加弹窗状态管理和事件监听
- **工具函数**：复用 Slate 的 addMark/removeMark API 实现批注操作

## 技术考量

### 样式一致性

- 批注按钮复用 FormatButton 的样式规范
- 使用 styled-components 确保样式隔离
- 虚线边框颜色使用语义化的黄色系（#F59E0B）

### 交互体验

- 弹窗使用 Portal 渲染避免层级问题
- 点击编辑器空白处关闭弹窗
- 批注文本 hover 效果提示可点击

### 性能优化

- 使用 useCallback 缓存事件处理函数
- 批注 id 使用 nanoid 生成唯一标识
- 弹窗状态管理避免不必要的重渲染

### 可扩展性

- 批注结构设计支持未来扩展（如作者、时间戳）
- 类型系统保持向后兼容
- 工具函数独立模块，便于后续功能扩展

## 设计风格

采用简洁现代的设计风格，批注功能融入现有编辑器界面，保持视觉一致性。批注文本使用醒目的虚线边框和浅黄色背景，提供清晰的视觉反馈。弹窗采用卡片式设计，简洁直观的编辑和删除操作。

## 页面规划

无新增页面，仅扩展现有编辑器组件。

## 单页面块设计

### 批注文本渲染块

- 虚线边框（#F59E0B）标识批注范围
- 浅黄色背景（#FEF3C7）高亮显示
- cursor: pointer 提示可点击
- hover 效果：背景色加深（#FDE68A）

### 批注弹窗块

- 居中定位卡片式弹窗
- 文本输入框展示/编辑批注内容
- 两个按钮：保存（蓝色）、删除（红色）
- 关闭按钮（右上角 X）
- 白色背景，阴影效果，圆角设计

## Agent Extensions

无需要使用的 Agent Extensions。