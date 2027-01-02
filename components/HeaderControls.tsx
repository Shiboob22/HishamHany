'use client'

import { useEffect, useRef, useState } from 'react'
import { DEFAULT_ACCENT, channelsToHex, useSettings, type Intensity } from '@/components/SettingsProvider'
import { startThemeTransition } from '@/lib/theme-transition'

/**
 * Header cluster: the sun/moon theme toggle plus a small "tune" panel exposing
 * the motion/appearance knobs (accent, motion intensity, smooth-scroll, custom
 * cursor). Lives in the top-right of the nav. All controls are real buttons /
 * inputs so they stay keyboard-accessible.
 */
export default function HeaderControls() {
  const s = useSettings()
  const [open, setOpen] = useState(false)
  const themeBtnRef = useRef<HTMLButtonElement>(null)
  const knobsRef = useRef<HTMLDivElement>(null)
  const knobBtnRef = useRef<HTMLButtonElement>(null)
  // The real theme only exists on the client (localStorage / the data-theme
  // attribute the bootstrap script sets), so the toggle stays neutral until
  // after hydration — otherwise the server and client trees disagree.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Listens on the document: a fixed backdrop would only cover the header,
  // whose transform makes it the containing block for fixed children.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!knobsRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      knobBtnRef.current?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // The default accent is lighter over dark scenes: show the one in use there.
  const [accent, setAccent] = useState(s.accent)
  useEffect(() => {
    if (!open) return
    const inUse = getComputedStyle(knobsRef.current!).getPropertyValue('--accent-rgb')
    setAccent(s.accent === DEFAULT_ACCENT && inUse ? channelsToHex(inUse) : s.accent)
  }, [open, s.accent])

  const isDark = s.theme === 'dark'
  const nextMode = mounted ? (isDark ? 'Light' : 'Dark') : null

  return (
    <div className="flex items-center gap-3">
      {/* Theme toggle — label reads the mode you'll switch TO. */}
      <button
        ref={themeBtnRef}
        type="button"
        onClick={() => startThemeTransition(s.toggleTheme, { originEl: themeBtnRef.current })}
        aria-label={nextMode ? `Switch to ${nextMode.toLowerCase()} theme` : 'Toggle theme'}
        data-cursor={nextMode ?? 'Theme'}
        className="magnetic-btn tap-target group inline-flex items-center gap-2 font-sans text-[0.6875rem] tracking-[0.06em] uppercase text-silver hover:text-bone transition-colors duration-300"
      >
        {!mounted ? <ContrastIcon /> : isDark ? <SunIcon /> : <MoonIcon />}
        <span className="hidden sm:inline">{nextMode ?? 'Theme'}</span>
      </button>

      {/* Knobs */}
      <div ref={knobsRef} className="sm:relative">
        <button
          ref={knobBtnRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Appearance & motion settings"
          aria-expanded={open}
          className="tap-target group flex h-7 w-7 items-center justify-center text-silver hover:text-bone transition-colors duration-300"
        >
          <TuneIcon />
        </button>

        {open && (
          <div
            role="dialog"
            aria-label="Settings"
            data-lenis-prevent
            className="fade-in absolute inset-x-6 top-16 z-popover max-h-[calc(100svh-5rem)] overflow-y-auto overscroll-contain border border-line bg-bg/95 backdrop-blur-md p-5 shadow-[0_24px_60px_-24px_rgb(var(--ink-rgb)/0.55)] sm:inset-x-auto sm:right-0 sm:top-10 sm:w-72"
          >
            <p className="eyebrow mb-4">
              Appearance
            </p>

            {/* Accent */}
            <div className="flex items-center justify-between mb-5">
              <label htmlFor="hh-accent" className="font-sans text-xs text-fg/80">Accent</label>
              <div className="flex items-center gap-2">
                <input
                  id="hh-accent"
                  type="color"
                  value={accent}
                  onChange={(e) => s.setAccent(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded-sm border border-fg/15 bg-transparent p-0"
                  aria-label="Accent colour"
                />
                <button
                  type="button"
                  onClick={s.resetAccent}
                  className="tap-target font-sans text-[0.6875rem] tracking-[0.06em] uppercase text-muted hover:text-accent transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Motion intensity */}
            <div className="mb-5">
              <p className="font-sans text-xs text-fg/80 mb-2">Motion</p>
              <div className="grid grid-cols-3 gap-1 border border-line p-1">
                {(['subtle', 'balanced', 'bold'] as Intensity[]).map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => s.setIntensity(i)}
                    aria-pressed={s.intensity === i}
                    className={`font-sans text-[0.6875rem] tracking-[0.02em] uppercase min-h-11 transition-colors duration-200 ${
                      s.intensity === i ? 'bg-accent text-bg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>

            {/* Smooth scroll */}
            <Toggle
              label="Smooth scroll"
              on={s.smoothScroll}
              onChange={s.setSmoothScroll}
            />
            {/* Touch screens have no cursor to customise. */}
            <div className="hidden [@media(hover:hover)_and_(pointer:fine)]:block">
              <Toggle
                label="Custom cursor"
                on={s.cursor}
                onChange={s.setCursor}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    // The whole row is the switch, so a thumb can't miss it.
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex w-full items-center justify-between min-h-11 font-sans text-xs text-fg/80"
    >
      {label}
      <span
        aria-hidden="true"
        className={`relative h-4 w-8 rounded-full border transition-colors duration-300 ${
          on ? 'bg-accent border-accent' : 'bg-transparent border-line-control'
        }`}
      >
        <span
          className={`absolute forced-colors:bg-[ButtonText] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full transition-all duration-300 ${
            on ? 'left-[1.05rem] bg-bg' : 'left-[0.15rem] bg-fg/60'
          }`}
        />
      </span>
    </button>
  )
}

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

/** Neutral pre-hydration glyph — a half-filled contrast circle, correct in either theme. */
function ContrastIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 8a4 4 0 010 8z" fill="currentColor" stroke="none" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
    </svg>
  )
}

function TuneIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden="true">
      <path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5" />
      <circle cx="16" cy="6" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="13" cy="18" r="2" />
    </svg>
  )
}
