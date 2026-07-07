const path = require('path')
const fs = require('fs')
const { app } = require('electron')
const logger = require('../utils/logger')

// Built-in sound definitions
const BUILT_IN_SOUNDS = [
  { id: 'bell',    name: 'Bell',        file: 'bell.mp3' },
  { id: 'alarm',   name: 'Alarm',       file: 'alarm.mp3' },
  { id: 'digital', name: 'Digital',     file: 'digital.mp3' },
  { id: 'piano',   name: 'Soft Piano',  file: 'piano.mp3' },
  { id: 'success', name: 'Success',     file: 'success.mp3' },
  { id: 'warning', name: 'Warning',     file: 'warning.mp3' },
]

function getSoundsDirectory() {
  return process.env.NODE_ENV === 'development'
    ? path.join(process.cwd(), 'src/assets/sounds')
    : path.join(process.resourcesPath, 'sounds')
}

function getSoundPath(soundId) {
  // Check if built-in
  const sound = BUILT_IN_SOUNDS.find((s) => s.id === soundId)
  if (sound) {
    return path.join(getSoundsDirectory(), sound.file)
  }
  // Check if custom file matches directly
  const customPath = path.join(getSoundsDirectory(), soundId)
  if (fs.existsSync(customPath)) {
    return customPath
  }
  return null
}

function getSoundList() {
  const list = [...BUILT_IN_SOUNDS]
  const dir = getSoundsDirectory()

  if (fs.existsSync(dir)) {
    try {
      const files = fs.readdirSync(dir)
      for (const file of files) {
        if (file.endsWith('.mp3') || file.endsWith('.wav')) {
          const id = file
          // Avoid duplicates with built-ins
          if (!list.some((s) => s.file.toLowerCase() === id.toLowerCase())) {
            const name = file
              .replace(/\.(mp3|wav)$/i, '')
              .replace(/[-_]/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase())
            list.push({ id, name, file, isCustom: true })
          }
        }
      }
    } catch (err) {
      logger.error('sound', 'Failed to scan sounds directory', { error: err.message })
    }
  }
  return list
}

module.exports = { getSoundsDirectory, getSoundPath, getSoundList, BUILT_IN_SOUNDS }
