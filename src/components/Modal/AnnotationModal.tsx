import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import styled from 'styled-components'

const ModalOverlay = styled.div<{ $visible: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: ${props => props.$visible ? 'block' : 'none'};
  z-index: 1000;
`

const ModalWrapper = styled.div<{ $visible: boolean; $top: number; $left: number }>`
  position: fixed;
  top: ${props => props.$top}px;
  left: ${props => props.$left}px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 16px;
  min-width: 300px;
  display: ${props => props.$visible ? 'block' : 'none'};
  z-index: 1001;
  animation: slideIn 0.15s ease-out;
  transform: translateX(-50%);
  
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }
`

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`

const ModalTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin: 0;
`

const CloseButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  color: #6B7280;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    color: #374151;
  }
`

const TextArea = styled.textarea`
  width: 100%;
  min-height: 80px;
  padding: 10px;
  border: 1px solid #E5E7EB;
  border-radius: 6px;
  font-size: 14px;
  color: #374151;
  resize: vertical;
  outline: none;
  
  &:focus {
    border-color: #2563EB;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
  }
  
  &::placeholder {
    color: #9CA3AF;
  }
`

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
`

const Button = styled.button<{ $variant: 'primary' | 'danger' | 'secondary' }>`
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  
  ${props => props.$variant === 'primary' && `
    background: #2563EB;
    color: white;
    
    &:hover {
      background: #1D4ED8;
    }
  `}
  
  ${props => props.$variant === 'danger' && `
    background: #EF4444;
    color: white;
    
    &:hover {
      background: #DC2626;
    }
  `}
  
  ${props => props.$variant === 'secondary' && `
    background: #F3F4F6;
    color: #374151;
    
    &:hover {
      background: #E5E7EB;
    }
  `}
`

type AnnotationModalProps = {
  visible: boolean
  position: { x: number; y: number }
  annotation: { id: string; content: string } | null
  onSave: (content: string) => void
  onDelete: () => void
  onClose: () => void
}

const AnnotationModal = ({ visible, position, annotation, onSave, onDelete, onClose }: AnnotationModalProps) => {
  const [content, setContent] = useState(annotation?.content || '')
  const [adjustedPosition, setAdjustedPosition] = useState({ x: position.x, y: position.y })
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setContent(annotation?.content || '')
  }, [annotation])

  // 计算最佳弹窗位置，确保不超出屏幕
  useEffect(() => {
    if (!visible) return

    const MODAL_WIDTH = 350 // 弹窗预估宽度（min-width 300px + padding）
    const MODAL_HEIGHT = 250 // 弹窗预估高度
    const MARGIN = 16 // 屏幕边距

    // 获取窗口尺寸
    const windowWidth = window.innerWidth
    const windowHeight = window.innerHeight

    let adjustedX = position.x
    let adjustedY = position.y

    // 检查右边界
    if (adjustedX + MODAL_WIDTH / 2 > windowWidth - MARGIN) {
      adjustedX = windowWidth - MARGIN - MODAL_WIDTH / 2
    }

    // 检查左边界
    if (adjustedX - MODAL_WIDTH / 2 < MARGIN) {
      adjustedX = MARGIN + MODAL_WIDTH / 2
    }

    // 检查底部边界
    if (adjustedY + MODAL_HEIGHT > windowHeight - MARGIN) {
      adjustedY = windowHeight - MARGIN - MODAL_HEIGHT
    }

    // 检查顶部边界
    if (adjustedY < MARGIN) {
      adjustedY = MARGIN
    }

    setAdjustedPosition({ x: adjustedX, y: adjustedY })
  }, [visible, position])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (visible) {
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleEscape)
      }, 100)

      return () => {
        clearTimeout(timeoutId)
        document.removeEventListener('mousedown', handleClickOutside)
        document.removeEventListener('keydown', handleEscape)
      }
    }
  }, [visible, onClose])

  const handleSave = () => {
    if (content.trim()) {
      onSave(content.trim())
      onClose()
    }
  }

  const handleDelete = () => {
    onDelete()
    onClose()
  }

  if (!visible) {
    return null
  }

  return (
    <>
      <ModalOverlay $visible={visible} onClick={onClose} />
      <ModalWrapper
        ref={modalRef}
        $visible={visible}
        $top={adjustedPosition.y}
        $left={adjustedPosition.x}
      >
        <ModalHeader>
          <ModalTitle>{annotation ? '编辑批注' : '添加批注'}</ModalTitle>
          <CloseButton onClick={onClose}>×</CloseButton>
        </ModalHeader>
        <TextArea
          placeholder="输入批注内容..."
          value={content}
          onChange={e => setContent(e.target.value)}
          autoFocus
        />
        <ButtonGroup>
          <Button $variant="secondary" onClick={onClose}>取消</Button>
          {annotation && <Button $variant="danger" onClick={handleDelete}>删除</Button>}
          <Button $variant="primary" onClick={handleSave}>保存</Button>
        </ButtonGroup>
      </ModalWrapper>
    </>
  )
}

export default AnnotationModal
