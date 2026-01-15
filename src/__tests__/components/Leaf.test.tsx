import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { RenderLeafProps } from 'slate-react'
import Leaf from '../../components/Elements/Leaf'
import { CustomText } from '../../types'

describe('Leaf', () => {
  const createBaseProps = (leaf: CustomText): RenderLeafProps => ({
    attributes: { 'data-test': 'test' },
    children: 'Test text',
    leaf
  })

  describe('基本渲染', () => {
    it('应能渲染普通文本', () => {
      const leaf: CustomText = { text: 'Test text' }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toBeInTheDocument()
      expect(span).toHaveTextContent('Test text')
    })

    it('应能传递 attributes', () => {
      const leaf: CustomText = { text: 'Test text' }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveAttribute('data-test', 'test')
    })
  })

  describe('文本格式', () => {
    it('应能渲染粗体文本', () => {
      const leaf: CustomText = { text: 'Bold text', bold: true }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ fontWeight: 'bold' })
    })

    it('应能渲染斜体文本', () => {
      const leaf: CustomText = { text: 'Italic text', italic: true }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ fontStyle: 'italic' })
    })

    it('应能渲染下划线文本', () => {
      const leaf: CustomText = { text: 'Underlined text', underline: true }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ textDecoration: 'underline' })
    })

    it('未设置格式时应使用默认样式', () => {
      const leaf: CustomText = { text: 'Normal text' }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ fontWeight: 'normal' })
      expect(span).toHaveStyle({ fontStyle: 'normal' })
      expect(span).toHaveStyle({ textDecoration: 'none' })
    })
  })

  describe('组合格式', () => {
    it('应能同时渲染粗体和斜体', () => {
      const leaf: CustomText = { text: 'Bold italic', bold: true, italic: true }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ fontWeight: 'bold' })
      expect(span).toHaveStyle({ fontStyle: 'italic' })
    })

    it('应能同时渲染粗体、斜体和下划线', () => {
      const leaf: CustomText = { 
        text: 'All formats', 
        bold: true, 
        italic: true, 
        underline: true 
      }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ fontWeight: 'bold' })
      expect(span).toHaveStyle({ fontStyle: 'italic' })
      expect(span).toHaveStyle({ textDecoration: 'underline' })
    })
  })

  describe('注释功能', () => {
    it('应能渲染带注释的文本', () => {
      const leaf: CustomText = { 
        text: 'Annotated text',
        annotation: { id: 'test-id', content: 'Test annotation' }
      }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveAttribute('data-annotation', 'true')
      expect(span).toHaveAttribute('data-annotation-id', 'test-id')
      expect(span).toHaveAttribute('data-annotation-content', 'Test annotation')
    })

    it('带注释的文本应有边框样式', () => {
      const leaf: CustomText = { 
        text: 'Annotated text',
        annotation: { id: 'test-id', content: 'Test annotation' }
      }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ border: '1px dashed #F59E0B' })
      expect(span).toHaveStyle({ background: '#FEF3C7' })
      expect(span).toHaveStyle({ padding: '2px 4px' })
      expect(span).toHaveStyle({ borderRadius: '4px' })
    })

    it('带注释的文本应有指针样式', () => {
      const leaf: CustomText = { 
        text: 'Annotated text',
        annotation: { id: 'test-id', content: 'Test annotation' }
      }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ cursor: 'pointer' })
    })

    it('普通文本应使用文本样式', () => {
      const leaf: CustomText = { text: 'Normal text' }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ cursor: 'text' })
    })
  })

  describe('注释与格式组合', () => {
    it('应能同时渲染注释和格式', () => {
      const leaf: CustomText = { 
        text: 'Formatted annotated',
        bold: true,
        annotation: { id: 'test-id', content: 'Test annotation' }
      }
      const props = createBaseProps(leaf)
      
      const { container } = render(<Leaf {...props} />)
      const span = container.querySelector('span')
      
      expect(span).toHaveStyle({ fontWeight: 'bold' })
      expect(span).toHaveStyle({ border: '1px dashed #F59E0B' })
      expect(span).toHaveAttribute('data-annotation', 'true')
    })
  })
})
