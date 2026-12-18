import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { imageFor, postUrl, works, type Work } from './works'
import { projectImage, projects } from './projects'
import { brailleTransition, initialLang, locale, tr, type Lang } from './i18n'
import Huejazz from './Huejazz'
import signature from './assets/signature.png'
import './App.css'

const INSTAGRAM = 'https://www.instagram.com/elartgentino/'
const EMAIL = 'elartgentino@gmail.com'

const recognitions = [
  { name: 'Festival K-Lidoscopi 2023', detail: 'Piscinas de cielo · Secció Perspectiva' },
  { name: 'Notodofilmfest', detail: 'Huejazz · Finalista' },
  { name: 'Mitonkia Festival', detail: 'Piscinas de cielo · Wanted · Selección oficial' },
  { name: 'Isabel Coixet', detail: 'Silencio, se come · Tres Adioses' },
  { name: 'Granada CF × adidas', detail: 'Prêt-a-Poet · Obra en camiseta' },
  { name: 'Agustín Donati', detail: 'Un lenguaje nuevo · Videoclip' },
]

const LangContext = createContext<Lang>('es')
const useT = () => {
  const lang = useContext(LangContext)
  return (text: string) => tr(lang, text)
}

const HUEJAZZ_FILM = 'https://www.youtube.com/watch?v=cE7xzMX-2GA'

const pad = (n: number) => String(n).padStart(2, '0')

// Deterministic pseudo-random in [-1, 1] so the "hand" is stable between renders.
const wobble = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return (x - Math.floor(x)) * 2 - 1
}

/** Adds `.in` once the element scrolls into view (CSS handles the animation). */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('in')
          io.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useReveal<HTMLDivElement>()
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}

/**
 * Brush lettering in the spirit of his hand: uppercase letters that each sit at a
 * slightly different angle, size and baseline, with rough dry-ink edges.
 */
function Brush({ text, seed = 1, className = '' }: { text: string; seed?: number; className?: string }) {
  return (
    <span className={`brush ${className}`} aria-label={text}>
      {[...text].map((ch, i) => {
        const r = (k: number) => wobble(seed * 101 + i * 7 + k)
        const style = {
          '--rot': `${r(1) * 6}deg`,
          '--y': `${r(2) * 0.06}em`,
          '--s': `${1 + r(3) * 0.12}`,
          '--d': `${i * 35}ms`,
        } as CSSProperties
        return ch === ' ' ? (
          ' '
        ) : (
          <span key={i} style={style} aria-hidden="true">
            {ch}
          </span>
        )
      })}
    </span>
  )
}

// His recurring motif: a little flower with a smiling face.
function Flower({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <g fill="currentColor">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="50" cy="24" rx="19" ry="23" transform={`rotate(${a} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="22" />
      </g>
      <g fill="none" stroke="var(--face, #fff)" strokeWidth="3.5" strokeLinecap="round">
        <path d="M41 46 v2 M59 46 v2" />
        <path d="M40 56 q10 9 20 0" />
      </g>
    </svg>
  )
}

// SVG filter that roughens edges like dry ink on paper.
function InkFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="ink">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
        <feDisplacementMap in="SourceGraphic" scale="2.6" />
      </filter>
    </svg>
  )
}

function SectionHead({ index, label, code }: { index: number; label: string; code: string }) {
  const t = useT()
  return (
    <div className="section-head">
      <span className="index">
        {index}/6
      </span>
      <span>{t(label)}</span>
      <span className="code">{code}</span>
    </div>
  )
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

/** Letters that stay standing when the rest fall: hAgas … Moda → "AMÁ". */
const HIDDEN = new Set([3, 22, 25])
const ACCENT_ON = 25

/**
 * Scroll-scrubbed statement, like olhalazarieva.com: while the section is pinned, the
 * letters drop into place from above; scrolling further, they come loose one by one and
 * tumble out of the frame, leaving a hidden word ("AMÁ") whose accent drops in last.
 */
function FallingStatement() {
  const wrap = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const section = wrap.current
    const h1 = title.current
    if (!section || !h1) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const letters = [...h1.querySelectorAll<HTMLSpanElement>('.brush span')].map((el, i) => {
      const r = (k: number) => wobble(i * 13 + k)
      return {
        el,
        base: el.style.getPropertyValue('--rot'),
        y: el.style.getPropertyValue('--y'),
        s: el.style.getPropertyValue('--s'),
        delay: (i / 30) * 0.057 + Math.abs(r(1)) * 0.014,
        stays: HIDDEN.has(i),
        outDelay: Math.abs(r(3)) * 0.129,
        spin: r(4) * 140,
        drift: r(5) * 12,
      }
    })

    // The phrase has no "Á": a brush accent is added to the last A at the very end.
    const accent = document.createElement('i')
    accent.className = 'hidden-accent'
    accent.setAttribute('aria-hidden', 'true')
    h1.appendChild(accent)
    for (const l of letters) if (l.stays) l.el.classList.add('stay')

    let frame = 0
    let p = -1
    const AMA_AT = 0.471
    // Bounce back to "AMÁ" when a fast flick overshoots it (once per descent): instead of
    // fighting the momentum, wait until the scroll stops and glide back.
    const BOUNCE_TO = 0.55
    let bounced = false
    let overshot = false
    let lastY = window.scrollY
    let lastT = performance.now()
    let idle = 0
    let jumping = -Infinity
    // Menu links jump across the page; they must not bounce.
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.('a[href^="#"]')) jumping = performance.now()
    }
    const bounceY = () => section.offsetTop - window.innerHeight + BOUNCE_TO * section.offsetHeight
    const onIdle = () => {
      const y = window.scrollY
      const over = y - bounceY()
      // Not when the flick carried the visitor far beyond the statement.
      if (overshot && !bounced && over > 0 && over < section.offsetHeight * (1 - BOUNCE_TO) + window.innerHeight) {
        bounced = true
        window.scrollTo({ top: bounceY(), behavior: 'smooth' })
      }
      overshot = false
    }
    const track = () => {
      const now = performance.now()
      const y = window.scrollY
      const v = (y - lastY) / Math.max(1, now - lastT)
      const rect = section.getBoundingClientRect()
      const target = (window.innerHeight - rect.top) / rect.height
      if (target < 0.3) bounced = false
      if (!bounced && v > 1.5 && target > BOUNCE_TO && now - jumping > 4000) overshot = true
      lastY = y
      lastT = now
      clearTimeout(idle)
      idle = window.setTimeout(onIdle, 200)
    }
    const update = () => {
      frame = 0
      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight
      // Fast iOS flicks reveal the page background (unpainted tiles, toolbar): keep it dark here.
      document.body.classList.toggle('on-statement', rect.top < vh * 2 && rect.bottom > -vh)
      // 0 when the section enters at the bottom of the viewport, 1 when it leaves.
      const target = clamp01((vh - rect.top) / rect.height)
      // Nothing to redraw once settled (e.g. while scrolling the rest of the page).
      if (target === p) return
      // Inertia: ease towards the scroll position instead of jumping to it.
      p = p < 0 ? target : p + (target - p) * 0.08
      if (Math.abs(target - p) > 0.0005) frame = requestAnimationFrame(update)
      else p = target
      for (const l of letters) {
        const tin = clamp01((p - 0.021 - l.delay) / 0.071)
        const tout = l.stays ? 0 : clamp01((p - 0.2 - l.outDelay) / 0.214)
        const y = (1 - easeOutBack(tin)) * -110 + tout ** 1.6 * 115
        const rot = (1 - tin) * l.spin * 0.6 + tout * l.spin
        l.el.style.opacity = String(Math.min(1, tin * 3))
        l.el.style.transform =
          `translate(${tout * l.drift}vw, calc(${y}vh + ${l.y})) ` +
          `rotate(calc(${l.base} + ${rot}deg)) scale(${l.s})`
      }
      // Time-based (not scroll-based) so the word turns red right after the fall.
      const ama = p > AMA_AT
      if (ama && !h1.classList.contains('ama')) {
        // Park the accent right above the last A (it lives outside the letter so the
        // ink filter does not clip it while it falls).
        const a = letters[ACCENT_ON].el.getBoundingClientRect()
        const box = h1.getBoundingClientRect()
        accent.style.left = `${a.left - box.left + a.width * 0.6}px`
        accent.style.top = `${a.top - box.top - a.height * 0.42}px`
      }
      h1.classList.toggle('ama', ama)
    }
    const onScroll = () => {
      track()
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    document.addEventListener('click', onClick)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(idle)
      accent.remove()
      document.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section ref={wrap} className="dark statement-wrap">
      <div className="statement-pin">
        <SectionHead index={1} label="MANIFIESTO" code="ART/1" />
        <h1 ref={title} className="statement">
          <Brush text="NO HAGAS" seed={2} />
          <Brush text="COSAS QUE" seed={3} className="gray" />
          <Brush text="ESTÉN" seed={4} className="gray" />
          <Brush text="DE MODA." seed={5} />
        </h1>
      </div>
    </section>
  )
}

function ParisClock() {
  const lang = useContext(LangContext)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])
  const time = now.toLocaleTimeString(locale(lang), { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' })
  return <span>{tr(lang, 'PARÍS, FRANCIA: (GMT+1)')} {time}</span>
}

function ProjectSlider() {
  const t = useT()
  const [i, setI] = useState(0)
  const n = projects.length
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n])
  const p = projects[i]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.lightbox')) return
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  return (
    <div className="slider">
      <div className="slide-frame">
        <img key={p.image} src={projectImage(p.image)} alt={t(p.title)} className="slide-img" />
      </div>
      <div className="slide-bar">
        <button onClick={() => go(-1)} aria-label={t('Proyecto anterior')}>
          [ ← ]
        </button>
        <span className="counter">
          {pad(i + 1)}/{pad(n)}
        </span>
        <button onClick={() => go(1)} aria-label={t('Proyecto siguiente')}>
          [ → ]
        </button>
      </div>
      <div className="slide-caption" key={p.title}>
        <div>
          <h3>
            <Brush text={t(p.title).toUpperCase()} seed={i + 20} />
          </h3>
          {p.subtitle && <p>{t(p.subtitle).toUpperCase()}</p>}
          {p.award && <p className="muted">{t(p.award).toUpperCase()}</p>}
        </div>
        <div className="roles">
          {p.roles.map((r) => (
            <p key={r}>{t(r).toUpperCase()}</p>
          ))}
        </div>
      </div>
    </div>
  )
}

const formatDate = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(locale(lang), { month: 'long', year: 'numeric' })

function Lightbox({ work, onClose }: { work: Work; onClose: () => void }) {
  const lang = useContext(LangContext)
  const t = (text: string) => tr(lang, text)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={imageFor(work.id)} alt={work.title} />
        <figcaption>
          <span>{work.title.toUpperCase()}</span>
          <span className="muted">{formatDate(work.date, lang).toUpperCase()}</span>
          {work.note && <span>{t(work.note).toUpperCase()}</span>}
          <a href={postUrl(work.id)} target="_blank" rel="noreferrer" className="link">
            {t('MIRALO EN INSTAGRAM ↗')}
          </a>
        </figcaption>
      </figure>
      <button className="close" onClick={onClose} aria-label={t('Cerrar')}>
        {t('[ CERRAR ]')}
      </button>
    </div>
  )
}

/** Tells the fixed nav whether it sits over a light or a dark section. */
function useNavTheme() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = ref.current
    if (!nav) return
    // Observe a thin band at nav height instead of measuring on every scroll event.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const klein = e.target.classList.contains('klein')
          const dark = klein || e.target.classList.contains('dark')
          nav.classList.toggle('on-dark', dark)
          nav.classList.toggle('on-klein', klein)
          nav.classList.toggle('on-light', !dark)
        }
      },
      { rootMargin: `-30px 0px -${window.innerHeight - 31}px 0px` },
    )
    document.querySelectorAll('.light, .dark, .klein').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return ref
}

export default function App() {
  const [selected, setSelected] = useState<Work | null>(null)
  const navRef = useNavTheme()
  const [lang, setLang] = useState<Lang>(initialLang)
  const busy = useRef(false)
  const t = (text: string) => tr(lang, text)

  useEffect(() => {
    localStorage.setItem('lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  const switchLang = (next: Lang) => {
    if (next === lang || busy.current) return
    busy.current = true
    brailleTransition(() => flushSync(() => setLang(next))).finally(() => (busy.current = false))
  }

  return (
    <LangContext.Provider value={lang}>
      <InkFilter />

      <header ref={navRef} className="nav on-light">
        <a href="#top" aria-label="El Artgentino">
          <img src={signature} alt="El Artgentino" className="nav-signature" />
        </a>
        <nav>
          <a href="#proyectos">{t('[ PROYECTOS ]')}</a>
          <a href="#obra">{t('[ OBRA ]')}</a>
          <a href="#sobre">{t('[ SOBRE MÍ ]')}</a>
        </nav>
        <div className="nav-cta">
          <a href="#contacto" className="link">
            {t('ESCRIBIME ↗')}
          </a>
          <span className="lang-switch" role="group" aria-label={t('Cambiar idioma')}>
            {(['es', 'en'] as const).map((l, i) => (
              <span key={l}>
                {i > 0 && ' · '}
                <a
                  href={`?lang=${l}`}
                  lang={l}
                  className={l === lang ? 'active' : undefined}
                  aria-current={l === lang ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    switchLang(l)
                  }}
                >
                  {l.toUpperCase()}
                </a>
              </span>
            ))}
          </span>
        </div>
      </header>

      <section id="top" className="cover klein">
        <span className="corner tl">{t('CREATIVIDAD y ARTE AUDIOVISUAL')}</span>
        <span className="corner tr">{t('/ DIRECCIÓN DE ARTE')}<br />/ AUDIOVISUAL<br />{t('/ COLLAGE · PINTURA')}</span>
        <img src={signature} alt="El Artgentino" className="cover-signature" />
        <span className="corner bl">{t('BASADO')}<br />{t('EN PARÍS')}</span>
        <Flower className="flower cover-flower" />
        <span className="corner br">{t('BAJÁ ↓')}</span>
      </section>

      <FallingStatement />

      <section id="proyectos" className="dark">
        <SectionHead index={2} label="PROYECTOS" code="ART/2" />
        <Reveal>
          <ProjectSlider />
        </Reveal>
      </section>

      <section id="obra" className="light">
        <SectionHead index={3} label="OBRA" code="ART/3" />
        <div className="works">
          {works.map((w, i) => (
            <Reveal key={w.id}>
              <button className="work" onClick={() => setSelected(w)}>
                <span className="work-img">
                  <img src={imageFor(w.id)} alt={w.title} loading="lazy" />
                </span>
                <span className="work-meta">
                  <span>{pad(i + 1)}</span>
                  <span>{w.title.toUpperCase()}</span>
                  <span className="muted">{w.date.slice(0, 4)}</span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
        <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="link more">
          {t('MIRÁ MÁS OBRA EN INSTAGRAM ↗')}
        </a>
      </section>

      <section id="huejazz" className="dark huejazz">
        <SectionHead index={4} label="HUEJAZZ" code="ART/4" />
        <p className="huejazz-intro">
          {t('PADRE E HIJO TOCAN JAZZ EN EL METRO. CORTO ANIMADO CON HUELLAS DACTILARES · FINALISTA NOTODOFILMFEST.')}{' '}
          <a href={HUEJAZZ_FILM} target="_blank" rel="noreferrer" className="link">
            {t('MIRÁ EL CORTO ↗')}
          </a>
        </p>
        <Huejazz lang={lang} />
      </section>

      <section id="sobre" className="dark about">
        <SectionHead index={5} label="SOBRE MÍ" code="ART/5" />
        <div className="about-grid">
          <Reveal className="about-portrait">
            <img src={projectImage('portrait1')} alt={t('Matías Varela, el Artgentino')} />
            <p>
              {t('¡HOLA!')}
              <br />
              {t('SOY MATÍAS VARELA')}
            </p>
          </Reveal>
          {/* Draft bio based on his CV and public profiles; to be reviewed by the artist. */}
          <Reveal className="about-text">
            <p className="muted">{t('MI TRABAJO')}</p>
            <p>
              {t(
                'TRABAJO ENTRE EL ARTE Y LO AUDIOVISUAL: DIRIJO CORTOS, VIDEOCLIPS Y VIDEOARTE, HAGO DIRECCIÓN DE ARTE Y CONCEPTUALIZACIÓN, COLLAGE, PINTURA E INSTALACIONES.',
              )}
            </p>
            <p className="muted">{t('LO QUE ESCRIBO')}</p>
            <p>{t('CUENTOS, FRASES, RECUERDOS DE SEGUNDA MANO.')}</p>
            <p className="muted">{t('DÓNDE')}</p>
            <p>{t('BARCELONA. GRANADA, DONDE LORCA ME ATRABESÓ EL ALMA. HOY, PARÍS.')}</p>
          </Reveal>
        </div>
      </section>

      <section className="light recognitions">
        <SectionHead index={6} label="FESTIVALES Y COLABORACIONES" code="ART/6" />
        <Reveal>
          <ul>
            {recognitions.map((r, i) => (
              <li key={r.name}>
                <span className="muted">{pad(i + 1)}</span>
                <span className="rec-name">{r.name.toUpperCase()}</span>
                <span className="muted">{t(r.detail).toUpperCase()}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <footer id="contacto" className="light footer">
        <div className="footer-top">
          <div className="footer-nav">
            <a href="#proyectos">{t('PROYECTOS')}</a>
            <a href="#obra">{t('OBRA')}</a>
            <a href="#sobre">{t('SOBRE MÍ')}</a>
          </div>
          <div className="footer-contact">
            <a href={`mailto:${EMAIL}`} className="email">
              {EMAIL}
            </a>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="link">
              INSTAGRAM ↗
            </a>
          </div>
        </div>
        <img src={signature} alt="El Artgentino" className="footer-signature" />
        <div className="footer-bottom">
          <ParisClock />
          <Flower className="flower footer-flower" />
          <span>{t('© 2026 EL ARTGENTINO. TODAS LAS OBRAS SON DEL ARTISTA.')}</span>
        </div>
      </footer>

      {selected && <Lightbox work={selected} onClose={() => setSelected(null)} />}
    </LangContext.Provider>
  )
}
