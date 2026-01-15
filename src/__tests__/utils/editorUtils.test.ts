import { describe, it, expect, beforeEach } from 'vitest'
import { Editor, Transforms } from 'slate'
import { 
  isMarkActive, 
  toggleMark, 
  isBlockActive, 
  toggleBlock,
  addAnnotation,
  removeAnnotation,
  updateAnnotation,
  isInAnnotation,
  getAnnotation
} from '../../utils/editorUtils'
import { createMockEditor, createMockEditorWithText } from '../mocks/slateMock'

describe('editorUtils', () => {
  describe('isMarkActive', () => {
    it('当没有激活的标记时应返回 false', () => {
      const editor = createMockEditor()
      expect(isMarkActive(editor, 'bold')).toBe(false)
    })

    it('当标记激活时应返回 true', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      Editor.addMark(editor, 'bold', true)
      expect(isMarkActive(editor, 'bold')).toBe(true)
    })

    it('当其他标记激活时应返回 false', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      Editor.addMark(editor, 'italic', true)
      expect(isMarkActive(editor, 'bold')).toBe(false)
    })
  })

  describe('toggleMark', () => {
    it('当标记未激活时应添加标记', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      toggleMark(editor, 'bold')
      expect(isMarkActive(editor, 'bold')).toBe(true)
    })

    it('当标记已激活时应移除标记', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      Editor.addMark(editor, 'bold', true)
      toggleMark(editor, 'bold')
      expect(isMarkActive(editor, 'bold')).toBe(false)
    })

    it('应能切换多个标记', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      toggleMark(editor, 'bold')
      toggleMark(editor, 'italic')
      expect(isMarkActive(editor, 'bold')).toBe(true)
      expect(isMarkActive(editor, 'italic')).toBe(true)
      
      toggleMark(editor, 'bold')
      expect(isMarkActive(editor, 'bold')).toBe(false)
      expect(isMarkActive(editor, 'italic')).toBe(true)
    })
  })

  describe('isBlockActive', () => {
    it('当没有选择时应返回 false', () => {
      const editor = createMockEditor()
      expect(isBlockActive(editor, 'heading-one')).toBe(false)
    })

    it('当块类型匹配时应返回 true', () => {
      const editor = createMockEditor()
      // 设置选择
      Transforms.select(editor, { anchor: { path: [0, 0], offset: 0 }, focus: { path: [0, 0], offset: 0 } })
      Transforms.setNodes(editor, { type: 'heading-one' })
      expect(isBlockActive(editor, 'heading-one')).toBe(true)
    })

    it('当块类型不匹配时应返回 false', () => {
      const editor = createMockEditor()
      Transforms.select(editor, { anchor: { path: [0, 0], offset: 0 }, focus: { path: [0, 0], offset: 0 } })
      Transforms.setNodes(editor, { type: 'heading-one' })
      expect(isBlockActive(editor, 'heading-two')).toBe(false)
    })
  })

  describe('toggleBlock', () => {
    it('应能切换为标题块', () => {
      const editor = createMockEditorWithText('Test text')
      Transforms.select(editor, { anchor: { path: [0, 0], offset: 0 }, focus: { path: [0, 0], offset: 0 } })
      toggleBlock(editor, 'heading-one')
      expect(isBlockActive(editor, 'heading-one')).toBe(true)
    })

    it('应能从标题块切换回段落', () => {
      const editor = createMockEditorWithText('Test text')
      Transforms.select(editor, { anchor: { path: [0, 0], offset: 0 }, focus: { path: [0, 0], offset: 0 } })
      Transforms.setNodes(editor, { type: 'heading-one' })
      toggleBlock(editor, 'paragraph')
      expect(isBlockActive(editor, 'paragraph')).toBe(true)
    })

    it('应能切换为无序列表', () => {
      const editor = createMockEditorWithText('Test text')
      Transforms.select(editor, { anchor: { path: [0, 0], offset: 0 }, focus: { path: [0, 0], offset: 0 } })
      toggleBlock(editor, 'bulleted-list')
      expect(isBlockActive(editor, 'bulleted-list')).toBe(true)
    })

    it('应能切换为有序列表', () => {
      const editor = createMockEditorWithText('Test text')
      Transforms.select(editor, { anchor: { path: [0, 0], offset: 0 }, focus: { path: [0, 0], offset: 0 } })
      toggleBlock(editor, 'numbered-list')
      expect(isBlockActive(editor, 'numbered-list')).toBe(true)
    })

    it('应能在列表类型之间切换', () => {
      const editor = createMockEditorWithText('Test text')
      Transforms.select(editor, { anchor: { path: [0, 0], offset: 0 }, focus: { path: [0, 0], offset: 0 } })
      toggleBlock(editor, 'bulleted-list')
      toggleBlock(editor, 'numbered-list')
      expect(isBlockActive(editor, 'numbered-list')).toBe(true)
    })
  })

  describe('addAnnotation', () => {
    it('应能添加注释标记', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      const content = 'This is a test annotation'
      addAnnotation(editor, content)
      
      const marks = Editor.marks(editor)
      expect(marks?.annotation).toBeDefined()
      expect(marks?.annotation.content).toBe(content)
    })

    it('注释应包含唯一 ID', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      addAnnotation(editor, 'Test')
      
      const marks = Editor.marks(editor)
      expect(marks?.annotation?.id).toBeDefined()
      expect(marks?.annotation?.id).toMatch(/^annotation-\d+-[a-z0-9]+$/)
    })
  })

  describe('removeAnnotation', () => {
    it('应能移除所有注释标记', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      addAnnotation(editor, 'Test annotation')
      removeAnnotation(editor)
      
      const marks = Editor.marks(editor)
      expect(marks?.annotation).toBeUndefined()
    })

    it('应能移除指定 ID 的注释', () => {
      const editor = createMockEditorWithText('Test text')
      // 模拟添加注释到特定节点
      Transforms.setNodes(editor, {
        annotation: { id: 'test-id-123', content: 'Test annotation' }
      }, { at: [0, 0] })
      
      removeAnnotation(editor, 'test-id-123')
      
      const node = editor.children[0] as any
      expect(node.children[0].annotation).toBeUndefined()
    })

    it('不匹配的注释 ID 不应被移除', () => {
      const editor = createMockEditorWithText('Test text')
      const annotationId = 'test-id-123'
      Transforms.setNodes(editor, {
        annotation: { id: annotationId, content: 'Test annotation' }
      }, { at: [0, 0] })
      
      removeAnnotation(editor, 'different-id')
      
      const node = editor.children[0] as any
      expect(node.children[0].annotation).toBeDefined()
      expect(node.children[0].annotation.id).toBe(annotationId)
    })
  })

  describe('updateAnnotation', () => {
    it('应能更新注释内容', () => {
      const editor = createMockEditorWithText('Test text')
      const annotationId = 'test-id-123'
      Transforms.setNodes(editor, {
        annotation: { id: annotationId, content: 'Original content' }
      }, { at: [0, 0] })
      
      updateAnnotation(editor, annotationId, 'Updated content')
      
      const node = editor.children[0] as any
      expect(node.children[0].annotation.content).toBe('Updated content')
    })

    it('更新时应保持注释 ID 不变', () => {
      const editor = createMockEditorWithText('Test text')
      const annotationId = 'test-id-123'
      Transforms.setNodes(editor, {
        annotation: { id: annotationId, content: 'Original' }
      }, { at: [0, 0] })
      
      updateAnnotation(editor, annotationId, 'Updated')
      
      const node = editor.children[0] as any
      expect(node.children[0].annotation.id).toBe(annotationId)
    })
  })

  describe('isInAnnotation', () => {
    it('当没有注释标记时应返回 false', () => {
      const editor = createMockEditor()
      expect(isInAnnotation(editor)).toBe(false)
    })

    it('当有注释标记时应返回 true', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      addAnnotation(editor, 'Test')
      expect(isInAnnotation(editor)).toBe(true)
    })
  })

  describe('getAnnotation', () => {
    it('当没有注释标记时应返回 null', () => {
      const editor = createMockEditor()
      expect(getAnnotation(editor)).toBeNull()
    })

    it('当有注释标记时应返回注释对象', () => {
      const editor = createMockEditor()
      editor.selection = {
        anchor: { path: [0, 0], offset: 0 },
        focus: { path: [0, 0], offset: 0 }
      }
      const content = 'Test annotation'
      addAnnotation(editor, content)
      
      const annotation = getAnnotation(editor)
      expect(annotation).toBeDefined()
      expect(annotation?.content).toBe(content)
    })
  })
})
