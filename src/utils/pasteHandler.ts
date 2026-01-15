import { Editor, Transforms } from 'slate'
import { CustomEditor } from '../types/editor'

export const insertData = (editor: CustomEditor) => (data: DataTransfer) => {
  editor.insertData(data)
}

export const withPaste = (editor: CustomEditor) => {
  const { insertData } = editor

  editor.insertData = (data: DataTransfer) => {
    const text = data.getData('text/plain')
    const html = data.getData('text/html')

    if (text && !html) {
      insertData(data)
      return
    }

    if (html) {
      const parser = new DOMParser()
      const doc = parser.parseFromString(html, 'text/html')
      const textContent = doc.body.textContent || ''
      
      Transforms.insertText(editor, textContent)
      return
    }

    insertData(data)
  }

  return editor
}
