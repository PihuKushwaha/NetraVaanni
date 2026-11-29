import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

// Science diagram: 6 eye landmarks and the Eye Aspect Ratio, animating open ⇄ closed.
export default function EyeDiagram({ className = '' }) {
  const [open, setOpen] = useState(true)
  useEffect(() => {
    const t = setInterval(() => setOpen((o) => !o), 2200)
    return () => clearInterval(t)
  }, [])

  const cy = 150
  const h = open ? 46 : 5 // half-height of the lid opening
  const p1 = { x: 70, y: cy }
  const p4 = { x: 390, y: cy }
  const p2 = { x: 170, y: cy - h }
  const p3 = { x: 290, y: cy - h }
  const p6 = { x: 170, y: cy + h }
  const p5 = { x: 290, y: cy + h }
  const ear = ((2 * h) * 2) / (2 * (p4.x - p1.x))
  const t = { type: 'spring', stiffness: 160, damping: 18 }

  const upper = `M ${p1.x} ${cy} C 130 ${cy - h * 1.35}, 330 ${cy - h * 1.35}, ${p4.x} ${cy}`
  const lower = `M ${p1.x} ${cy} C 130 ${cy + h * 1.35}, 330 ${cy + h * 1.35}, ${p4.x} ${cy}`

  return (
    <div className={className}>
      <svg viewBox="0 0 460 300" className="w-full">
        <rect x="0" y="0" width="460" height="300" rx="24" fill="#081120" />
        {/* iris, clipped by lids */}
        <clipPath id="ediag">
          <motion.path animate={{ d: `${upper} C 330 ${cy + h * 1.35}, 130 ${cy + h * 1.35}, ${p1.x} ${cy} Z` }} transition={t} />
        </clipPath>
        <g clipPath="url(#ediag)">
          <circle cx="230" cy={cy} r="44" fill="#ffd84d" opacity="0.85" />
          <circle cx="230" cy={cy} r="20" fill="#050b18" />
        </g>
        <motion.path animate={{ d: upper }} transition={t} stroke="#e8eef7" strokeWidth="4" fill="none" />
        <motion.path animate={{ d: lower }} transition={t} stroke="#e8eef7" strokeWidth="4" fill="none" />

        {/* measurement lines */}
        <line x1={p1.x} y1={cy} x2={p4.x} y2={cy} stroke="#3fd3c4" strokeWidth="2" strokeDasharray="6 6" />
        <motion.line animate={{ y1: p2.y, y2: p6.y }} x1={p2.x} x2={p6.x} transition={t} stroke="#ffd84d" strokeWidth="3" />
        <motion.line animate={{ y1: p3.y, y2: p5.y }} x1={p3.x} x2={p5.x} transition={t} stroke="#ffd84d" strokeWidth="3" />

        {[['P1', p1, -26, 5], ['P4', p4, 12, 5], ['P2', p2, -10, -14], ['P3', p3, -10, -14], ['P6', p6, -10, 28], ['P5', p5, -10, 28]].map(([label, p, dx, dy]) => (
          <g key={label}>
            <motion.circle animate={{ cx: p.x, cy: p.y }} transition={t} r="7" fill="#3fd3c4" stroke="#050b18" strokeWidth="2" />
            <motion.text animate={{ x: p.x + dx, y: p.y + dy }} transition={t} fill="#7ee8dc" fontSize="15" fontWeight="700">{label}</motion.text>
          </g>
        ))}

        <text x="24" y="276" fill="#94a3b8" fontSize="14">Aankh: <tspan fill={open ? '#3fd3c4' : '#f87171'} fontWeight="700">{open ? 'KHULI' : 'BAND'}</tspan></text>
        <text x="436" y="276" textAnchor="end" fill="#e8eef7" fontSize="18" fontWeight="700">
          EAR = <tspan fill={open ? '#3fd3c4' : '#f87171'}>{ear.toFixed(2)}</tspan>
        </text>
      </svg>
    </div>
  )
}
