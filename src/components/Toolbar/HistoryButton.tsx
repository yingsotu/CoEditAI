import styled from 'styled-components'
import { useSlate } from 'slate-react'
import { CustomEditor } from '../../types'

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
  action: 'undo' | 'redo'
  children: React.ReactNode
}

const HistoryButton = ({ action, children }: HistoryButtonProps) => {
  const editor = useSlate() as CustomEditor
  
  const isDisabled = action === 'undo'
    ? editor.history.undos.length === 0
    : editor.history.redos.length === 0

  const handleClick = () => {
    if (isDisabled) return

    if (action === 'undo') {
      editor.undo()
    } else {
      editor.redo()
    }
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
