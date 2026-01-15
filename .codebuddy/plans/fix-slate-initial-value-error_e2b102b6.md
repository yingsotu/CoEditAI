---
name: fix-slate-initial-value-error
overview: 修复 Slate 组件的 initialValue 错误,将 value 属性改为 initialValue
todos:
  - id: fix-editor-props
    content: 修改 Editor.tsx 中 EditorProps 类型定义，将 value 改为 initialValue
    status: completed
  - id: fix-slate-attribute
    content: 修改 Editor.tsx 中 Slate 组件的 value 属性为 initialValue
    status: completed
    dependencies:
      - fix-editor-props
---

## Product Overview

修复 Slate 富文本编辑器组件中的属性名错误，解决编辑器初始化失败的问题

## Core Features

- 修复 Slate 组件属性名从 value 改为 initialValue
- 确保 EditorComponent 组件正确接收和传递编辑器初始值
- 修复编辑器初始化时的 "initialValue is invalid" 错误

## Tech Stack

- Frontend framework: React 18.3.1
- TypeScript: 5.6.2
- Editor library: Slate.js 0.103.0, slate-react 0.110.1
- Styling: styled-components 6.1.8

## Tech Architecture

### 修改范围

这是一个局部代码修复任务，涉及两个文件的属性名修改：

- RichTextEditor.tsx：传递初始值给 EditorComponent
- Editor.tsx：EditorProps 类型定义和 Slate 组件属性传递

### 修复方案

1. 将 Editor.tsx 中 EditorProps 的 value 属性改为 initialValue
2. 将 Editor.tsx 中 Slate 组件的 value 属性改为 initialValue
3. 保持数据流不变：RichTextEditor 管理编辑器内容状态，传递给 EditorComponent，后者传递给 Slate

## Implementation Details

### 修改文件清单

```
project-root/
└── src/
    └── components/
        └── Editor/
            └── Editor.tsx    # 修改 EditorProps 类型定义和 Slate 属性
```

### Key Code Structures

**修改前 (Editor.tsx 第29行)**:

```typescript
type EditorProps = {
  editor: CustomEditor
  value: Descendant[]  // 需要改为 initialValue
  onChange?: (value: Descendant[]) => void
}
```

**修改后**:

```typescript
type EditorProps = {
  editor: CustomEditor
  initialValue: Descendant[]  // 改为 initialValue
  onChange?: (value: Descendant[]) => void
}
```

**修改前 (Editor.tsx 第46行)**:

```typescript
<Slate editor={editor} value={value} onChange={onChange}>
```

**修改后**:

```typescript
<Slate editor={editor} initialValue={initialValue} onChange={onChange}>
```

### 技术实现计划

1. **问题定位**: Slate 组件期望接收 initialValue 属性用于初始化编辑器内容
2. **属性重命名**: 在 EditorProps 接口和 Slate 组件调用处将 value 改为 initialValue
3. **类型一致性**: 确保所有类型定义与 Slate 库的 API 规范一致
4. **状态管理保持不变**: RichTextEditor 中的 useState(value) 不需要修改，只是传递属性名变化

### Testing Strategy

- 验证编辑器能够正常初始化，不报 "initialValue is invalid" 错误
- 测试编辑、删除、格式化等基本功能是否正常工作
- 确认 onChange 事件回调正常触发，状态更新正确