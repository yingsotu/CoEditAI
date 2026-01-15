import { useState } from 'react'
import styled from 'styled-components'
import { CustomEditor } from '../../types/editor'
import { Suggestion } from '../../types/annotation'
import { applySuggestion } from '../../utils/annotationExtractor'
import { removeAnnotation } from '../../utils/editorUtils'
import { DeepSeekService } from '../../services/deepseekService'
import SuggestionCard from './SuggestionCard'

type AISuggestionsPanelProps = {
  editor: CustomEditor
  visible: boolean
  suggestions: Suggestion[]
  setSuggestions: React.Dispatch<React.SetStateAction<Suggestion[]>>
  onEditorChange?: () => void
}

const PanelWrapper = styled.div<{ $collapsed: boolean; $visible: boolean }>`
  width: ${props => props.$collapsed ? '40px' : '320px'};
  height: 100%;
  background: white;
  border-left: 1px solid #E5E7EB;
  display: ${props => props.$visible ? 'flex' : 'none'};
  flex-direction: column;
  transition: width 0.3s ease;
`

const PanelHeader = styled.div`
  padding: 16px;
  border-bottom: 1px solid #E5E7EB;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #F9FAFB;
`

const PanelTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
`

const ToggleButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  color: #6B7280;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.15s;

  &:hover {
    background: #F3F4F6;
    color: #374151;
  }
`

const Content = styled.div<{ $collapsed: boolean }>`
  flex: 1;
  overflow-y: auto;
  padding: ${props => props.$collapsed ? '12px' : '16px'};
  display: flex;
  flex-direction: column;
`

const EmptyState = styled.div<{ $collapsed: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #9CA3AF;
  text-align: center;
  padding: 24px;

  ${props => props.$collapsed && `
    .icon {
      font-size: 24px;
      margin-bottom: 8px;
    }
    .text {
      font-size: 11px;
      writing-mode: vertical-rl;
      text-orientation: mixed;
    }
  `}
`

const Stats = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px;
  background: #F9FAFB;
  border-radius: 8px;
`

const StatItem = styled.div`
  flex: 1;
  text-align: center;
`

const StatValue = styled.div<{ $color: string }>`
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.$color};
  margin-bottom: 2px;
`

const StatLabel = styled.div`
  font-size: 11px;
  color: #6B7280;
  text-transform: uppercase;
`

const ClearButton = styled.button`
  width: 100%;
  padding: 10px;
  background: #FEF2F2;
  color: #DC2626;
  border: 1px solid #FECACA;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  margin-top: 12px;

  &:hover {
    background: #FEE2E2;
  }
`

const AISuggestionsPanel = ({ editor, visible, suggestions, setSuggestions, onEditorChange }: AISuggestionsPanelProps) => {
  const [collapsed, setCollapsed] = useState(false)

  const handleAccept = (id: string) => {
    const suggestion = suggestions.find(s => s.id === id)
    if (suggestion) {
      try {
        applySuggestion(editor, suggestion.path, suggestion.suggestedText, suggestion.annotationId)
        // 移除批注
        removeAnnotation(editor, suggestion.annotationId)
        setSuggestions(prev =>
          prev.map(s => s.id === id ? { ...s, status: 'accepted' } : s)
        )
        onEditorChange?.()
      } catch (error) {
        console.error('采纳建议失败:', error)
        alert('采纳建议失败，请重试')
      }
    }
  }

  const handleReject = (id: string) => {
    setSuggestions(prev =>
      prev.map(s => s.id === id ? { ...s, status: 'rejected' } : s)
    )
  }

  const handleRegenerate = async (id: string) => {
    const suggestion = suggestions.find(s => s.id === id)
    if (!suggestion) return

    // 标记为加载中
    setSuggestions(prev =>
      prev.map(s => s.id === id ? { ...s, status: 'pending' } : s)
    )

    const apiKey = localStorage.getItem('deepseek_api_config')
    if (!apiKey) {
      alert('请先配置 API 密钥')
      return
    }

    const { apiKey: validKey } = JSON.parse(apiKey)
    if (!validKey) {
      alert('请先配置 API 密钥')
      return
    }

    try {
      const service = new DeepSeekService(validKey)
      const suggestedText = await service.generateSuggestion(
        suggestion.originalText,
        suggestion.annotation
      )

      // 更新建议内容
      setSuggestions(prev =>
        prev.map(s =>
          s.id === id
            ? { ...s, suggestedText, status: 'pending' }
            : s
        )
      )

      onEditorChange?.()
    } catch (error) {
      console.error('重新生成建议失败:', error)
      alert('重新生成建议失败，请重试')
    }
  }

  const handleClear = () => {
    setSuggestions([])
  }

  const pendingCount = suggestions.filter(s => s.status === 'pending').length
  const acceptedCount = suggestions.filter(s => s.status === 'accepted').length
  const rejectedCount = suggestions.filter(s => s.status === 'rejected').length

  if (!visible) {
    return null
  }

  return (
    <PanelWrapper $collapsed={collapsed} $visible={visible}>
      <PanelHeader>
        <PanelTitle>
          🤖 AI建议
          {!collapsed && suggestions.length > 0 && ` (${suggestions.length})`}
        </PanelTitle>
        <ToggleButton onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '→' : '←'}
        </ToggleButton>
      </PanelHeader>

      {!collapsed && (
        <Content $collapsed={collapsed}>
          {suggestions.length === 0 ? (
            <EmptyState $collapsed={collapsed}>
              <div className="icon">💭</div>
              <div className="text">暂无AI建议</div>
              {!collapsed && (
                <div style={{ fontSize: '12px', marginTop: '8px', color: '#9CA3AF' }}>
                  在文档中添加批注后，<br />点击"AI修改"按钮获取建议
                </div>
              )}
            </EmptyState>
          ) : (
            <>
              <Stats>
                <StatItem>
                  <StatValue $color="#2563EB">{pendingCount}</StatValue>
                  <StatLabel>待处理</StatLabel>
                </StatItem>
                <StatItem>
                  <StatValue $color="#10B981">{acceptedCount}</StatValue>
                  <StatLabel>已采纳</StatLabel>
                </StatItem>
                <StatItem>
                  <StatValue $color="#EF4444">{rejectedCount}</StatValue>
                  <StatLabel>已拒绝</StatLabel>
                </StatItem>
              </Stats>

              {suggestions.map(suggestion => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  onAccept={handleAccept}
                  onReject={handleReject}
                  onRegenerate={handleRegenerate}
                />
              ))}

              {suggestions.length > 0 && (
                <ClearButton onClick={handleClear}>
                  清除所有建议
                </ClearButton>
              )}
            </>
          )}
        </Content>
      )}
    </PanelWrapper>
  )
}

export default AISuggestionsPanel
