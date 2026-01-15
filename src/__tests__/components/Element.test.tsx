import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { RenderElementProps } from 'slate-react'
import Element from '../../components/Elements/Element'
import { CustomElement } from '../../types'

describe('Element', () => {
  const createBaseProps = (element: CustomElement): RenderElementProps => ({
    attributes: { 'data-test': 'test' },
    children: <span>Test content</span>,
    element
  })

  describe('段落元素', () => {
    it('应能渲染段落', () => {
      const element: CustomElement = { type: 'paragraph', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const paragraph = container.querySelector('p')
      
      expect(paragraph).toBeInTheDocument()
      expect(paragraph).toHaveTextContent('Test content')
      expect(paragraph).toHaveAttribute('data-test', 'test')
    })

    it('应使用正确的样式渲染段落', () => {
      const element: CustomElement = { type: 'paragraph', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const paragraph = container.querySelector('p')
      
      expect(paragraph).toHaveStyle({ margin: '0.5em 0' })
      expect(paragraph).toHaveStyle({ lineHeight: '1.7' })
    })
  })

  describe('标题元素', () => {
    it('应能渲染 H1 标题', () => {
      const element: CustomElement = { type: 'heading-one', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const heading = container.querySelector('h1')
      
      expect(heading).toBeInTheDocument()
      expect(heading).toHaveTextContent('Test content')
    })

    it('应能渲染 H2 标题', () => {
      const element: CustomElement = { type: 'heading-two', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const heading = container.querySelector('h2')
      
      expect(heading).toBeInTheDocument()
      expect(heading).toHaveTextContent('Test content')
    })

    it('应能渲染 H3 标题', () => {
      const element: CustomElement = { type: 'heading-three', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const heading = container.querySelector('h3')
      
      expect(heading).toBeInTheDocument()
      expect(heading).toHaveTextContent('Test content')
    })

    it('H1 应使用正确的字体大小', () => {
      const element: CustomElement = { type: 'heading-one', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const heading = container.querySelector('h1')
      
      expect(heading).toHaveStyle({ fontSize: '2em' })
      expect(heading).toHaveStyle({ fontWeight: '600' })
    })

    it('H2 应使用正确的字体大小', () => {
      const element: CustomElement = { type: 'heading-two', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const heading = container.querySelector('h2')
      
      expect(heading).toHaveStyle({ fontSize: '1.5em' })
      expect(heading).toHaveStyle({ fontWeight: '600' })
    })

    it('H3 应使用正确的字体大小', () => {
      const element: CustomElement = { type: 'heading-three', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const heading = container.querySelector('h3')
      
      expect(heading).toHaveStyle({ fontSize: '1.25em' })
      expect(heading).toHaveStyle({ fontWeight: '600' })
    })
  })

  describe('列表元素', () => {
    it('应能渲染无序列表', () => {
      const element: CustomElement = { type: 'bulleted-list', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const list = container.querySelector('ul')
      
      expect(list).toBeInTheDocument()
      expect(list).toHaveTextContent('Test content')
    })

    it('应能渲染有序列表', () => {
      const element: CustomElement = { type: 'numbered-list', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const list = container.querySelector('ol')
      
      expect(list).toBeInTheDocument()
      expect(list).toHaveTextContent('Test content')
    })

    it('应能渲染列表项', () => {
      const element: CustomElement = { type: 'list-item', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const listItem = container.querySelector('li')
      
      expect(listItem).toBeInTheDocument()
      expect(listItem).toHaveTextContent('Test content')
    })

    it('无序列表应有正确的填充', () => {
      const element: CustomElement = { type: 'bulleted-list', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const list = container.querySelector('ul')
      
      expect(list).toHaveStyle({ paddingLeft: '1.5em' })
    })

    it('有序列表应有正确的填充', () => {
      const element: CustomElement = { type: 'numbered-list', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const list = container.querySelector('ol')
      
      expect(list).toHaveStyle({ paddingLeft: '1.5em' })
    })
  })

  describe('属性传递', () => {
    it('应能传递所有 attributes 到元素', () => {
      const element: CustomElement = { type: 'paragraph', children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const paragraph = container.querySelector('p')
      
      expect(paragraph).toHaveAttribute('data-test', 'test')
    })
  })

  describe('默认情况', () => {
    it('未知类型应默认渲染为段落', () => {
      const element: CustomElement = { type: 'unknown-type' as any, children: [] }
      const props = createBaseProps(element)
      
      const { container } = render(<Element {...props} />)
      const paragraph = container.querySelector('p')
      
      expect(paragraph).toBeInTheDocument()
      expect(paragraph).toHaveTextContent('Test content')
    })
  })
})
