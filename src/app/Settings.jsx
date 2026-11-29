import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { set, del, keys } from 'idb-keyval'
import { DEFAULT_PHRASES } from '../config.js'
import { hasHindiVoice, speak } from '../lib/sound.js'
import { DEFAULT_SETTINGS } from '../lib/store.js'

export default function Settings({ settings, setSettings, phrases, setPhrases, onRecalibrate, onClose }) {
  const up = (k, v) => setSettings((s) => ({ ...s, [k]: v }))
  return (
    <motion.div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.aside initial={{ x: 480 }} animate={{ x: 0 }} exit={{ x: 480 }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-lg overflow-y-auto border-l border-white/10 bg-ink-900 p-7">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">⚙️ Settings</h2>
          <button onClick={onClose} className="btn-ghost !px-4 !py-2">✕ Band karo</button>
        </div>
        <p className="mt-1 text-sm text-slate-500">Ye settings family / caregiver ke liye hain.</p>

        <Section title="⏱️ Scanning ki speed">
          <Range label="Har option kitni der chamke" value={settings.scanMs} min={800} max={3500} step={100} fmt={(v) => `${(v / 1000).toFixed(1)} sec`} onChange={(v) => up('scanMs', v)} />
          <p className="text-xs text-slate-500">Naye user ke liye dheema (2–2.5 sec) rakhein, aadat hone pe tez karein.</p>
        </Section>

        <Section title="😉 Blink">
          <Range label="Kam se kam blink ki lambai" value={settings.minBlinkMs} min={120} max={700} step={10} fmt={(v) => `${v} ms`} onChange={(v) => up('minBlinkMs', v)} />
          <p className="text-xs text-slate-500">Isse chhoti, apne aap hone wali jhapak ignore hogi (aam taur pe ~100–150 ms).</p>
          <Range label="Emergency ke liye aankh band rakhni" value={settings.longBlinkMs} min={1500} max={4000} step={100} fmt={(v) => `${(v / 1000).toFixed(1)} sec`} onChange={(v) => up('longBlinkMs', v)} />
          <Toggle label="👈👉 Left/Right nazar se control" value={settings.gaze} onChange={(v) => up('gaze', v)} />
          <button className="btn-ghost mt-2 w-full justify-center" onClick={onRecalibrate}>🎯 Dobara calibrate karein</button>
        </Section>

        <Section title="🗣️ Bhasha aur awaaz">
          <Select label="Phrases ki awaaz" value={settings.voiceLang} onChange={(v) => up('voiceLang', v)} options={[['hi-IN', 'Hindi'], ['en-IN', 'English']]} />
          <Select label="Keyboard" value={settings.keyboardLang} onChange={(v) => up('keyboardLang', v)} options={[['hi', 'हिंदी (देवनागरी)'], ['en', 'English (A–Z)']]} />
          <VoiceCheck />
        </Section>

        <Section title="🖥️ Display">
          <Toggle label="🌙 Night mode (raat ke liye halki screen)" value={settings.night} onChange={(v) => up('night', v)} />
          <Toggle label="🕸️ Aankh ke points camera pe dikhao" value={settings.showMesh} onChange={(v) => up('showMesh', v)} />
          <Toggle label="🔔 Beep / chime awaazein" value={settings.sounds} onChange={(v) => up('sounds', v)} />
        </Section>

        <PhraseManager phrases={phrases} setPhrases={setPhrases} />

        <button className="mt-8 w-full text-sm text-slate-500 underline" onClick={() => setSettings(DEFAULT_SETTINGS)}>Settings default pe reset karein</button>
      </motion.aside>
    </motion.div>
  )
}

const Section = ({ title, children }) => (
  <section className="mt-7 space-y-3 rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/5">
    <h3 className="font-semibold text-teal-300">{title}</h3>{children}
  </section>
)

const Range = ({ label, value, min, max, step, fmt, onChange }) => (
  <label className="block">
    <div className="mb-1 flex justify-between text-sm"><span className="text-slate-300">{label}</span><span className="font-semibold text-sun-400">{fmt(value)}</span></div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-teal-400" />
  </label>
)

const Toggle = ({ label, value, onChange }) => (
  <button onClick={() => onChange(!value)} className="flex w-full items-center justify-between py-1 text-left text-sm text-slate-300">
    {label}
    <span className={`relative h-6 w-11 rounded-full transition ${value ? 'bg-teal-400' : 'bg-white/15'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${value ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
  </button>
)

const Select = ({ label, value, onChange, options }) => (
  <label className="flex items-center justify-between text-sm text-slate-300">{label}
    <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-lg bg-ink-800 px-3 py-2 text-slate-100 ring-1 ring-white/10">
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  </label>
)

function VoiceCheck() {
  const [ok, setOk] = useState(hasHindiVoice())
  useEffect(() => { const t = setTimeout(() => setOk(hasHindiVoice()), 800); return () => clearTimeout(t) }, [])
  return (
    <div className={`rounded-xl p-3 text-xs ${ok ? 'bg-teal-400/10 text-teal-200' : 'bg-sun-400/10 text-sun-400'}`}>
      {ok ? '✓ Is laptop pe Hindi awaaz available hai.' : '⚠️ Is browser mein Hindi awaaz nahi mili. Neeche phrases apni awaaz mein record kar lijiye, ya Google Chrome use kijiye.'}
      <button className="ml-2 underline" onClick={() => speak('नमस्ते, मैं नेत्र वाणी हूँ', { lang: 'hi-IN' })}>Test karo</button>
    </div>
  )
}

function PhraseManager({ phrases, setPhrases }) {
  const [recorded, setRecorded] = useState(new Set())
  const [recording, setRecording] = useState(null)
  const [form, setForm] = useState({ emoji: '🙏', hi: '', en: '' })
  const rec = useRef(null)

  const refresh = () => keys().then((k) => setRecorded(new Set(k.filter((x) => String(x).startsWith('audio:')).map((x) => x.slice(6))))).catch(() => {})
  useEffect(() => { refresh() }, [])

  async function startRec(id) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      const chunks = []
      mr.ondataavailable = (e) => chunks.push(e.data)
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        await set(`audio:${id}`, new Blob(chunks, { type: mr.mimeType || 'audio/webm' }))
        setRecording(null); refresh()
      }
      mr.start(); rec.current = mr; setRecording(id)
    } catch { alert('Microphone ki permission nahi mili.') }
  }
  const stopRec = () => rec.current?.stop()

  function add() {
    if (!form.hi.trim()) return
    setPhrases((p) => [...p, { id: `c${Date.now()}`, emoji: form.emoji || '💬', hi: form.hi.trim(), en: form.en.trim() }])
    setForm({ emoji: '🙏', hi: '', en: '' })
  }

  return (
    <Section title="🗂️ Phrases aur family ki awaaz">
      <p className="text-xs text-slate-500">🎙️ dabake phrase apni awaaz mein record karein. Recording ho toh wahi bajegi, warna computer ki awaaz.</p>
      <div className="space-y-2">
        {phrases.map((p) => (
          <div key={p.id} className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-2">
            <span className="text-2xl">{p.emoji}</span>
            <div className="flex-1 leading-tight"><div className="font-hindi font-semibold">{p.hi}</div><div className="text-xs text-slate-500">{p.en}</div></div>
            {recording === p.id
              ? <button onClick={stopRec} className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold">⏹ Stop</button>
              : <button onClick={() => startRec(p.id)} disabled={!!recording} className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs" title="Record">🎙️</button>}
            {recorded.has(p.id) && (
              <>
                <button onClick={() => speak(p.hi, { audioId: p.id })} className="rounded-lg bg-teal-400/20 px-2.5 py-1.5 text-xs" title="Suno">▶️</button>
                <button onClick={() => del(`audio:${p.id}`).then(refresh)} className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs" title="Recording hatao">🗑🎙️</button>
              </>
            )}
            <button onClick={() => setPhrases((all) => all.filter((x) => x.id !== p.id))} className="rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:text-red-400" title="Phrase hatao">✕</button>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-2 rounded-xl bg-ink-800 p-3">
        <div className="text-sm font-semibold">➕ Naya phrase</div>
        <div className="flex gap-2">
          <input value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} className="w-14 rounded-lg bg-ink-900 px-2 py-2 text-center text-xl" maxLength={4} />
          <input value={form.hi} onChange={(e) => setForm({ ...form, hi: e.target.value })} placeholder="Hindi mein (जैसे: बेटे को बुलाओ)" className="flex-1 rounded-lg bg-ink-900 px-3 py-2 font-hindi" />
        </div>
        <input value={form.en} onChange={(e) => setForm({ ...form, en: e.target.value })} placeholder="English (optional)" className="w-full rounded-lg bg-ink-900 px-3 py-2" />
        <button onClick={add} className="btn-primary w-full justify-center !py-2.5">Jodo</button>
      </div>
      <button className="text-xs text-slate-500 underline" onClick={() => setPhrases(DEFAULT_PHRASES)}>Default phrases wapas laao</button>
    </Section>
  )
}
