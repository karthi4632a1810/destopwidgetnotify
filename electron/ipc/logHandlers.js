const { ipcMain } = require('electron')
const { getLogs, clearLogs } = require('../database/logRepository')
const { getSoundList } = require('../services/soundService')

function registerLogHandlers() {
  ipcMain.handle('logs:getAll', (_, filters) => {
    return getLogs(filters)
  })

  ipcMain.handle('logs:clear', () => {
    clearLogs()
    return { success: true }
  })

  ipcMain.handle('sound:getList', () => {
    return getSoundList()
  })

  // Sound playback is handled in the renderer via HTML5 Audio
  // This handler just validates the sound exists
  ipcMain.handle('sound:play', (_, soundId, volume) => {
    const sounds = getSoundList()
    const sound = sounds.find((s) => s.id === soundId)
    if (!sound) return { success: false, error: 'Sound not found' }
    return { success: true, sound }
  })

  ipcMain.handle('sound:getAudioDataUrl', (_, soundId) => {
    const fs = require('fs')
    const { getSoundPath } = require('../services/soundService')
    const soundPath = getSoundPath(soundId)
    if (!soundPath || !fs.existsSync(soundPath)) return null
    try {
      const data = fs.readFileSync(soundPath)
      const mime = soundId.endsWith('.wav') ? 'audio/wav' : 'audio/mpeg'
      return `data:${mime};base64,${data.toString('base64')}`
    } catch (err) {
      return null
    }
  })

  ipcMain.handle('sound:upload', async (_, sourcePath) => {
    const fs = require('fs')
    const path = require('path')
    const { getSoundsDirectory } = require('../services/soundService')

    if (!fs.existsSync(sourcePath)) {
      return { success: false, error: 'Source file does not exist' }
    }

    try {
      const destDir = getSoundsDirectory()
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true })
      }

      const filename = path.basename(sourcePath)
      const destPath = path.join(destDir, filename)

      // Copy file to sounds directory
      fs.copyFileSync(sourcePath, destPath)

      return { success: true, filename }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('sound:stop', () => {
    return { success: true }
  })
}

module.exports = { registerLogHandlers }
