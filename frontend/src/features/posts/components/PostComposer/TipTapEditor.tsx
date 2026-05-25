import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import ImageExtension from '@tiptap/extension-image'
import MentionExtension from '@tiptap/extension-mention'
import { Bold, Italic, Heading2, List, ListOrdered, Quote, Link as LinkIcon, Image } from 'lucide-react'
import { useCallback, useEffect } from 'react'

interface TipTapEditorProps {
  content: string
  onChange: (html: string) => void
  placeholder?: string
}

export function TipTapEditor({ content, onChange, placeholder }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { class: 'text-accent-blue underline' },
      }),
      ImageExtension.configure({
        HTMLAttributes: { class: 'max-w-full rounded-lg' },
      }),
      MentionExtension.configure({
        suggestion: {
          items: () => [],
          render: () => ({}),
        },
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[200px] text-text-primary text-sm leading-relaxed',
        placeholder: placeholder || 'Rédigez votre article...',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [editor, content])

  const toggleBold = useCallback(() => editor?.chain().focus().toggleBold().run(), [editor])
  const toggleItalic = useCallback(() => editor?.chain().focus().toggleItalic().run(), [editor])
  const toggleHeading = useCallback(() => editor?.chain().focus().toggleHeading({ level: 2 }).run(), [editor])
  const toggleBulletList = useCallback(() => editor?.chain().focus().toggleBulletList().run(), [editor])
  const toggleOrderedList = useCallback(() => editor?.chain().focus().toggleOrderedList().run(), [editor])
  const toggleBlockquote = useCallback(() => editor?.chain().focus().toggleBlockquote().run(), [editor])

  const addLink = useCallback(() => {
    const url = prompt('URL du lien :')
    if (url) {
      editor?.chain().focus().setLink({ href: url }).run()
    }
  }, [editor])

  const addImage = useCallback(() => {
    const url = prompt('URL de l\'image :')
    if (url) {
      editor?.chain().focus().setImage({ src: url }).run()
    }
  }, [editor])

  if (!editor) return null

  const isBold = editor.isActive('bold')
  const isItalic = editor.isActive('italic')
  const isHeading = editor.isActive('heading', { level: 2 })
  const isBulletList = editor.isActive('bulletList')
  const isOrderedList = editor.isActive('orderedList')
  const isBlockquote = editor.isActive('blockquote')

  return (
    <div className="border border-[rgba(255,255,255,0.08)] rounded-xl overflow-hidden">
      <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-[rgba(255,255,255,0.08)] bg-primary-dark">
        <button type="button" onClick={toggleBold} className={`p-1.5 rounded ${isBold ? 'bg-accent-red/20 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'}`}>
          <Bold size={16} />
        </button>
        <button type="button" onClick={toggleItalic} className={`p-1.5 rounded ${isItalic ? 'bg-accent-red/20 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'}`}>
          <Italic size={16} />
        </button>
        <span className="w-px h-5 bg-[rgba(255,255,255,0.08)] mx-1" />
        <button type="button" onClick={toggleHeading} className={`p-1.5 rounded ${isHeading ? 'bg-accent-red/20 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'}`}>
          <Heading2 size={16} />
        </button>
        <button type="button" onClick={toggleBulletList} className={`p-1.5 rounded ${isBulletList ? 'bg-accent-red/20 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'}`}>
          <List size={16} />
        </button>
        <button type="button" onClick={toggleOrderedList} className={`p-1.5 rounded ${isOrderedList ? 'bg-accent-red/20 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'}`}>
          <ListOrdered size={16} />
        </button>
        <button type="button" onClick={toggleBlockquote} className={`p-1.5 rounded ${isBlockquote ? 'bg-accent-red/20 text-accent-red' : 'text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]'}`}>
          <Quote size={16} />
        </button>
        <span className="w-px h-5 bg-[rgba(255,255,255,0.08)] mx-1" />
        <button type="button" onClick={addLink} className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]">
          <LinkIcon size={16} />
        </button>
        <button type="button" onClick={addImage} className="p-1.5 rounded text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]">
          <Image size={16} />
        </button>
      </div>
      <div className="p-4 bg-secondary-dark">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
