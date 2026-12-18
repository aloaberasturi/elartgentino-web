export type Lang = 'es' | 'en'

const en: Record<string, string> = {
  // Nav, cover and sections
  '[ PROYECTOS ]': '[ PROJECTS ]',
  '[ OBRA ]': '[ WORK ]',
  '[ SOBRE MÍ ]': '[ ABOUT ]',
  PROYECTOS: 'PROJECTS',
  OBRA: 'WORK',
  'SOBRE MÍ': 'ABOUT',
  MANIFIESTO: 'MANIFESTO',
  'PADRE E HIJO TOCAN JAZZ EN EL METRO. CORTO ANIMADO CON HUELLAS DACTILARES · FINALISTA NOTODOFILMFEST.':
    'FATHER AND SON PLAY JAZZ IN THE METRO. A SHORT FILM ANIMATED WITH FINGERPRINTS · NOTODOFILMFEST FINALIST.',
  'MIRÁ EL CORTO ↗': 'WATCH THE FILM ↗',
  'FESTIVALES Y COLABORACIONES': 'FESTIVALS & COLLABORATIONS',
  'ESCRIBIME ↗': 'WRITE ME ↗',
  'CREATIVIDAD y ARTE AUDIOVISUAL': 'CREATIVITY & AUDIOVISUAL ART',
  '/ DIRECCIÓN DE ARTE': '/ ART DIRECTION',
  '/ COLLAGE · PINTURA': '/ COLLAGE · PAINTING',
  BASADO: 'BASED',
  'EN PARÍS': 'IN PARIS',
  'BAJÁ ↓': 'SCROLL ↓',
  'Proyecto anterior': 'Previous project',
  'Proyecto siguiente': 'Next project',
  'Cambiar idioma': 'Change language',
  // Lightbox and work
  'MIRALO EN INSTAGRAM ↗': 'SEE IT ON INSTAGRAM ↗',
  '[ CERRAR ]': '[ CLOSE ]',
  Cerrar: 'Close',
  'MIRÁ MÁS OBRA EN INSTAGRAM ↗': 'MORE WORK ON INSTAGRAM ↗',
  // About
  '¡HOLA!': 'HI!',
  'SOY MATÍAS VARELA': "I'M MATÍAS VARELA",
  'Matías Varela, el Artgentino': 'Matías Varela, el Artgentino',
  'MI TRABAJO': 'MY WORK',
  'TRABAJO ENTRE EL ARTE Y LO AUDIOVISUAL: DIRIJO CORTOS, VIDEOCLIPS Y VIDEOARTE, HAGO DIRECCIÓN DE ARTE Y CONCEPTUALIZACIÓN, COLLAGE, PINTURA E INSTALACIONES.':
    'I WORK BETWEEN ART AND THE AUDIOVISUAL: I DIRECT SHORT FILMS, MUSIC VIDEOS AND VIDEO ART, AND I DO ART DIRECTION AND CONCEPT, COLLAGE, PAINTING AND INSTALLATIONS.',
  'LO QUE ESCRIBO': 'WHAT I WRITE',
  'CUENTOS, FRASES, RECUERDOS DE SEGUNDA MANO.': 'STORIES, PHRASES, SECOND-HAND MEMORIES.',
  DÓNDE: 'WHERE',
  'BARCELONA. GRANADA, DONDE LORCA ME ATRABESÓ EL ALMA. HOY, PARÍS.':
    'BARCELONA. GRANADA, WHERE LORCA PIERCED MY SOUL. TODAY, PARIS.',
  // Footer
  'PARÍS, FRANCIA: (GMT+1)': 'PARIS, FRANCE: (GMT+1)',
  '© 2026 EL ARTGENTINO. TODAS LAS OBRAS SON DEL ARTISTA.': '© 2026 EL ARTGENTINO. ALL WORKS BY THE ARTIST.',
  // Projects
  'Grafitis en braille': 'Braille graffiti',
  'Homenaje Lorca': 'Lorca tribute',
  'Carteles para obras de teatro': 'Theatre posters',
  'Collages en polaroid': 'Polaroid collages',
  Conceptos: 'Concepts',
  'Dirección videoclip': 'Music video direction',
  'Dirección de arte': 'Art direction',
  Conceptualización: 'Concept',
  Edición: 'Editing',
  'Dirección videoarte': 'Video art direction',
  'Dirección corto': 'Short film direction',
  'Edición cuadro a cuadro': 'Frame-by-frame editing',
  'Escritura del cuento': 'Wrote the story',
  'del que trata el corto': 'the film is based on',
  Arte: 'Art',
  'Obras de arte en muestra': 'Artworks exhibited',
  Corto: 'Short film',
  'Video experimental': 'Experimental video',
  'Corto en producción': 'Short film in production',
  Instalación: 'Installation',
  'Guitarras objetos': 'Guitar objects',
  'Finalista Notodofilmfest': 'Notodofilmfest finalist',
  // Work notes
  'Que la inmediatez no nos vuelva idiotas.': "Don't let immediacy turn us into idiots.",
  'Para el libro de Isabel Coixet.': "For Isabel Coixet's book.",
  'Granada CF × Lorca. Obra en camiseta.': 'Granada CF × Lorca. Artwork on a football shirt.',
  'Mi yo de 5 años lo tenía claro.': 'My 5-year-old self knew it.',
  'Obra sobre guitarra.': 'Artwork on a guitar.',
  'A los fachas hay que ganarles pensando.': 'Fascists must be beaten by thinking.',
  'Recuerdos de segunda mano · Relato 2.': 'Second-hand memories · Story 2.',
  'Una receta de Isabel Coixet.': 'A recipe by Isabel Coixet.',
  // Recognitions
  'Huejazz · Finalista': 'Huejazz · Finalist',
  'Piscinas de cielo · Wanted · Selección oficial': 'Piscinas de cielo · Wanted · Official selection',
  'Prêt-a-Poet · Obra en camiseta': 'Prêt-a-Poet · Artwork on a football shirt',
}

/** Translates a Spanish UI string; falls back to the Spanish text (titles, names). */
export const tr = (lang: Lang, text: string) => (lang === 'en' ? (en[text] ?? text) : text)

export const locale = (lang: Lang) => (lang === 'en' ? 'en-GB' : 'es-ES')

export function initialLang(): Lang {
  const param = new URLSearchParams(window.location.search).get('lang')
  if (param === 'es' || param === 'en') return param
  const stored = localStorage.getItem('lang')
  if (stored === 'es' || stored === 'en') return stored
  return navigator.language.startsWith('es') ? 'es' : 'en'
}

// Grade 1 braille, a–z; digits reuse the a–j cells.
const BRAILLE = '⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵'
const toBraille = (ch: string) => {
  const c = ch.normalize('NFD')[0].toLowerCase()
  if (c >= 'a' && c <= 'z') return BRAILLE[c.charCodeAt(0) - 97]
  if (c >= '1' && c <= '9') return BRAILLE[c.charCodeAt(0) - 49]
  if (c === '0') return BRAILLE[9]
  return ch
}

type Item = { node: Text; chars: string[]; dots: string[]; at: number[]; last: string }

/** Visible text nodes, minus the manifesto and the Huejazz scene. */
function visibleTexts(): Text[] {
  const root = document.getElementById('root')
  if (!root) return []
  const vh = window.innerHeight
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const el = n.parentElement
      if (!el || !n.nodeValue?.trim() || el.closest('.statement, .hz, script, style')) return NodeFilter.FILTER_REJECT
      const r = el.getBoundingClientRect()
      return r.bottom > 0 && r.top < vh && r.width > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    },
  })
  const nodes: Text[] = []
  while (walker.nextNode() && nodes.length < 400) nodes.push(walker.currentNode as Text)
  return nodes
}

function animate(items: Item[], ms: number, toDots: boolean) {
  return new Promise<void>((resolve) => {
    const start = performance.now()
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / ms)
      for (const it of items) {
        if (it.node.nodeValue !== it.last) continue // React rewrote it meanwhile
        let s = ''
        for (let i = 0; i < it.chars.length; i++) s += it.at[i] < t === toDots ? it.dots[i] : it.chars[i]
        it.node.nodeValue = it.last = s
      }
      if (t < 1) requestAnimationFrame(frame)
      else resolve()
    }
    requestAnimationFrame(frame)
  })
}

const prepare = (nodes: Text[], startAsDots: boolean): Item[] =>
  nodes.map((node) => {
    const chars = [...(node.nodeValue ?? '')]
    const dots = chars.map(toBraille)
    const last = (startAsDots ? dots : chars).join('')
    node.nodeValue = last
    return { node, chars, dots, at: chars.map(() => Math.random()), last }
  })

const restore = (items: Item[]) => {
  for (const it of items) if (it.node.nodeValue === it.last) it.node.nodeValue = it.chars.join('')
}

/** Dissolves visible texts into braille, runs `change`, then resolves the new texts. */
export async function brailleTransition(change: () => void) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  const out = prepare(visibleTexts(), false)
  await animate(out, 450, true)
  restore(out)
  change()
  const back = prepare(visibleTexts(), true)
  await animate(back, 650, false)
  restore(back)
}
