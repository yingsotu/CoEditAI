import { useMemo } from 'react'
import styled from 'styled-components'
import { CustomEditor } from '../../types/editor'
import { isMarkActive, toggleMark } from '../../utils/editorUtils'

const StyledButton = styled.button<{ $active?: boolean }>`
  padding: 6px 12px;
  border: 1px solid #E5E7EB;
  background: ${props => props.$active ? '#2563EB' : 'white'};
  color: ${props => props.$active ? 'white' : '#374151'};
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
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

type FormatButtonProps = {
  editor: CustomEditor
  format: string
  children: React.ReactNode
  onEditorChange?: () => void
}

const FormatButton = ({ editor, format, children, onEditorChange }: FormatButtonProps) => {
  const isActive = useMemo(() => isMarkActive(editor, format), [editor, format])

  const handleClick = () => {
    toggleMark(editor, format)
    onEditorChange?.()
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

export default FormatButton
