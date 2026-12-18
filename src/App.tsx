import { useEffect, useState } from 'react'
import { imageFor, postUrl, works, type Work } from './works'
import './App.css'

const INSTAGRAM = 'https://www.instagram.com/elartgentino/'
const DOMESTIKA = 'https://www.domestika.org/es/elartgentino'

const collaborations = [
  { name: 'Isabel Coixet', detail: 'Ilustraciones para “Silencio, se come” y “Tres Adioses”' },
  { name: 'Granada CF × adidas', detail: '“Prêt-a-Poet”: la camiseta del Granada pintada como lo haría Lorca' },
  { name: 'Guitarricadelafuente', detail: 'La bola negra, por Lorca' },
  { name: 'Mitonkia Festival', detail: 'Selección oficial: “Piscinas de Cielo” y “Wanted”' },
]

// Deterministic "hand-pinned" tilt so the layout is stable between renders.
const tilt = (i: number) => [-2.5, 1.8, -1, 2.6, -1.8, 1.2, -2.8, 0.8][i % 8]

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })

// His recurring motif: a little flower with a smiling face.
function Flower({ className, color = 'var(--yellow)' }: { className?: string; color?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <g fill={color}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="50" cy="24" rx="19" ry="23" transform={`rotate(${a} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="22" />
      </g>
      <g fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round">
        <path d="M41 46 v2 M59 46 v2" />
        <path d="M40 56 q10 9 20 0" />
      </g>
    </svg>
  )
}

function BrushStroke() {
  return (
    <svg className="stroke" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 13 C60 5 120 15 180 8 S270 6 296 11" />
    </svg>
  )
}

function Title({ children }: { children: string }) {
  return (
    <h2>
      {children}
      <BrushStroke />
    </h2>
  )
}

function Lightbox({ work, onClose }: { work: Work; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <figure className="polaroid big" onClick={(e) => e.stopPropagation()}>
        <span className="tape" />
        <img src={imageFor(work.id)} alt={work.title} />
        <figcaption>
          <strong>{work.title}</strong>
          <span className="typed">{formatDate(work.date)}</span>
          {work.note && <span>{work.note}</span>}
          <a href={postUrl(work.id)} target="_blank" rel="noreferrer">
            ver en Instagram →
          </a>
        </figcaption>
        <button className="close" onClick={onClose} aria-label="Cerrar">
          ×
        </button>
      </figure>
    </div>
  )
}

export default function App() {
  const [selected, setSelected] = useState<Work | null>(null)
  const hero = works[0]

  return (
    <>
      <header className="nav">
        <a href="#top" className="logo">el Artgentino</a>
        <nav>
          <a href="#obra">obra</a>
          <a href="#colaboraciones">colaboraciones</a>
          <a href="#sobre">sobre mí</a>
          <a href="#contacto">contacto</a>
        </nav>
      </header>

      <section id="top" className="hero">
        <div className="hero-text">
          <Flower className="flower hero-flower" />
          <h1>
            EL <span className="red">ART</span>
            <br />
            GENTINO
          </h1>
          <p className="typed">artista · París</p>
          <p className="tagline">Collage, pincel, flores secas y palabras.</p>
        </div>
        <button className="polaroid hero-image" onClick={() => setSelected(hero)}>
          <span className="tape" />
          <img src={imageFor(hero.id)} alt={hero.title} />
          <span className="caption">{hero.title}</span>
        </button>
      </section>

      <blockquote className="quote">
        <p className="typed">
          “La vida es un accidente maravilloso.
          <br />
          Vayan a darse cuenta que estamos vivos. Que es una cosa urgente.”
        </p>
      </blockquote>

      <section id="obra">
        <Title>OBRA</Title>
        <div className="wall">
          {works.map((w, i) => (
            <button
              key={w.id}
              className="polaroid tile"
              style={{ transform: `rotate(${tilt(i)}deg)` }}
              onClick={() => setSelected(w)}
            >
              {i % 3 === 0 && <span className="tape" />}
              <img src={imageFor(w.id)} alt={w.title} loading="lazy" />
              <span className="caption">{w.title}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="colaboraciones">
        <Title>CON</Title>
        <ul className="collabs">
          {collaborations.map((c) => (
            <li key={c.name}>
              <strong>{c.name}</strong>
              <span>{c.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="sobre" className="about">
        <Title>SOBRE MÍ</Title>
        {/* Draft bio based on public profiles; to be reviewed by the artist. */}
        <div className="paper">
          <p>
            Soy Matías Varela, argentino, y firmo como <em>el Artgentino</em>. Hago collage con
            flores y papel, pinto con pincel y tinta, y escribo textos breves que a veces son
            poemas y a veces recuerdos de segunda mano.
          </p>
          <p>
            Viví en Barcelona y en Granada, donde Lorca me atraBesó el alma. Hoy trabajo desde
            París. Además de mi obra, hago dirección de arte, branding e ilustración para marcas,
            editoriales y artistas.
          </p>
          <Flower className="flower paper-flower" color="var(--red)" />
        </div>
      </section>

      <section id="contacto" className="contact">
        <h2 className="shout">
          ESCRÍ<span className="blue">BE</span>ME
        </h2>
        <p>Encargos, originales disponibles y colaboraciones.</p>
        <div className="links">
          <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
          <a href={DOMESTIKA} target="_blank" rel="noreferrer">Domestika</a>
        </div>
      </section>

      <footer>
        <span className="signature">el Artgentino</span>
        <span className="typed">© 2026</span>
      </footer>

      {selected && <Lightbox work={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
