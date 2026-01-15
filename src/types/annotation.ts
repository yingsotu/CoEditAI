import { Path } from 'slate'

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
  status: 'pending' | 'accepted' | 'rejected'
  path: Path
}

export type SuggestionStatus = 'pending' | 'accepted' | 'rejected'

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
