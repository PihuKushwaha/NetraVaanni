import { motion } from 'framer-motion'

// Stylised animated eye used in the intro and hero.
// draw: animate the outline being drawn. blinkKey: change it to trigger a blink.
export default function Eye({ size = 220, draw = true, blinkKey = 0, idleBlink = false, className = '' }) {
  const blink = idleBlink
    ? { scaleY: [1, 1, 0.06, 1, 1], transition: { duration: 4, times: [0, 0.8, 0.85, 0.9, 1], repeat: Infinity } }
    : blinkKey
      ? { scaleY: [1, 0.06, 1], transition: { duration: 0.45, ease: 'easeInOut' } }
      : { scaleY: 1 }

  return (
    <svg viewBox="0 0 240 140" width={size} height={(size * 140) / 240} className={className} aria-hidden>
      <defs>
        <radialGradient id="iris" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="45%" stopColor="#ffd84d" />
          <stop offset="100%" stopColor="#19b8a9" />
        </radialGradient>
        <linearGradient id="lid" x1="0" x2="1">
          <stop offset="0%" stopColor="#3fd3c4" />
          <stop offset="100%" stopColor="#ffd84d" />
        </linearGradient>
        <clipPath id="eyeClip">
          <path d="M12 70 C 55 12, 185 12, 228 70 C 185 128, 55 128, 12 70 Z" />
        </clipPath>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <motion.g style={{ originX: '120px', originY: '70px', transformBox: 'view-box' }} animate={blink} key={blinkKey}>
        {/* glow */}
        <path d="M12 70 C 55 12, 185 12, 228 70 C 185 128, 55 128, 12 70 Z" fill="#3fd3c4" opacity="0.18" filter="url(#soft)" />
        <g clipPath="url(#eyeClip)">
          <rect x="0" y="0" width="240" height="140" fill="#0a1426" />
          <motion.circle cx="120" cy="70" r="38" fill="url(#iris)"
            initial={draw ? { scale: 0 } : false} animate={{ scale: 1 }}
            transition={{ delay: draw ? 0.8 : 0, type: 'spring', stiffness: 120, damping: 12 }}
            style={{ originX: '120px', originY: '70px', transformBox: 'view-box' }} />
          <circle cx="120" cy="70" r="15" fill="#050b18" />
          <circle cx="131" cy="58" r="6" fill="#ffffff" opacity="0.9" />
          <circle cx="110" cy="82" r="2.5" fill="#ffffff" opacity="0.6" />
        </g>
        <motion.path
          d="M12 70 C 55 12, 185 12, 228 70 C 185 128, 55 128, 12 70 Z"
          fill="none" stroke="url(#lid)" strokeWidth="5" strokeLinecap="round"
          initial={draw ? { pathLength: 0 } : false} animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: 'easeInOut' }}
        />
      </motion.g>
    </svg>
  )
}
