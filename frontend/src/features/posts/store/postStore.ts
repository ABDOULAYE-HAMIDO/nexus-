import { create } from 'zustand'
import { Post } from '../types'

interface PostState {
  posts: Post[]
  currentPage: number
  hasMore: boolean
  isRefreshing: boolean
  setPosts: (posts: Post[]) => void
  appendPosts: (posts: Post[]) => void
  addPost: (post: Post) => void
  removePost: (id: number) => void
  updatePost: (id: number, updates: Partial<Post>) => void
  setPage: (page: number) => void
  setHasMore: (hasMore: boolean) => void
  setIsRefreshing: (refreshing: boolean) => void
  reset: () => void
}

const initialState = {
  posts: [],
  currentPage: 1,
  hasMore: true,
  isRefreshing: false,
}

export const usePostStore = create<PostState>((set) => ({
  ...initialState,
  setPosts: (posts) => set({ posts }),
  appendPosts: (posts) => set((state) => ({ posts: [...state.posts, ...posts] })),
  addPost: (post) => set((state) => ({ posts: [post, ...state.posts] })),
  removePost: (id) => set((state) => ({ posts: state.posts.filter((p) => p.id !== id) })),
  updatePost: (id, updates) => set((state) => ({
    posts: state.posts.map((p) => (p.id === id ? { ...p, ...updates } : p)),
  })),
  setPage: (page) => set({ currentPage: page }),
  setHasMore: (hasMore) => set({ hasMore }),
  setIsRefreshing: (refreshing) => set({ isRefreshing: refreshing }),
  reset: () => set(initialState),
}))
