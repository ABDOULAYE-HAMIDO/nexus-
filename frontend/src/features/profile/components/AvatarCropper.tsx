import { useState, useCallback, useRef } from 'react'
import Cropper, { PixelCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

interface AvatarCropperProps {
  isOpen: boolean
  onClose: () => void
  image: string
  onCrop: (blob: Blob) => void
}

export function AvatarCropper({ isOpen, onClose, image, onCrop }: AvatarCropperProps) {
  const [crop, setCrop] = useState<PixelCrop>({ unit: 'px', width: 100, height: 100, x: 0, y: 0 })
  const imgRef = useRef<HTMLImageElement>(null)

  const handleCrop = useCallback(async () => {
    const img = imgRef.current
    if (!img) return
    const canvas = document.createElement('canvas')
    canvas.width = 400
    canvas.height = 400
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const scaleX = img.naturalWidth / img.width
    const scaleY = img.naturalHeight / img.height
    const sx = (crop.x || 0) * scaleX
    const sy = (crop.y || 0) * scaleY
    const sw = (crop.width || 100) * scaleX
    const sh = (crop.height || 100) * scaleY
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 400, 400)
    canvas.toBlob((blob) => {
      if (blob) onCrop(blob)
    }, 'image/jpeg', 0.9)
  }, [crop, onCrop])

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Recadrer la photo" size="md">
      <div className="p-6">
        <Cropper
          crop={crop}
          onChange={(c) => setCrop(c as PixelCrop)}
          aspect={1}
          circularCrop
        >
          <img ref={imgRef} src={image} alt="Avatar à recadrer" />
        </Cropper>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button onClick={handleCrop}>Appliquer</Button>
        </div>
      </div>
    </Modal>
  )
}
