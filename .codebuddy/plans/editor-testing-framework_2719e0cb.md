---
name: editor-testing-framework
overview: 为 React + TypeScript + Vite + Slate.js 富文本编辑器项目搭建基于 Vitest 的自动化测试框架，包含单元测试和组件测试。
todos:
  - id: install-deps
    content: 安装 Vitest、Testing Library、jsdom 等测试依赖并配置 package.json 脚本
    status: completed
  - id: vitest-config
    content: 创建 vitest.config.ts 配置文件和 setup.ts 测试环境初始化
    status: completed
    dependencies:
      - install-deps
  - id: create-mocks
    content: 创建 Slate Editor mock 和 Context mock 工具
    status: completed
    dependencies:
      - vitest-config
  - id: utils-tests
    content: 编写 editorUtils.ts 工具函数的完整单元测试
    status: completed
    dependencies:
      - create-mocks
  - id: hooks-tests
    content: 编写三个自定义 Hooks 的测试用例
    status: completed
    dependencies:
      - create-mocks
  - id: service-tests
    content: 编写 DeepSeekService API 服务的测试用例
    status: completed
    dependencies:
      - vitest-config
  - id: component-tests
    content: 编写 Editor、Elements、Toolbar、Modal、Panel 组件测试
    status: completed
    dependencies:
      - create-mocks
---

## 产品概述

为 React + TypeScript + Vite + Slate.js 富文本编辑器项目搭建完整的自动化测试框架，使用 Vitest 作为测试运行器，配合 Testing Library 进行组件测试，确保编辑器核心功能的稳定性和可靠性。

## 核心功能

- 完整的 Vitest 测试环境配置，与 Vite 原生集成
- editorUtils 工具函数单元测试（isMarkActive、toggleMark、isBlockActive、toggleBlock、注释相关函数）
- 自定义 Hooks 测试（useAISuggestions、useAnnotation、useToolbarActions）
- DeepSeekService AI 服务测试（API 调用、错误处理）
- React 组件测试（Editor、Elements、Toolbar、Modal、Panel）
- 测试覆盖率报告生成

## 技术栈

- 测试框架: Vitest 2.x（与 Vite 原生集成，零配置启动）
- 组件测试: @testing-library/react + @testing-library/jest-dom
- Hooks 测试: @testing-library/react-hooks（集成在 @testing-library/react 中）
- DOM 环境: jsdom
- Mock 工具: vitest 内置 vi.mock / vi.fn

## 技术架构

### 系统架构

```mermaid
graph TB
    subgraph TestRunner["Vitest 测试运行器"]
        Config["vitest.config.ts"]
        Setup["setup.ts"]
    end
    
    subgraph UnitTests["单元测试层"]
        UtilsTest["editorUtils.test.ts"]
        ServiceTest["deepseekService.test.ts"]
    end
    
    subgraph HooksTests["Hooks 测试层"]
        AISuggestionsTest["useAISuggestions.test.ts"]
        AnnotationTest["useAnnotation.test.ts"]
        ToolbarTest["useToolbarActions.test.ts"]
    end
    
    subgraph ComponentTests["组件测试层"]
        EditorTest["Editor 组件测试"]
        ElementsTest["Elements 组件测试"]
        ToolbarCompTest["Toolbar 组件测试"]
        ModalTest["Modal 组件测试"]
        PanelTest["Panel 组件测试"]
    end
    
    subgraph Mocks["Mock 层"]
        SlateMock["Slate.js Mock"]
        FetchMock["fetch Mock"]
        LocalStorageMock["localStorage Mock"]
    end
    
    TestRunner --> UnitTests
    TestRunner --> HooksTests
    TestRunner --> ComponentTests
    UnitTests --> Mocks
    HooksTests --> Mocks
    ComponentTests --> Mocks
```

### 模块划分

| 模块 | 职责 | 关键技术 | 依赖 |
| --- | --- | --- | --- |
| 测试配置 | Vitest 环境配置与全局 setup | vitest, jsdom | vite.config.ts |
| 工具函数测试 | 测试 editorUtils 纯函数逻辑 | vitest, slate mock | Slate.js Editor mock |
| Hooks 测试 | 测试自定义 React Hooks | @testing-library/react, renderHook | Slate context mock |
| 服务测试 | 测试 DeepSeekService API 调用 | vitest mock fetch | - |
| 组件测试 | 测试 React 组件渲染与交互 | @testing-library/react | Slate, styled-components |


### 数据流

```mermaid
flowchart LR
    A[运行 npm run test] --> B[Vitest 加载配置]
    B --> C[执行 setup.ts 初始化]
    C --> D[运行测试文件]
    D --> E{测试类型}
    E -->|单元测试| F[纯函数测试]
    E -->|Hooks测试| G[renderHook + act]
    E -->|组件测试| H[render + fireEvent]
    F --> I[断言验证]
    G --> I
    H --> I
    I --> J[生成覆盖率报告]
```

## 实现细节

### 核心目录结构

```
project-root/
├── src/
│   ├── __tests__/                    # 新增: 测试文件目录
│   │   ├── setup.ts                  # 新增: 测试环境初始化
│   │   ├── mocks/                    # 新增: Mock 文件
│   │   │   ├── slateMock.ts          # Slate.js Editor mock
│   │   │   └── contextMock.tsx       # React Context mock
│   │   ├── utils/
│   │   │   └── editorUtils.test.ts   # editorUtils 单元测试
│   │   ├── hooks/
│   │   │   ├── useAISuggestions.test.ts
│   │   │   ├── useAnnotation.test.ts
│   │   │   └── useToolbarActions.test.ts
│   │   ├── services/
│   │   │   └── deepseekService.test.ts
│   │   └── components/
│   │       ├── Editor.test.tsx
│   │       ├── Elements.test.tsx
│   │       ├── Toolbar.test.tsx
│   │       ├── Modal.test.tsx
│   │       └── Panel.test.tsx
├── vitest.config.ts                  # 新增: Vitest 配置文件
└── package.json                      # 修改: 添加测试依赖和脚本
```

### 关键代码结构

**Vitest 配置**: 定义测试环境、文件匹配规则、覆盖率配置等核心设置，确保与 Vite 构建工具无缝集成。

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/__tests__/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/__tests__/**', 'src/vite-env.d.ts']
    }
  }
})
```

**测试环境初始化**: 配置全局 DOM 环境、扩展断言方法、设置通用 mock，为所有测试提供一致的基础环境。

```typescript
// src/__tests__/setup.ts
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Mock window.getSelection
Object.defineProperty(window, 'getSelection', {
  value: () => ({
    rangeCount: 0,
    getRangeAt: () => ({ getBoundingClientRect: () => ({}) })
  })
})
```

**Slate Editor Mock**: 创建模拟的 Slate Editor 实例，用于测试编辑器工具函数和 Hooks，隔离对真实 Slate 的依赖。

```typescript
// src/__tests__/mocks/slateMock.ts
import { createEditor, Descendant } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import { CustomEditor } from '../../types'

export const createMockEditor = (content?: Descendant[]): CustomEditor => {
  const editor = withHistory(withReact(createEditor())) as CustomEditor
  editor.children = content || [{ type: 'paragraph', children: [{ text: '' }] }]
  return editor
}
```

**editorUtils 测试示例**: 验证编辑器工具函数的核心逻辑，包括格式检测、格式切换等功能的正确性。

```typescript
// src/__tests__/utils/editorUtils.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { isMarkActive, toggleMark, isBlockActive, toggleBlock } from '../../utils/editorUtils'
import { createMockEditor } from '../mocks/slateMock'

describe('editorUtils', () => {
  describe('isMarkActive', () => {
    it('should return false when no marks are active', () => {
      const editor = createMockEditor()
      expect(isMarkActive(editor, 'bold')).toBe(false)
    })
  })
  
  describe('toggleMark', () => {
    it('should add mark when not active', () => {
      const editor = createMockEditor()
      toggleMark(editor, 'bold')
      expect(isMarkActive(editor, 'bold')).toBe(true)
    })
  })
})
```

### 技术实现方案

#### 1. Vitest 环境配置

- **问题**: 项目当前无测试配置
- **方案**: 创建独立的 vitest.config.ts，复用 vite.config.ts 的 react 插件
- **技术**: vitest/config + jsdom 环境
- **步骤**:

1. 安装 vitest 及相关依赖
2. 创建 vitest.config.ts 配置文件
3. 添加 npm scripts
4. 创建 setup.ts 初始化测试环境

#### 2. Slate.js Mock 策略

- **问题**: Slate.js 编辑器依赖 DOM 和复杂状态
- **方案**: 创建轻量级 Editor mock，模拟核心 API
- **技术**: vi.mock + createEditor
- **步骤**:

1. 创建 slateMock.ts 工厂函数
2. 提供预设内容的编辑器实例
3. Mock ReactEditor 的 DOM 相关方法

#### 3. Hooks 测试策略

- **问题**: Hooks 依赖 Slate Context 和 UIContext
- **方案**: 使用 renderHook 配合 wrapper 提供 Context
- **技术**: @testing-library/react renderHook
- **步骤**:

1. 创建 Context wrapper 组件
2. 使用 renderHook 渲染 Hook
3. 使用 act 触发状态更新

#### 4. 组件测试策略

- **问题**: 组件依赖 styled-components 和 Slate
- **方案**: 完整渲染组件树，模拟用户交互
- **技术**: @testing-library/react render + fireEvent
- **步骤**:

1. 创建测试用 wrapper 组件
2. 渲染目标组件
3. 使用 fireEvent 模拟用户操作
4. 断言 DOM 变化

### 集成要点

- 测试文件统一放置在 `src/__tests__/` 目录
- Mock 文件集中在 `src/__tests__/mocks/` 目录
- 使用 vitest 内置的 vi.mock 进行模块 mock
- fetch mock 用于测试 DeepSeekService API 调用
- localStorage mock 用于测试 API 配置存储

## 技术考量

### 性能优化

- 使用 vitest 的并行测试执行
- 共享 setup 文件减少初始化开销
- 按模块拆分测试文件，支持增量运行

### 测试覆盖策略

- 工具函数: 100% 分支覆盖
- Hooks: 核心逻辑路径覆盖
- 组件: 关键交互和渲染验证
- 服务: API 调用和错误处理覆盖

## Agent Extensions

### Integration

- **anydev**
- 用途: 完成测试框架搭建后，部署项目到腾讯云开发环境进行验证
- 预期结果: 项目成功部署，测试命令可在云端执行