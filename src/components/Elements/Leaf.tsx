import { RenderLeafProps } from 'slate-react'
import styled from 'styled-components'
import { CustomText } from '../../types'

const StyledLeaf = styled.span<{ 
  $bold?: boolean
  $italic?: boolean
  $underline?: boolean
  $annotation?: boolean 
}>`
  font-weight: ${props => props.$bold ? 'bold' : 'normal'};
  font-style: ${props => props.$italic ? 'italic' : 'normal'};
  text-decoration: ${props => props.$underline ? 'underline' : 'none'};
  border: ${props => props.$annotation ? '1px dashed #F59E0B' : 'none'};
  background: ${props => props.$annotation ? '#FEF3C7' : 'transparent'};
  cursor: ${props => props.$annotation ? 'pointer' : 'text'};
  padding: ${props => props.$annotation ? '2px 4px' : '0'};
  border-radius: ${props => props.$annotation ? '4px' : '0'};
  transition: background 0.15s;
  
  ${props => props.$annotation && `
    &:hover {
      background: #FDE68A;
    }
  `}
`

interface LeafProps extends RenderLeafProps {
  leaf: CustomText
}

const Leaf = ({ attributes, children, leaf }: LeafProps) => {
  const hasAnnotation = !!leaf.annotation
  const annotationData = leaf.annotation

  return (
    <StyledLeaf
      {...attributes}
      $bold={leaf.bold}
      $italic={leaf.italic}
      $underline={leaf.underline}
      $annotation={hasAnnotation}
      data-annotation={hasAnnotation ? 'true' : undefined}
      data-annotation-id={annotationData?.id}
      data-annotation-content={annotationData?.content}
    >
      {children}
    </StyledLeaf>
  )
}

export default Leaf
