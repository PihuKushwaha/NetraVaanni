import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Eye from '../components/Eye.jsx'
import SciencePanel from './SciencePanel.jsx'
import Calibration from './Calibration.jsx'
import PhraseBoard from './PhraseBoard.jsx'
import Keyboard from './Keyboard.jsx'
import Emergency from './Emergency.jsx'
import Settings from './Settings.jsx'
import { useEyeEngine, DEMO } from './useEyeEngine.js'
import { createBus } from './useScanner.js'
import { DEFAULT_SETTINGS, usePersistent, usePersistentList, loadCalibration, saveCalibration } from '../lib/store.js'
import { DEFAULT_PHRASES } from '../config.js'

export default function NetraApp({ onExit }) {
  const videoRef = useRef(null)
  const bus = useMemo(createBus, [])
  const [settings, setSettings] = usePersistent('nv-settings', DEFAULT_SETTINGS)
  const [phrases, setPhrases] = usePersistentList('nv-phrases', DEFAULT_PHRASES)
  const [previousCal] = useState(loadCalibration)
  const [calibration, setCalibration] = useState(DEMO ? { threshold: 0.2, gazeCenter: 0.5, gazeDelta: 0.09, gazeSign: 1 } : null)
  const [view, setView] = useState(DEMO ? 'board' : 'calibrate') // calibrate | board | keyboard
  const [paused, setPaused] = useState(false)
  const [emergency, setEmergency] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [toast, setToast] = useState(null)

  const engineCal = view === 'calibrate' ? null : calibration
  const { status, error, ready, live } = useEyeEngine({
    videoRef, calibration: engineCal, settings,
    onEvent: (e) => {
      if (emergency || showSettings) return
      if (e.type === 'long') { setEmergency(true); return }
      if (e.type === 'left' || e.type === 'right') flashToast(e.type === 'left' ? '👈 Left' : '👉 Right')
      bus.emit(e)
    },
  })

  function flashToast(t) { setToast(t); clearTimeout(flashToast.t); flashToast.t = setTimeout(() => setToast(null), 900) }

  // Keyboard shortcuts — handy for testing & as a backup during a demo
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || view === 'calibrate' || emergency) return
      if (e.code === 'Space') { e.preventDefault(); bus.emit({ type: 'blink' }) }
      if (e.code === 'ArrowLeft') bus.emit({ type: 'left' })
      if (e.code === 'ArrowRight') bus.emit({ type: 'right' })
      if (e.code === 'KeyP') setPaused((p) => !p)
      if (e.code === 'KeyE' && e.shiftKey) setEmergency(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bus, view, emergency])

  function finishCalibration(c) { setCalibration(c); saveCalibration(c); setView('board') }

  return (
    <div className={`flex h-screen flex-col bg-ink-950 ${settings.night ? 'night' : ''}`}>
      {/* top bar */}
      <header className="flex items-center justify-between border-b border-white/5 bg-ink-900/60 px-5 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <Eye size={42} draw={false} idleBlink />
          <span className="text-lg font-bold">Netra <span className="grad-text">Vaani</span></span>
          {view !== 'calibrate' && (
            <div className="ml-6 flex rounded-full bg-white/5 p-1 text-sm">
              {[['board', '🗂️ Phrases'], ['keyboard', '⌨️ Keyboard']].map(([v, l]) => (
                <button key={v} onClick={() => setView(v)} className={`rounded-full px-4 py-1.5 transition ${view === v ? 'bg-teal-400 font-semibold text-ink-950' : 'text-slate-300'}`}>{l}</button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {view !== 'calibrate' && (
            <button onClick={() => setPaused((p) => !p)} className={`rounded-full px-4 py-2 text-sm font-semibold ${paused ? 'bg-sun-400 text-ink-950' : 'bg-white/5 text-slate-200'}`}>
              {paused ? '▶️ Chalu karo' : '⏸ Roko'}
            </button>
          )}
          <IconBtn title="Night mode" onClick={() => setSettings((s) => ({ ...s, night: !s.night }))}>{settings.night ? '☀️' : '🌙'}</IconBtn>
          <IconBtn title="Calibrate" onClick={() => setView('calibrate')}>🎯</IconBtn>
          <IconBtn title="Settings" onClick={() => setShowSettings(true)}>⚙️</IconBtn>
          <IconBtn title="Bahar jao" onClick={onExit}>✕</IconBtn>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 gap-5 p-5 lg:grid-cols-[1fr_360px]">
        <main className="relative min-h-0">
          {error ? (
            <Centered><div className="text-6xl">⚠️</div><p className="mt-4 max-w-lg text-lg text-slate-300">{error}</p>
              <button className="btn-primary mt-6" onClick={() => location.reload()}>Dobara koshish karein</button></Centered>
          ) : !ready ? (
            <Centered>
              <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.6, repeat: Infinity }}><Eye size={180} draw={false} /></motion.div>
              <p className="mt-6 text-lg text-slate-300">{status}</p>
              <p className="mt-2 text-sm text-slate-500">Camera ki permission maange toh "Allow" dabaiye</p>
            </Centered>
          ) : view === 'calibrate' ? (
            <Calibration live={live} settings={settings} hasPrevious={!!previousCal}
              onDone={finishCalibration} onCancel={() => finishCalibration(previousCal)} />
          ) : view === 'board' ? (
            <PhraseBoard bus={bus} phrases={phrases} settings={settings} paused={paused} onOpenKeyboard={() => setView('keyboard')} />
          ) : (
            <Keyboard bus={bus} settings={settings} paused={paused} onBack={() => setView('board')} />
          )}
          <AnimatePresence>
            {paused && view !== 'calibrate' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-sun-400 px-5 py-2 font-semibold text-ink-950">⏸ Scanning ruki hui hai</motion.div>
            )}
            {toast && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-teal-400 px-6 py-2 text-lg font-bold text-ink-950">{toast}</motion.div>
            )}
          </AnimatePresence>
        </main>

        <aside className="hidden min-h-0 flex-col gap-3 overflow-y-auto lg:flex">
          <SciencePanel videoRef={videoRef} live={live} calibration={engineCal} settings={settings} />
          <div className="glass rounded-2xl p-4 text-xs leading-relaxed text-slate-400">
            <div className="mb-1 font-semibold text-slate-300">Kaise chalaayein</div>
            😉 Jaan-boojh ke blink = chuno · ⏱️ {(settings.longBlinkMs / 1000).toFixed(0)} sec aankh band = 🚨 emergency
            {settings.gaze && <> · 👈 / 👉 nazar = peeche / aage</>}
            <div className="mt-2 text-slate-500">Test ke liye keyboard: Space = blink, ← → = nazar, P = roko</div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {emergency && <Emergency sounds={settings.sounds} seconds={(settings.longBlinkMs / 1000).toFixed(1).replace('.0', '')} onStop={() => setEmergency(false)} />}
        {showSettings && (
          <Settings settings={settings} setSettings={setSettings} phrases={phrases} setPhrases={setPhrases}
            onRecalibrate={() => { setShowSettings(false); setView('calibrate') }} onClose={() => setShowSettings(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}

const IconBtn = ({ children, ...p }) => (
  <button {...p} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-lg transition hover:bg-white/10">{children}</button>
)
const Centered = ({ children }) => <div className="flex h-full flex-col items-center justify-center text-center">{children}</div>
