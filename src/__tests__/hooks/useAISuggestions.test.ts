import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { Slate } from 'slate-react'
import { createEditor } from 'slate'
import { withReact } from 'slate-react'
import { withHistory } from 'slate-history'
import { useAISuggestions } from '../../hooks/useAISuggestions'
import { CustomEditor } from '../../types'
import { UIContext } from '../../contexts/UIContext'

const createTestEditor = (): CustomEditor => {
  const editor = withHistory(withReact(createEditor())) as CustomEditor
  editor.children = [
    {
      type: 'paragraph',
      children: [{ text: 'Test text' }]
    }
  ]
  editor.selection = {
    anchor: { path: [0, 0], offset: 0 },
    focus: { path: [0, 0], offset: 0 }
  }
  return editor
}

const mockUIContext = {
  isAnnotationModalOpen: false,
  setIsAnnotationModalOpen: vi.fn(),
  currentAnnotation: null,
  setCurrentAnnotation: vi.fn(),
  annotationSuggestions: [],
  setAnnotationSuggestions: vi.fn(),
  annotationMode: false,
  setAnnotationMode: vi.fn(),
  apiConfig: { apiKey: '', endpoint: '', model: '' },
  setApiConfig: vi.fn(),
  isApiConfigured: false,
  openAPIConfig: vi.fn(),
  addSuggestions: vi.fn()
}

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const editor = createTestEditor()
  return (
    <UIContext.Provider value={mockUIContext}>
      <Slate editor={editor} value={editor.children}>{children}</Slate>
    </UIContext.Provider>
  )
}

// Mock fetch
global.fetch = vi.fn()

describe('useAISuggestions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.clearAllMocks()
    localStorage.clear()
  })

  describe('初始状态', () => {
    it('初始状态应为非加载状态', () => {
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      expect(result.current.loading).toBe(false)
    })
  })

  describe('generateSuggestions - 没有 API 配置', () => {
    it('当没有 API 配置时应打开配置模态框', async () => {
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(mockUIContext.openAPIConfig).toHaveBeenCalled()
    })

    it('当 API 配置中没有 API key 时应打开配置模态框', async () => {
      localStorage.setItem('deepseek_api_config', JSON.stringify({ apiKey: '' }))
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(mockUIContext.openAPIConfig).toHaveBeenCalled()
    })
  })

  describe('generateSuggestions - 有 API 配置', () => {
    beforeEach(() => {
      localStorage.setItem('deepseek_api_config', JSON.stringify({ apiKey: 'test-api-key' }))
    })

    it('应能成功生成建议', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Suggested text'
              }
            }
          ]
        })
      }
      
      vi.mocked(fetch).mockResolvedValueOnce(mockResponse as any)
      
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(result.current.loading).toBe(false)
    })

    it('开始生成时应设置 loading 为 true', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Suggested text'
              }
            }
          ]
        })
      }
      
      vi.mocked(fetch).mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(mockResponse as any), 100)))
      
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      const promise = act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(result.current.loading).toBe(true)
      await promise
    })

    it('完成生成后应设置 loading 为 false', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Suggested text'
              }
            }
          ]
        })
      }
      
      vi.mocked(fetch).mockResolvedValueOnce(mockResponse as any)
      
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(result.current.loading).toBe(false)
    })

    it('当文档中没有批注时应显示提示', async () => {
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      // Mock window.alert
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(alertMock).toHaveBeenCalledWith('文档中没有任何批注，请先添加批注')
      expect(result.current.loading).toBe(false)
      
      alertMock.mockRestore()
    })

    it('当生成建议失败时应显示错误', async () => {
      const mockResponse = {
        ok: false,
        status: 401,
        json: async () => ({
          error: { message: 'Invalid API key' }
        })
      }
      
      vi.mocked(fetch).mockResolvedValueOnce(mockResponse as any)
      
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(alertMock).toHaveBeenCalledWith('API密钥无效，请检查配置')
      expect(result.current.loading).toBe(false)
      
      alertMock.mockRestore()
    })

    it('应能处理网络错误', async () => {
      vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'))
      
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(alertMock).toHaveBeenCalledWith('网络连接错误，请检查网络设置')
      expect(result.current.loading).toBe(false)
      
      alertMock.mockRestore()
    })

    it('应能处理 API 限流错误', async () => {
      const mockResponse = {
        ok: false,
        status: 429,
        json: async () => ({})
      }
      
      vi.mocked(fetch).mockResolvedValueOnce(mockResponse as any)
      
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(alertMock).toHaveBeenCalledWith('API调用次数超限，请稍后重试')
      
      alertMock.mockRestore()
    })

    it('应能处理服务器错误', async () => {
      const mockResponse = {
        ok: false,
        status: 500,
        json: async () => ({})
      }
      
      vi.mocked(fetch).mockResolvedValueOnce(mockResponse as any)
      
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(alertMock).toHaveBeenCalledWith('DeepSeek服务器错误，请稍后重试')
      
      alertMock.mockRestore()
    })

    it('成功生成建议后应调用 addSuggestions', async () => {
      const mockResponse = {
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Suggested text 1'
              }
            }
          ]
        })
      }
      
      vi.mocked(fetch).mockResolvedValueOnce(mockResponse as any)
      
      const { result } = renderHook(() => useAISuggestions(), { wrapper })
      
      await act(async () => {
        await result.current.generateSuggestions()
      })
      
      expect(mockUIContext.addSuggestions).toHaveBeenCalled()
    })
  })
})
