import { motion } from 'framer-motion'

// Flat illustration of a patient in a hospital bed.
// mode="solution": Netra Vaani screen + speech bubble, caregiver brings water.
// mode="problem":  patient wants something, caregiver is confused.
export default function PatientScene({ mode = 'solution', className = '' }) {
  const solution = mode === 'solution'
  return (
    <svg viewBox="0 0 600 430" className={className} role="img"
      aria-label={solution ? 'Patient speaking through Netra Vaani' : 'Patient unable to communicate'}>
      <defs>
        <linearGradient id={`room-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#13284a" />
          <stop offset="100%" stopColor="#0a1426" />
        </linearGradient>
        <linearGradient id={`blanket-${mode}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#19b8a9" />
          <stop offset="100%" stopColor="#0f9488" />
        </linearGradient>
        <linearGradient id={`screen-${mode}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f1d36" />
          <stop offset="100%" stopColor="#050b18" />
        </linearGradient>
        <clipPath id={`roomclip-${mode}`}><rect x="10" y="10" width="580" height="410" rx="36" /></clipPath>
      </defs>
      <g clipPath={`url(#roomclip-${mode})`}>
      {/* room */}
      <rect x="10" y="10" width="580" height="410" rx="36" fill={`url(#room-${mode})`} />
      <rect x="10" y="345" width="580" height="75" rx="0" fill="#0b1830" />
      <path d="M10 345 H590" stroke="#1f3a63" strokeWidth="2" />

      {/* window */}
      <rect x="390" y="45" width="150" height="105" rx="10" fill="#0d2242" stroke="#24426f" strokeWidth="4" />
      <path d="M465 45 V150 M390 97 H540" stroke="#24426f" strokeWidth="4" />
      <circle cx="510" cy="75" r="14" fill="#ffd84d" opacity="0.9" />
      <circle cx="516" cy="70" r="12" fill="#0d2242" />

      {/* ECG monitor */}
      <rect x="40" y="45" width="120" height="78" rx="10" fill="#081120" stroke="#24426f" strokeWidth="3" />
      <motion.path d="M48 88 H78 L86 66 L96 108 L106 80 L112 88 H152" fill="none" stroke="#3fd3c4" strokeWidth="3"
        strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }}
        transition={{ duration: 2.2, repeat: Infinity, times: [0, 0.7, 1] }} />
      <path d="M100 123 V150" stroke="#24426f" strokeWidth="4" />

      {/* bed */}
      <rect x="52" y="190" width="26" height="160" rx="8" fill="#2a4a78" />
      <rect x="500" y="250" width="22" height="100" rx="8" fill="#2a4a78" />
      <rect x="70" y="268" width="445" height="34" rx="12" fill="#e8eef7" />
      <rect x="70" y="296" width="445" height="16" rx="6" fill="#2a4a78" />
      <rect x="96" y="312" width="10" height="34" fill="#2a4a78" />
      <rect x="480" y="312" width="10" height="34" fill="#2a4a78" />

      {/* pillow + patient */}
      <ellipse cx="135" cy="258" rx="52" ry="20" fill="#ffffff" />
      <circle cx="150" cy="236" r="27" fill="#d9a07a" />
      <path d="M124 230 C 124 205, 170 200, 177 228 C 165 218, 140 216, 124 230 Z" fill="#2b2118" />
      {/* eye – blinks */}
      <motion.ellipse cx="160" cy="238" rx="4" ry="3" fill="#2b2118"
        animate={{ scaleY: [1, 1, 0.1, 1, 1] }} transition={{ duration: 3, repeat: Infinity, times: [0, 0.7, 0.75, 0.8, 1] }}
        style={{ originX: '160px', originY: '238px', transformBox: 'view-box' }} />
      <path d="M156 250 Q 162 253 167 250" stroke="#8a4b33" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* blanket */}
      <path d="M170 248 C 230 236, 420 238, 505 252 L 505 280 L 170 282 Z" fill={`url(#blanket-${mode})`} />
      <path d="M200 262 C 260 256, 330 258, 380 262" stroke="#7ee8dc" strokeWidth="3" opacity="0.35" fill="none" />
      <path d="M190 258 C 215 252, 245 252, 268 258" stroke="#d9a07a" strokeWidth="11" strokeLinecap="round" fill="none" />

      {solution ? (
        <>
          {/* bedside arm + Netra Vaani screen */}
          <path d="M330 345 V205 Q330 190 315 190 H262" stroke="#4b6b99" strokeWidth="7" fill="none" strokeLinecap="round" />
          <g transform="rotate(-8 245 160)">
            <rect x="182" y="118" width="134" height="88" rx="9" fill={`url(#screen-${mode})`} stroke="#3fd3c4" strokeWidth="3" />
            <circle cx="249" cy="125" r="2.6" fill="#3fd3c4" />
            {[0, 1, 2].map((c) => [0, 1].map((r) => (
              <motion.rect key={`${c}-${r}`} x={192 + c * 40} y={135 + r * 33} width="34" height="26" rx="5"
                fill="#172a4a"
                animate={{ fill: ['#172a4a', '#172a4a', '#ffd84d', '#172a4a'] }}
                transition={{ duration: 6, repeat: Infinity, delay: (r * 3 + c), times: [0, 0.01, 0.08, 0.16] }} />
            )))}
          </g>
          {/* speech bubble */}
          <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -6] }}
            transition={{ duration: 4, repeat: Infinity, times: [0, 0.15, 0.85, 1] }}>
            <rect x="232" y="30" width="150" height="50" rx="25" fill="#ffd84d" />
            <path d="M262 78 L252 96 L280 79 Z" fill="#ffd84d" />
            <text x="307" y="62" textAnchor="middle" fontFamily="Noto Sans Devanagari, sans-serif" fontSize="19" fontWeight="700" fill="#050b18">पानी चाहिए 🔊</text>
          </motion.g>
          {/* caregiver bringing water */}
          <Caregiver x={440} happy />
          <g>
            <rect x="398" y="226" width="20" height="28" rx="3" fill="#bfe9ff" opacity="0.85" />
            <rect x="398" y="238" width="20" height="16" rx="3" fill="#59b7ff" />
          </g>
        </>
      ) : (
        <>
          {/* thought bubble */}
          <circle cx="198" cy="196" r="6" fill="#e8eef7" opacity="0.8" />
          <circle cx="215" cy="176" r="9" fill="#e8eef7" opacity="0.85" />
          <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <ellipse cx="262" cy="132" rx="58" ry="40" fill="#e8eef7" />
            <rect x="248" y="112" width="26" height="36" rx="4" fill="#bfe9ff" />
            <rect x="248" y="128" width="26" height="20" rx="4" fill="#59b7ff" />
          </motion.g>
          <Caregiver x={440} />
          <motion.text x="470" y="132" fontSize="44" fontWeight="800" fill="#ffd84d" textAnchor="middle"
            animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 1.6, repeat: Infinity }}
            style={{ originX: '470px', originY: '118px', transformBox: 'view-box' }}>?</motion.text>
        </>
      )}
      </g>
    </svg>
  )
}

function Caregiver({ x, happy = false }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* legs */}
      <rect x="10" y="300" width="14" height="46" rx="6" fill="#1b2b48" />
      <rect x="32" y="300" width="14" height="46" rx="6" fill="#1b2b48" />
      {/* kurta */}
      <path d="M0 210 Q 28 192 56 210 L 62 305 Q 28 315 -6 305 Z" fill="#f6c519" />
      <path d="M28 200 V 250" stroke="#d9a40f" strokeWidth="3" />
      {/* arms */}
      <path d={happy ? 'M4 222 Q -18 240 -28 232' : 'M4 222 Q -6 262 2 282'} stroke="#c98d68" strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M54 222 Q 66 262 58 282" stroke="#c98d68" strokeWidth="11" strokeLinecap="round" fill="none" />
      {/* head */}
      <circle cx="28" cy="170" r="25" fill="#c98d68" />
      <path d="M3 166 C 4 138, 52 136, 53 166 C 44 152, 14 152, 3 166 Z" fill="#1d140e" />
      <circle cx="46" cy="148" r="9" fill="#1d140e" />
      <circle cx="19" cy="171" r="2.6" fill="#1d140e" />
      <circle cx="36" cy="171" r="2.6" fill="#1d140e" />
      {happy
        ? <path d="M19 182 Q 28 190 37 182" stroke="#6b3420" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        : <path d="M21 186 Q 28 181 35 186" stroke="#6b3420" strokeWidth="2.5" fill="none" strokeLinecap="round" />}
    </g>
  )
}
