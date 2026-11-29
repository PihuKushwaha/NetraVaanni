import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useBusEvent, useScanner } from './useScanner.js'
import { speak, beep, chime } from '../lib/sound.js'

const CONTROLS = [
  { label: '🔊 बोलो', type: 'speak' }, { label: '␣ Space', type: 'char', value: ' ' }, { label: '⌫ Mitao', type: 'del' },
  { label: '🧹 Saaf', type: 'clear' }, { label: '⬅ Phrases', type: 'back' },
]
const c = (s) => s.split(' ').map((ch) => ({ label: ch, type: 'char', value: ch }))
const m = (s) => s.split(' ').map((ch) => ({ label: `◌${ch}`, type: 'char', value: ch }))

// English rows are ordered by letter frequency (E T A O I N…) so common letters come first = less waiting
const LAYOUTS = {
  en: [CONTROLS, c('E T A O I N'), c('S H R D L U'), c('C M W F G Y'), c('P B V K J X'), [...c('Q Z . ?'), ...c('1 2')]],
  hi: [CONTROLS, c('अ आ इ ई उ ए ओ'), c('क ख ग च ज ट ड'), c('त थ द ध न प फ'), c('ब भ म य र ल व'), c('श स ह क्ष ज्ञ ऐ औ'), [...m('ा ि ी ु ू'), ...m('े ै ो ौ ं ्')]],
}

export default function Keyboard({ bus, settings, paused, onBack }) {
  const rows = LAYOUTS[settings.keyboardLang] || LAYOUTS.hi
  const [level, setLevel] = useState('row') // 'row' | 'key'
  const [row, setRow] = useState(0)
  const [text, setText] = useState('')
  const [flash, setFlash] = useState(null)
  const [passes, setPasses] = useState(0)

  const rowScan = useScanner(rows.length, settings.scanMs, !paused && level === 'row')
  const keyScan = useScanner(rows[row].length, settings.scanMs, !paused && level === 'key')

  // after 2 full passes through a row without choosing, go back to row scanning
  useEffect(() => {
    if (level !== 'key') return
    if (keyScan.index === 0 && keyScan.tick > 0) setPasses((p) => p + 1)
  }, [keyScan.tick]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (passes >= 2) { setLevel('row'); setPasses(0); rowScan.jump(0) } }, [passes]) // eslint-disable-line react-hooks/exhaustive-deps

  const lang = settings.keyboardLang === 'en' ? 'en-IN' : 'hi-IN'

  function press(key) {
    setFlash(key.label)
    setTimeout(() => setFlash(null), 400)
    if (key.type === 'char') setText((t) => t + key.value)
    if (key.type === 'del') setText((t) => [...t].slice(0, -1).join(''))
    if (key.type === 'clear') setText('')
    if (key.type === 'speak' && text.trim()) speak(text, { lang })
    if (key.type === 'back') onBack()
  }

  function onBlink() {
    if (settings.sounds) beep(880, 90)
    if (level === 'row') { setRow(rowScan.index); setLevel('key'); setPasses(-1); keyScan.jump(0) }
    else { if (settings.sounds) chime(); press(rows[row][keyScan.index]); setLevel('row'); rowScan.jump(0) }
  }

  useBusEvent(bus, (e) => {
    if (paused) return
    if (e.type === 'blink') onBlink()
    if (e.type === 'left') { setText((t) => [...t].slice(0, -1).join('')); if (settings.sounds) beep(440, 90) }
    if (e.type === 'right') { if (level === 'key') { setLevel('row'); rowScan.jump(row + 1) } else rowScan.jump(rowScan.index + 1) }
  })

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="glass flex min-h-[110px] items-center gap-4 rounded-3xl px-7 py-5">
        <div className={`flex-1 break-words text-4xl font-semibold leading-snug ${settings.keyboardLang === 'hi' ? 'font-hindi' : ''}`}>
          {text || <span className="text-slate-600">Yahan aapka vaakya dikhega…</span>}
          <motion.span className="ml-1 inline-block h-10 w-1 translate-y-1 bg-teal-400" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} />
        </div>
        <button onClick={() => text.trim() && speak(text, { lang })} className="btn-primary !px-5 !py-3">🔊</button>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {rows.map((r, ri) => {
          const rowActive = !paused && level === 'row' && rowScan.index === ri
          const inRow = level === 'key' && row === ri
          return (
            <div key={ri} className={`flex flex-1 gap-2 rounded-2xl p-2 transition-all duration-200 ${
              rowActive ? 'bg-teal-400/15 ring-4 ring-teal-400' : inRow ? 'bg-white/[0.06] ring-2 ring-teal-400/40' : ''}`}>
              {r.map((k, ki) => {
                const keyActive = !paused && inRow && keyScan.index === ki
                const flashing = flash === k.label && inRow
                const isControl = ri === 0
                return (
                  <button key={ki} onClick={() => press(k)}
                    className={`flex flex-1 items-center justify-center rounded-xl text-center font-bold transition-all duration-150 ${
                      isControl ? 'text-lg' : 'font-hindi text-3xl'} ${
                      flashing ? 'bg-sun-400 text-ink-950' : keyActive ? 'scale-105 bg-sun-400 text-ink-950 shadow-glowsun'
                        : isControl ? 'bg-teal-500/15 text-teal-200' : 'bg-white/[0.06] text-slate-100'}`}>
                    {k.label}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
      <div className="text-center text-sm text-slate-500">
        {level === 'row' ? '1️⃣ Pehle line chuniye (blink)' : '2️⃣ Ab akshar chuniye (blink)'} · 👈 left dekho = mitao · 👉 right dekho = agli line
      </div>
    </div>
  )
}
