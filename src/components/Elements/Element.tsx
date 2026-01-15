import { RenderElementProps } from 'slate-react'
import styled from 'styled-components'
import { CustomElement } from '../../types'

const StyledHeading1 = styled.h1`
  font-size: 2em;
  font-weight: 600;
  margin: 1em 0 0.5em;
  line-height: 1.3;
  color: #111827;
`

const StyledHeading2 = styled.h2`
  font-size: 1.5em;
  font-weight: 600;
  margin: 0.8em 0 0.4em;
  line-height: 1.4;
  color: #111827;
`

const StyledHeading3 = styled.h3`
  font-size: 1.25em;
  font-weight: 600;
  margin: 0.6em 0 0.3em;
  line-height: 1.5;
  color: #111827;
`

const StyledParagraph = styled.p`
  margin: 0.5em 0;
  line-height: 1.7;
`

const StyledBulletedList = styled.ul`
  margin: 0.5em 0;
  padding-left: 1.5em;
`

const StyledNumberedList = styled.ol`
  margin: 0.5em 0;
  padding-left: 1.5em;
`

const StyledListItem = styled.li`
  line-height: 1.7;
`

interface ElementProps extends RenderElementProps {
  element: CustomElement
}

const Element = ({ attributes, children, element }: ElementProps) => {
  switch (element.type) {
    case 'heading-one':
      return <StyledHeading1 {...attributes}>{children}</StyledHeading1>
    case 'heading-two':
      return <StyledHeading2 {...attributes}>{children}</StyledHeading2>
    case 'heading-three':
      return <StyledHeading3 {...attributes}>{children}</StyledHeading3>
    case 'bulleted-list':
      return <StyledBulletedList {...attributes}>{children}</StyledBulletedList>
    case 'numbered-list':
      return <StyledNumberedList {...attributes}>{children}</StyledNumberedList>
    case 'list-item':
      return <StyledListItem {...attributes}>{children}</StyledListItem>
    case 'paragraph':
    default:
      return <StyledParagraph {...attributes}>{children}</StyledParagraph>
  }
}

export default Element
