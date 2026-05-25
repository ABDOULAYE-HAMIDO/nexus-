import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MoreHorizontal, Trash2, Flag, Copy, Share2, Pencil, ChevronDown, ChevronUp, Check, X } from 'lucide-react'
import { clsx } from 'clsx'
import { Avatar } from '@/components/shared/Avatar'
import { TimeAgo } from '@/components/shared/TimeAgo'
import { TextWithLinks } from '@/components/shared/TextWithLinks'
import { Badge } from '@/components/shared/Badge'
import { Comment } from '../types'
import { CommentComposer } from './CommentComposer'

interface CommentItemProps {
  comment: Comment
  postId: number
  isOwn?: boolean
  onLike: () => void
  onDelete: () => void
  onReply: (content: string, image?: File | null) => void
  onUpdate?: (content: string) => void
  depth?: number
}

export function CommentItem({ comment, postId, isOwn, onLike, onDelete, onReply, onUpdate, depth = 0 }: CommentItemProps) {
  const [showReply, setShowReply] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [showReplies, setShowReplies] = useState(depth < 2)
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState(comment.content)

  if (depth >= 2) return null

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${postId}?comment=${comment.id}`)
    setShowMenu(false)
  }

  const shareComment = () => {
    if (navigator.share) {
      navigator.share({ title: 'Commentaire NEXUS', url: `${window.location.origin}/post/${postId}?comment=${comment.id}` })
    } else {
      copyLink()
    }
    setShowMenu(false)
  }

  const handleSaveEdit = () => {
    if (editContent.trim() && onUpdate) {
      onUpdate(editContent.trim())
    }
    setEditing(false)
  }

  const handleCancelEdit = () => {
    setEditContent(comment.content)
    setEditing(false)
  }

  return (
    <div className={clsx(depth > 0 && 'ml-10 pl-4 border-l border-[rgba(255,255,255,0.08)]')}>
      <div className="flex gap-3 py-3">
        <Link to={`/profile/${comment.author_username}`}>
          <Avatar src={comment.author_avatar} username={comment.author_username} size="sm" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="bg-primary-dark rounded-lg px-3 py-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <Link to={`/profile/${comment.author_username}`} className="text-sm font-medium text-text-primary hover:text-accent-red truncate">
                  {comment.author_username}
                </Link>
                <span className="text-xs text-text-secondary shrink-0">@{comment.author_username}</span>
                {comment.is_expert && (
                  <Badge variant="premium" size="sm">Expert</Badge>
                )}
              </div>
              <div className="relative">
                <button onClick={() => setShowMenu(!showMenu)} className="p-1 text-text-secondary hover:text-text-primary">
                  <MoreHorizontal size={14} />
                </button>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <div className="absolute right-0 top-full mt-1 z-20 bg-secondary-dark border border-[rgba(255,255,255,0.08)] rounded-lg p-1 shadow-xl w-44">
                      {isOwn && (
                        <button onClick={() => { setShowMenu(false); setEditing(true); setEditContent(comment.content) }} className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:bg-[rgba(255,255,255,0.05)] rounded-md w-full">
                          <Pencil size={14} /> Modifier
                        </button>
                      )}
                      <button onClick={copyLink} className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:bg-[rgba(255,255,255,0.05)] rounded-md w-full">
                        <Copy size={14} /> Copier le lien
                      </button>
                      <button onClick={shareComment} className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:bg-[rgba(255,255,255,0.05)] rounded-md w-full">
                        <Share2 size={14} /> Partager
                      </button>
                      <button onClick={() => { setShowMenu(false); window.open(`mailto:?subject=Signaler un commentaire&body=${encodeURIComponent(`${window.location.origin}/post/${postId}?comment=${comment.id}`)}`) }} className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:bg-[rgba(255,255,255,0.05)] rounded-md w-full">
                        <Flag size={14} /> Signaler
                      </button>
                      {isOwn && (
                        <>
                          <div className="border-t border-[rgba(255,255,255,0.08)] my-1" />
                          <button onClick={() => { onDelete(); setShowMenu(false) }} className="flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-[rgba(255,255,255,0.05)] rounded-md w-full">
                            <Trash2 size={14} /> Supprimer
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
            {editing ? (
              <div className="mt-1 space-y-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  maxLength={1000}
                  rows={2}
                  className="w-full bg-transparent text-sm text-text-primary placeholder-text-secondary focus:outline-none resize-none border border-[rgba(255,255,255,0.12)] rounded-lg p-2"
                  autoFocus
                />
                <div className="flex items-center gap-2">
                  <button onClick={handleSaveEdit} className="flex items-center gap-1 text-xs text-accent-red hover:text-[#d63a52] font-medium">
                    <Check size={12} /> Sauvegarder
                  </button>
                  <button onClick={handleCancelEdit} className="flex items-center gap-1 text-xs text-text-secondary hover:text-text-primary">
                    <X size={12} /> Annuler
                  </button>
                </div>
              </div>
            ) : (
              <>
                <TextWithLinks text={comment.content} className="text-sm text-text-primary mt-1" />
                {comment.image && (
                  <img src={comment.image} alt="" className="mt-2 max-h-48 rounded-lg object-cover" />
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 px-1">
            <button onClick={onLike} className={clsx('flex items-center gap-1 text-xs transition-colors', comment.is_liked_by_me ? 'text-accent-red' : 'text-text-secondary hover:text-accent-red')}>
              <Heart size={12} className={comment.is_liked_by_me ? 'fill-accent-red' : ''} />
              {comment.likes_count > 0 ? comment.likes_count : ''}
            </button>
            <button onClick={() => setShowReply(!showReply)} className="text-xs text-text-secondary hover:text-text-primary transition-colors">
              Répondre
            </button>
            <TimeAgo date={comment.created_at} className="text-xs text-text-secondary" />
          </div>
          {showReply && (
            <div className="mt-2">
              <CommentComposer postId={postId} parentId={comment.id} parentAuthor={comment.author_username} onSubmit={onReply} onCancel={() => setShowReply(false)} autoFocus />
            </div>
          )}
          {comment.replies && comment.replies.length > 0 && (
            <>
              {comment.replies_count > 1 && (
                <button onClick={() => setShowReplies(!showReplies)} className="flex items-center gap-1 text-xs text-accent-blue hover:text-accent-red mt-1 transition-colors">
                  {showReplies ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  {showReplies ? 'Masquer les réponses' : `Voir les ${comment.replies_count} réponses`}
                </button>
              )}
              {showReplies && comment.replies?.map((reply) => (
                <CommentItem key={reply.id} comment={reply} postId={postId} depth={depth + 1} isOwn={isOwn} onLike={onLike} onDelete={onDelete} onReply={onReply} onUpdate={onUpdate} />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
