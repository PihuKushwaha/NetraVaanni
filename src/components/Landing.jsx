import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import EyeDiagram from '../illustrations/EyeDiagram.jsx'
import Eye from './Eye.jsx'
import { PRESENTER } from '../config.js'

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}
const Reveal = ({ children, className = '', delay = 0 }) => (
  <motion.div className={className} variants={fadeUp} initial="hidden" whileInView="show"
    viewport={{ once: true, margin: '-80px' }} transition={{ delay }}>
    {children}
  </motion.div>
)

export default function Landing({ onStart }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid opacity-30" />
      <div className="pointer-events-none fixed -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-teal-500/10 blur-3xl" />
      <div className="pointer-events-none fixed -right-40 top-1/3 h-[460px] w-[460px] rounded-full bg-sun-400/[0.07] blur-3xl" />

      <Nav onStart={onStart} />
      <Hero onStart={onStart} />
      <Problem />
      <HowItWorks />
      <Science />
      <Comparison />
      <Features />
      <FinalCta onStart={onStart} />
      <Footer />
    </div>
  )
}

function Nav({ onStart }) {
  return (
    <motion.nav initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}
      className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <Eye size={46} draw={false} idleBlink />
          <span className="text-xl font-bold tracking-tight">Netra <span className="grad-text">Vaani</span></span>
        </div>
        <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <a href="#problem" className="hover:text-teal-300">Samasya</a>
          <a href="#how" className="hover:text-teal-300">Kaise kaam karta hai</a>
          <a href="#science" className="hover:text-teal-300">Science</a>
          <a href="#features" className="hover:text-teal-300">Features</a>
        </div>
        <div className="flex items-center gap-3">
          <img src="/logos/kvs.png" alt="KVS" className="hidden h-9 rounded-md sm:block" />
          <img src="/logos/vvm.png" alt="VVM" className="hidden h-10 sm:block" />
          <button onClick={onStart} className="btn-primary !px-5 !py-2 text-sm">App kholo →</button>
        </div>
      </div>
    </motion.nav>
  )
}

function Hero({ onStart }) {
  return (
    <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-16 lg:grid-cols-2 lg:pt-24">
      <div>
        <motion.span className="section-tag" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          Assistive Technology · {PRESENTER.event}
        </motion.span>
        <motion.h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl xl:text-7xl"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
          Aankhon se <br /><span className="grad-text">bolne ki taakat</span>
        </motion.h1>
        <motion.p className="mt-5 font-hindi text-2xl text-slate-300" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          जब शब्द रुक जाएँ, आँखें बोलेंगी
        </motion.p>
        <motion.p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }}>
          Lakwa, ALS ya stroke ke mareez jo bol ya hil nahi sakte, wo sirf <b className="text-slate-200">palak jhapka ke</b> apni baat
          keh sakte hain. Kisi bhi laptop ke camera se, <b className="text-slate-200">Hindi awaaz</b> mein, bilkul <b className="text-slate-200">free</b>.
        </motion.p>
        <motion.div className="mt-9 flex flex-wrap gap-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <button onClick={onStart} className="btn-primary text-lg">👁️ Shuru karein</button>
          <a href="#how" className="btn-ghost">Kaise kaam karta hai ↓</a>
        </motion.div>
        <motion.div className="mt-10 flex flex-wrap gap-3" initial="hidden" animate="show"
          variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 1.1 } } }}>
          {[['₹0', 'Koi hardware nahi'], ['हिंदी', 'Awaaz mein'], ['Offline', 'Bina internet'], ['Private', 'Video kahin nahi jaata']].map(([a, b]) => (
            <motion.div key={a} variants={fadeUp} className="glass rounded-2xl px-4 py-3">
              <div className="text-lg font-bold text-teal-300">{a}</div>
              <div className="text-xs text-slate-400">{b}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
      <motion.div className="relative" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 0.9 }}>
        <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-teal-400/20 to-sun-400/10 blur-2xl" />
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
          <SceneImage src="/images/patient-solution.png" alt="Patient Netra Vaani se paani maangta hai" badge="✓ Netra Vaani ke saath" good />
        </motion.div>
      </motion.div>
    </section>
  )
}

function SceneImage({ src, alt, badge, good = false }) {
  return (
    <div className="group relative overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-white/10">
      <img src={src} alt={alt} loading="lazy" className="w-full transition duration-700 group-hover:scale-[1.03]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-transparent" />
      <span className={`absolute bottom-4 left-4 rounded-full px-4 py-1.5 text-sm font-semibold backdrop-blur ${
        good ? 'bg-teal-400/90 text-ink-950' : 'bg-red-500/85 text-white'}`}>{badge}</span>
    </div>
  )
}
function Problem() {
  const cards = [
    ['🗣️', 'Bol nahi sakte', 'Stroke, ALS ya lakwe ke baad awaaz chali jaati hai.'],
    ['✋', 'Haath nahi hila sakte', 'Likhna ya touch screen chalana bhi mumkin nahi.'],
    ['👁️', 'Par aankh jhapka sakte hain', 'Palak aksar aakhri tak kaam karti hai. Yahi hamara raasta hai.'],
  ]
  return (
    <section id="problem" className="relative mx-auto max-w-7xl px-6 py-24">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <Reveal><SceneImage src="/images/patient-problem.png" alt="Maa samajh nahi paati ki patient ko kya chahiye" badge="✕ Bina Netra Vaani" /></Reveal>
        <div>
          <Reveal><span className="section-tag">Samasya</span></Reveal>
          <Reveal delay={0.1}><h2 className="mt-5 text-4xl font-bold leading-tight md:text-[2.7rem]">Dimaag sab samajhta hai,<br /><span className="grad-text">par shabd bahar nahi aate</span></h2></Reveal>
          <Reveal delay={0.2}><p className="mt-5 text-lg text-slate-400">
            Paani chahiye, dard ho raha hai, ya bas "haan/nahi" kehna hai, aur saamne wala samajh hi nahi paata.
            Hospitals ke communication devices lakhon ke hote hain, jo aam parivaar ki pahunch se bahar hain.
          </p></Reveal>
          <div className="mt-8 space-y-4">
            {cards.map(([e, t, d], i) => (
              <Reveal key={t} delay={0.25 + i * 0.1}>
                <div className="glass flex items-start gap-4 rounded-2xl p-5">
                  <span className="text-3xl">{e}</span>
                  <div><div className="font-semibold text-slate-100">{t}</div><div className="text-sm text-slate-400">{d}</div></div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ScanDemo() {
  const items = ['💧 पानी', '😣 दर्द', '👩‍⚕️ नर्स', '🍲 खाना', '✅ हाँ', '❌ नहीं']
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  useEffect(() => {
    let step = 0
    const t = setInterval(() => {
      step = (step + 1) % 12
      if (step === 8) setPicked(2)
      else if (step === 0) setPicked(null)
      if (step < 8) setI(step % 6)
    }, 750)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="glass rounded-3xl p-6">
      <div className="mb-4 flex items-center justify-between text-xs uppercase tracking-widest text-slate-500">
        <span>Live scanning demo</span>
        <span className={picked !== null ? 'text-sun-400' : ''}>{picked !== null ? '👁️ BLINK → चुना गया' : 'highlight chal raha hai…'}</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {items.map((it, k) => {
          const active = picked === null ? k === i : k === picked
          return (
            <motion.div key={it} animate={{ scale: active ? 1.06 : 1 }}
              className={`rounded-2xl px-3 py-5 text-center font-hindi text-lg font-semibold transition-colors duration-300 ${
                active ? (picked !== null ? 'bg-sun-400 text-ink-950 shadow-glowsun' : 'bg-teal-400/25 text-teal-200 ring-2 ring-teal-400') : 'bg-white/5 text-slate-300'}`}>
              {it}
            </motion.div>
          )
        })}
      </div>
      <motion.div className="mt-4 h-12 rounded-xl bg-ink-800 text-center font-hindi text-lg leading-[3rem] text-sun-400"
        animate={{ opacity: picked !== null ? 1 : 0.3 }}>
        {picked !== null ? '🔊 “नर्स को बुलाओ”' : '…'}
      </motion.div>
    </div>
  )
}

function HowItWorks() {
  const steps = [
    ['📷', 'Camera aankh dekhta hai', 'Laptop ka normal webcam chehre ke 478 points track karta hai, jinme aankh ke points bhi hain.'],
    ['✨', 'Options highlight hote hain', 'Screen pe phrases ek-ek karke chamakte hain, patient ko kuch dhoondhna nahi padta.'],
    ['😉', 'Blink = select', 'Jaan-boojh ke ki gayi palak ki jhapak se option chuna jaata hai.'],
    ['🔊', 'Hindi mein awaaz', 'Chuna gaya vaakya zor se bola jaata hai, family ki awaaz mein bhi.'],
  ]
  return (
    <section id="how" className="relative mx-auto max-w-7xl px-6 py-24">
      <Reveal className="text-center"><span className="section-tag">Kaise kaam karta hai</span></Reveal>
      <Reveal delay={0.1} className="text-center"><h2 className="mx-auto mt-5 max-w-3xl text-4xl font-bold md:text-5xl">Dekhna nahi, bas <span className="grad-text">sahi waqt pe jhapakna</span></h2></Reveal>
      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          {steps.map(([e, t, d], k) => (
            <Reveal key={t} delay={k * 0.1}>
              <div className="flex gap-5">
                <div className="flex flex-col items-center">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/30 to-sun-400/20 text-2xl ring-1 ring-white/10">{e}</div>
                  {k < steps.length - 1 && <div className="mt-2 w-px flex-1 bg-gradient-to-b from-teal-400/50 to-transparent" />}
                </div>
                <div className="pb-4"><div className="text-sm font-semibold text-teal-300">Step {k + 1}</div>
                  <div className="text-xl font-semibold">{t}</div><div className="mt-1 text-slate-400">{d}</div></div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}><ScanDemo />
          <div className="mt-5 grid grid-cols-3 gap-3 text-center text-sm">
            {[['😉', 'Blink', 'Select'], ['⏱️', 'Lamba blink (2 sec)', '🚨 Emergency'], ['👈 👉', 'Left / Right dekho', 'Peeche / Aage']].map(([e, a, b]) => (
              <div key={a} className="glass rounded-2xl p-4"><div className="text-2xl">{e}</div><div className="mt-1 font-medium">{a}</div><div className="text-xs text-teal-300">{b}</div></div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Science() {
  return (
    <section id="science" className="relative mx-auto max-w-7xl px-6 py-24">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Reveal><span className="section-tag">Science</span></Reveal>
          <Reveal delay={0.1}><h2 className="mt-5 text-4xl font-bold leading-tight md:text-5xl">Andaaza nahi, <span className="grad-text">geometry</span></h2></Reveal>
          <Reveal delay={0.2}><p className="mt-5 text-lg text-slate-400">
            Har aankh pe 6 points (P1–P6) track hote hain. Palak ki oonchai ko aankh ki chaudai se bhaag dene pe milta hai
            <b className="text-slate-200"> Eye Aspect Ratio (EAR)</b>. Khuli aankh pe EAR lagbhag 0.25–0.35 hota hai, aur band hote hi ye shoonya ke paas gir jaata hai.
          </p></Reveal>
          <Reveal delay={0.3}>
            <div className="glass mt-7 rounded-2xl p-6 text-center">
              <div className="text-sm uppercase tracking-widest text-slate-500">Formula</div>
              <div className="mt-3 text-2xl font-semibold md:text-3xl">
                EAR = <span className="inline-flex flex-col align-middle text-lg md:text-xl">
                  <span className="border-b border-slate-400 px-2 pb-1">|P2 − P6| + |P3 − P5|</span>
                  <span className="pt-1">2 × |P1 − P4|</span>
                </span>
              </div>
            </div>
          </Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ['🎯 Calibration', 'Har vyakti ki aankh alag hai, isliye app pehle khuli aur band aankh naap ke uska khud ka threshold banata hai.'],
              ['⏱️ Blink ki lambai', 'Apne aap hone wali jhapak bahut chhoti hoti hai. App sirf jaan-boojh ke ki gayi lambi jhapak ko maanta hai.'],
              ['👁️ Iris tracking', 'Putli aankh ke kone se kitni door hai, isse pata chalta hai ki left dekha ya right.'],
              ['🔒 Privacy', 'Saari processing laptop ke andar hoti hai. Video kahin upload nahi hota.'],
            ].map(([t, d], k) => (
              <Reveal key={t} delay={0.35 + k * 0.08}><div className="glass h-full rounded-2xl p-5"><div className="font-semibold">{t}</div><div className="mt-1 text-sm text-slate-400">{d}</div></div></Reveal>
            ))}
          </div>
        </div>
        <Reveal delay={0.2}>
          <EyeDiagram className="overflow-hidden rounded-3xl shadow-glow ring-1 ring-white/10" />
          <p className="mt-4 text-center text-sm text-slate-500">Diagram: palak band hote hi peeli lines chhoti hoti hain aur EAR gir jaata hai</p>
        </Reveal>
      </div>
    </section>
  )
}

function Comparison() {
  const rows = [
    ['Kaise select hota hai', 'Patient kisi letter ko ghoorta hai', 'Screen highlight karti hai, patient blink karta hai'],
    ['Camera kya pakadta hai', 'Aankh screen pe exact kahan dekh rahi hai', 'Sirf aankh khuli hai ya band'],
    ['Normal camera se accuracy', 'Kam: sir thoda hile toh galat letter', 'Zyada: blink ek saaf signal hai'],
    ['Hardware', 'Mehenge infrared eye-trackers', 'Koi bhi laptop ya phone camera'],
    ['Kharcha', 'Lakhon rupaye', '₹0'],
  ]
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-24">
      <Reveal className="text-center"><span className="section-tag">Tulna</span></Reveal>
      <Reveal delay={0.1} className="text-center"><h2 className="mt-5 text-4xl font-bold md:text-5xl">Gaze Typing vs <span className="grad-text">Netra Vaani</span></h2></Reveal>
      <Reveal delay={0.2}>
        <div className="glass mt-12 overflow-hidden rounded-3xl">
          <div className="grid grid-cols-3 bg-white/5 text-sm font-semibold uppercase tracking-wider">
            <div className="p-5 text-slate-500"></div>
            <div className="p-5 text-slate-400">Gaze Typing</div>
            <div className="bg-teal-400/10 p-5 text-teal-300">Netra Vaani (Blink Scanning)</div>
          </div>
          {rows.map(([a, b, c]) => (
            <div key={a} className="grid grid-cols-3 border-t border-white/5">
              <div className="p-5 font-medium">{a}</div>
              <div className="p-5 text-slate-400">{b}</div>
              <div className="bg-teal-400/[0.06] p-5 text-slate-100">✓ {c}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}

function Features() {
  const f = [
    ['🎯', 'Calibration', '10 second mein har vyakti ki aankh ke hisaab se setup.'],
    ['🗂️', 'Phrase Board', 'Roz ki zarooraton ke bade, saaf phrases.'],
    ['⌨️', 'Keyboard Mode', 'Row–column scanning se apni marzi ka vaakya likho.'],
    ['🚨', 'Emergency', '2 second lamba blink = tez alarm aur laal screen.'],
    ['🎙️', 'Family ki awaaz', 'Har phrase apni awaaz mein record karo.'],
    ['➕', 'Custom Phrases', '"Beta ko bulao", "TV band karo": apne phrases jodo.'],
    ['📈', 'Live Science Panel', 'Real-time EAR graph aur face-mesh overlay.'],
    ['🌙', 'Night Mode + Offline', 'Raat ke liye halki screen, bina internet bhi chale.'],
  ]
  return (
    <section id="features" className="relative mx-auto max-w-7xl px-6 py-24">
      <Reveal className="text-center"><span className="section-tag">Features</span></Reveal>
      <Reveal delay={0.1} className="text-center"><h2 className="mt-5 text-4xl font-bold md:text-5xl">Sab kuch jo <span className="grad-text">ek mareez ko chahiye</span></h2></Reveal>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {f.map(([e, t, d], k) => (
          <Reveal key={t} delay={k * 0.06}>
            <motion.div whileHover={{ y: -6 }} className="glass group h-full rounded-3xl p-6 transition hover:border-teal-400/40">
              <div className="text-4xl transition group-hover:scale-110">{e}</div>
              <div className="mt-4 text-lg font-semibold">{t}</div>
              <div className="mt-1 text-sm text-slate-400">{d}</div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function FinalCta({ onStart }) {
  return (
    <section className="relative mx-auto max-w-5xl px-6 py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-teal-500/25 via-ink-800 to-sun-400/15 p-12 text-center ring-1 ring-white/10">
          <div className="mx-auto w-fit"><Eye size={140} draw={false} idleBlink /></div>
          <h2 className="mt-6 text-4xl font-bold md:text-5xl">Har aawaaz zaroori hai</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">Camera on karo, 10 second calibration karo, aur aankhon se bolna shuru karo.</p>
          <button onClick={onStart} className="btn-primary mt-8 text-lg">👁️ Netra Vaani shuru karein</button>
        </div>
      </Reveal>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-white/5 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
        <div className="text-sm text-slate-500">
          <div className="font-semibold text-slate-300">Netra Vaani</div>
          Presented by {PRESENTER.name} · {PRESENTER.school} · {PRESENTER.event}
        </div>
        <div className="flex items-center gap-4">
          <img src="/logos/kvs.png" alt="Kendriya Vidyalaya Sangathan" className="h-12 rounded-lg" />
          <img src="/logos/vvm.png" alt="Vidyarthi Vigyan Manthan" className="h-14" />
        </div>
      </div>
    </footer>
  )
}
