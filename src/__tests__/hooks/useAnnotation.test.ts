import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { Slate } from 'slate-react'
import { createEditor, Transforms, Editor } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import { useAnnotation } from '../../hooks/useAnnotation'
import { CustomEditor } from '../../types'
import { UIContext } from '../../contexts/UIContext'

const createTestEditor = (): CustomEditor => {
  const editor = withHistory(withReact(createEditor())) as CustomEditor
  editor.children = [
    {
      type: 'paragraph',
      children: [{ text: 'Test text' }]
    }
  ]
  editor.selection = {
    anchor: { path: [0, 0], offset: 0 },
    focus: { path: [0, 0], offset: 0 }
  }
  return editor
}

const mockUIContext = {
  isAnnotationModalOpen: false,
  setIsAnnotationModalOpen: vi.fn(),
  currentAnnotation: null,
  setCurrentAnnotation: vi.fn(),
  annotationSuggestions: [],
  setAnnotationSuggestions: vi.fn(),
  annotationMode: false,
  setAnnotationMode: vi.fn(),
  apiConfig: { apiKey: '', endpoint: '', model: '' },
  setApiConfig: vi.fn(),
  isApiConfigured: false,
  openAnnotationModal: vi.fn()
}

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const editor = createTestEditor()
  return (
    <UIContext.Provider value={mockUIContext}>
      <Slate editor={editor} value={editor.children}>{children}</Slate>
    </UIContext.Provider>
  )
}

describe('useAnnotation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('addAnnotation', () => {
    it('应能添加注释标记', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.addAnnotation('Test annotation')
      })
      
      expect(result.current.isInAnnotation()).toBe(true)
      const annotation = result.current.getAnnotation()
      expect(annotation?.content).toBe('Test annotation')
    })

    it('注释应包含唯一 ID', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.addAnnotation('Test 1')
      })
      
      const annotation1 = result.current.getAnnotation()
      expect(annotation1?.id).toBeDefined()
    })
  })

  describe('removeAnnotation', () => {
    it('应能移除所有注释标记', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.addAnnotation('Test')
      })
      expect(result.current.isInAnnotation()).toBe(true)
      
      act(() => {
        result.current.removeAnnotation()
      })
      expect(result.current.isInAnnotation()).toBe(false)
      expect(result.current.getAnnotation()).toBeNull()
    })

    it('应能移除指定 ID 的注释', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.addAnnotation('Test annotation')
      })
      
      const annotation = result.current.getAnnotation()
      const annotationId = annotation?.id
      
      act(() => {
        result.current.removeAnnotation(annotationId)
      })
      
      expect(result.current.isInAnnotation()).toBe(false)
    })
  })

  describe('updateAnnotation', () => {
    it('应能更新注释内容', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.addAnnotation('Original content')
      })
      
      const annotation = result.current.getAnnotation()
      const annotationId = annotation?.id
      
      act(() => {
        result.current.updateAnnotation(annotationId!, 'Updated content')
      })
      
      const updatedAnnotation = result.current.getAnnotation()
      expect(updatedAnnotation?.content).toBe('Updated content')
    })

    it('更新时应保持注释 ID 不变', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.addAnnotation('Original')
      })
      
      const originalAnnotation = result.current.getAnnotation()
      const originalId = originalAnnotation?.id
      
      act(() => {
        result.current.updateAnnotation(originalId!, 'Updated')
      })
      
      const updatedAnnotation = result.current.getAnnotation()
      expect(updatedAnnotation?.id).toBe(originalId)
    })
  })

  describe('hasSelection', () => {
    it('当没有选择时应返回 false', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      expect(result.current.hasSelection()).toBe(false)
    })
  })

  describe('isInAnnotation', () => {
    it('当没有注释标记时应返回 false', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      expect(result.current.isInAnnotation()).toBe(false)
    })

    it('当有注释标记时应返回 true', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.addAnnotation('Test')
      })
      
      expect(result.current.isInAnnotation()).toBe(true)
    })
  })

  describe('getAnnotation', () => {
    it('当没有注释标记时应返回 null', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      expect(result.current.getAnnotation()).toBeNull()
    })

    it('当有注释标记时应返回注释对象', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.addAnnotation('Test annotation')
      })
      
      const annotation = result.current.getAnnotation()
      expect(annotation).toBeDefined()
      expect(annotation?.content).toBe('Test annotation')
      expect(annotation?.id).toBeDefined()
    })
  })

  describe('handleAddAnnotationClick', () => {
    it('当没有选择时不应打开模态框', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      act(() => {
        result.current.handleAddAnnotationClick()
      })
      
      expect(mockUIContext.openAnnotationModal).not.toHaveBeenCalled()
    })
  })

  describe('handleAnnotationClick', () => {
    it('应能处理注释点击事件', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      // 创建模拟的点击事件
      const mockEvent = {
        target: {
          closest: vi.fn(() => ({
            getBoundingClientRect: vi.fn(() => ({ left: 100, width: 200, bottom: 300 })),
            getAttribute: vi.fn((attr: string) => {
              if (attr === 'data-annotation-id') return 'test-id'
              if (attr === 'data-annotation-content') return 'Test content'
              return null
            })
          }))
        },
        stopPropagation: vi.fn()
      } as unknown as React.MouseEvent
      
      act(() => {
        result.current.handleAnnotationClick(mockEvent)
      })
      
      expect(mockEvent.stopPropagation).toHaveBeenCalled()
      expect(mockUIContext.openAnnotationModal).toHaveBeenCalledWith(
        expect.objectContaining({
          x: 200,
          y: 310
        }),
        { id: 'test-id', content: 'Test content' }
      )
    })

    it('当目标不是注释元素时不应处理', () => {
      const { result } = renderHook(() => useAnnotation(), { wrapper })
      
      const mockEvent = {
        target: {
          closest: vi.fn(() => null)
        },
        stopPropagation: vi.fn()
      } as unknown as React.MouseEvent
      
      act(() => {
        result.current.handleAnnotationClick(mockEvent)
      })
      
      expect(mockEvent.stopPropagation).not.toHaveBeenCalled()
      expect(mockUIContext.openAnnotationModal).not.toHaveBeenCalled()
    })
  })
})
