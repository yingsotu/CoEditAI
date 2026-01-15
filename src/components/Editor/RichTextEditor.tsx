import { useState, useCallback, useMemo, useEffect } from 'react'
import { createEditor, Descendant, Node } from 'slate'
import { withReact, Slate } from 'slate-react'
import { withHistory } from 'slate-history'
import styled from 'styled-components'
import EditorContent from './EditorContent'
import AISuggestionsPanel from '../Panel/AISuggestionsPanel'
import APIConfigModal from '../Modal/APIConfigModal'
import { UIProvider, useUIContext } from '../../contexts'
import { CustomEditor } from '../../types'

const EditorContainer = styled.div`
  width: 100%;
  height: 100%;
  background: white;
  display: flex;
  flex-direction: row;
`

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  position: relative;
`

const Header = styled.div`
  background: #F9FAFB;
  border-bottom: 1px solid #E5E7EB;
  color: #1F2937;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 12px;
`

const Title = styled.h1`
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: #374151;
`

const EditorOuterWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
`

const StatusBar = styled.div`
  padding: 12px 20px;
  background: #F9FAFB;
  border-top: 1px solid #E5E7EB;
  font-size: 14px;
  color: #6B7280;
  display: flex;
  justify-content: space-between;
  align-items: center;
`

const initialContent: Descendant[] = [
  {
    type: 'paragraph',
    children: [{ text: '' }]
  }
]

const RichTextEditorInner = () => {
  const editor = useMemo(
    () => withHistory(withReact(createEditor())) as CustomEditor,
    []
  )

  const [value, setValue] = useState<Descendant[]>(initialContent)
  const { 
    isModified, 
    setIsModified, 
    charCount, 
    setCharCount,
    apiConfigVisible,
    closeAPIConfig,
    suggestionsPanelVisible
  } = useUIContext()

  const handleChange = useCallback((newValue: Descendant[]) => {
    setValue(newValue)
    setIsModified(true)
    
    // 计算字符数
    const count = newValue.reduce((acc, node) => {
      return acc + Node.string(node).length
    }, 0)
    setCharCount(count)
  }, [setIsModified, setCharCount])

  return (
    <EditorOuterWrapper>
      <EditorContainer>
        <MainContent>
          <Header>
            <Title>📝 富文本编辑器</Title>
          </Header>
          <Slate editor={editor} initialValue={value} onChange={handleChange}>
            <EditorContent />
          </Slate>
          <StatusBar>
            <span>字符数: {charCount}</span>
            <span>{isModified ? '● 已修改' : '✓ 已保存'}</span>
          </StatusBar>
        </MainContent>
        {suggestionsPanelVisible && <AISuggestionsPanel />}
      </EditorContainer>
      <APIConfigModal
        visible={apiConfigVisible}
        onClose={closeAPIConfig}
        onSave={() => {}}
      />
    </EditorOuterWrapper>
  )
}

const RichTextEditor = () => {
  return (
    <UIProvider>
      <RichTextEditorInner />
    </UIProvider>
  )
}

export default RichTextEditor
