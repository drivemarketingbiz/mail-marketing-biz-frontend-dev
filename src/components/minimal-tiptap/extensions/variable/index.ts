import { mergeAttributes, Node } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { VariableComponent } from './variable-component'

export interface VariableOptions {
   HTMLAttributes: Record<string, any>
}

declare module '@tiptap/core' {
   interface Commands<ReturnType> {
      variable: {
         /**
          * Insert a variable node
          */
         insertVariable: (options: { id: string, text: string }) => ReturnType
      }
   }
}

export const Variable = Node.create<VariableOptions>({
   name: 'variable',

   group: 'inline',

   inline: true,

   atom: true,

   addOptions() {
      return {
         HTMLAttributes: {
            class: 'variable-tag',
         },
      }
   },

   addAttributes() {
      return {
         id: {
            default: null,
            parseHTML: element => element.getAttribute('data-id') || element.textContent?.replace('⚡ ', ''),
         },
         text: {
            default: null,
            parseHTML: element => element.getAttribute('data-text') || element.textContent?.replace('⚡ ', ''),
         },
      }
   },

   parseHTML() {
      return [
         {
            tag: 'span[data-type="variable"]',
         },
         {
            tag: 'span.variable-tag',
            getAttrs: (node) => {
               if (typeof node === 'string') return false
               return {}
            },
         },
      ]
   },

   renderHTML({ HTMLAttributes }) {
      return [
         'span',
         mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
            'data-type': 'variable',
            'data-id': HTMLAttributes.id,
            'data-text': HTMLAttributes.text,
            'contenteditable': 'false',
         }),
         `⚡ ${HTMLAttributes.text}`,
      ]
   },

   addCommands() {
      return {
         insertVariable: (options) => ({ commands }) => {
            return commands.insertContent({
               type: this.name,
               attrs: options,
            })
         },
      }
   },

   addNodeView() {
      return ReactNodeViewRenderer(VariableComponent)
   },
})

export default Variable 