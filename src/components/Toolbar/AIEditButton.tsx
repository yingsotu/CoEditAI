import { useState } from 'react'
import styled from 'styled-components'
import { CustomEditor } from '../../types/editor'
import { DeepSeekService } from '../../services/deepseekService'
import { extractAnnotationsWithContent } from '../../utils/annotationExtractor'
import { Suggestion } from '../../types/annotation'
import { Path } from 'slate'

const StyledButton = styled.button<{ $loading?: boolean; $disabled?: boolean }>`
  padding: 6px 12px;
  border: 1px solid ${props => props.$loading ? '#93C5FD' : '#E5E7EB'};
  background: ${props => props.$loading ? '#DBEAFE' : 'white'};
  color: ${props => props.$disabled ? '#9CA3AF' : '#374151'};
  border-radius: 4px;
  cursor: ${props => props.$disabled || props.$loading ? 'not-allowed' : 'pointer'};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;

  ${props => !props.$disabled && !props.$loading && `
    &:hover {
      background: #EFF6FF;
      border-color: #93C5FD;
      color: #2563EB;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.15);
    }

    &:active {
      transform: scale(0.97);
    }

    &:focus {
      outline: none;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
    }
  `}

  ${props => props.$loading && `
    &::after {
      content: '';
      position: absolute;
      width: 14px;
      height: 14px;
      right: 12px;
      border: 2px solid #2563EB;
      border-top-color: transparent;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `}
`

const Badge = styled.span<{ $count: number }>`
  background: ${props => props.$count > 0 ? '#2563EB' : '#9CA3AF'};
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
  margin-left: 2px;
`

type AIEditButtonProps = {
  editor: CustomEditor
  onEditorChange?: () => void
  onSuggestionsGenerated?: (suggestions: Suggestion[]) => void
  onOpenAPIConfig?: () => void
}

const AIEditButton = ({
  editor,
  onEditorChange,
  onSuggestionsGenerated,
  onOpenAPIConfig
}: AIEditButtonProps) => {
  const [loading, setLoading] = useState(false)
  const [annotationCount, setAnnotationCount] = useState(0)

  const handleGenerateSuggestions = async () => {
    const apiKey = localStorage.getItem('deepseek_api_config')
    
    if (!apiKey) {
      onOpenAPIConfig?.()
      return
    }

    const { apiKey: validKey } = JSON.parse(apiKey)
    if (!validKey) {
      onOpenAPIConfig?.()
      return
    }

    setLoading(true)
    
    try {
      const annotations = extractAnnotationsWithContent(editor)
      
      if (annotations.length === 0) {
        alert('文档中没有任何批注，请先添加批注')
        setLoading(false)
        return
      }

      const service = new DeepSeekService(validKey)
      const suggestions: Suggestion[] = []

      for (const annotation of annotations) {
        try {
          const suggestedText = await service.generateSuggestion(
            annotation.text,
            annotation.annotation
          )

          suggestions.push({
            id: `suggestion-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            annotationId: annotation.id,
            originalText: annotation.text,
            suggestedText,
            annotation: annotation.annotation,
            status: 'pending',
            path: annotation.path
          })
        } catch (error) {
          console.error(`生成批注 ${annotation.id} 的建议失败:`, error)
        }
      }

      if (suggestions.length > 0) {
        onSuggestionsGenerated?.(suggestions)
        onEditorChange?.()
      } else {
        alert('未能生成任何修改建议，请检查网络连接和API密钥')
      }
    } catch (error) {
      console.error('生成建议失败:', error)
      alert(error instanceof Error ? error.message : '生成建议失败')
    } finally {
      setLoading(false)
    }
  }

  const handleClick = () => {
    handleGenerateSuggestions()
  }

  return (
    <StyledButton
      $loading={loading}
      onClick={(e) => {
        e.preventDefault()
        handleClick()
      }}
      disabled={loading}
    >
      🤖 AI修改
    </StyledButton>
  )
}

export default AIEditButton
