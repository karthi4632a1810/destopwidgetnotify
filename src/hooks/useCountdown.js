import { useState, useEffect, useRef, useCallback } from 'react'
import { calculateCountdown } from '../services/countdownService'

/**
 * Returns live countdown data for a deadline, updating every second.
 * Uses a single shared interval via a global registry to avoid 100s of intervals.
 */

// Global tick registry
const tickListeners = new Set()
let globalInterval = null

function startGlobalTick() {
  if (globalInterval) return
  globalInterval = setInterval(() => {
    const now = Date.now()
    tickListeners.forEach((fn) => fn(now))
  }, 1000)
}

function stopGlobalTick() {
  if (tickListeners.size === 0 && globalInterval) {
    clearInterval(globalInterval)
    globalInterval = null
  }
}

export function useCountdown(deadlineIso) {
  const [countdown, setCountdown] = useState(() =>
    deadlineIso ? calculateCountdown(deadlineIso) : null
  )

  const deadlineRef = useRef(deadlineIso)
  deadlineRef.current = deadlineIso

  const tick = useCallback(() => {
    if (!deadlineRef.current) return
    setCountdown(calculateCountdown(deadlineRef.current))
  }, [])

  useEffect(() => {
    if (!deadlineIso) {
      setCountdown(null)
      return
    }

    // Immediate update
    setCountdown(calculateCountdown(deadlineIso))

    tickListeners.add(tick)
    startGlobalTick()

    return () => {
      tickListeners.delete(tick)
      stopGlobalTick()
    }
  }, [deadlineIso, tick])

  return countdown
}

/**
 * Batch countdown — for a list of tasks. Returns a Map of id -> countdown.
 * All tasks share a single interval.
 */
export function useBatchCountdown(tasks) {
  const [countdowns, setCountdowns] = useState(() => {
    const map = new Map()
    for (const t of tasks) {
      if (t.deadlineDate) map.set(t._id, calculateCountdown(t.deadlineDate))
    }
    return map
  })

  const tasksRef = useRef(tasks)
  tasksRef.current = tasks

  const tick = useCallback(() => {
    setCountdowns(() => {
      const map = new Map()
      for (const t of tasksRef.current) {
        if (t.deadlineDate) map.set(t._id, calculateCountdown(t.deadlineDate))
      }
      return map
    })
  }, [])

  useEffect(() => {
    tick() // immediate
    tickListeners.add(tick)
    startGlobalTick()
    return () => {
      tickListeners.delete(tick)
      stopGlobalTick()
    }
  }, [tick])

  return countdowns
}
