import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Intro from './components/Intro.jsx'
import Landing from './components/Landing.jsx'
import NetraApp from './app/NetraApp.jsx'

export default function App() {
  // intro -> landing -> app
  const [stage, setStage] = useState('intro')

  return (
    <AnimatePresence mode="wait">
      {stage === 'intro' && (
        <motion.div key="intro" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          <Intro onDone={() => setStage('landing')} />
        </motion.div>
      )}
      {stage === 'landing' && (
        <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          <Landing onStart={() => { window.scrollTo(0, 0); setStage('app') }} />
        </motion.div>
      )}
      {stage === 'app' && (
        <motion.div key="app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
          <NetraApp onExit={() => setStage('landing')} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
