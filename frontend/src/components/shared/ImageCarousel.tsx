import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { clsx } from 'clsx'

interface ImageCarouselProps {
  images: { id: number; url: string; alt?: string }[]
  initialIndex?: number
  isOpen: boolean
  onClose: () => void
}

export function ImageCarousel({ images, initialIndex = 0, isOpen, onClose }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  const prev = () => setCurrentIndex((i) => (i > 0 ? i - 1 : images.length - 1))
  const next = () => setCurrentIndex((i) => (i < images.length - 1 ? i + 1 : 0))

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
        onClick={onClose}
      >
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 text-white hover:text-text-secondary">
          <X size={24} />
        </button>
        {images.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-4 p-2 text-white hover:text-text-secondary">
              <ChevronLeft size={32} />
            </button>
            <button onClick={next} className="absolute right-4 p-2 text-white hover:text-text-secondary">
              <ChevronRight size={32} />
            </button>
          </>
        )}
        <motion.img
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          src={images[currentIndex].url}
          alt={images[currentIndex].alt || ''}
          className="max-h-[90vh] max-w-[90vw] object-contain"
          onClick={(e) => e.stopPropagation()}
        />
        {images.length > 1 && (
          <div className="absolute bottom-4 flex gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={clsx(
                  'w-2 h-2 rounded-full transition-colors',
                  i === currentIndex ? 'bg-white' : 'bg-white/40'
                )}
              />
            ))}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
