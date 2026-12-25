import { useSyncExternalStore } from 'react'
import { reducedMotion } from './motion'

const KEY = 'sniplink-sound'
const listeners = new Set()
let audio

let soundOn = (() => {
  try {
    return localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
})()

export function setSound(on) {
  soundOn = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // Storage is blocked: the choice still holds for this visit.
  }
  listeners.forEach((notify) => notify())
}

export const useSound = () =>
  useSyncExternalStore((notify) => { listeners.add(notify); return () => listeners.delete(notify) }, () => soundOn)

/** Browsers only allow audio that starts from a press, so call this in the click, before any waiting. */
export function primeSound() {
  if (!soundOn || !window.AudioContext) return
  audio ||= new AudioContext()
  if (audio.state !== 'running') audio.resume().catch(() => {})
}

// Two short bursts of filtered noise: the blades meeting, then closing.
async function playSnip() {
  if (!soundOn || !audio) return
  // Usually running already; a very fast reply can arrive while it is still starting.
  await audio.resume()
  for (const [delay, pitch, length] of [[0, 3200, 0.05], [0.075, 5200, 0.035]]) {
    const start = audio.currentTime + delay
    const buffer = audio.createBuffer(1, audio.sampleRate * length, audio.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2
    const source = new AudioBufferSourceNode(audio, { buffer })
    const filter = new BiquadFilterNode(audio, { type: 'bandpass', frequency: pitch, Q: 1.2 })
    source.connect(filter).connect(new GainNode(audio, { gain: 0.25 })).connect(audio.destination)
    source.start(start)
  }
}

const vibrate = (pattern) => { if (!reducedMotion()) navigator.vibrate?.(pattern) }

export function cutFeedback() {
  playSnip().catch(() => {})
  vibrate([12, 40, 18])
}

export const copyFeedback = () => vibrate(10)
