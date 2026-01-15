import { useState, useCallback } from 'react'
import { useSlate } from 'slate-react'
import { CustomEditor, Suggestion } from '../types'
import { useUIContext } from '../contexts/UIContext'
import { DeepSeekService } from '../services/deepseekService'
import { extractAnnotationsWithContent } from '../utils/annotationExtractor'

export const useAISuggestions = () => {
  const editor = useSlate() as CustomEditor
  const { addSuggestions, openAPIConfig } = useUIContext()
  const [loading, setLoading] = useState(false)

  const generateSuggestions = useCallback(async () => {
    const apiKeyConfig = localStorage.getItem('deepseek_api_config')
    
    if (!apiKeyConfig) {
      openAPIConfig()
      return
    }

    const { apiKey } = JSON.parse(apiKeyConfig)
    if (!apiKey) {
      openAPIConfig()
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

      const service = new DeepSeekService(apiKey)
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
        addSuggestions(suggestions)
      } else {
        alert('未能生成任何修改建议，请检查网络连接和API密钥')
      }
    } catch (error) {
      console.error('生成建议失败:', error)
      alert(error instanceof Error ? error.message : '生成建议失败')
    } finally {
      setLoading(false)
    }
  }, [editor, addSuggestions, openAPIConfig])

  return {
    loading,
    generateSuggestions
  }
}
