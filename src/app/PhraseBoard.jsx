import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBusEvent, useScanner } from './useScanner.js'
import { speak, chime } from '../lib/sound.js'

const KEYBOARD_TILE = { id: '__keyboard', emoji: '⌨️', hi: 'अपना वाक्य लिखें', en: 'Keyboard', special: true }

export default function PhraseBoard({ bus, phrases, settings, paused, onOpenKeyboard }) {
  const items = [...phrases, KEYBOARD_TILE]
  const [spoken, setSpoken] = useState(null)
  const cooling = spoken !== null
  const { index, tick, jump } = useScanner(items.length, settings.scanMs, !paused && !cooling)

  function select(i) {
    const it = items[i]
    if (!it) return
    if (settings.sounds) chime()
    if (it.special) { onOpenKeyboard(); return }
    const text = settings.voiceLang.startsWith('hi') ? it.hi : (it.en || it.hi)
    speak(text, { lang: settings.voiceLang, audioId: it.id })
    setSpoken({ i, it })
    setTimeout(() => { setSpoken(null); jump(0) }, 2600)
  }

  useBusEvent(bus, (e) => {
    if (paused || cooling) return
    if (e.type === 'blink') select(index)
    if (e.type === 'left') jump(index - 1)
    if (e.type === 'right') jump(index + 1)
  })

  const cols = items.length > 12 ? 'grid-cols-4' : 'grid-cols-3'

  return (
    <div className="relative flex h-full flex-col">
      <div className={`grid flex-1 auto-rows-fr gap-4 ${cols}`}>
        {items.map((it, i) => {
          const active = !cooling && !paused && i === index
          const chosen = spoken?.i === i
          return (
            <motion.button key={it.id} onClick={() => select(i)}
              animate={{ scale: chosen ? 1.04 : active ? 1.03 : 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className={`relative flex flex-col items-center justify-center overflow-hidden rounded-3xl p-4 text-center transition-colors duration-200 ${
                chosen ? 'bg-sun-400 text-ink-950 shadow-glowsun'
                  : active ? 'bg-teal-400/20 text-white ring-4 ring-teal-400 shadow-glow'
                    : it.special ? 'border border-dashed border-white/20 bg-white/[0.03] text-slate-300'
                      : 'bg-white/[0.05] text-slate-200 ring-1 ring-white/10'}`}>
              <span className="text-5xl xl:text-6xl">{it.emoji}</span>
              <span className="mt-3 font-hindi text-2xl font-bold leading-tight xl:text-3xl">{it.hi}</span>
              <span className={`mt-1 text-sm ${chosen ? 'text-ink-800' : 'text-slate-400'}`}>{it.en}</span>
              {active && (
                <motion.div key={tick} className="absolute bottom-0 left-0 h-1.5 bg-gradient-to-r from-teal-300 to-sun-400"
                  initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: settings.scanMs / 1000, ease: 'linear' }} />
              )}
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence>
        {spoken && (
          <motion.div initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20 }}
            className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-fit -translate-y-1/2 rounded-[2rem] bg-ink-950/95 px-14 py-10 text-center shadow-2xl ring-2 ring-sun-400">
            <div className="text-7xl">{spoken.it.emoji}</div>
            <div className="mt-4 font-hindi text-5xl font-bold text-sun-400">🔊 {spoken.it.hi}</div>
            <div className="mt-2 text-xl text-slate-300">{spoken.it.en}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
