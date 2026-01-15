import { BaseEditor, Path } from 'slate'
import { ReactEditor } from 'slate-react'
import { HistoryEditor } from 'slate-history'

// ==================== Editor Types ====================

export type AnnotationMark = {
  id: string
  content: string
}

export type CustomText = {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  annotation?: AnnotationMark
}

export type ParagraphElement = { 
  type: 'paragraph'
  children: CustomText[] 
}

export type HeadingElement = { 
  type: 'heading-one' | 'heading-two' | 'heading-three'
  children: CustomText[] 
}

export type ListItemElement = { 
  type: 'list-item'
  children: CustomText[] 
}

export type ListElement = { 
  type: 'bulleted-list' | 'numbered-list'
  children: ListItemElement[] 
}

export type CustomElement = ParagraphElement | HeadingElement | ListItemElement | ListElement

export type CustomEditor = BaseEditor & ReactEditor & HistoryEditor

// Slate module augmentation
declare module 'slate' {
  interface CustomTypes {
    Editor: CustomEditor
    Element: CustomElement
    Text: CustomText
  }
}

// ==================== Format Types ====================

export type MarkFormat = 'bold' | 'italic' | 'underline'

export type BlockFormat = 
  | 'paragraph' 
  | 'heading-one' 
  | 'heading-two' 
  | 'heading-three' 
  | 'bulleted-list' 
  | 'numbered-list'
  | 'list-item'

// ==================== Annotation Types ====================

export interface AnnotationFragment {
  id: string
  text: string
  annotation: string
  path: Path
}

export interface Suggestion {
  id: string
  annotationId: string
  originalText: string
  suggestedText: string
  annotation: string
  status: SuggestionStatus
  path: Path
}

export type SuggestionStatus = 'pending' | 'accepted' | 'rejected'

// ==================== API Types ====================

export interface DeepSeekResponse {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    index: number
    message: {
      role: string
      content: string
    }
    finish_reason: string
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export interface APIConfig {
  apiKey: string
  model: string
}
