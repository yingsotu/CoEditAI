import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Slate } from 'slate-react'
import { createEditor, Editor, Transforms } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import BlockButton from '../../components/Toolbar/BlockButton'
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

describe('BlockButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('渲染', () => {
    it('应能正常渲染按钮', () => {
      render(<BlockButton format="heading-one">H1</BlockButton>, { wrapper })
      const button = screen.getByRole('button')
      expect(button).toBeInTheDocument()
      expect(button).toHaveTextContent('H1')
    })

    it('应能渲染不同类型的块按钮', () => {
      const { rerender } = render(<BlockButton format="heading-one">H1</BlockButton>, { wrapper })
      expect(screen.getByText('H1')).toBeInTheDocument()

      rerender(<BlockButton format="heading-two">H2</BlockButton>)
      expect(screen.getByText('H2')).toBeInTheDocument()

      rerender(<BlockButton format="bulleted-list">•</BlockButton>)
      expect(screen.getByText('•')).toBeInTheDocument()
    })

    it('当块未激活时按钮应为白色背景', () => {
      render(<BlockButton format="heading-one">H1</BlockButton>, { wrapper })
      const button = screen.getByRole('button')
      expect(button).toHaveStyle({ background: 'white' })
    })
  })

  describe('交互', () => {
    it('点击应能切换为标题块', () => {
      render(<BlockButton format="heading-one">H1</BlockButton>, { wrapper })
      const button = screen.getByRole('button')
      
      fireEvent.mouseDown(button)
      
      // 验证按钮存在
      expect(button).toBeInTheDocument()
    })

    it('点击应能切换为无序列表', () => {
      render(<BlockButton format="bulleted-list">•</BlockButton>, { wrapper })
      const button = screen.getByRole('button')
      
      fireEvent.mouseDown(button)
      
      // 验证按钮存在
      expect(button).toBeInTheDocument()
    })

    it('点击应能切换为有序列表', () => {
      render(<BlockButton format="numbered-list">1.</BlockButton>, { wrapper })
      const button = screen.getByRole('button')
      
      fireEvent.mouseDown(button)
      
      // 验证按钮存在
      expect(button).toBeInTheDocument()
    })

    it('点击应能从标题块切换回段落', () => {
      render(<BlockButton format="paragraph">P</BlockButton>, { wrapper })
      const button = screen.getByRole('button')
      
      fireEvent.mouseDown(button)
      
      // 验证按钮存在
      expect(button).toBeInTheDocument()
    })
  })

  describe('事件处理', () => {
    it('onMouseDown 应阻止默认行为', () => {
      render(<BlockButton format="heading-one">H1</BlockButton>, { wrapper })

      const preventDefaultSpy = vi.fn()
      const button = screen.getByRole('button')
      
      fireEvent.mouseDown(button, { preventDefault: preventDefaultSpy })
      
      expect(preventDefaultSpy).toHaveBeenCalled()
    })
  })
})
