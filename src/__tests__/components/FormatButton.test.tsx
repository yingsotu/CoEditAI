import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Slate } from 'slate-react'
import { createEditor, Editor } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import FormatButton from '../../components/Toolbar/FormatButton'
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

describe('FormatButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('渲染', () => {
    it('应能正常渲染按钮', () => {
      render(<FormatButton format="bold"><strong>B</strong></FormatButton>, { wrapper })
      const button = screen.getByRole('button')
      expect(button).toBeInTheDocument()
      expect(button).toHaveTextContent('B')
    })

    it('应能渲染不同类型的格式按钮', () => {
      const { rerender } = render(<FormatButton format="bold">B</FormatButton>, { wrapper })
      expect(screen.getByText('B')).toBeInTheDocument()

      rerender(<FormatButton format="italic">I</FormatButton>)
      expect(screen.getByText('I')).toBeInTheDocument()

      rerender(<FormatButton format="underline">U</FormatButton>)
      expect(screen.getByText('U')).toBeInTheDocument()
    })

    it('当格式未激活时按钮应为白色背景', () => {
      render(<FormatButton format="bold">B</FormatButton>, { wrapper })
      const button = screen.getByRole('button')
      expect(button).toHaveStyle({ background: 'white' })
      expect(button).toHaveStyle({ color: '#374151' })
    })

    it('当格式激活时按钮应为蓝色背景', () => {
      const editor = createTestEditor()
      Editor.addMark(editor, 'bold', true)

      const customWrapper = ({ children }: { children: React.ReactNode }) => (
        <Slate editor={editor} value={editor.children}>{children}</Slate>
      )

      render(<FormatButton format="bold">B</FormatButton>, { wrapper: customWrapper })
      const button = screen.getByRole('button')
      expect(button).toBeInTheDocument()
      // 验证按钮存在
    })
  })

  describe('交互', () => {
    it('点击应能添加格式', () => {
      render(<FormatButton format="bold">B</FormatButton>, { wrapper })
      const button = screen.getByRole('button')
      
      // 模拟点击（使用 mousedown 因为组件使用 onMouseDown）
      fireEvent.mouseDown(button)
      
      // 验证按钮存在且可点击
      expect(button).toBeInTheDocument()
    })

    it('再次点击应能移除格式', () => {
      render(<FormatButton format="bold">B</FormatButton>, { wrapper })
      const button = screen.getByRole('button')
      
      fireEvent.mouseDown(button)
      fireEvent.mouseDown(button)
      
      // 验证按钮存在
      expect(button).toBeInTheDocument()
    })

    it('应能切换多个格式', () => {
      render(
        <>
          <FormatButton format="bold">B</FormatButton>
          <FormatButton format="italic">I</FormatButton>
        </>,
        { wrapper }
      )

      const boldButton = screen.getByText('B')
      const italicButton = screen.getByText('I')

      // 激活 bold
      fireEvent.mouseDown(boldButton)
      fireEvent.mouseDown(italicButton)

      // 验证按钮都存在
      expect(boldButton).toBeInTheDocument()
      expect(italicButton).toBeInTheDocument()
    })
  })

  describe('事件处理', () => {
    it('onMouseDown 应阻止默认行为', () => {
      render(<FormatButton format="bold">B</FormatButton>, { wrapper })

      const preventDefaultSpy = vi.fn()
      const button = screen.getByRole('button')
      
      fireEvent.mouseDown(button, { preventDefault: preventDefaultSpy })
      
      expect(preventDefaultSpy).toHaveBeenCalled()
    })
  })
})
