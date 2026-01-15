import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { Suggestion } from '../types'

interface UIContextValue {
  // Suggestions state
  suggestions: Suggestion[]
  addSuggestions: (newSuggestions: Suggestion[]) => void
  updateSuggestion: (id: string, updates: Partial<Suggestion>) => void
  removeSuggestion: (id: string) => void
  clearSuggestions: () => void
  
  // Panel visibility
  suggestionsPanelVisible: boolean
  setSuggestionsPanelVisible: (visible: boolean) => void
  
  // API Config Modal
  apiConfigVisible: boolean
  openAPIConfig: () => void
  closeAPIConfig: () => void
  
  // Annotation Modal
  annotationModalVisible: boolean
  annotationModalPosition: { x: number; y: number }
  currentAnnotation: { id: string; content: string } | null
  isAddingNewAnnotation: boolean
  openAnnotationModal: (position: { x: number; y: number }, annotation?: { id: string; content: string }) => void
  closeAnnotationModal: () => void
  
  // Editor state
  isModified: boolean
  setIsModified: (modified: boolean) => void
  charCount: number
  setCharCount: (count: number) => void
}

const UIContext = createContext<UIContextValue | null>(null)

interface UIProviderProps {
  children: ReactNode
}

export const UIProvider = ({ children }: UIProviderProps) => {
  // Suggestions
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [suggestionsPanelVisible, setSuggestionsPanelVisible] = useState(false)
  
  // API Config
  const [apiConfigVisible, setApiConfigVisible] = useState(false)
  
  // Annotation Modal
  const [annotationModalVisible, setAnnotationModalVisible] = useState(false)
  const [annotationModalPosition, setAnnotationModalPosition] = useState({ x: 0, y: 0 })
  const [currentAnnotation, setCurrentAnnotation] = useState<{ id: string; content: string } | null>(null)
  const [isAddingNewAnnotation, setIsAddingNewAnnotation] = useState(false)
  
  // Editor state
  const [isModified, setIsModified] = useState(false)
  const [charCount, setCharCount] = useState(0)

  const addSuggestions = useCallback((newSuggestions: Suggestion[]) => {
    setSuggestions(prev => [...prev, ...newSuggestions])
    setSuggestionsPanelVisible(true)
  }, [])

  const updateSuggestion = useCallback((id: string, updates: Partial<Suggestion>) => {
    setSuggestions(prev => 
      prev.map(s => s.id === id ? { ...s, ...updates } : s)
    )
  }, [])

  const removeSuggestion = useCallback((id: string) => {
    setSuggestions(prev => prev.filter(s => s.id !== id))
  }, [])

  const clearSuggestions = useCallback(() => {
    setSuggestions([])
  }, [])

  const openAPIConfig = useCallback(() => {
    setApiConfigVisible(true)
  }, [])

  const closeAPIConfig = useCallback(() => {
    setApiConfigVisible(false)
  }, [])

  const openAnnotationModal = useCallback((
    position: { x: number; y: number },
    annotation?: { id: string; content: string }
  ) => {
    setAnnotationModalPosition(position)
    if (annotation) {
      setCurrentAnnotation(annotation)
      setIsAddingNewAnnotation(false)
    } else {
      setCurrentAnnotation(null)
      setIsAddingNewAnnotation(true)
    }
    setAnnotationModalVisible(true)
  }, [])

  const closeAnnotationModal = useCallback(() => {
    setAnnotationModalVisible(false)
    setCurrentAnnotation(null)
    setIsAddingNewAnnotation(false)
  }, [])

  const value: UIContextValue = {
    suggestions,
    addSuggestions,
    updateSuggestion,
    removeSuggestion,
    clearSuggestions,
    suggestionsPanelVisible,
    setSuggestionsPanelVisible,
    apiConfigVisible,
    openAPIConfig,
    closeAPIConfig,
    annotationModalVisible,
    annotationModalPosition,
    currentAnnotation,
    isAddingNewAnnotation,
    openAnnotationModal,
    closeAnnotationModal,
    isModified,
    setIsModified,
    charCount,
    setCharCount
  }

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  )
}

export const useUIContext = (): UIContextValue => {
  const context = useContext(UIContext)
  if (!context) {
    throw new Error('useUIContext must be used within UIProvider')
  }
  return context
}

export { UIContext }
