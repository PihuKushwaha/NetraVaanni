import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Eye from './Eye.jsx'
import { PRESENTER } from '../config.js'

// Timeline (≈6.2s):
// 0 KVS logo in · 1 VVM logo joins · 2 logos rise, eye draws · 3 eye blinks, title reveals · done
const TIMELINE = [300, 1700, 3100, 4300, 6200]

export default function Intro({ onDone }) {
  const [phase, setPhase] = useState(-1)

  useEffect(() => {
    const timers = TIMELINE.map((t, i) => setTimeout(() => (i < 4 ? setPhase(i) : onDone()), t))
    const onKey = (e) => e.key === 'Escape' && onDone()
    window.addEventListener('keydown', onKey)
    return () => { timers.forEach(clearTimeout); window.removeEventListener('keydown', onKey) }
  }, [onDone])

  const particles = useMemo(
    () => Array.from({ length: 36 }, (_, i) => ({
      id: i, x: Math.random() * 100, y: Math.random() * 100, s: Math.random() * 3 + 1, d: Math.random() * 4 + 3,
    })),
    [],
  )

  const logosUp = phase >= 2
  const title = 'Netra Vaani'

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-ink-950">
      {/* ambient background */}
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div className="h-[80vmin] w-[80vmin] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(63,211,196,0.16), transparent 65%)' }}
          animate={{ scale: [0.8, 1.1, 0.95] }} transition={{ duration: 6, ease: 'easeInOut' }} />
      </div>
      {particles.map((p) => (
        <motion.span key={p.id} className="absolute rounded-full bg-teal-300"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s }}
          animate={{ opacity: [0, 0.8, 0], y: [0, -30] }} transition={{ duration: p.d, repeat: Infinity, delay: p.d / 3 }} />
      ))}

      {/* logos */}
      <motion.div className="absolute inset-x-0 flex items-center justify-center gap-10 md:gap-16"
        initial={{ top: '50%', y: '-50%' }}
        animate={logosUp ? { top: '9%', y: '0%', scale: 0.55 } : { top: '50%', y: '-50%', scale: 1 }}
        transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}>
        <AnimatePresence>
          {phase >= 0 && (
            <motion.div layout key="kvs" className="flex flex-col items-center"
              initial={{ opacity: 0, scale: 0.6, filter: 'blur(12px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, ease: 'easeOut', layout: { duration: 0.8, ease: [0.65, 0, 0.35, 1] } }}>
              <div className="relative">
                <motion.div className="absolute -inset-4 rounded-[2rem] border border-sun-400/40"
                  animate={{ opacity: [0, 1, 0.4], scale: [0.9, 1.05, 1] }} transition={{ duration: 1.4 }} />
                <img src="/logos/kvs.png" alt="Kendriya Vidyalaya Sangathan" className="h-40 w-auto rounded-3xl shadow-glowsun md:h-52" />
              </div>
            </motion.div>
          )}
          {phase >= 1 && (
            <motion.div layout key="vvm" className="flex flex-col items-center"
              initial={{ opacity: 0, x: 60, rotate: -25, scale: 0.6 }}
              animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
              <img src="/logos/vvm.png" alt="Vidyarthi Vigyan Manthan" className="h-44 w-44 rounded-full shadow-glowsun md:h-56 md:w-56" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* eye + title */}
      <div className="absolute inset-x-0 top-[34%] flex flex-col items-center md:top-[36%]">
        {phase >= 2 && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
            <Eye size={260} blinkKey={phase >= 3 ? 1 : 0} />
          </motion.div>
        )}
        {phase >= 3 && (
          <>
            <h1 className="mt-6 flex text-5xl font-extrabold tracking-tight md:text-7xl">
              {title.split('').map((c, i) => (
                <motion.span key={i} className="grad-text"
                  initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}>
                  {c === ' ' ? ' ' : c}
                </motion.span>
              ))}
            </h1>
            <motion.p className="mt-3 font-hindi text-lg text-slate-300 md:text-2xl"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
              जब शब्द रुक जाएँ, आँखें बोलेंगी
            </motion.p>
            <motion.p className="mt-6 text-xs uppercase tracking-[0.3em] text-slate-500 md:text-sm"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
              Presented by {PRESENTER.name} · {PRESENTER.school}
            </motion.p>
          </>
        )}
      </div>

      {/* progress + skip */}
      <motion.div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-teal-400 to-sun-400"
        initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 6.2, ease: 'linear' }} />
      <button onClick={onDone}
        className="absolute bottom-6 right-6 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-slate-300 backdrop-blur transition hover:bg-white/10">
        Skip ⏭
      </button>
    </div>
  )
}
