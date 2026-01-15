import { useState, useCallback, useMemo, useEffect } from 'react'
import { createEditor, Descendant, BaseText } from 'slate'
import { withReact, ReactEditor } from 'slate-react'
import { withHistory } from 'slate-history'
import styled from 'styled-components'
import EditorComponent from './Editor'
import Toolbar from '../Toolbar/Toolbar'
import AISuggestionsPanel from '../Panel/AISuggestionsPanel'
import APIConfigModal from '../Modal/APIConfigModal'
import { CustomEditor } from '../../types/editor'
import { Suggestion } from '../../types/annotation'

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

const EditorWrapper = styled.div`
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

const RichTextEditor = () => {
  const editor = useMemo(
    () => withHistory(withReact(createEditor())),
    []
  )

  const [isModified, setIsModified] = useState(false)
  const [charCount, setCharCount] = useState(0)
  const [value, setValue] = useState<Descendant[]>(initialContent)
  const [apiConfigVisible, setApiConfigVisible] = useState(false)
  const [suggestionsPanelVisible, setSuggestionsPanelVisible] = useState(false)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])

  const handleChange = useCallback((newValue: Descendant[]) => {
    setValue(newValue)
    setIsModified(true)
  }, [])

  useEffect(() => {
    const count = value.reduce((acc, node) => {
      if ('text' in node) {
        return acc + (node as BaseText).text.length
      }
      return acc
    }, 0)
    setCharCount(count)
  }, [value])

  const handleSuggestionsGenerated = useCallback((newSuggestions: Suggestion[]) => {
    setSuggestionsPanelVisible(true)
    setSuggestions(prev => [...prev, ...newSuggestions])
  }, [])

  const handleEditorChange = useCallback(() => {
    setIsModified(true)
  }, [])

  return (
    <EditorWrapper>
      <EditorContainer>
        <MainContent>
          <Header>
            <Title>📝 富文本编辑器</Title>
          </Header>
          <EditorComponent 
            editor={editor} 
            initialValue={value} 
            onChange={handleChange}
            onSuggestionsGenerated={handleSuggestionsGenerated}
            onOpenAPIConfig={() => setApiConfigVisible(true)}
            onEditorChange={handleEditorChange}
          />
          <StatusBar>
            <span>字符数: {charCount}</span>
            <span>{isModified ? '● 已修改' : '✓ 已保存'}</span>
          </StatusBar>
        </MainContent>
        <AISuggestionsPanel
          editor={editor}
          visible={suggestionsPanelVisible}
          suggestions={suggestions}
          setSuggestions={setSuggestions}
          onEditorChange={handleEditorChange}
        />
      </EditorContainer>
      <APIConfigModal
        visible={apiConfigVisible}
        onClose={() => setApiConfigVisible(false)}
        onSave={() => {}}
      />
    </EditorWrapper>
  )
}

export default RichTextEditor
