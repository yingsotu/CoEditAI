import { useMemo } from 'react'
import styled from 'styled-components'
import { CustomEditor } from '../../types/editor'

const StyledButton = styled.button<{ $disabled?: boolean }>`
  padding: 6px 12px;
  border: 1px solid #E5E7EB;
  background: ${props => props.$disabled ? '#F9FAFB' : 'white'};
  color: ${props => props.$disabled ? '#9CA3AF' : '#374151'};
  border-radius: 4px;
  cursor: ${props => props.$disabled ? 'not-allowed' : 'pointer'};
  font-size: 16px;
  transition: all 0.15s ease;

  &:hover {
    background: ${props => props.$disabled ? '#F9FAFB' : '#F9FAFB'};
    border-color: ${props => props.$disabled ? '#E5E7EB' : '#D1D5DB'};
  }

  &:active {
    transform: scale(0.97);
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
  }
`

type HistoryButtonProps = {
  editor: CustomEditor
  action: 'undo' | 'redo'
  children: React.ReactNode
  onEditorChange?: () => void
}

const HistoryButton = ({ editor, action, children, onEditorChange }: HistoryButtonProps) => {
  const isDisabled = useMemo(() => {
    return action === 'undo'
      ? editor.history.undos.length === 0
      : editor.history.redos.length === 0
  }, [editor, action, editor.history.undos.length, editor.history.redos.length])

  const handleClick = () => {
    if (isDisabled) return

    if (action === 'undo') {
      editor.undo()
    } else {
      editor.redo()
    }
    onEditorChange?.()
  }

  return (
    <StyledButton
      $disabled={isDisabled}
      onMouseDown={(e) => {
        e.preventDefault()
        handleClick()
      }}
    >
      {children}
    </StyledButton>
  )
}

export default HistoryButton
