import { useMemo, useState, useCallback } from 'react'
import { createEditor, BaseEditor, Descendant, Range, Editor, Transforms } from 'slate'
import { withReact, Slate, Editable, ReactEditor, useSlate } from 'slate-react'
import styled from 'styled-components'
import Element from '../Elements/Element'
import Leaf from '../Elements/Leaf'
import Toolbar from '../Toolbar/Toolbar'
import AnnotationModal from '../Modal/AnnotationModal'
import { CustomEditor, CustomText } from '../../types/editor'
import { addAnnotation, removeAnnotation, getAnnotation, updateAnnotation } from '../../utils/editorUtils'

const EditorWrapper = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
`

const StyledEditable = styled(Editable)`
  flex: 1;
  padding: 24px;
  outline: none;
  font-size: 16px;
  line-height: 1.6;
  color: #374151;
  background: white;
  overflow-y: auto;
`

type EditorProps = {
  editor: CustomEditor
  initialValue: Descendant[]
  onChange?: (value: Descendant[]) => void
  onSuggestionsGenerated?: (suggestions: any[]) => void
  onOpenAPIConfig?: () => void
  onEditorChange?: () => void
}

const EditorComponent = ({ editor, initialValue, onChange, onSuggestionsGenerated, onOpenAPIConfig, onEditorChange }: EditorProps) => {
  const renderElement = useMemo(
    () => (props: any) => <Element {...props} />,
    []
  )

  const renderLeaf = useMemo(
    () => (props: any) => <Leaf {...props} />,
    []
  )

  return (
    <EditorWrapper>
      <Slate editor={editor} initialValue={initialValue} onChange={onChange}>
        <EditorContent renderElement={renderElement} renderLeaf={renderLeaf} onSuggestionsGenerated={onSuggestionsGenerated} onOpenAPIConfig={onOpenAPIConfig} />
      </Slate>
    </EditorWrapper>
  )
}

const EditorContent = ({ renderElement, renderLeaf, onSuggestionsGenerated, onOpenAPIConfig }: { renderElement: any; renderLeaf: any; onSuggestionsGenerated?: (suggestions: any[]) => void; onOpenAPIConfig?: () => void }) => {
  const editor = useSlate()
  const [key, setKey] = useState(0)
  const [modalVisible, setModalVisible] = useState(false)
  const [modalPosition, setModalPosition] = useState({ x: 0, y: 0 })
  const [currentAnnotation, setCurrentAnnotation] = useState<{ id: string; content: string } | null>(null)
  const [isAddingNew, setIsAddingNew] = useState(false)

  const handleAddAnnotation = (position: { x: number; y: number }) => {
    const selection = editor.selection
    if (!selection || Range.isCollapsed(selection)) {
      return
    }

    setModalPosition(position)
    setCurrentAnnotation(null)
    setIsAddingNew(true)
    setModalVisible(true)
  }

  const handleAnnotationClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    const annotationSpan = target.closest('[data-annotation="true"]')

    if (annotationSpan) {
      e.stopPropagation()

      const rect = annotationSpan.getBoundingClientRect()
      setModalPosition({
        x: rect.left + rect.width / 2,
        y: rect.bottom + 10
      })

      // 获取批注 ID 和内容
      const annotationId = annotationSpan.getAttribute('data-annotation-id')
      const annotationContent = annotationSpan.getAttribute('data-annotation-content')

      if (annotationId && annotationContent) {
        setCurrentAnnotation({
          id: annotationId,
          content: annotationContent
        })
        setIsAddingNew(false)
        setModalVisible(true)
      }
    }
  }

  const handleSaveAnnotation = (content: string) => {
    if (isAddingNew) {
      addAnnotation(editor, content)
    } else if (currentAnnotation) {
      updateAnnotation(editor, currentAnnotation.id, content)
    }
    setKey(k => k + 1)
  }

  const handleDeleteAnnotation = () => {
    if (currentAnnotation) {
      removeAnnotation(editor, currentAnnotation.id)
    }
    setKey(k => k + 1)
  }

  const handleCloseModal = () => {
    setModalVisible(false)
    setCurrentAnnotation(null)
    setIsAddingNew(false)
  }

  // 处理编辑器变化，清除批注标记
  const handleChange = useCallback(() => {
    const { selection } = editor
    if (!selection) {
      setKey(k => k + 1)
      return
    }

    // 检查当前光标位置是否在批注内
    const marks = Editor.marks(editor) as CustomText
    if (marks?.annotation) {
      // 如果在批注内，检查是否在批注的末尾
      const { anchor } = selection
      const [node, path] = Editor.node(editor, anchor.path)
      const textNode = node as CustomText

      // 如果光标在文本节点的末尾，清除annotation标记
      if (Editor.isEnd(editor, anchor, path)) {
        const textLength = textNode.text?.length || 0
        if (anchor.offset >= textLength - 1) {
          Editor.removeMark(editor, 'annotation')
        }
      }
    }

    setKey(k => k + 1)
  }, [editor])

  // 处理按键，确保换行时清除批注标记
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      const marks = Editor.marks(editor) as CustomText
      if (marks?.annotation) {
        Editor.removeMark(editor, 'annotation')
      }
    }
  }, [editor])

  return (
    <>
      <Toolbar 
        key={key} 
        editor={editor} 
        onEditorChange={() => setKey(k => k + 1)} 
        onAddAnnotation={handleAddAnnotation} 
        onSuggestionsGenerated={onSuggestionsGenerated}
        onOpenAPIConfig={onOpenAPIConfig}
      />
      <StyledEditable
        renderElement={renderElement}
        renderLeaf={renderLeaf}
        placeholder="开始输入内容..."
        spellCheck
        autoFocus
        onSelect={() => setKey(k => k + 1)}
        onChange={handleChange}
        onMouseDown={handleAnnotationClick}
        onKeyDown={handleKeyDown}
      />
      <AnnotationModal
        visible={modalVisible}
        position={modalPosition}
        annotation={currentAnnotation}
        onSave={handleSaveAnnotation}
        onDelete={handleDeleteAnnotation}
        onClose={handleCloseModal}
      />
    </>
  )
}

export default EditorComponent
