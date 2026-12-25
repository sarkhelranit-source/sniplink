import { useSyncExternalStore } from 'react'
import { reducedMotion } from './motion'

// index.html applies the same key before first paint; keep the two in step.
const KEY = 'sniplink-theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set()

const read = () => {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  } catch {
    return 'system'
  }
}

let choice = read()
const resolve = () => (choice === 'system' ? (media.matches ? 'dark' : 'light') : choice)

function apply() {
  document.documentElement.dataset.theme = resolve()
  listeners.forEach((notify) => notify())
}

media.addEventListener('change', apply)

export function setTheme(next) {
  choice = next
  try {
    if (next === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {
    // Storage is blocked: the choice still holds for this visit.
  }
  // The new theme wipes in along a diagonal cut (see index.css) where the browser can do it.
  const changes = document.documentElement.dataset.theme !== resolve()
  if (changes && document.startViewTransition && !reducedMotion()) document.startViewTransition(apply)
  else apply()
}

const subscribe = (notify) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export const useThemeChoice = () => useSyncExternalStore(subscribe, () => choice)
export const useResolvedTheme = () => useSyncExternalStore(subscribe, resolve)
