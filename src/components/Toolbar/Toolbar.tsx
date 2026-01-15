import styled from 'styled-components'
import { CustomEditor } from '../../types/editor'
import FormatButton from './FormatButton'
import BlockButton from './BlockButton'
import HistoryButton from './HistoryButton'
import AnnotationButton from './AnnotationButton'
import AIEditButton from './AIEditButton'
import { Suggestion } from '../../types/annotation'

const ToolbarWrapper = styled.div`
  display: flex;
  gap: 2px;
  padding: 12px 16px;
  background: white;
  border-bottom: 1px solid #E5E7EB;
  align-items: center;
  flex-wrap: wrap;
`

const Divider = styled.div`
  width: 1px;
  height: 20px;
  background: #E5E7EB;
  margin: 0 8px;
`

type ToolbarProps = {
  editor: CustomEditor
  onEditorChange?: () => void
  onAddAnnotation?: (position: { x: number; y: number }) => void
  onSuggestionsGenerated?: (suggestions: Suggestion[]) => void
  onOpenAPIConfig?: () => void
}

const Toolbar = ({ 
  editor, 
  onEditorChange, 
  onAddAnnotation, 
  onSuggestionsGenerated,
  onOpenAPIConfig
}: ToolbarProps) => {
  return (
    <ToolbarWrapper>
      <FormatButton editor={editor} format="bold" onEditorChange={onEditorChange}>B</FormatButton>
      <FormatButton editor={editor} format="italic" onEditorChange={onEditorChange}>I</FormatButton>
      <FormatButton editor={editor} format="underline" onEditorChange={onEditorChange}>U</FormatButton>

      <Divider />

      <BlockButton editor={editor} format="heading-one" onEditorChange={onEditorChange}>H1</BlockButton>
      <BlockButton editor={editor} format="heading-two" onEditorChange={onEditorChange}>H2</BlockButton>
      <BlockButton editor={editor} format="heading-three" onEditorChange={onEditorChange}>H3</BlockButton>

      <Divider />

      <BlockButton editor={editor} format="bulleted-list" onEditorChange={onEditorChange}>•</BlockButton>
      <BlockButton editor={editor} format="numbered-list" onEditorChange={onEditorChange}>1.</BlockButton>

      <Divider />

      <AnnotationButton editor={editor} onAddAnnotation={onAddAnnotation || (() => {})} onEditorChange={onEditorChange} />
      
      <Divider />

      <AIEditButton 
        editor={editor} 
        onEditorChange={onEditorChange} 
        onSuggestionsGenerated={onSuggestionsGenerated}
        onOpenAPIConfig={onOpenAPIConfig}
      />
      
      <Divider />
      
      <HistoryButton editor={editor} action="undo" onEditorChange={onEditorChange}>↩</HistoryButton>
      <HistoryButton editor={editor} action="redo" onEditorChange={onEditorChange}>↪</HistoryButton>
    </ToolbarWrapper>
  )
}

export default Toolbar
