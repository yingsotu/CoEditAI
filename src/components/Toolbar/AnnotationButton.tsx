import styled from 'styled-components'
import { Range } from 'slate'
import { useSlate } from 'slate-react'
import { CustomEditor } from '../../types'

const StyledButton = styled.button<{ $disabled?: boolean }>`
  padding: 6px 12px;
  border: 1px solid #E5E7EB;
  background: white;
  color: ${props => props.$disabled ? '#9CA3AF' : '#374151'};
  border-radius: 4px;
  cursor: ${props => props.$disabled ? 'not-allowed' : 'pointer'};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  gap: 4px;

  ${props => !props.$disabled && `
    &:hover {
      background: #F9FAFB;
      border-color: #D1D5DB;
    }

    &:active {
      transform: scale(0.97);
    }

    &:focus {
      outline: none;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
    }
  `}
`

type AnnotationButtonProps = {
  onAddAnnotation?: (position: { x: number; y: number }) => void
}

const AnnotationButton = ({ onAddAnnotation }: AnnotationButtonProps) => {
  const editor = useSlate() as CustomEditor
  
  const hasSelection = editor.selection && !Range.isCollapsed(editor.selection)
  const isDisabled = !hasSelection

  const handleClick = () => {
    if (isDisabled || !onAddAnnotation) return

    const domSelection = window.getSelection()
    if (!domSelection || domSelection.rangeCount === 0) return

    const range = domSelection.getRangeAt(0)
    const rect = range.getBoundingClientRect()
    const position = {
      x: rect.left + rect.width / 2,
      y: rect.bottom + 10
    }

    onAddAnnotation(position)
  }

  return (
    <StyledButton
      $disabled={isDisabled}
      onMouseDown={(e) => {
        e.preventDefault()
        handleClick()
      }}
      disabled={isDisabled}
    >
      💬 批注
    </StyledButton>
  )
}

export default AnnotationButton
