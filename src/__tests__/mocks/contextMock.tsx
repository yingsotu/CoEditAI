import React, { ReactNode } from 'react'
import { createEditor, Descendant } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import { CustomEditor, CustomElement } from '../../types'
import { EditorProvider } from '../../contexts/EditorContext'
import { UIProvider } from '../../contexts/UIContext'

/**
 * 创建测试用的 Slate Editor 实例
 */
export const createTestEditor = (): CustomEditor => {
  return withHistory(withReact(createEditor())) as CustomEditor
}

/**
 * 创建初始编辑器内容
 */
export const createInitialValue = (): Descendant[] => [
  {
    type: 'paragraph',
    children: [{ text: '' }]
  }
]

/**
 * 测试用的 Context Provider Wrapper
 * 用于在测试中包裹需要 Context 的组件
 */
interface TestWrapperProps {
  children: ReactNode
  editor?: CustomEditor
  initialValue?: Descendant[]
}

export const TestWrapper: React.FC<TestWrapperProps> = ({
  children,
  editor,
  initialValue = createInitialValue()
}) => {
  const testEditor = editor || createTestEditor()
  testEditor.children = initialValue

  return (
    <EditorProvider editor={testEditor}>
      <UIProvider>
        {children}
      </UIProvider>
    </EditorProvider>
  )
}

/**
 * Mock UIContext 的值
 */
export const mockUIContextValue = {
  isAnnotationModalOpen: false,
  setIsAnnotationModalOpen: vi.fn(),
  currentAnnotation: null,
  setCurrentAnnotation: vi.fn(),
  annotationSuggestions: [],
  setAnnotationSuggestions: vi.fn(),
  annotationMode: false,
  setAnnotationMode: vi.fn(),
  apiConfig: {
    apiKey: '',
    endpoint: '',
    model: ''
  },
  setApiConfig: vi.fn(),
  isApiConfigured: false
}

/**
 * Mock EditorContext 的值
 */
export const mockEditorContextValue = {
  editor: createTestEditor(),
  value: createInitialValue(),
  setValue: vi.fn(),
  charCount: 0,
  isDirty: false,
  setIsDirty: vi.fn()
}
