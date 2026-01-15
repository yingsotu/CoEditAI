import { useMemo, useState } from 'react'
import { createEditor, BaseEditor, Descendant } from 'slate'
import { withReact, Slate, Editable, ReactEditor, useSlate } from 'slate-react'
import styled from 'styled-components'
import Element from '../Elements/Element'
import Leaf from '../Elements/Leaf'
import Toolbar from '../Toolbar/Toolbar'
import { CustomEditor } from '../../types/editor'

const EditorWrapper = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
`

const StyledEditable = styled(Editable)`
  flex: 1;
  padding: 24px;
  outline: none;
  font-size: 16px;
  line-height: 1.6;
  color: #374151;
  background: white;
  overflow-y: auto;
`

type EditorProps = {
  editor: CustomEditor
  initialValue: Descendant[]
  onChange?: (value: Descendant[]) => void
}

const EditorComponent = ({ editor, initialValue, onChange }: EditorProps) => {
  const renderElement = useMemo(
    () => (props: any) => <Element {...props} />,
    []
  )

  const renderLeaf = useMemo(
    () => (props: any) => <Leaf {...props} />,
    []
  )

  return (
    <EditorWrapper>
      <Slate editor={editor} initialValue={initialValue} onChange={onChange}>
        <EditorContent renderElement={renderElement} renderLeaf={renderLeaf} />
      </Slate>
    </EditorWrapper>
  )
}

const EditorContent = ({ renderElement, renderLeaf }: { renderElement: any; renderLeaf: any }) => {
  const editor = useSlate()
  const [key, setKey] = useState(0)

  return (
    <>
      <Toolbar key={key} editor={editor} onEditorChange={() => setKey(k => k + 1)} />
      <StyledEditable
        renderElement={renderElement}
        renderLeaf={renderLeaf}
        placeholder="开始输入内容..."
        spellCheck
        autoFocus
        onSelect={() => setKey(k => k + 1)}
        onChange={() => setKey(k => k + 1)}
      />
    </>
  )
}

export default EditorComponent
