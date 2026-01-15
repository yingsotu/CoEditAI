import { Editor, Node, Transforms, Path } from 'slate'
import { CustomEditor, CustomText } from '../types/editor'
import { AnnotationFragment } from '../types/annotation'

export const extractAnnotations = (editor: CustomEditor): AnnotationFragment[] => {
  const fragments: AnnotationFragment[] = []

  try {
    const nodes = Array.from(
      Editor.nodes(editor, {
        at: [],
        match: n => !Editor.isEditor(n) && 'text' in n
      })
    )

    const annotationMap = new Map<string, { texts: string[]; path: Path }>()

    for (const [node, path] of nodes) {
      const textNode = node as CustomText
      
      if (textNode.annotation && textNode.text) {
        const annotationId = textNode.annotation.id
        
        if (!annotationMap.has(annotationId)) {
          annotationMap.set(annotationId, {
            texts: [],
            path
          })
        }
        
        annotationMap.get(annotationId)?.texts.push(textNode.text)
      }
    }

    for (const [id, data] of annotationMap.entries()) {
      fragments.push({
        id,
        text: data.texts.join(''),
        annotation: '',
        path: data.path
      })
    }

    return fragments
  } catch (error) {
    console.error('提取批注失败:', error)
    return []
  }
}

export const extractAnnotationsWithContent = (
  editor: CustomEditor
): Array<{ id: string; text: string; annotation: string; path: Path }> => {
  const fragments: Array<{ id: string; text: string; annotation: string; path: Path }> = []

  try {
    const nodes = Array.from(
      Editor.nodes(editor, {
        at: [],
        match: n => !Editor.isEditor(n) && 'text' in n
      })
    )

    const annotationMap = new Map<string, { texts: string[]; annotation: string; path: Path }>()

    for (const [node, path] of nodes) {
      const textNode = node as CustomText
      
      if (textNode.annotation && textNode.text) {
        const annotationId = textNode.annotation.id
        
        if (!annotationMap.has(annotationId)) {
          annotationMap.set(annotationId, {
            texts: [],
            annotation: textNode.annotation.content,
            path
          })
        }
        
        annotationMap.get(annotationId)?.texts.push(textNode.text)
      }
    }

    for (const [id, data] of annotationMap.entries()) {
      fragments.push({
        id,
        text: data.texts.join(''),
        annotation: data.annotation,
        path: data.path
      })
    }

    return fragments
  } catch (error) {
    console.error('提取批注内容失败:', error)
    return []
  }
}

export const applySuggestion = (
  editor: CustomEditor,
  path: Path,
  suggestedText: string,
  annotationId?: string
): void => {
  try {
    // 如果提供了 annotationId，找到所有具有该 annotationId 的文本节点
    if (annotationId) {
      const textNodes = Array.from(
        Editor.nodes(editor, {
          at: [],
          match: n => !Editor.isEditor(n) && 'text' in n && 'annotation' in n
        })
      )

      // 找到所有具有相同 annotationId 的文本节点路径
      const targetPaths: Path[] = []
      for (const [node, nodePath] of textNodes) {
        const textNode = node as CustomText
        if (textNode.annotation && textNode.annotation.id === annotationId) {
          targetPaths.push(nodePath)
        }
      }

      if (targetPaths.length > 0) {
        // 按路径排序
        targetPaths.sort((a, b) => {
          for (let i = 0; i < Math.min(a.length, b.length); i++) {
            if (a[i] !== b[i]) return a[i] - b[i]
          }
          return a.length - b.length
        })

        // 选中从第一个节点到最后一个节点的范围
        const firstPath = targetPaths[0]
        const lastPath = targetPaths[targetPaths.length - 1]

        // 使用 Editor.range 来选中整个批注范围
        const range = Editor.range(editor, firstPath, lastPath)

        // 选中该范围
        Transforms.select(editor, range)

        // insertText 会自动替换选区内容
        Transforms.insertText(editor, suggestedText)
      }
    } else {
      // 如果没有 annotationId，只替换单个路径的文本节点
      const [node] = Editor.node(editor, path)
      const textNode = node as CustomText
      
      if (textNode.text !== undefined) {
        Transforms.select(editor, path)
        Transforms.insertText(editor, suggestedText)
      }
    }
  } catch (error) {
    console.error('应用建议失败:', error)
  }
}

export const hasAnnotations = (editor: CustomEditor): boolean => {
  try {
    const annotations = extractAnnotationsWithContent(editor)
    return annotations.length > 0
  } catch {
    return false
  }
}

export const getAnnotationCount = (editor: CustomEditor): number => {
  try {
    const annotations = extractAnnotationsWithContent(editor)
    return annotations.length
  } catch {
    return 0
  }
}
