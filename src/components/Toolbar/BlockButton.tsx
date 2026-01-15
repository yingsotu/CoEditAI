import styled from 'styled-components'
import { useSlate } from 'slate-react'
import { Editor, Transforms, Element as SlateElement } from 'slate'
import { CustomEditor, CustomElement } from '../../types'

const StyledButton = styled.button<{ $active?: boolean }>`
  padding: 6px 12px;
  border: 1px solid #E5E7EB;
  background: ${props => props.$active ? '#2563EB' : 'white'};
  color: ${props => props.$active ? 'white' : '#374151'};
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.15s ease;

  &:hover {
    background: ${props => props.$active ? '#1D4ED8' : '#F9FAFB'};
    border-color: ${props => props.$active ? '#1D4ED8' : '#D1D5DB'};
  }

  &:active {
    transform: scale(0.97);
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
  }
`

type BlockFormat = 'paragraph' | 'heading-one' | 'heading-two' | 'heading-three' | 'bulleted-list' | 'numbered-list'

const LIST_TYPES = ['bulleted-list', 'numbered-list']

type BlockButtonProps = {
  format: BlockFormat
  children: React.ReactNode
}

const BlockButton = ({ format, children }: BlockButtonProps) => {
  const editor = useSlate() as CustomEditor
  
  const { selection } = editor
  let isActive = false
  
  if (selection) {
    const [match] = Array.from(
      Editor.nodes(editor, {
        at: Editor.unhangRange(editor, selection),
        match: n =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          (n as CustomElement).type === format
      })
    )
    isActive = !!match
  }

  const handleClick = () => {
    const isList = LIST_TYPES.includes(format)

    Transforms.unwrapNodes(editor, {
      match: n =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        LIST_TYPES.includes((n as CustomElement).type),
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
  }

  return (
    <StyledButton
      $active={isActive}
      onMouseDown={(e) => {
        e.preventDefault()
        handleClick()
      }}
    >
      {children}
    </StyledButton>
  )
}

export default BlockButton
