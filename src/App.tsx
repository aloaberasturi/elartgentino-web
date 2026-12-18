import { useEffect, useState, type CSSProperties } from 'react'
import { imageFor, postUrl, works, type Work } from './works'
import { projectImage, projects } from './projects'
import signature from './assets/signature.png'
import './App.css'

const INSTAGRAM = 'https://www.instagram.com/elartgentino/'
const EMAIL = 'elartgentino@gmail.com'

// Deterministic pseudo-random in [-1, 1] so the "hand" is stable between renders.
const wobble = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return (x - Math.floor(x)) * 2 - 1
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
        } as CSSProperties
        return ch === ' ' ? (
          <span key={i} className="space" aria-hidden="true">
            {' '}
          </span>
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
      <g fill="none" stroke="var(--paper)" strokeWidth="3.5" strokeLinecap="round">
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

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })

function Lightbox({ work, onClose }: { work: Work; onClose: () => void }) {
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
          <span>{work.title}</span>
          <span>{formatDate(work.date)}</span>
          {work.note && <span>{work.note}</span>}
          <a href={postUrl(work.id)} target="_blank" rel="noreferrer">
            ver en instagram →
          </a>
        </figcaption>
      </figure>
      <button className="close" onClick={onClose} aria-label="Cerrar">
        cerrar ×
      </button>
    </div>
  )
}

export default function App() {
  const [selected, setSelected] = useState<Work | null>(null)

  return (
    <>
      <InkFilter />

      <header className="nav">
        <a href="#top" aria-label="El Artgentino">
          <img src={signature} alt="El Artgentino" className="nav-signature" />
        </a>
        <nav>
          <a href="#proyectos">proyectos</a>
          <a href="#obra">obra</a>
          <a href="#sobre">sobre mí</a>
          <a href="#contacto">contacto</a>
        </nav>
      </header>

      <section id="top" className="cover">
        <img src={signature} alt="El Artgentino" className="cover-signature" />
        <p className="cover-tag">CREATIVIDAD y ARTE AUDIOVISUAL</p>
        <Flower className="flower cover-flower" />
      </section>

      <section className="concept">
        <h1 className="concept-text">
          <Brush text="NO HAGAS" seed={2} />
          <Brush text="COSAS QUE" seed={3} className="small" />
          <Brush text="ESTÉN" seed={4} className="big" />
          <Brush text="DE MODA" seed={5} />
        </h1>
      </section>

      <section id="proyectos">
        <h2>
          <Brush text="PROYECTOS" seed={6} />
        </h2>
        {projects.map((p) => (
          <article key={p.image} className="project">
            <img src={projectImage(p.image)} alt={p.title} loading="lazy" />
            <div className="project-caption">
              <div>
                <p>{p.title.toUpperCase()}</p>
                {p.subtitle && <p>{p.subtitle.toUpperCase()}</p>}
                {p.award && <p className="award">{p.award}</p>}
              </div>
              <div className="roles">
                {p.roles.map((r) => (
                  <p key={r}>{r.toUpperCase()}</p>
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section id="obra">
        <h2>
          <Brush text="OBRA" seed={7} />
        </h2>
        <div className="mosaic">
          {works.map((w) => (
            <button key={w.id} className="tile" onClick={() => setSelected(w)}>
              <img src={imageFor(w.id)} alt={w.title} loading="lazy" />
              <span className="tile-caption">{w.title.toUpperCase()}</span>
            </button>
          ))}
        </div>
        <p className="more">
          <a href={INSTAGRAM} target="_blank" rel="noreferrer">
            + obra en instagram: elartgentino
          </a>
        </p>
      </section>

      <section id="sobre" className="about">
        <div className="portraits">
          {[0, 1, 2].map((k) => (
            <img key={k} src={projectImage(`portrait${k}`)} alt="" loading="lazy" />
          ))}
        </div>
        <div className="about-text">
          <h2>
            <Brush text="SOBRE MÍ" seed={8} />
          </h2>
          {/* Draft bio based on his CV and public profiles; to be reviewed by the artist. */}
          <p>
            Soy Matías Varela, argentino. Firmo como el Artgentino.
          </p>
          <p>
            Trabajo entre el arte y lo audiovisual: dirijo cortos, videoclips y videoarte,
            hago dirección de arte y conceptualización, collage, pintura e instalaciones. Y
            escribo: cuentos, frases, recuerdos de segunda mano.
          </p>
          <p>
            Viví en Barcelona y en Granada, donde Lorca me atraBesó el alma. Hoy, París.
          </p>
        </div>
      </section>

      <section id="contacto" className="contact">
        <img src={signature} alt="El Artgentino" className="contact-signature" />
        <div className="contact-lines">
          <p>
            instagram:{' '}
            <a href={INSTAGRAM} target="_blank" rel="noreferrer">
              elartgentino
            </a>
          </p>
          <p>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
        </div>
        <Flower className="flower contact-flower" />
      </section>

      {selected && <Lightbox work={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
