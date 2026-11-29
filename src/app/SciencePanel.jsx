import { useEffect, useRef, useState } from 'react'
import { LEFT_EYE_RING, RIGHT_EYE_RING, LEFT_EYE, RIGHT_EYE, LEFT_IRIS, RIGHT_IRIS } from '../lib/eyeTracker.js'

// Camera preview with face-mesh overlay + live EAR graph (the "science you can see")
export default function SciencePanel({ videoRef, live, calibration, settings }) {
  const overlayRef = useRef(null)
  const graphRef = useRef(null)
  const [stats, setStats] = useState({ ear: 0, closed: false, face: false, fps: 0, blinks: 0, gaze: 0.5, closedFor: 0 })

  useEffect(() => {
    let raf, lastStat = 0
    const draw = (t) => {
      raf = requestAnimationFrame(draw)
      const L = live.current
      drawOverlay(overlayRef.current, videoRef.current, L.landmarks, settings.showMesh, L.closed)
      drawGraph(graphRef.current, L.history, calibration?.threshold)
      if (t - lastStat > 120) {
        lastStat = t
        setStats({ ear: L.ear, closed: L.closed, face: L.face, fps: L.fps, blinks: L.blinks, gaze: L.gaze, closedFor: L.closedFor })
      }
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [live, videoRef, calibration, settings.showMesh])

  const longP = Math.min(1, stats.closedFor / settings.longBlinkMs)
  const gazeOff = calibration ? (stats.gaze - calibration.gazeCenter) * (calibration.gazeSign || 1) : 0

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
        <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full -scale-x-100 object-cover" />
        <canvas ref={overlayRef} className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${stats.face ? 'bg-teal-400/90 text-ink-950' : 'bg-red-500/90 text-white'}`}>
          {stats.face ? '● Chehra mila' : '● Chehra nahi dikh raha'}
        </div>
        {stats.closed && stats.closedFor > 600 && (
          <div className="absolute inset-x-3 bottom-3 rounded-xl bg-ink-950/80 p-2 text-xs backdrop-blur">
            <div className="mb-1 flex justify-between"><span>🚨 Emergency</span><span>{(stats.closedFor / 1000).toFixed(1)}s / {(settings.longBlinkMs / 1000).toFixed(1)}s</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-red-500" style={{ width: `${longP * 100}%` }} /></div>
          </div>
        )}
      </div>

      <div className="glass rounded-2xl p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">Live EAR graph</span>
          <span className="text-[10px] text-slate-500">— threshold</span>
        </div>
        <canvas ref={graphRef} width={680} height={180} className="h-24 w-full" />
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          <Stat label="EAR" value={stats.ear.toFixed(3)} color={stats.closed ? 'text-red-400' : 'text-teal-300'} />
          <Stat label="Aankh" value={stats.closed ? 'BAND' : 'KHULI'} color={stats.closed ? 'text-red-400' : 'text-teal-300'} />
          <Stat label="Blinks" value={stats.blinks} />
          <Stat label="FPS" value={stats.fps} />
        </div>
        {settings.gaze && calibration && (
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-slate-500"><span>👈 Left</span><span>Nazar</span><span>Right 👉</span></div>
            <div className="relative h-2 rounded-full bg-white/10">
              <div className="absolute top-0 h-2 w-px bg-white/30" style={{ left: `${50 - ((calibration.gazeDelta || 0.09) / 0.3) * 50}%` }} />
              <div className="absolute top-0 h-2 w-px bg-white/30" style={{ left: `${50 + ((calibration.gazeDelta || 0.09) / 0.3) * 50}%` }} />
              <div className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full bg-sun-400 transition-all"
                style={{ left: `${Math.max(0, Math.min(100, 50 - (gazeOff / 0.3) * 50))}%` }} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const Stat = ({ label, value, color = 'text-slate-100' }) => (
  <div className="rounded-xl bg-white/5 py-2">
    <div className={`text-sm font-bold ${color}`}>{value}</div>
    <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
  </div>
)

function drawOverlay(canvas, video, lm, show, closed) {
  if (!canvas || !video) return
  const w = canvas.clientWidth, h = canvas.clientHeight
  if (canvas.width !== w * 2) { canvas.width = w * 2; canvas.height = h * 2 }
  const c = canvas.getContext('2d')
  c.setTransform(2, 0, 0, 2, 0, 0)
  c.clearRect(0, 0, w, h)
  if (!lm || !show) return
  // video is object-cover + mirrored; map normalized coords onto the displayed box
  const vw = video.videoWidth || 4, vh = video.videoHeight || 3
  const scale = Math.max(w / vw, h / vh)
  const dw = vw * scale, dh = vh * scale, ox = (w - dw) / 2, oy = (h - dh) / 2
  const P = (i) => [ox + (1 - lm[i].x) * dw, oy + lm[i].y * dh]

  c.lineWidth = 1.5
  for (const ring of [LEFT_EYE_RING, RIGHT_EYE_RING]) {
    c.beginPath()
    ring.forEach((i, k) => { const [x, y] = P(i); k ? c.lineTo(x, y) : c.moveTo(x, y) })
    c.closePath()
    c.strokeStyle = closed ? 'rgba(248,113,113,0.95)' : 'rgba(126,232,220,0.95)'
    c.stroke()
  }
  for (const eye of [LEFT_EYE, RIGHT_EYE]) {
    // vertical measurement lines P2–P6 and P3–P5
    c.strokeStyle = 'rgba(255,216,77,0.95)'
    for (const [a, b] of [[1, 5], [2, 4]]) {
      const [x1, y1] = P(eye[a]); const [x2, y2] = P(eye[b])
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke()
    }
    eye.forEach((i) => { const [x, y] = P(i); c.fillStyle = '#ffd84d'; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill() })
  }
  if (lm.length > 473) {
    for (const i of [LEFT_IRIS, RIGHT_IRIS]) {
      const [x, y] = P(i); c.strokeStyle = '#3fd3c4'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.stroke()
    }
  }
}

function drawGraph(canvas, hist, threshold) {
  if (!canvas) return
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height
  c.clearRect(0, 0, w, h)
  const max = 0.45
  const y = (v) => h - (Math.min(v, max) / max) * (h - 10) - 5
  c.strokeStyle = 'rgba(255,255,255,0.06)'; c.lineWidth = 1
  for (let g = 0.1; g < max; g += 0.1) { c.beginPath(); c.moveTo(0, y(g)); c.lineTo(w, y(g)); c.stroke() }
  if (threshold) {
    c.setLineDash([10, 8]); c.strokeStyle = 'rgba(248,113,113,0.8)'; c.lineWidth = 2
    c.beginPath(); c.moveTo(0, y(threshold)); c.lineTo(w, y(threshold)); c.stroke(); c.setLineDash([])
  }
  if (hist.length < 2) return
  const step = w / 179
  const grad = c.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, '#3fd3c4'); grad.addColorStop(1, '#ffd84d')
  c.strokeStyle = grad; c.lineWidth = 4; c.lineJoin = 'round'
  c.beginPath()
  hist.forEach((v, i) => { const x = w - (hist.length - 1 - i) * step; i ? c.lineTo(x, y(v)) : c.moveTo(x, y(v)) })
  c.stroke()
}
