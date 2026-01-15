import { Editor, Transforms, Range, Element as SlateElement, Text } from 'slate'
import { CustomEditor, CustomElement } from '../types/editor'

export const isMarkActive = (editor: CustomEditor, format: string): boolean => {
  const marks = Editor.marks(editor)
  return marks ? marks[format as keyof typeof marks] === true : false
}

export const isBlockActive = (
  editor: CustomEditor,
  format: string,
  blockType: string = 'type'
): boolean => {
  const { selection } = editor
  if (!selection) return false

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: n =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        (n as CustomElement)[blockType as keyof CustomElement] === format
    })
  )

  return !!match
}

export const toggleMark = (editor: CustomEditor, format: string): void => {
  const isActive = isMarkActive(editor, format)

  if (isActive) {
    Editor.removeMark(editor, format)
  } else {
    Editor.addMark(editor, format, true)
  }
}

export const toggleBlock = (editor: CustomEditor, format: string): void => {
  const isActive = isBlockActive(editor, format)
  const isList = LIST_TYPES.includes(format)

  Transforms.unwrapNodes(editor, {
    match: n =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes((n as CustomElement).type),
    split: true
  })

  const newProperties: Partial<CustomElement> = {
    type: isActive ? 'paragraph' : isList ? 'list-item' : (format as any)
  }

  Transforms.setNodes<CustomElement>(editor, newProperties)

  if (!isActive && isList) {
    const block: CustomElement = { type: format as any, children: [] }
    Transforms.wrapNodes(editor, block)
  }
}

const LIST_TYPES = ['bulleted-list', 'numbered-list']

export const addAnnotation = (editor: CustomEditor, content: string): void => {
  Editor.addMark(editor, 'annotation', {
    id: `annotation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    content
  })
}

export const removeAnnotation = (editor: CustomEditor, annotationId?: string): void => {
  if (annotationId) {
    // 如果提供了 annotationId，移除所有具有该ID的批注
    const textNodes = Array.from(
      Editor.nodes(editor, {
        at: [],
        match: n => !Editor.isEditor(n) && 'text' in n && 'annotation' in n
      })
    )

    for (const [node, path] of textNodes) {
      const textNode = node as any
      if (textNode.annotation && textNode.annotation.id === annotationId) {
        Transforms.setNodes(
          editor,
          { annotation: undefined },
          { at: path }
        )
      }
    }
  } else {
    // 否则只移除当前选区的批注标记
    Editor.removeMark(editor, 'annotation')
  }
}

export const updateAnnotation = (editor: CustomEditor, annotationId: string, newContent: string): void => {
  const textNodes = Array.from(
    Editor.nodes(editor, {
      at: [],
      match: n => !Editor.isEditor(n) && 'text' in n && 'annotation' in n
    })
  )

  for (const [node, path] of textNodes) {
    const textNode = node as any
    if (textNode.annotation && textNode.annotation.id === annotationId) {
      Transforms.setNodes(
        editor,
        { annotation: { id: annotationId, content: newContent } },
        { at: path }
      )
    }
  }
}

export const isInAnnotation = (editor: CustomEditor): boolean => {
  const marks = Editor.marks(editor)
  return marks ? !!marks.annotation : false
}

export const getAnnotation = (editor: CustomEditor): { id: string; content: string } | null => {
  const marks = Editor.marks(editor)
  return marks?.annotation || null
}
