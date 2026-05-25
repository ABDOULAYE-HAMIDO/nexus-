import { useNavigate } from 'react-router-dom'
import { PostComposerModal } from '@/features/posts/components/PostComposer'

export default function ComposePage() {
  const navigate = useNavigate()
  return (
    <PostComposerModal
      open
      onClose={() => navigate(-1)}
      onSubmit={() => navigate('/')}
    />
  )
}
