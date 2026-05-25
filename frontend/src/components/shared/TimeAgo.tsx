/**
 * Composant TimeAgo.
 * Affiche une date relative mise à jour en temps réel.
 * Ex: "il y a 2 minutes", "il y a 3 heures", "le 12 mai"
 *
 * Props :
 * - date: string | Date — date à afficher
 * - updateInterval?: number — intervalle de mise à jour en ms (défaut: 60000 = 1 min)
 */
import React, { useState, useEffect, useMemo } from 'react'
import { format, isThisYear } from 'date-fns'
import { fr } from 'date-fns/locale'

interface TimeAgoProps {
  date: string | Date
  updateInterval?: number
  className?: string
}

function formatTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMinutes = Math.floor(diffMs / 60000)

  if (diffMinutes < 1) return "à l'instant"
  if (diffMinutes < 60) return `il y a ${diffMinutes} min`

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `il y a ${diffHours}h`

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `il y a ${diffDays}j`

  // Au-delà d'une semaine : afficher la date
  if (isThisYear(date)) {
    return format(date, 'd MMM', { locale: fr })
  }
  return format(date, 'd MMM yyyy', { locale: fr })
}

export const TimeAgo: React.FC<TimeAgoProps> = ({
  date,
  updateInterval = 60000,
  className,
}) => {
  const dateObj = useMemo(() => typeof date === 'string' ? new Date(date) : date, [date])
  const [timeString, setTimeString] = useState(() => formatTime(dateObj))

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeString(formatTime(dateObj))
    }, updateInterval)
    return () => clearInterval(interval)
  }, [dateObj, updateInterval])

  return (
    <time
      dateTime={dateObj.toISOString()}
      title={format(dateObj, "d MMMM yyyy 'à' HH:mm", { locale: fr })}
      className={className}
    >
      {timeString}
    </time>
  )
}
