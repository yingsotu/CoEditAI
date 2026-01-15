import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { Slate } from 'slate-react'
import { createEditor } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import { useToolbarActions } from '../../hooks/useToolbarActions'
import { CustomEditor } from '../../types'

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

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const editor = createTestEditor()
  return <Slate editor={editor} value={editor.children}>{children}</Slate>
}

describe('useToolbarActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('isMarkActive', () => {
    it('当标记未激活时应返回 false', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      expect(result.current.isMarkActive('bold')).toBe(false)
    })

    it('当标记激活时应返回 true', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('bold')
      })
      
      expect(result.current.isMarkActive('bold')).toBe(true)
    })

    it('应能检查不同类型的标记', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('italic')
      })
      
      expect(result.current.isMarkActive('italic')).toBe(true)
      expect(result.current.isMarkActive('bold')).toBe(false)
      expect(result.current.isMarkActive('underline')).toBe(false)
    })
  })

  describe('toggleMark', () => {
    it('应能添加标记', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('bold')
      })
      
      expect(result.current.isMarkActive('bold')).toBe(true)
    })

    it('应能移除标记', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('bold')
      })
      expect(result.current.isMarkActive('bold')).toBe(true)
      
      act(() => {
        result.current.toggleMark('bold')
      })
      expect(result.current.isMarkActive('bold')).toBe(false)
    })

    it('应能切换多个标记', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('bold')
        result.current.toggleMark('italic')
      })
      
      expect(result.current.isMarkActive('bold')).toBe(true)
      expect(result.current.isMarkActive('italic')).toBe(true)
    })
  })

  describe('isBlockActive', () => {
    it('当没有选择时应返回 false', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      expect(result.current.isBlockActive('heading-one')).toBe(false)
    })

    it('当块类型匹配时应返回 true', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleBlock('heading-one')
      })
      
      expect(result.current.isBlockActive('heading-one')).toBe(true)
    })

    it('应能检查不同类型的块', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleBlock('bulleted-list')
      })
      
      expect(result.current.isBlockActive('bulleted-list')).toBe(true)
      expect(result.current.isBlockActive('numbered-list')).toBe(false)
    })
  })

  describe('toggleBlock', () => {
    it('应能切换为标题块', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleBlock('heading-one')
      })
      
      expect(result.current.isBlockActive('heading-one')).toBe(true)
    })

    it('应能从标题块切换回段落', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleBlock('heading-one')
      })
      expect(result.current.isBlockActive('heading-one')).toBe(true)
      
      act(() => {
        result.current.toggleBlock('paragraph')
      })
      expect(result.current.isBlockActive('paragraph')).toBe(true)
    })

    it('应能切换为无序列表', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleBlock('bulleted-list')
      })
      
      expect(result.current.isBlockActive('bulleted-list')).toBe(true)
    })

    it('应能切换为有序列表', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleBlock('numbered-list')
      })
      
      expect(result.current.isBlockActive('numbered-list')).toBe(true)
    })

    it('应能在列表类型之间切换', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleBlock('bulleted-list')
      })
      expect(result.current.isBlockActive('bulleted-list')).toBe(true)
      
      act(() => {
        result.current.toggleBlock('numbered-list')
      })
      expect(result.current.isBlockActive('numbered-list')).toBe(true)
    })
  })

  describe('撤销/重做功能', () => {
    it('初始状态应无法撤销和重做', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      expect(result.current.canUndo).toBe(false)
      expect(result.current.canRedo).toBe(false)
    })

    it('执行操作后应能撤销', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('bold')
      })
      
      expect(result.current.canUndo).toBe(true)
    })

    it('撤销后应能重做', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('bold')
      })
      expect(result.current.canUndo).toBe(true)
      
      act(() => {
        result.current.undo()
      })
      
      expect(result.current.canRedo).toBe(true)
    })

    it('undo 应能正确撤销操作', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('bold')
      })
      expect(result.current.isMarkActive('bold')).toBe(true)
      
      act(() => {
        result.current.undo()
      })
      expect(result.current.isMarkActive('bold')).toBe(false)
    })

    it('redo 应能正确重做操作', () => {
      const { result } = renderHook(() => useToolbarActions(), { wrapper })
      
      act(() => {
        result.current.toggleMark('bold')
      })
      act(() => {
        result.current.undo()
      })
      expect(result.current.isMarkActive('bold')).toBe(false)
      
      act(() => {
        result.current.redo()
      })
      expect(result.current.isMarkActive('bold')).toBe(true)
    })
  })
})
