// Downloads the MediaPipe face model into public/models so the app works fully offline.
// Run once (with internet):  npm run get-model
import { writeFile, mkdir } from 'node:fs/promises'
const url = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
const res = await fetch(url)
if (!res.ok) throw new Error(`Download failed: ${res.status}`)
await mkdir('public/models', { recursive: true })
await writeFile('public/models/face_landmarker.task', Buffer.from(await res.arrayBuffer()))
console.log('✅ Model saved to public/models/face_landmarker.task')
