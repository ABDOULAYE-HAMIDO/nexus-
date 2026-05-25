import { create } from 'zustand'
import { Community } from '../types'

interface CommunityState {
  communities: Community[]
  currentCommunity: Community | null
  setCommunities: (communities: Community[]) => void
  setCurrentCommunity: (community: Community | null) => void
  addCommunity: (community: Community) => void
  updateCommunity: (id: number, updates: Partial<Community>) => void
}

export const useCommunityStore = create<CommunityState>((set) => ({
  communities: [],
  currentCommunity: null,
  setCommunities: (communities) => set({ communities }),
  setCurrentCommunity: (community) => set({ currentCommunity: community }),
  addCommunity: (community) => set((state) => ({ communities: [community, ...state.communities] })),
  updateCommunity: (id, updates) => set((state) => ({
    communities: state.communities.map((c) => (c.id === id ? { ...c, ...updates } : c)),
  })),
}))
