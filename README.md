# 👁️ Netra Vaani – Jab shabd ruk jaayein, aankhein bolengi

Netra Vaani ek eye-blink communication system hai. Ye un mareezon ke liye hai jo bol ya hil nahi sakte. Ye kisi bhi laptop ke webcam se chalta hai aur Hindi mein bolta hai.

**Tech:** React (Vite) · Tailwind CSS · Framer Motion · MediaPipe Face Landmarker · Web Speech API

---

## ▶️ Chalaane ka tarika

```bash
npm install
npm run get-model   # face model download (ek baar, internet chahiye) → offline bhi chalega
npm run dev         # http://localhost:5173
```

Production build: `npm run build`, phir `dist/` folder ko Vercel pe deploy karo (ya GitHub se Vercel connect karo).

> Camera sirf **https** ya **localhost** pe chalta hai. Vercel apne aap https deta hai.
> Google Chrome best hai (Hindi awaaz ke liye).

## ✏️ Apni details

`src/config.js` mein apna naam, school ka poora naam aur default phrases badlo.

## 🧪 Demo mode (camera ke bina)

`http://localhost:5173/?demo` kholo. Isme camera ki zaroorat nahi, keyboard se test karo:

| Key | Kaam |
|---|---|
| Space | Blink (select) |
| ← / → | Left / Right nazar |
| P | Scanning roko / chalu karo |
| Shift + E | Emergency |

Ye shortcuts normal mode mein bhi kaam karte hain, isliye demo ke time backup ki tarah use kar sakti ho.

## 📁 Structure

```
src/
  config.js               ← naam, school, phrases
  components/Intro.jsx    ← 6 sec logo intro
  components/Landing.jsx  ← website ke sections
  components/Eye.jsx      ← animated aankh
  illustrations/          ← patient scenes, EAR diagram (SVG)
  lib/eyeTracker.js       ← EAR formula, blink + gaze detection (science core)
  lib/sound.js            ← awaaz, beep, alarm, recordings
  app/NetraApp.jsx        ← main app
  app/Calibration.jsx     ← khuli/band aankh naap ke threshold
  app/PhraseBoard.jsx     ← phrases scanning
  app/Keyboard.jsx        ← row–column keyboard (Hindi + English)
  app/SciencePanel.jsx    ← live EAR graph + face mesh
  app/Settings.jsx        ← speed, blink, voice recording, custom phrases
  app/Emergency.jsx       ← alarm screen
public/logos/             ← KVS + VVM logos
public/mediapipe/         ← AI engine (wasm), offline
public/models/            ← face model (npm run get-model)
```

## 🔬 Science (short)

- Har aankh ke 6 points: **EAR = (|P2−P6| + |P3−P5|) / (2·|P1−P4|)**
- Calibration khuli aur band aankh ka EAR naapti hai, aur threshold = band + 45% × (khuli − band)
- 250 ms se chhoti jhapak ignore hoti hai, kyunki wo natural blink hai. Sirf jaan-boojh ke ki gayi blink select karti hai.
- 2 sec aankh band = emergency
- Iris (putli) ki position se left/right nazar pata chalti hai, aur direction bhi calibration se seekhi jaati hai.
