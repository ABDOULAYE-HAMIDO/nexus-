import { useState } from 'react'
import { CommunityCard } from '../components/CommunityCard'
import { CreateCommunityModal } from '../components/CreateCommunityModal'
import { useCommunities, useCreateCommunity } from '../hooks/useCommunities'
import { useCommunityStore } from '../store/communityStore'
import { Button } from '@/components/ui/Button'
import { Plus } from 'lucide-react'
import { CreateCommunityPayload } from '../types'

export default function CommunitiesPage() {
  const [showCreate, setShowCreate] = useState(false)
  const { communities } = useCommunityStore()
  const { isLoading } = useCommunities()
  const createCommunity = useCreateCommunity()

  const handleCreate = (data: CreateCommunityPayload) => {
    createCommunity.mutate(data, { onSuccess: () => setShowCreate(false) })
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-text-primary">Communautés</h1>
        <Button icon={<Plus size={16} />} onClick={() => setShowCreate(true)}>Créer</Button>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="w-5 h-5 border-2 border-accent-red border-t-transparent rounded-full animate-spin" />
        </div>
      ) : communities.length === 0 ? (
        <div className="text-center py-12 text-text-secondary">
          Aucune communauté pour le moment
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {communities.map((community) => (
            <CommunityCard key={community.id} community={community} />
          ))}
        </div>
      )}
      <CreateCommunityModal isOpen={showCreate} onClose={() => setShowCreate(false)} onSubmit={handleCreate} loading={createCommunity.isPending} />
    </div>
  )
}
