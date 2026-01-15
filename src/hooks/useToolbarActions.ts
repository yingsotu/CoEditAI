import { useCallback } from 'react'
import { useSlate } from 'slate-react'
import { Editor, Transforms, Element as SlateElement } from 'slate'
import { CustomEditor, CustomElement, MarkFormat, BlockFormat } from '../types'

const LIST_TYPES: BlockFormat[] = ['bulleted-list', 'numbered-list']

export const useToolbarActions = () => {
  const editor = useSlate() as CustomEditor

  const isMarkActive = useCallback(
    (format: MarkFormat): boolean => {
      const marks = Editor.marks(editor)
      return marks ? marks[format] === true : false
    },
    [editor]
  )

  const toggleMark = useCallback(
    (format: MarkFormat): void => {
      const isActive = isMarkActive(format)
      if (isActive) {
        Editor.removeMark(editor, format)
      } else {
        Editor.addMark(editor, format, true)
      }
    },
    [editor, isMarkActive]
  )

  const isBlockActive = useCallback(
    (format: BlockFormat): boolean => {
      const { selection } = editor
      if (!selection) return false

      const [match] = Array.from(
        Editor.nodes(editor, {
          at: Editor.unhangRange(editor, selection),
          match: n =>
            !Editor.isEditor(n) &&
            SlateElement.isElement(n) &&
            (n as CustomElement).type === format
        })
      )

      return !!match
    },
    [editor]
  )

  const toggleBlock = useCallback(
    (format: BlockFormat): void => {
      const isActive = isBlockActive(format)
      const isList = LIST_TYPES.includes(format)

      Transforms.unwrapNodes(editor, {
        match: n =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          LIST_TYPES.includes((n as CustomElement).type as BlockFormat),
        split: true
      })

      const newProperties: Partial<CustomElement> = {
        type: isActive ? 'paragraph' : isList ? 'list-item' : format
      }

      Transforms.setNodes<CustomElement>(editor, newProperties)

      if (!isActive && isList) {
        const block: CustomElement = { type: format, children: [] } as CustomElement
        Transforms.wrapNodes(editor, block)
      }
    },
    [editor, isBlockActive]
  )

  const canUndo = editor.history.undos.length > 0
  const canRedo = editor.history.redos.length > 0

  const undo = useCallback(() => {
    if (canUndo) {
      editor.undo()
    }
  }, [editor, canUndo])

  const redo = useCallback(() => {
    if (canRedo) {
      editor.redo()
    }
  }, [editor, canRedo])

  return {
    isMarkActive,
    toggleMark,
    isBlockActive,
    toggleBlock,
    canUndo,
    canRedo,
    undo,
    redo
  }
}
