import { useEffect, useRef, useState } from 'react'

// Simple event bus so the active screen receives blink / left / right events
export function createBus() {
  const subs = new Set()
  return { emit: (e) => subs.forEach((f) => f(e)), on: (f) => (subs.add(f), () => subs.delete(f)) }
}

export function useBusEvent(bus, handler) {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => bus.on((e) => ref.current(e)), [bus])
}

/** Moves a highlight through `count` items every `ms` while running. */
export function useScanner(count, ms, running) {
  const [index, setIndex] = useState(0)
  const [tick, setTick] = useState(0) // changes on every move; also restarts the per-item progress bar

  useEffect(() => {
    if (!running || count === 0) return
    const t = setTimeout(() => {
      setIndex((i) => (i + 1) % count)
      setTick((k) => k + 1)
    }, ms)
    return () => clearTimeout(t)
  }, [running, ms, count, tick])

  const jump = (i) => { if (!count) return; setIndex(((i % count) + count) % count); setTick((k) => k + 1) }
  return { index: Math.min(index, Math.max(0, count - 1)), tick, jump }
}
