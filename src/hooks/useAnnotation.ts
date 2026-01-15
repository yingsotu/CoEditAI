import { useCallback } from 'react'
import { useSlate } from 'slate-react'
import { Editor, Transforms, Range } from 'slate'
import { CustomEditor, CustomText } from '../types'
import { useUIContext } from '../contexts/UIContext'

export const useAnnotation = () => {
  const editor = useSlate() as CustomEditor
  const { openAnnotationModal } = useUIContext()

  const addAnnotation = useCallback(
    (content: string): void => {
      Editor.addMark(editor, 'annotation', {
        id: `annotation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        content
      })
    },
    [editor]
  )

  const removeAnnotation = useCallback(
    (annotationId?: string): void => {
      if (annotationId) {
        const textNodes = Array.from(
          Editor.nodes(editor, {
            at: [],
            match: n => !Editor.isEditor(n) && 'text' in n && 'annotation' in n
          })
        )

        for (const [node, path] of textNodes) {
          const textNode = node as CustomText
          if (textNode.annotation && textNode.annotation.id === annotationId) {
            Transforms.setNodes(
              editor,
              { annotation: undefined },
              { at: path }
            )
          }
        }
      } else {
        Editor.removeMark(editor, 'annotation')
      }
    },
    [editor]
  )

  const updateAnnotation = useCallback(
    (annotationId: string, newContent: string): void => {
      const textNodes = Array.from(
        Editor.nodes(editor, {
          at: [],
          match: n => !Editor.isEditor(n) && 'text' in n && 'annotation' in n
        })
      )

      for (const [node, path] of textNodes) {
        const textNode = node as CustomText
        if (textNode.annotation && textNode.annotation.id === annotationId) {
          Transforms.setNodes(
            editor,
            { annotation: { id: annotationId, content: newContent } },
            { at: path }
          )
        }
      }
    },
    [editor]
  )

  const hasSelection = useCallback((): boolean => {
    return !!editor.selection && !Range.isCollapsed(editor.selection)
  }, [editor])

  const isInAnnotation = useCallback((): boolean => {
    const marks = Editor.marks(editor)
    return marks ? !!marks.annotation : false
  }, [editor])

  const getAnnotation = useCallback((): { id: string; content: string } | null => {
    const marks = Editor.marks(editor)
    return marks?.annotation || null
  }, [editor])

  const handleAddAnnotationClick = useCallback(() => {
    if (!hasSelection()) return

    const domSelection = window.getSelection()
    if (!domSelection || domSelection.rangeCount === 0) return

    const range = domSelection.getRangeAt(0)
    const rect = range.getBoundingClientRect()
    const position = {
      x: rect.left + rect.width / 2,
      y: rect.bottom + 10
    }

    openAnnotationModal(position)
  }, [hasSelection, openAnnotationModal])

  const handleAnnotationClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    const annotationSpan = target.closest('[data-annotation="true"]')

    if (annotationSpan) {
      e.stopPropagation()

      const rect = annotationSpan.getBoundingClientRect()
      const position = {
        x: rect.left + rect.width / 2,
        y: rect.bottom + 10
      }

      const annotationId = annotationSpan.getAttribute('data-annotation-id')
      const annotationContent = annotationSpan.getAttribute('data-annotation-content')

      if (annotationId && annotationContent) {
        openAnnotationModal(position, { id: annotationId, content: annotationContent })
      }
    }
  }, [openAnnotationModal])

  return {
    addAnnotation,
    removeAnnotation,
    updateAnnotation,
    hasSelection,
    isInAnnotation,
    getAnnotation,
    handleAddAnnotationClick,
    handleAnnotationClick
  }
}
