import { RenderLeafProps } from 'slate-react'
import styled from 'styled-components'

const StyledLeaf = styled.span<{ $bold?: boolean; $italic?: boolean; $underline?: boolean }>`
  font-weight: ${props => props.$bold ? 'bold' : 'normal'};
  font-style: ${props => props.$italic ? 'italic' : 'normal'};
  text-decoration: ${props => props.$underline ? 'underline' : 'none'};
`

const Leaf = ({ attributes, children, leaf }: RenderLeafProps) => {
  return (
    <StyledLeaf
      {...attributes}
      $bold={leaf.bold}
      $italic={leaf.italic}
      $underline={leaf.underline}
    >
      {children}
    </StyledLeaf>
  )
}

export default Leaf
