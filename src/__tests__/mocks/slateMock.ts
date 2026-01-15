import { createEditor, Descendant, Transforms } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import { CustomEditor } from '../../types'

/**
 * 创建模拟的 Slate Editor 实例
 * @param content - 可选的编辑器初始内容
 * @returns 配置好的 CustomEditor 实例
 */
export const createMockEditor = (content?: Descendant[]): CustomEditor => {
  const editor = withHistory(withReact(createEditor())) as CustomEditor
  
  // 设置初始内容
  editor.children = content || [{ type: 'paragraph', children: [{ text: '' }] }]
  
  return editor
}

/**
 * 创建包含指定文本的编辑器实例
 * @param text - 初始文本内容
 * @returns 配置好的 CustomEditor 实例
 */
export const createMockEditorWithText = (text: string): CustomEditor => {
  const editor = createMockEditor()
  editor.children = [
    {
      type: 'paragraph',
      children: [{ text }]
    }
  ]
  return editor
}

/**
 * 创建带有格式的编辑器实例
 * @param text - 文本内容
 * @param marks - 文本标记（如 bold, italic）
 * @returns 配置好的 CustomEditor 实例
 */
export const createMockEditorWithMarks = (
  text: string,
  marks: { [key: string]: boolean }
): CustomEditor => {
  const editor = createMockEditor()
  editor.children = [
    {
      type: 'paragraph',
      children: [{ text, ...marks }]
    }
  ]
  return editor
}

/**
 * 创建包含特定块类型的编辑器实例
 * @param type - 块类型（如 heading-one, bulleted-list 等）
 * @param content - 块内容
 * @returns 配置好的 CustomEditor 实例
 */
export const createMockEditorWithBlock = (
  type: string,
  content: string = ''
): CustomEditor => {
  const editor = createMockEditor()
  editor.children = [
    {
      type,
      children: [{ text: content }]
    }
  ]
  return editor
}
