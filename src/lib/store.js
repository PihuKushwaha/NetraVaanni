import { useEffect, useState } from 'react'

export const DEFAULT_SETTINGS = {
  scanMs: 1600, // how long each option stays highlighted
  minBlinkMs: 250, // shorter blinks are treated as natural and ignored
  longBlinkMs: 2000, // emergency
  gaze: true,
  keyboardLang: 'hi', // 'hi' | 'en'
  voiceLang: 'hi-IN',
  night: false,
  showMesh: true,
  sounds: true,
}

export function usePersistent(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? { ...(typeof initial === 'object' && !Array.isArray(initial) ? initial : {}), ...JSON.parse(raw) } : initial
    } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ignore */ } }, [key, value])
  return [value, setValue]
}

export function usePersistentList(key, initial) {
  const [value, setValue] = useState(() => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : initial } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ignore */ } }, [key, value])
  return [value, setValue]
}

export function loadCalibration() {
  try { return JSON.parse(localStorage.getItem('nv-calibration')) } catch { return null }
}
export function saveCalibration(c) {
  try { localStorage.setItem('nv-calibration', JSON.stringify(c)) } catch { /* ignore */ }
}
