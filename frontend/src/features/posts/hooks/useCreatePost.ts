import { useMutation, useQueryClient } from '@tanstack/react-query'
import { postService } from '../services/postService'
import { usePostStore } from '../store/postStore'
import { CreatePostPayload } from '../types'

export function useCreatePost() {
  const queryClient = useQueryClient()
  const addPost = usePostStore((state) => state.addPost)

  return useMutation({
    mutationFn: (payload: CreatePostPayload) => postService.createPost(payload),
    onSuccess: (data) => {
      addPost(data)
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })
}
