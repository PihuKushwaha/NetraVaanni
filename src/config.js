// ✏️ Yahan apni details bharo — intro aur footer mein yahi dikhega
export const PRESENTER = {
  name: 'Pihu Kushwaha',
  school: 'PM Shri Kendriya Vidyalaya Shahdol', // e.g. 'PM SHRI Kendriya Vidyalaya No. 1, Bhopal'
  event: 'Vidyarthi Vigyan Manthan',
}

// Default phrases on the board (family can add more in Settings)
export const DEFAULT_PHRASES = [
  { id: 'water', emoji: '💧', hi: 'पानी चाहिए', en: 'I need water' },
  { id: 'pain', emoji: '😣', hi: 'दर्द हो रहा है', en: 'I am in pain' },
  { id: 'nurse', emoji: '👩‍⚕️', hi: 'नर्स को बुलाओ', en: 'Call the nurse' },
  { id: 'food', emoji: '🍲', hi: 'भूख लगी है', en: 'I am hungry' },
  { id: 'toilet', emoji: '🚻', hi: 'शौचालय जाना है', en: 'I need the toilet' },
  { id: 'turn', emoji: '🛏️', hi: 'करवट बदलनी है', en: 'Please turn me' },
  { id: 'yes', emoji: '✅', hi: 'हाँ', en: 'Yes' },
  { id: 'no', emoji: '❌', hi: 'नहीं', en: 'No' },
]

// Model: tries the local copy first (offline), then Google's server
export const MODEL_URLS = [
  '/models/face_landmarker.task',
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
]
