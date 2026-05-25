import React from 'react'
import { StyleProp, TextStyle } from 'react-native'
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'

export type AppIconFamily = 'ionicons' | 'material'

interface AppIconProps {
  name: string
  family?: AppIconFamily
  size?: number
  color?: string
  style?: StyleProp<TextStyle>
}

export function AppIcon({
  name,
  family = 'ionicons',
  size = 20,
  color = '#FFFFFF',
  style,
}: AppIconProps) {
  if (family === 'material') {
    return <MaterialCommunityIcons name={name as never} size={size} color={color} style={style} />
  }

  return <Ionicons name={name as never} size={size} color={color} style={style} />
}
