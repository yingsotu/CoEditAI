# 📝 富文本编辑器 (Rich Text Editor)

基于 React + TypeScript + Vite + Slate.js 构建的现代化富文本编辑器，支持文本格式化、块级元素操作、历史记录、AI 辅助编辑等功能。

## ✨ 特性

- 🎨 **丰富的文本格式**：支持粗体、斜体、下划线等内联格式
- 📐 **块级元素**：支持标题（H1/H2/H3）、段落、有序/无序列表
- ↩️ **历史记录**：完整的撤销/重做功能
- 📊 **状态跟踪**：实时字符统计和修改状态显示
- 🤖 **AI 辅助**：集成 AI 建议功能（需配置 API）
- 🎯 **现代化架构**：基于 Slate.js 的不可变数据模型
- 💅 **样式隔离**：使用 styled-components 避免全局样式污染
- ⚡ **高性能**：优化的组件渲染，使用 useMemo 减少不必要的重渲染

## 🛠️ 技术栈

- **React 18.3.1** - UI 框架
- **TypeScript 5.6.2** - 类型系统
- **Vite 6.0.7** - 构建工具
- **Slate.js** - 编辑器核心
  - slate - 编辑器引擎
  - slate-react - React 集成
  - slate-history - 历史记录管理
- **styled-components** - CSS-in-JS 样式方案

## 📦 安装

```bash
# 克隆仓库
git clone <repository-url>
cd project_2

# 安装依赖
npm install
```

## 🚀 快速开始

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview

# 代码检查
npm run lint
```

## 📁 项目结构

```
src/
├── components/
│   ├── Editor/          # 编辑器核心组件
│   │   ├── Editor.js           # 主编辑器组件
│   │   └── RichTextEditor.js   # 编辑器容器组件
│   ├── Elements/         # 元素渲染器
│   │   ├── Element.js           # 块级元素渲染
│   │   └── Leaf.js              # 文本节点渲染
│   ├── Toolbar/         # 工具栏组件
│   │   ├── Toolbar.js           # 工具栏容器
│   │   ├── FormatButton.js      # 格式化按钮
│   │   ├── BlockButton.js       # 块级操作按钮
│   │   ├── HistoryButton.js     # 撤销/重做按钮
│   │   ├── AIEditButton.js      # AI 编辑按钮
│   │   └── AnnotationButton.js  # 标注按钮
│   └── Modal/           # 模态框组件
│       ├── APIConfigModal.js    # API 配置模态框
│       └── AnnotationModal.js   # 标注模态框
├── types/               # TypeScript 类型定义
│   ├── editor.js        # 编辑器类型
│   └── annotation.js    # 标注类型
└── utils/               # 工具函数
    ├── editorUtils.js   # 编辑器操作工具
    ├── pasteHandler.js  # 粘贴处理
    └── annotationExtractor.js  # 标注提取器
```

## 🎯 核心架构

### 类型系统

项目通过 Slate 的模块扩展机制自定义类型：

```typescript
// 自定义编辑器类型
type CustomEditor = BaseEditor & ReactEditor

// 自定义元素类型
type CustomElement = 
  | { type: 'paragraph', children: CustomText[] }
  | { type: 'heading-one', children: CustomText[] }
  | { type: 'heading-two', children: CustomText[] }
  | { type: 'heading-three', children: CustomText[] }
  | { type: 'list-item', children: CustomText[] }
  | { type: 'numbered-list', children: CustomElement[] }
  | { type: 'bulleted-list', children: CustomElement[] }

// 自定义文本类型
type CustomText = {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
}
```

### 数据流

- 使用 Slate.js 的不可变数据模型（Descendant[]）
- 通过 onChange 回调更新编辑器状态
- 组件解耦，工具栏按钮通过 editor 实例直接操作

### 关键设计模式

1. **不可变数据流**：所有编辑操作通过 Transform API 或 Editor API 完成
2. **组件解耦**：工具栏按钮无需复杂的 prop 传递
3. **样式隔离**：使用 styled-components 实现组件级样式
4. **性能优化**：使用 useMemo 缓存计算结果，减少重渲染

## 🔧 使用说明

### 文本格式化

选中文本后，使用工具栏按钮应用格式：
- **B** - 粗体
- *I* - 斜体
- <u>U</u> - 下划线

### 块级元素

点击块级按钮切换当前段落的类型：
- H1/H2/H3 - 标题
- 列表 - 有序/无序列表

### AI 辅助

1. 点击工具栏上的 AI 编辑按钮
2. 在弹出的面板中配置 API 密钥
3. 选择文本或光标位置，AI 将提供编辑建议
4. 接受建议后内容将自动应用到编辑器

## 📝 开发注意事项

- Slate.js 的操作都是不可变的，必须使用 `Transforms` API 或 `Editor.addMark/removeMark`
- 按钮的点击事件必须使用 `onMouseDown` 并调用 `e.preventDefault()`，防止编辑器失去焦点
- 自定义元素和文本节点需要通过 `renderElement` 和 `renderLeaf` 传递给 Editable 组件
- 类型扩展通过 Slate 的模块声明实现

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题或建议，请通过 Issue 联系。
