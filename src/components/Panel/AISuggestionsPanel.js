import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { applySuggestion } from '../../utils/annotationExtractor';
import { removeAnnotation } from '../../utils/editorUtils';
import { DeepSeekService } from '../../services/deepseekService';
import SuggestionCard from './SuggestionCard';
const PanelWrapper = styled.div `
  width: ${props => props.$collapsed ? '40px' : '320px'};
  height: 100%;
  background: white;
  border-left: 1px solid #E5E7EB;
  display: ${props => props.$visible ? 'flex' : 'none'};
  flex-direction: column;
  transition: width 0.3s ease;
`;
const PanelHeader = styled.div `
  padding: 16px;
  border-bottom: 1px solid #E5E7EB;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #F9FAFB;
`;
const PanelTitle = styled.h3 `
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
`;
const ToggleButton = styled.button `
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
`;
const Content = styled.div `
  flex: 1;
  overflow-y: auto;
  padding: ${props => props.$collapsed ? '12px' : '16px'};
  display: flex;
  flex-direction: column;
`;
const EmptyState = styled.div `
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
`;
const Stats = styled.div `
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px;
  background: #F9FAFB;
  border-radius: 8px;
`;
const StatItem = styled.div `
  flex: 1;
  text-align: center;
`;
const StatValue = styled.div `
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.$color};
  margin-bottom: 2px;
`;
const StatLabel = styled.div `
  font-size: 11px;
  color: #6B7280;
  text-transform: uppercase;
`;
const ClearButton = styled.button `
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
`;
const AISuggestionsPanel = ({ editor, visible, suggestions, setSuggestions, onEditorChange }) => {
    const [collapsed, setCollapsed] = useState(false);
    const handleAccept = (id) => {
        const suggestion = suggestions.find(s => s.id === id);
        if (suggestion) {
            try {
                applySuggestion(editor, suggestion.path, suggestion.suggestedText, suggestion.annotationId);
                // 移除批注
                removeAnnotation(editor, suggestion.annotationId);
                setSuggestions(prev => prev.map(s => s.id === id ? { ...s, status: 'accepted' } : s));
                onEditorChange?.();
            }
            catch (error) {
                console.error('采纳建议失败:', error);
                alert('采纳建议失败，请重试');
            }
        }
    };
    const handleReject = (id) => {
        setSuggestions(prev => prev.map(s => s.id === id ? { ...s, status: 'rejected' } : s));
    };
    const handleRegenerate = async (id) => {
        const suggestion = suggestions.find(s => s.id === id);
        if (!suggestion)
            return;
        // 标记为加载中
        setSuggestions(prev => prev.map(s => s.id === id ? { ...s, status: 'pending' } : s));
        const apiKey = localStorage.getItem('deepseek_api_config');
        if (!apiKey) {
            alert('请先配置 API 密钥');
            return;
        }
        const { apiKey: validKey } = JSON.parse(apiKey);
        if (!validKey) {
            alert('请先配置 API 密钥');
            return;
        }
        try {
            const service = new DeepSeekService(validKey);
            const suggestedText = await service.generateSuggestion(suggestion.originalText, suggestion.annotation);
            // 更新建议内容
            setSuggestions(prev => prev.map(s => s.id === id
                ? { ...s, suggestedText, status: 'pending' }
                : s));
            onEditorChange?.();
        }
        catch (error) {
            console.error('重新生成建议失败:', error);
            alert('重新生成建议失败，请重试');
        }
    };
    const handleClear = () => {
        setSuggestions([]);
    };
    const pendingCount = suggestions.filter(s => s.status === 'pending').length;
    const acceptedCount = suggestions.filter(s => s.status === 'accepted').length;
    const rejectedCount = suggestions.filter(s => s.status === 'rejected').length;
    if (!visible) {
        return null;
    }
    return (_jsxs(PanelWrapper, { "$collapsed": collapsed, "$visible": visible, children: [_jsxs(PanelHeader, { children: [_jsxs(PanelTitle, { children: ["\uD83E\uDD16 AI\u5EFA\u8BAE", !collapsed && suggestions.length > 0 && ` (${suggestions.length})`] }), _jsx(ToggleButton, { onClick: () => setCollapsed(!collapsed), children: collapsed ? '→' : '←' })] }), !collapsed && (_jsx(Content, { "$collapsed": collapsed, children: suggestions.length === 0 ? (_jsxs(EmptyState, { "$collapsed": collapsed, children: [_jsx("div", { className: "icon", children: "\uD83D\uDCAD" }), _jsx("div", { className: "text", children: "\u6682\u65E0AI\u5EFA\u8BAE" }), !collapsed && (_jsxs("div", { style: { fontSize: '12px', marginTop: '8px', color: '#9CA3AF' }, children: ["\u5728\u6587\u6863\u4E2D\u6DFB\u52A0\u6279\u6CE8\u540E\uFF0C", _jsx("br", {}), "\u70B9\u51FB\"AI\u4FEE\u6539\"\u6309\u94AE\u83B7\u53D6\u5EFA\u8BAE"] }))] })) : (_jsxs(_Fragment, { children: [_jsxs(Stats, { children: [_jsxs(StatItem, { children: [_jsx(StatValue, { "$color": "#2563EB", children: pendingCount }), _jsx(StatLabel, { children: "\u5F85\u5904\u7406" })] }), _jsxs(StatItem, { children: [_jsx(StatValue, { "$color": "#10B981", children: acceptedCount }), _jsx(StatLabel, { children: "\u5DF2\u91C7\u7EB3" })] }), _jsxs(StatItem, { children: [_jsx(StatValue, { "$color": "#EF4444", children: rejectedCount }), _jsx(StatLabel, { children: "\u5DF2\u62D2\u7EDD" })] })] }), suggestions.map(suggestion => (_jsx(SuggestionCard, { suggestion: suggestion, onAccept: handleAccept, onReject: handleReject, onRegenerate: handleRegenerate }, suggestion.id))), suggestions.length > 0 && (_jsx(ClearButton, { onClick: handleClear, children: "\u6E05\u9664\u6240\u6709\u5EFA\u8BAE" }))] })) }))] }));
};
export default AISuggestionsPanel;
