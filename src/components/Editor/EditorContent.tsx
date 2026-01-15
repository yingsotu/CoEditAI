import { useMemo, useCallback } from 'react'
import { Editor } from 'slate'
import { Editable, useSlate, RenderElementProps, RenderLeafProps } from 'slate-react'
import styled from 'styled-components'
import Element from '../Elements/Element'
import Leaf from '../Elements/Leaf'
import Toolbar from '../Toolbar/Toolbar'
import AnnotationModal from '../Modal/AnnotationModal'
import { useUIContext } from '../../contexts'
import { useAnnotation } from '../../hooks'
import { CustomEditor, CustomText } from '../../types'
import { addAnnotation, removeAnnotation, updateAnnotation } from '../../utils/editorUtils'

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

const EditorContent = () => {
  const editor = useSlate() as CustomEditor
  const { 
    annotationModalVisible,
    annotationModalPosition,
    currentAnnotation,
    isAddingNewAnnotation,
    openAnnotationModal,
    closeAnnotationModal,
    setIsModified
  } = useUIContext()
  const { handleAnnotationClick } = useAnnotation()

  const renderElement = useCallback(
    (props: RenderElementProps) => <Element {...props} />,
    []
  )

  const renderLeaf = useCallback(
    (props: RenderLeafProps) => <Leaf {...props} />,
    []
  )

  const handleAddAnnotation = useCallback((position: { x: number; y: number }) => {
    openAnnotationModal(position)
  }, [openAnnotationModal])

  const handleSaveAnnotation = useCallback((content: string) => {
    if (isAddingNewAnnotation) {
      addAnnotation(editor, content)
    } else if (currentAnnotation) {
      updateAnnotation(editor, currentAnnotation.id, content)
    }
    closeAnnotationModal()
    setIsModified(true)
  }, [editor, isAddingNewAnnotation, currentAnnotation, closeAnnotationModal, setIsModified])

  const handleDeleteAnnotation = useCallback(() => {
    if (currentAnnotation) {
      removeAnnotation(editor, currentAnnotation.id)
    }
    closeAnnotationModal()
    setIsModified(true)
  }, [editor, currentAnnotation, closeAnnotationModal, setIsModified])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      const marks = Editor.marks(editor) as CustomText | null
      if (marks?.annotation) {
        Editor.removeMark(editor, 'annotation')
      }
    }
  }, [editor])

  return (
    <EditorWrapper>
      <Toolbar onAddAnnotation={handleAddAnnotation} />
      <StyledEditable
        renderElement={renderElement}
        renderLeaf={renderLeaf}
        placeholder="开始输入内容..."
        spellCheck
        autoFocus
        onMouseDown={handleAnnotationClick}
        onKeyDown={handleKeyDown}
      />
      <AnnotationModal
        visible={annotationModalVisible}
        position={annotationModalPosition}
        annotation={currentAnnotation}
        onSave={handleSaveAnnotation}
        onDelete={handleDeleteAnnotation}
        onClose={closeAnnotationModal}
      />
    </EditorWrapper>
  )
}

export default EditorContent
