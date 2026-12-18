import { useCallback, useEffect, useRef, useState } from 'react'
import bg from './assets/huejazz/bg.jpg'
import hat from './assets/huejazz/hat.webp'
import coin from './assets/huejazz/coin.webp'
import car from './assets/huejazz/car.jpg'
import tail from './assets/huejazz/tail.jpg'
import crowd0 from './assets/huejazz/crowd0.webp'
import crowd1 from './assets/huejazz/crowd1.webp'
import jazz from './assets/huejazz/jazz.m4a'
import './Huejazz.css'

const frames = (prefix: string) =>
  Object.entries(import.meta.glob<string>('./assets/huejazz/*.webp', { eager: true, import: 'default' }))
    .filter(([path]) => new RegExp(`/${prefix}\\d\\.webp$`).test(path))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url)
const GRANDE = frames('g')
const PEQUE = frames('p')

/** Seconds of music before the crowd stops to listen. */
const LISTEN_AFTER = 20
const TRAIN_MS = 3800
const CROWD_MS = 4200

const T = {
  es: {
    hint: 'TOCÁ A LOS HUEJAZZ',
    tap: '¡tocá!',
    sound: 'SONIDO',
    on: 'SÍ',
    off: 'NO',
    train: 'Que pase el metro',
    grande: 'Huejazz Grande: tocar / pausar la música',
    peque: 'Huejazz Pequeño: tocar / pausar la música',
  },
  en: {
    hint: 'TAP THE HUEJAZZ',
    tap: 'tap!',
    sound: 'SOUND',
    on: 'ON',
    off: 'OFF',
    train: 'Send the metro',
    grande: 'Big Huejazz: play / pause the music',
    peque: 'Little Huejazz: play / pause the music',
  },
}

type Note = { id: number; x: number; y: number; glyph: string }

/**
 * Interactive version of the short "Huejazz" (father and son play jazz in the metro),
 * built from cut-outs of the original fingerprint frames and the film's soundtrack.
 * Stage coordinates are the video's 1280×720 pixels; the stage is scaled to fit (cropped on phones).
 */
export default function Huejazz({ lang }: { lang: 'es' | 'en' }) {
  const t = T[lang]
  const wrap = useRef<HTMLDivElement>(null)
  const train = useRef<HTMLDivElement>(null)
  const crowdA = useRef<HTMLImageElement>(null)
  const crowdB = useRef<HTMLImageElement>(null)
  const music = useRef<HTMLAudioElement | null>(null)
  const [view, setView] = useState({ scale: 1, x: 0, w: 1280 })
  const [tick, setTick] = useState(0)
  const [visible, setVisible] = useState(false)
  const [sound, setSound] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [falling, setFalling] = useState<number[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [phase, setPhase] = useState<'idle' | 'fans' | 'end'>('idle')
  const [touched, setTouched] = useState(false)
  const busy = useRef({ train: false, crowd: false })
  const timers = useRef<number[]>([])
  const uid = useRef(0)
  const listened = useRef(0)
  const fansStarted = useRef(false)

  // Fit the 1280×720 stage; phones show only the centre around the duo.
  useEffect(() => {
    const el = wrap.current
    const pending = timers.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const width = el.clientWidth
      const v = width < 700 ? { x: 330, w: 620 } : { x: 0, w: 1280 }
      setView({ ...v, scale: width / v.w })
    })
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => {
      ro.disconnect()
      io.disconnect()
      music.current?.pause()
      pending.forEach(clearTimeout)
    }
  }, [])

  // Stop-motion clock (8 fps), only while on screen.
  useEffect(() => {
    if (!visible) return
    const id = setInterval(() => setTick((n) => n + 1), 125)
    return () => clearInterval(id)
  }, [visible])

  // Off screen, the band takes a break.
  useEffect(() => {
    if (!visible) music.current?.pause()
  }, [visible])

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const crowdPass = useCallback((stop = false) => {
    const a = crowdA.current
    const b = crowdB.current
    if (!a || !b || (busy.current.crowd && !stop)) return
    busy.current.crowd = true
    const opts: KeyframeAnimationOptions = { duration: CROWD_MS, easing: stop ? 'ease-out' : 'linear', fill: 'forwards' }
    // Runners go left to right; when they stop, they gather on both sides of the band.
    a.getAnimations().forEach((x) => x.cancel())
    b.getAnimations().forEach((x) => x.cancel())
    a.animate([{ transform: 'translateX(-1100px)' }, { transform: `translateX(${stop ? -30 : 1400}px)` }], opts)
    const run = b.animate(
      [{ transform: 'translateX(-600px)' }, { transform: `translateX(${stop ? 815 : 1900}px)` }],
      opts,
    )
    run.onfinish = () => {
      if (stop) {
        a.classList.add('listening')
        b.classList.add('listening')
      } else busy.current.crowd = false
    }
  }, [])

  const trainPass = useCallback(() => {
    const el = train.current
    if (!el || busy.current.train) return
    busy.current.train = true
    const run = el.animate([{ transform: 'translateX(1300px)' }, { transform: `translateX(-${el.scrollWidth + 20}px)` }], {
      duration: TRAIN_MS,
      easing: 'cubic-bezier(0.4, 0, 0.6, 1)',
    })
    run.onfinish = () => (busy.current.train = false)
  }, [])

  // Ambient life: the crowd rushes by and the metro passes now and then.
  useEffect(() => {
    if (!visible || phase !== 'idle') return
    const first = setTimeout(() => crowdPass(), 2500)
    const crowd = setInterval(() => crowdPass(), 13000)
    const metro = setInterval(trainPass, 29000)
    return () => {
      clearTimeout(first)
      clearInterval(crowd)
      clearInterval(metro)
    }
  }, [visible, phase, crowdPass, trainPass])

  const startFans = useCallback(() => {
    fansStarted.current = true
    setPhase('fans')
    crowdPass(true)
    for (let i = 0; i < 5; i++) {
      later(() => {
        const id = ++uid.current
        setFalling((f) => [...f, id])
        later(() => setFalling((f) => f.filter((x) => x !== id)), 700)
      }, CROWD_MS + 300 + i * 520)
    }
    later(() => setPhase('end'), CROWD_MS + 3200)
  }, [crowdPass])

  // While the music sounds: notes drift up and the crowd slowly starts paying attention.
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      const n = ++uid.current
      const fromGrande = n % 3 !== 0
      const note = {
        id: n,
        x: (fromGrande ? 615 : 790) + Math.random() * 30 - 15,
        y: fromGrande ? 300 : 380,
        glyph: fromGrande ? ['♪', '♫', '♩'][n % 3] : '✱',
      }
      setNotes((list) => [...list, note])
      later(() => setNotes((list) => list.filter((m) => m.id !== n)), 2200)
      listened.current += 0.6
      if (!fansStarted.current && listened.current >= LISTEN_AFTER) startFans()
    }, 600)
    return () => clearInterval(id)
  }, [playing, startFans])

  const toggleMusic = () => {
    setTouched(true)
    if (!music.current) {
      const a = new Audio(jazz)
      a.loop = true
      a.muted = !sound
      a.onplay = () => setPlaying(true)
      a.onpause = () => setPlaying(false)
      music.current = a
    }
    const a = music.current
    if (a.paused) void a.play()
    else a.pause()
  }

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    if (music.current) music.current.muted = !next
  }

  const gFrame = playing ? tick % GRANDE.length : Math.floor(tick / 4) % 2
  const pFrame = playing ? tick % PEQUE.length : Math.floor(tick / 4) % 2

  return (
    <div className="hz">
      <div ref={wrap} className="hz-frame" style={{ height: 720 * view.scale }}>
        <div className="hz-stage" style={{ transform: `scale(${view.scale}) translateX(${-view.x}px)` }}>
          <img src={bg} alt="" className="hz-bg" draggable={false} />
          <button className="hz-sign" aria-label={t.train} onClick={trainPass} />

          <img ref={crowdA} src={crowd0} alt="" className="hz-crowd hz-crowd-back" draggable={false} />

          <button
            className={`hz-char hz-grande${playing ? ' playing' : ''}`}
            onClick={toggleMusic}
            aria-label={t.grande}
            aria-pressed={playing}
          >
            <img src={GRANDE[gFrame]} alt="" draggable={false} />
          </button>
          <button
            className={`hz-char hz-peque${playing ? ' playing' : ''}`}
            onClick={toggleMusic}
            aria-label={t.peque}
            aria-pressed={playing}
          >
            <img src={PEQUE[pFrame]} alt="" draggable={false} />
          </button>
          <img src={hat} alt="" className="hz-hat" draggable={false} />
          {falling.map((id) => (
            <img key={id} src={coin} alt="" className="hz-coin" draggable={false} />
          ))}

          <img ref={crowdB} src={crowd1} alt="" className="hz-crowd hz-crowd-front" draggable={false} />

          {notes.map((n) => (
            <span key={n.id} className="hz-note" style={{ left: n.x, top: n.y }}>
              {n.glyph}
            </span>
          ))}

          {phase === 'end' && (
            <svg className="hz-heart" viewBox="0 0 100 90" aria-hidden="true">
              <path d="M50 86 C20 62 4 46 6 26 C8 8 32 2 50 22 C68 2 92 8 94 26 C96 46 80 62 50 86 Z" />
            </svg>
          )}
          {!touched && (
            <>
              <span className="hz-hint" style={{ left: 420, top: 190 }}>
                {t.tap}
              </span>
              <span className="hz-hint" style={{ left: 735, top: 300, animationDelay: '0.6s' }}>
                {t.tap}
              </span>
            </>
          )}

          <div ref={train} className="hz-train" aria-hidden="true">
            <img src={tail} alt="" className="hz-head" draggable={false} />
            <img src={car} alt="" draggable={false} />
            <img src={car} alt="" draggable={false} />
            <img src={car} alt="" draggable={false} />
            <img src={tail} alt="" draggable={false} />
          </div>
        </div>
      </div>

      <div className="hz-bar">
        <span className="hz-caption">{touched ? '' : t.hint}</span>
        <span className="hz-actions">
          <button onClick={toggleSound} aria-pressed={sound}>
            [ {t.sound}: {sound ? t.on : t.off} ]
          </button>
        </span>
      </div>
    </div>
  )
}
