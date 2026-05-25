import apiClient from './apiClient'

export interface UploadedMedia {
  id: number
  media_type: string
  original_filename: string
  file_url: string
  file_size: number
  mime_type: string
  status: string
  created_at: string
}

export const mediaService = {
  upload: async (file: File, mediaType?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    if (mediaType) formData.append('media_type', mediaType)
    const { data } = await apiClient.post<UploadedMedia>('/media/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  getMedia: async (id: number) => {
    const { data } = await apiClient.get<UploadedMedia>(`/media/${id}/`)
    return data
  },

  deleteMedia: async (id: number) => {
    await apiClient.delete(`/media/${id}/delete/`)
  },
}
