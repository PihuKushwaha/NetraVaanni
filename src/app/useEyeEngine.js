import { useEffect, useRef, useState } from 'react'
export const DEMO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('demo')

import { createLandmarker, measure, BlinkDetector, GazeDetector } from '../lib/eyeTracker.js'

/**
 * Starts the camera + MediaPipe and runs the detection loop.
 * Live numbers are kept in `live.current` (no re-render per frame);
 * blink / long / left / right events are sent to onEvent.
 */
export function useEyeEngine({ videoRef, calibration, settings, onEvent }) {
  const [status, setStatus] = useState('Camera shuru ho raha hai…')
  const [error, setError] = useState(null)
  const [ready, setReady] = useState(false)
  const live = useRef({ ear: 0, earRaw: 0, gaze: 0.5, closed: false, closedFor: 0, face: false, fps: 0, history: [], landmarks: null, blinks: 0 })
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent
  const settingsRef = useRef(settings)
  settingsRef.current = settings

  const blink = useRef(null)
  const gaze = useRef(null)

  // keep detectors in sync with calibration/settings
  useEffect(() => {
    if (!calibration) { blink.current = null; gaze.current = null; return }
    const opts = { threshold: calibration.threshold, minMs: settings.minBlinkMs, longMs: settings.longBlinkMs, maxMs: Math.min(1500, settings.longBlinkMs - 200) }
    if (blink.current) blink.current.set(opts); else blink.current = new BlinkDetector(opts)
    gaze.current = new GazeDetector({ center: calibration.gazeCenter, delta: calibration.gazeDelta || 0.09, sign: calibration.gazeSign || 1 })
  }, [calibration, settings.minBlinkMs, settings.longBlinkMs])

  useEffect(() => {
    let stream, landmarker, raf, cancelled = false
    let lastVideoTime = -1, frames = 0, fpsT = performance.now()

    async function start() {
      if (DEMO) { setStatus('Demo mode'); setReady(true); return }
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('NO_CAMERA_API')
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false })
        if (cancelled) return
        const v = videoRef.current
        v.srcObject = stream
        await v.play()
        landmarker = await createLandmarker(setStatus)
        if (cancelled) return
        setStatus('Taiyaar')
        setReady(true)
        loop()
      } catch (e) {
        console.error(e)
        if (cancelled) return
        const name = e?.name || e?.message
        setError(
          name === 'NotAllowedError' ? 'Camera ki permission nahi mili. Browser ke address bar mein camera icon pe click karke "Allow" karein.'
            : name === 'NotFoundError' || name === 'NO_CAMERA_API' ? 'Koi camera nahi mila. Laptop ka webcam check karein.'
              : 'AI model load nahi hua. Pehli baar internet chahiye (uske baad offline chalega). Internet check karke page reload karein.',
        )
      }
    }

    function loop() {
      raf = requestAnimationFrame(loop)
      const v = videoRef.current
      if (!v || v.readyState < 2 || v.currentTime === lastVideoTime) return
      lastVideoTime = v.currentTime
      const now = performance.now()
      const res = landmarker.detectForVideo(v, now)
      const L = live.current
      frames++
      if (now - fpsT > 1000) { L.fps = frames; frames = 0; fpsT = now }

      const lm = res.faceLandmarks?.[0]
      L.face = !!lm
      L.landmarks = lm || null
      if (!lm) { blink.current?.reset(); L.closed = false; L.closedFor = 0; return }

      const m = measure(lm, v.videoWidth, v.videoHeight)
      L.earRaw = m.ear
      L.gaze = m.gaze
      if (blink.current) {
        const r = blink.current.update(m.ear, now)
        L.ear = r.value
        L.closed = r.closed
        L.closedFor = blink.current.closedFor
        r.events.forEach((ev) => { if (ev.type === 'blink') L.blinks++; onEventRef.current?.(ev) })
      } else {
        L.ear = m.ear
      }
      if (gaze.current && settingsRef.current.gaze) {
        const dir = gaze.current.update(m.gaze, !L.closed, now)
        if (dir) onEventRef.current?.({ type: dir })
      }
      L.history.push(L.ear)
      if (L.history.length > 180) L.history.shift()
    }

    start()
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
      try { landmarker?.close() } catch { /* ignore */ }
    }
  }, [videoRef])

  return { status, error, ready, live }
}
