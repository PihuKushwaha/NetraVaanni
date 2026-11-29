import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { median } from '../lib/eyeTracker.js'
import { beep, chime, speak } from '../lib/sound.js'

const STEPS = [
  { id: 'open', ms: 3500, icon: '👀', title: 'Screen ke beech mein dekhiye', sub: 'Aankhein normal khuli rakhiye', say: 'स्क्रीन के बीच में देखिए, आँखें खुली रखिए' },
  { id: 'left', ms: 2600, icon: '👈', title: 'Ab apni BAAYIN (left) taraf dekhiye', sub: 'Sir mat ghumaaiye, sirf aankhein', say: 'अब अपनी बाईं तरफ़ देखिए', gaze: true },
  { id: 'right', ms: 2600, icon: '👉', title: 'Ab apni DAAYIN (right) taraf dekhiye', sub: 'Sir mat ghumaaiye, sirf aankhein', say: 'अब अपनी दाईं तरफ़ देखिए', gaze: true },
  { id: 'closed', ms: 3500, icon: '😌', title: 'Ab aankhein BAND kijiye', sub: 'Beep aane tak band rakhiye', say: 'अब आँखें बंद कीजिए', skipFirstMs: 1000 },
]

export default function Calibration({ live, settings, onDone, onCancel, hasPrevious }) {
  const steps = STEPS.filter((s) => settings.gaze || !s.gaze)
  const [stepIdx, setStepIdx] = useState(-1) // -1 = intro, steps.length = result
  const [progress, setProgress] = useState(0)
  const [noFace, setNoFace] = useState(false)
  const [result, setResult] = useState(null)
  const samples = useRef({})

  useEffect(() => {
    if (stepIdx < 0 || stepIdx >= steps.length) return
    const step = steps[stepIdx]
    samples.current[step.id] = { ear: [], gaze: [] }
    if (settings.sounds) beep(700, 120)
    speak(step.say, { lang: 'hi-IN' })
    let elapsed = 0
    let last = performance.now()
    const t = setInterval(() => {
      const now = performance.now()
      const L = live.current
      setNoFace(!L.face)
      if (L.face) {
        elapsed += now - last
        if (elapsed > (step.skipFirstMs || 600)) {
          samples.current[step.id].ear.push(L.earRaw)
          samples.current[step.id].gaze.push(L.gaze)
        }
      }
      last = now
      setProgress(Math.min(1, elapsed / step.ms))
      if (elapsed >= step.ms) {
        clearInterval(t)
        if (stepIdx + 1 >= steps.length) finish(); else setStepIdx(stepIdx + 1)
      }
    }, 50)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx])

  function finish() {
    const s = samples.current
    const openEAR = median(s.open.ear)
    const closedEAR = median(s.closed.ear)
    const gazeCenter = median(s.open.gaze)
    let gazeDelta = 0.09
    let gazeSign = 1
    if (s.left && s.right) {
      gazeSign = median(s.left.gaze) >= median(s.right.gaze) ? 1 : -1
      const dl = Math.abs(median(s.left.gaze) - gazeCenter)
      const dr = Math.abs(median(s.right.gaze) - gazeCenter)
      gazeDelta = Math.max(0.04, Math.min(0.2, Math.min(dl, dr) * 0.6))
    }
    const gap = openEAR - closedEAR
    const ok = gap > 0.05 && openEAR > 0.12
    const threshold = closedEAR + gap * 0.45
    const r = { openEAR, closedEAR, threshold, gazeCenter, gazeDelta, gazeSign, ok, at: Date.now() }
    setResult(r)
    setStepIdx(steps.length)
    if (settings.sounds) chime()
    speak(ok ? 'कैलिब्रेशन पूरा हुआ' : 'कृपया दोबारा कोशिश करें', { lang: 'hi-IN' })
  }

  const step = steps[stepIdx]

  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
      <AnimatePresence mode="wait">
        {stepIdx === -1 && (
          <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl">
            <div className="text-7xl">🎯</div>
            <h2 className="mt-6 text-4xl font-bold">Calibration</h2>
            <p className="mt-4 text-lg text-slate-400">
              Har insaan ki aankh alag hoti hai. Agle ~12 second mein app aapki <b className="text-slate-200">khuli aur band aankh</b> naap ke
              aapke liye sahi threshold banayega. Awaaz ke nirdesh sunte rahiye.
            </p>
            <ul className="mx-auto mt-6 max-w-md space-y-2 text-left text-slate-300">
              <li>💡 Chehre pe achhi roshni ho (khidki peeche na ho)</li>
              <li>📏 Laptop se lagbhag 50–70 cm door rahein</li>
              <li>🙂 Poora chehra camera mein dikhe</li>
            </ul>
            <div className="mt-8 flex justify-center gap-4">
              <button className="btn-primary text-lg" onClick={() => setStepIdx(0)}>Shuru karein</button>
              {hasPrevious && <button className="btn-ghost" onClick={onCancel}>Pichla calibration use karein</button>}
            </div>
          </motion.div>
        )}

        {step && (
          <motion.div key={step.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}>
            <div className="relative mx-auto h-56 w-56">
              <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                <circle cx="50" cy="50" r="46" stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="none" />
                <circle cx="50" cy="50" r="46" stroke="url(#calg)" strokeWidth="5" fill="none" strokeLinecap="round"
                  strokeDasharray={289} strokeDashoffset={289 * (1 - progress)} />
                <defs><linearGradient id="calg"><stop offset="0" stopColor="#3fd3c4" /><stop offset="1" stopColor="#ffd84d" /></linearGradient></defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-8xl">{step.icon}</div>
            </div>
            <div className="mt-2 text-sm text-slate-500">Step {stepIdx + 1} / {steps.length}</div>
            <h2 className="mt-4 text-4xl font-bold">{step.title}</h2>
            <p className="mt-3 text-xl text-slate-400">{step.sub}</p>
            {noFace && <p className="mt-6 rounded-xl bg-red-500/15 px-4 py-2 text-red-300">⚠️ Chehra camera mein nahi dikh raha, thoda seedha baithiye</p>}
          </motion.div>
        )}

        {stepIdx === steps.length && result && (
          <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl">
            <div className="text-7xl">{result.ok ? '✅' : '⚠️'}</div>
            <h2 className="mt-5 text-4xl font-bold">{result.ok ? 'Calibration poora hua!' : 'Dobara koshish karein'}</h2>
            {!result.ok && <p className="mt-3 text-slate-400">Khuli aur band aankh mein fark saaf nahi mila. Roshni badhaiye aur aankhein poori band kijiye.</p>}
            <div className="mt-7 grid grid-cols-3 gap-3">
              {[['Khuli aankh EAR', result.openEAR], ['Band aankh EAR', result.closedEAR], ['Threshold', result.threshold]].map(([k, v]) => (
                <div key={k} className="glass rounded-2xl p-4"><div className="text-2xl font-bold text-teal-300">{v.toFixed(3)}</div><div className="text-xs text-slate-400">{k}</div></div>
              ))}
            </div>
            <div className="mt-8 flex justify-center gap-4">
              {result.ok && <button className="btn-primary text-lg" onClick={() => onDone(result)}>Aage badhein →</button>}
              <button className="btn-ghost" onClick={() => { setResult(null); setStepIdx(0) }}>Dobara calibrate karein</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
