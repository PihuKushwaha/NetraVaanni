import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import { MODEL_URLS } from '../config.js'

// MediaPipe face-mesh indices: [P1, P2, P3, P4, P5, P6] for each eye
export const RIGHT_EYE = [33, 160, 158, 133, 153, 144]
export const LEFT_EYE = [362, 385, 387, 263, 373, 380]
export const RIGHT_IRIS = 468
export const LEFT_IRIS = 473
// Full eye outlines (for the overlay drawing)
export const RIGHT_EYE_RING = [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7]
export const LEFT_EYE_RING = [362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381, 382]

export async function createLandmarker(onStatus = () => {}) {
  onStatus('AI engine load ho raha hai…')
  const fileset = await FilesetResolver.forVisionTasks('/mediapipe')
  let lastErr
  for (const url of MODEL_URLS) {
    for (const delegate of ['GPU', 'CPU']) {
      try {
        onStatus(url.startsWith('/') ? 'Face model (offline copy) load ho raha hai…' : 'Face model download ho raha hai…')
        return await FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: url, delegate },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFaceBlendshapes: false,
        })
      } catch (e) {
        lastErr = e
      }
    }
  }
  throw lastErr || new Error('Model load nahi hua')
}

const dist = (a, b, w, h) => Math.hypot((a.x - b.x) * w, (a.y - b.y) * h)

function eyeEAR(lm, idx, w, h) {
  const [p1, p2, p3, p4, p5, p6] = idx.map((i) => lm[i])
  return (dist(p2, p6, w, h) + dist(p3, p5, w, h)) / (2 * dist(p1, p4, w, h))
}

function irisRatio(lm, idx, iris, w) {
  const p1 = lm[idx[0]], p4 = lm[idx[3]], c = lm[iris]
  return ((c.x - p1.x) * w) / ((p4.x - p1.x) * w)
}

// Returns { ear, earL, earR, gaze } — gaze ≈ 0.5 when looking straight
export function measure(lm, w, h) {
  const earR = eyeEAR(lm, RIGHT_EYE, w, h)
  const earL = eyeEAR(lm, LEFT_EYE, w, h)
  const gaze = lm.length > 473
    ? (irisRatio(lm, RIGHT_EYE, RIGHT_IRIS, w) + irisRatio(lm, LEFT_EYE, LEFT_IRIS, w)) / 2
    : 0.5
  return { ear: (earL + earR) / 2, earL, earR, gaze }
}

/**
 * Turns a stream of EAR values into events.
 *  - 'blink'  : a deliberate blink (closed between minMs and maxMs)
 *  - 'long'   : eyes kept closed for longMs (emergency)
 * Natural, involuntary blinks are shorter than minMs, so they are ignored.
 */
export class BlinkDetector {
  constructor(opts) { this.set(opts); this.reset() }
  set({ threshold, minMs = 250, maxMs = 1500, longMs = 2000 }) {
    Object.assign(this, { threshold, minMs, maxMs, longMs })
  }
  reset() { this.closedAt = null; this.longFired = false; this.smooth = null; this.closedFor = 0 }

  update(ear, now) {
    this.smooth = this.smooth == null ? ear : this.smooth * 0.45 + ear * 0.55
    const closeTh = this.threshold
    const openTh = this.threshold * 1.12 // hysteresis so flicker doesn't count
    const events = []
    if (this.closedAt == null) {
      if (this.smooth < closeTh) { this.closedAt = now; this.longFired = false }
      this.closedFor = 0
    } else {
      this.closedFor = now - this.closedAt
      if (!this.longFired && this.closedFor >= this.longMs) { this.longFired = true; events.push({ type: 'long' }) }
      if (this.smooth > openTh) {
        const d = this.closedFor
        if (!this.longFired && d >= this.minMs && d <= this.maxMs) events.push({ type: 'blink', duration: d })
        this.closedAt = null
        this.closedFor = 0
      }
    }
    return { events, closed: this.closedAt != null, value: this.smooth }
  }
}

/** Emits 'left' / 'right' when the eyes are held to one side for holdMs. */
export class GazeDetector {
  constructor({ center = 0.5, delta = 0.09, sign = 1, holdMs = 700 } = {}) {
    Object.assign(this, { center, delta, sign, holdMs }); this.since = null; this.dir = null; this.fired = false; this.smooth = null
  }
  update(gaze, eyesOpen, now) {
    this.smooth = this.smooth == null ? gaze : this.smooth * 0.6 + gaze * 0.4
    if (!eyesOpen) { this.since = null; this.dir = null; return null }
    const off = (this.smooth - this.center) * this.sign
    // sign comes from calibration: looking to the user's own left makes `off` positive
    const dir = off > this.delta ? 'left' : off < -this.delta ? 'right' : null
    if (dir !== this.dir) { this.dir = dir; this.since = now; this.fired = false; return null }
    if (dir && !this.fired && now - this.since >= this.holdMs) { this.fired = true; return dir }
    return null
  }
}

export const median = (arr) => {
  if (!arr.length) return 0
  const s = [...arr].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}
