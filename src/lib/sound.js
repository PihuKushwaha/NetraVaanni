import { get } from 'idb-keyval'

let ctx
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)())

export function beep(freq = 880, ms = 120, vol = 0.15) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain()
    o.type = 'sine'; o.frequency.value = freq
    g.gain.setValueAtTime(vol, a.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + ms / 1000)
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + ms / 1000)
  } catch { /* audio not available */ }
}

export const chime = () => { beep(660, 90); setTimeout(() => beep(990, 140), 90) }

// Emergency siren (Web Audio, no file needed)
let siren = null
export function startSiren() {
  if (siren) return
  try {
    const a = ac(), o = a.createOscillator(), lfo = a.createOscillator(), lfoGain = a.createGain(), g = a.createGain()
    o.type = 'sawtooth'; o.frequency.value = 750
    lfo.frequency.value = 1.6; lfoGain.gain.value = 300
    lfo.connect(lfoGain).connect(o.frequency)
    g.gain.value = 0.18
    o.connect(g).connect(a.destination); o.start(); lfo.start()
    siren = { o, lfo }
  } catch { /* ignore */ }
}
export function stopSiren() {
  if (!siren) return
  try { siren.o.stop(); siren.lfo.stop() } catch { /* ignore */ }
  siren = null
}

// ---------- Speech ----------
let voices = []
const loadVoices = () => { voices = window.speechSynthesis?.getVoices() || [] }
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices
}
export const hasHindiVoice = () => voices.some((v) => v.lang?.toLowerCase().startsWith('hi'))

function pickVoice(lang) {
  const l = lang.toLowerCase()
  return voices.find((v) => v.lang?.toLowerCase() === l && /google|microsoft/i.test(v.name))
    || voices.find((v) => v.lang?.toLowerCase().startsWith(l.slice(0, 2)))
    || voices.find((v) => v.lang?.toLowerCase().startsWith('en-in'))
}

let currentAudio = null
/** Speak a phrase. Uses the family's recorded voice if one exists, else the browser voice. */
export async function speak(text, { lang = 'hi-IN', audioId } = {}) {
  window.speechSynthesis?.cancel()
  currentAudio?.pause()
  if (audioId) {
    const blob = await get(`audio:${audioId}`).catch(() => null)
    if (blob) {
      currentAudio = new Audio(URL.createObjectURL(blob))
      currentAudio.play().catch(() => {})
      return
    }
  }
  if (!window.speechSynthesis) return
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  const v = pickVoice(lang)
  if (v) u.voice = v
  u.rate = 0.92
  window.speechSynthesis.speak(u)
}
