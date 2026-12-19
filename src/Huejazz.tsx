import { useCallback, useEffect, useRef, useState } from 'react'
import bg from './assets/huejazz/bg.jpg'
import hat from './assets/huejazz/hat.webp'
import coin from './assets/huejazz/coin.webp'
import car from './assets/huejazz/car.jpg'
import tail from './assets/huejazz/tail.jpg'
import crowd0 from './assets/huejazz/crowd0.webp'
import crowd1 from './assets/huejazz/crowd1.webp'
import heart from './assets/huejazz/heart.webp'
import title from './assets/huejazz/title.webp'
// Public-domain tambourine hit (Freddythehat, Wikimedia Commons).
import tambourine from './assets/huejazz/tambourine.m4a'
// Public-domain footsteps with reverb ("Church, people walking", stephan, Wikimedia Commons).
import steps from './assets/huejazz/steps.m4a'
// "Applause.ogg" (Sven Manguard, from a Cavalleria rusticana recording), Wikimedia Commons, CC BY-SA 3.0.
import applause from './assets/huejazz/applause.m4a'
// The film's opening platform scene (1.5–23.5 s): jazz, the metro and the crowd's footsteps.
import metro from './assets/huejazz/metro.m4a'
import './Huejazz.css'

const frames = (prefix: string) =>
  Object.entries(import.meta.glob<string>('./assets/huejazz/*.webp', { eager: true, import: 'default' }))
    .filter(([path]) => new RegExp(`/${prefix}\\d\\.webp$`).test(path))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url)
// Web Audio for the effects: pre-decoded buffers start instantly (new Audio() lags on iOS)
// and their gain can change (iOS ignores HTMLAudioElement.volume).
let audioCtx: AudioContext | null = null
const buffers = new Map<string, Promise<AudioBuffer>>()
const load = (url: string) => {
  audioCtx ??= new AudioContext()
  const ctx = audioCtx
  if (!buffers.has(url))
    buffers.set(
      url,
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b)),
    )
  return buffers.get(url)!
}
const STEPS_GAIN = 0.35

const GRANDE = frames('g')
const NOTES = frames('note')
const PEQUE = frames('p')

/** When the metro and the crowd pass in the soundtrack (seconds into metro.m4a). */
const TRAIN_AT = 5
const CROWD_AT = 13
const TRAIN_MS = 3800
const CROWD_MS = 4200

const T = {
  es: {
    hint: 'TOCÁ AL PADRE, AL HIJO Y AL SOMBRERO',
    tagG: '[ TOCÁ ]',
    credits: 'SONIDO: BANDA SONORA DEL CORTO · PASOS Y PANDERETA, DOMINIO PÚBLICO (WIKIMEDIA COMMONS) · APLAUSOS:',
    tagP: '[ PANDERETA ]',
    tagH: '[ UNA MONEDA ]',
    sound: 'SONIDO',
    on: 'SÍ',
    off: 'NO',
    train: 'Que pase el metro',
    grande: 'Huejazz Grande: empezar / parar',
    peque: 'Huejazz Pequeño: pandereta',
    hat: 'Echar una moneda al sombrero',
  },
  en: {
    hint: 'TAP THE FATHER, THE SON AND THE HAT',
    tagG: '[ PLAY ]',
    credits: 'SOUND: THE FILM\'S SOUNDTRACK · FOOTSTEPS AND TAMBOURINE, PUBLIC DOMAIN (WIKIMEDIA COMMONS) · APPLAUSE:',
    tagP: '[ TAMBOURINE ]',
    tagH: '[ A COIN ]',
    sound: 'SOUND',
    on: 'ON',
    off: 'OFF',
    train: 'Send the metro',
    grande: 'Big Huejazz: start / stop',
    peque: 'Little Huejazz: tambourine',
    hat: 'Toss a coin in the hat',
  },
}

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
  const soundRef = useRef(true)
  const [playing, setPlaying] = useState(false)
  const [falling, setFalling] = useState<number[]>([])
  const [phase, setPhase] = useState<'idle' | 'fans' | 'end'>('idle')
  const [touched, setTouched] = useState(false)
  const [hit, setHit] = useState(false)
  const [stopped, setStopped] = useState(false)
  const stepsNode = useRef<{ src: AudioBufferSourceNode; gain: GainNode } | null>(null)
  const [seen, setSeen] = useState({ g: false, p: false, h: false })
  const [notes, setNotes] = useState<{ id: number; x: number; glyph: string }[]>([])
  const busy = useRef({ train: false, crowd: false })
  const timers = useRef<number[]>([])
  const uid = useRef(0)
  const loops = useRef(0)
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
    void load(tambourine)
    void load(steps)
    void load(applause)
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
    a.animate([{ transform: 'translateX(-1100px)' }, { transform: `translateX(${stop ? 0 : 1400}px)` }], opts)
    const run = b.animate(
      [{ transform: 'translateX(-600px)' }, { transform: `translateX(${stop ? 800 : 1900}px)` }],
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

  // Ambient life while the band is silent: the crowd rushes by and the metro passes now and then.
  useEffect(() => {
    if (!visible || phase !== 'idle' || playing || stopped) return
    const first = setTimeout(() => crowdPass(), 2500)
    const crowd = setInterval(() => crowdPass(), 13000)
    const metro = setInterval(trainPass, 29000)
    return () => {
      clearTimeout(first)
      clearInterval(crowd)
      clearInterval(metro)
    }
  }, [visible, phase, playing, stopped, crowdPass, trainPass])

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
    later(() => {
      setPhase('end')
      // The audience finally applauds.
      void load(applause).then((buffer) => {
        const ctx = audioCtx!
        void ctx.resume()
        const src = ctx.createBufferSource()
        src.buffer = buffer
        const gain = ctx.createGain()
        gain.gain.value = soundRef.current ? 0.9 : 0
        src.connect(gain).connect(ctx.destination)
        src.start()
      })
    }, CROWD_MS + 3200)
  }, [crowdPass])

  const startSteps = () => {
    void load(steps).then((buffer) => {
      if (stepsNode.current || music.current?.paused) return
      const ctx = audioCtx!
      void ctx.resume()
      const src = ctx.createBufferSource()
      src.buffer = buffer
      src.loop = true
      const gain = ctx.createGain()
      gain.gain.value = soundRef.current ? STEPS_GAIN : 0
      src.connect(gain).connect(ctx.destination)
      src.start()
      stepsNode.current = { src, gain }
    })
  }

  const stopSteps = () => {
    stepsNode.current?.src.stop()
    stepsNode.current = null
  }

  // Footsteps swell while the crowd rushes past.
  const stepsSwell = () => {
    const n = stepsNode.current
    if (!n || !soundRef.current) return
    const t = audioCtx!.currentTime
    n.gain.gain.setTargetAtTime(1, t, 0.4)
    n.gain.gain.setTargetAtTime(STEPS_GAIN, t + CROWD_MS / 1000 - 0.8, 0.6)
  }

  // A tap on the background stops everything.
  const stopAll = () => {
    music.current?.pause()
    stopSteps()
    setStopped(true)
    if (fansStarted.current) return
    for (const el of [train.current, crowdA.current, crowdB.current]) el?.getAnimations().forEach((x) => x.cancel())
    busy.current = { train: false, crowd: false }
  }

  const toggleMusic = () => {
    setTouched(true)
    setStopped(false)
    setSeen((v) => ({ ...v, g: true }))
    if (!music.current) {
      const a = new Audio(metro)
      a.loop = true
      a.muted = !sound
      a.onplay = () => {
        setPlaying(true)
        startSteps()
      }
      a.onpause = () => {
        setPlaying(false)
        stopSteps()
      }
      // Scene in sync with the soundtrack; on the second time round the crowd stops to listen.
      let last = 0
      a.ontimeupdate = () => {
        const now = a.currentTime
        if (now < last) loops.current += 1
        const crossed = (at: number) => last < at && now >= at
        if (crossed(TRAIN_AT)) trainPass()
        if (crossed(CROWD_AT)) {
          stepsSwell()
          if (loops.current >= 1 && !fansStarted.current) startFans()
          else if (!fansStarted.current) crowdPass()
        }
        last = now
      }
      music.current = a
    }
    const a = music.current
    if (a.paused) {
      void a.play()
      return
    }
    // Already playing: the father blows a few notes.
    for (let i = 0; i < 3; i++) {
      later(() => {
        const id = ++uid.current
        const note = { id, x: 590 + Math.random() * 50, glyph: NOTES[(id + i) % NOTES.length] }
        setNotes((n) => [...n, note])
        later(() => setNotes((n) => n.filter((m) => m.id !== id)), 2200)
      }, i * 180)
    }
  }

  const shake = () => {
    setTouched(true)
    setSeen((v) => ({ ...v, p: true }))
    // iOS: resume inside the tap itself, and play even with the silent switch on (as the soundtrack does).
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    if (nav.audioSession) nav.audioSession.type = 'playback'
    audioCtx ??= new AudioContext()
    void audioCtx.resume()
    void load(tambourine).then((buffer) => {
      const ctx = audioCtx!
      void ctx.resume()
      const src = ctx.createBufferSource()
      src.buffer = buffer
      src.playbackRate.value = 0.92 + Math.random() * 0.16
      const gain = ctx.createGain()
      gain.gain.value = sound ? 1 : 0
      src.connect(gain).connect(ctx.destination)
      src.start()
    })
    setHit(false)
    requestAnimationFrame(() => setHit(true))
    later(() => setHit(false), 320)
  }

  const dropCoin = () => {
    setTouched(true)
    setSeen((v) => ({ ...v, h: true }))
    const id = ++uid.current
    setFalling((f) => [...f, id])
    later(() => setFalling((f) => f.filter((x) => x !== id)), 700)
  }

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    soundRef.current = next
    if (music.current) music.current.muted = !next
    stepsNode.current?.gain.gain.setTargetAtTime(next ? STEPS_GAIN : 0, audioCtx!.currentTime, 0.05)
  }

  // At rest both hold their first frame and breathe together (CSS).
  const gFrame = playing ? tick % GRANDE.length : 0
  const pFrame = playing ? tick % PEQUE.length : 0

  return (
    <div className="hz">
      <div ref={wrap} className="hz-frame" style={{ height: 720 * view.scale }}>
        <div className="hz-stage" style={{ transform: `scale(${view.scale}) translateX(${-view.x}px)` }}>
          <img src={bg} alt="" className="hz-bg" draggable={false} onClick={stopAll} />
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
            className={`hz-char hz-peque${playing ? ' playing' : ''}${hit ? ' hit' : ''}`}
            onClick={shake}
            aria-label={t.peque}
          >
            <img src={PEQUE[pFrame]} alt="" draggable={false} />
          </button>
          <button className="hz-hat" onClick={dropCoin} aria-label={t.hat}>
            <img src={hat} alt="" draggable={false} />
          </button>
          {falling.map((id) => (
            <img key={id} src={coin} alt="" className="hz-coin" draggable={false} />
          ))}

          <img ref={crowdB} src={crowd1} alt="" className="hz-crowd hz-crowd-front" draggable={false} />

          <img src={title} alt="Huejazz" className={`hz-title${seen.g ? ' gone' : ''}`} draggable={false} />
          {!seen.g && (
            <span className="hz-tag" style={{ left: 565, top: 200 }}>
              {t.tagG}
            </span>
          )}
          {!seen.p && (
            <span className="hz-tag hz-tag-right" style={{ left: 915, top: 300 }}>
              {t.tagP}
            </span>
          )}
          {!seen.h && (
            <span className="hz-tag" style={{ left: 652, top: 608 }}>
              {t.tagH}
            </span>
          )}

          {notes.map((n) => (
            <img key={n.id} src={n.glyph} alt="" className="hz-note" style={{ left: n.x, top: 270 }} draggable={false} />
          ))}

          {phase === 'end' && <img src={heart} alt="" className="hz-heart" draggable={false} />}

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
      <p className="hz-credits">
        {t.credits}{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Applause.ogg" target="_blank" rel="noreferrer">
          Applause.ogg
        </a>{' '}
        (Sven Manguard, CC BY-SA 3.0)
      </p>
    </div>
  )
}
