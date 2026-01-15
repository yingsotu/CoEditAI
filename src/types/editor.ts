import { BaseEditor } from 'slate'
import { ReactEditor } from 'slate-react'
import { HistoryEditor } from 'slate-history'

type CustomEditor = BaseEditor & ReactEditor & HistoryEditor

declare module 'slate' {
  interface CustomTypes {
    Editor: CustomEditor
    Element: CustomElement
    Text: CustomText
  }
}

type CustomText = {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  annotation?: {
    id: string
    content: string
  }
}

type ParagraphElement = { type: 'paragraph'; children: CustomText[] }
type HeadingElement = { type: 'heading-one' | 'heading-two' | 'heading-three'; children: CustomText[] }
type ListItemElement = { type: 'list-item'; children: CustomText[] }
type ListElement = { type: 'bulleted-list' | 'numbered-list'; children: ListItemElement[] }

type CustomElement = ParagraphElement | HeadingElement | ListItemElement | ListElement

export type { CustomEditor, CustomElement, CustomText }
