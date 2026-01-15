import styled from 'styled-components'
import FormatButton from './FormatButton'
import BlockButton from './BlockButton'
import HistoryButton from './HistoryButton'
import AnnotationButton from './AnnotationButton'
import AIEditButton from './AIEditButton'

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
  onAddAnnotation?: (position: { x: number; y: number }) => void
}

const Toolbar = ({ onAddAnnotation }: ToolbarProps) => {
  return (
    <ToolbarWrapper>
      <FormatButton format="bold">B</FormatButton>
      <FormatButton format="italic">I</FormatButton>
      <FormatButton format="underline">U</FormatButton>

      <Divider />

      <BlockButton format="heading-one">H1</BlockButton>
      <BlockButton format="heading-two">H2</BlockButton>
      <BlockButton format="heading-three">H3</BlockButton>

      <Divider />

      <BlockButton format="bulleted-list">•</BlockButton>
      <BlockButton format="numbered-list">1.</BlockButton>

      <Divider />

      <AnnotationButton onAddAnnotation={onAddAnnotation} />
      
      <Divider />

      <AIEditButton />
      
      <Divider />
      
      <HistoryButton action="undo">↩</HistoryButton>
      <HistoryButton action="redo">↪</HistoryButton>
    </ToolbarWrapper>
  )
}

export default Toolbar
