import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import styled from 'styled-components';
const CardWrapper = styled.div `
  background: ${props => {
    if (props.$status === 'accepted')
        return '#ECFDF5';
    if (props.$status === 'rejected')
        return '#FEF2F2';
    return 'white';
}};
  border: 1px solid ${props => {
    if (props.$status === 'accepted')
        return '#10B981';
    if (props.$status === 'rejected')
        return '#EF4444';
    return '#E5E7EB';
}};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    transform: translateY(-1px);
  }

  ${props => props.$status === 'pending' && `
    animation: slideIn 0.3s ease-out;
  `}

  ${props => props.$status !== 'pending' && `
    opacity: 0.6;
  `}

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
`;
const CardHeader = styled.div `
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
`;
const AnnotationTag = styled.span `
  display: inline-block;
  background: #FEF3C7;
  color: #92400E;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 6px;
  max-width: 70%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
const StatusBadge = styled.span `
  font-size: 11px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 12px;
  text-transform: uppercase;
  ${props => {
    if (props.$status === 'accepted')
        return `
      background: #D1FAE5;
      color: #059669;
    `;
    if (props.$status === 'rejected')
        return `
      background: #FEE2E2;
      color: #DC2626;
    `;
    return `
      background: #DBEAFE;
      color: #2563EB;
    `;
}}
`;
const Section = styled.div `
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;
const SectionLabel = styled.div `
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: ${props => props.$type === 'original' ? '#6B7280' : '#2563EB'};
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
`;
const TextContent = styled.div `
  font-size: 13px;
  line-height: 1.5;
  color: ${props => props.$type === 'original' ? '#6B7280' : '#1F2937'};
  padding: 8px;
  background: ${props => props.$type === 'original' ? '#F9FAFB' : '#EFF6FF'};
  border-radius: 6px;
  border: 1px solid ${props => props.$type === 'original' ? '#E5E7EB' : '#BFDBFE'};
`;
const ActionButtons = styled.div `
  display: flex;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #E5E7EB;
`;
const ActionButton = styled.button `
  flex: 1;
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: ${props => props.$disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  ${props => props.$variant === 'accept' && `
    background: ${props.$disabled ? '#D1FAE5' : '#10B981'};
    color: white;

    &:hover {
      background: ${props.$disabled ? '#D1FAE5' : '#059669'};
      box-shadow: 0 2px 8px rgba(16, 185, 129, 0.25);
    }
  `}

  ${props => props.$variant === 'reject' && `
    background: ${props.$disabled ? '#FEE2E2' : '#EF4444'};
    color: white;

    &:hover {
      background: ${props.$disabled ? '#FEE2E2' : '#DC2626'};
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.25);
    }
  `}

  ${props => props.$variant === 'regenerate' && `
    background: ${props.$disabled ? '#F3F4F6' : '#6366F1'};
    color: white;

    &:hover {
      background: ${props.$disabled ? '#F3F4F6' : '#4F46E5'};
    }
  `}
`;
const SuggestionCard = ({ suggestion, onAccept, onReject, onRegenerate }) => {
    const isPending = suggestion.status === 'pending';
    return (_jsxs(CardWrapper, { "$status": suggestion.status, children: [_jsxs(CardHeader, { children: [_jsxs(AnnotationTag, { title: suggestion.annotation, children: ["\uD83D\uDCAC ", suggestion.annotation] }), _jsxs(StatusBadge, { "$status": suggestion.status, children: [suggestion.status === 'pending' && '待处理', suggestion.status === 'accepted' && '已采纳', suggestion.status === 'rejected' && '已拒绝'] })] }), _jsxs(Section, { children: [_jsx(SectionLabel, { "$type": "original", children: "\uD83D\uDCDD \u539F\u6587" }), _jsx(TextContent, { "$type": "original", children: suggestion.originalText })] }), _jsxs(Section, { children: [_jsx(SectionLabel, { "$type": "suggested", children: "\u2728 AI\u5EFA\u8BAE" }), _jsx(TextContent, { "$type": "suggested", children: suggestion.suggestedText })] }), isPending && (_jsxs(ActionButtons, { children: [_jsx(ActionButton, { "$variant": "reject", onClick: () => onReject(suggestion.id), children: "\u2715 \u62D2\u7EDD" }), onRegenerate && (_jsx(ActionButton, { "$variant": "regenerate", onClick: () => onRegenerate(suggestion.id), children: "\uD83D\uDD04 \u91CD\u65B0\u751F\u6210" })), _jsx(ActionButton, { "$variant": "accept", onClick: () => onAccept(suggestion.id), children: "\u2713 \u91C7\u7EB3" })] }))] }));
};
export default SuggestionCard;
