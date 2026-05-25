import { Link } from 'react-router-dom'

interface TextWithLinksProps {
  text: string
  className?: string
}

export function TextWithLinks({ text, className }: TextWithLinksProps) {
  const parts = text.split(/(@\w+|#\w+|https?:\/\/\S+)/g)

  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith('@')) {
          const username = part.slice(1)
          return (
            <Link key={i} to={`/profile/${username}`} className="text-accent-blue hover:underline">
              {part}
            </Link>
          )
        }
        if (part.startsWith('#')) {
          const tag = part.slice(1)
          return (
            <Link key={i} to={`/search?q=${tag}`} className="text-accent-blue hover:underline">
              {part}
            </Link>
          )
        }
        if (part.startsWith('http')) {
          return (
            <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-accent-blue hover:underline">
              {part}
            </a>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </span>
  )
}
