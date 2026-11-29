import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { startSiren, stopSiren, speak } from '../lib/sound.js'

export default function Emergency({ onStop, sounds, seconds = 2 }) {
  useEffect(() => {
    speak('मदद चाहिए! मदद चाहिए!', { lang: 'hi-IN' })
    const t = sounds ? setTimeout(startSiren, 1600) : null
    return () => { clearTimeout(t); stopSiren() }
  }, [sounds])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="alarm-flash fixed inset-0 z-[60] flex flex-col items-center justify-center text-center text-white">
      <motion.div className="text-[9rem] leading-none" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>🚨</motion.div>
      <h1 className="mt-6 font-hindi text-7xl font-extrabold md:text-8xl">मदद चाहिए!</h1>
      <p className="mt-3 text-3xl font-semibold tracking-wide">EMERGENCY · HELP NEEDED</p>
      <p className="mt-6 max-w-xl text-lg text-red-100">Mareez ne {seconds} second tak aankhein band rakh ke emergency signal diya hai. Turant unke paas jaaiye.</p>
      <button onClick={onStop}
        className="mt-10 rounded-full bg-white px-10 py-5 text-xl font-bold text-red-700 shadow-2xl transition hover:scale-105 active:scale-95">
        ✋ Main aa gaya/gayi — Alarm band karo
      </button>
    </motion.div>
  )
}
