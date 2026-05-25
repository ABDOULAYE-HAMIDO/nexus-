import { useMutation } from '@tanstack/react-query'
import { postService } from '../services/postService'

export function useUploadMedia() {
  return useMutation({
    mutationFn: ({ file, mediaType }: { file: File; mediaType: 'image' | 'video' | 'audio' | 'document' }) =>
      postService.uploadMedia(file, mediaType),
  })
}
