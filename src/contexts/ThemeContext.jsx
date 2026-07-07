import React, { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [accentColor, setAccentColor] = useState('#6366f1')
  const [animationSpeed, setAnimationSpeed] = useState('normal')

  useEffect(() => {
    // Apply accent color as CSS variable
    document.documentElement.style.setProperty('--color-brand', accentColor)

    // Convert hex to RGB for rgba usage
    const r = parseInt(accentColor.slice(1, 3), 16)
    const g = parseInt(accentColor.slice(3, 5), 16)
    const b = parseInt(accentColor.slice(5, 7), 16)
    document.documentElement.style.setProperty('--color-brand-rgb', `${r},${g},${b}`)
  }, [accentColor])

  useEffect(() => {
    const speeds = { slow: '0.5', normal: '1', fast: '0.3', instant: '0' }
    document.documentElement.style.setProperty(
      '--animation-speed',
      speeds[animationSpeed] || '1'
    )
  }, [animationSpeed])

  return (
    <ThemeContext.Provider value={{ accentColor, setAccentColor, animationSpeed, setAnimationSpeed }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
