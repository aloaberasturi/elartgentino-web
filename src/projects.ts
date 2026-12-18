const images = import.meta.glob<string>('./assets/projects/*.jpg', {
  eager: true,
  import: 'default',
})

export const projectImage = (name: string) => images[`./assets/projects/${name}.jpg`]

export type Project = {
  image: string
  title: string
  subtitle?: string
  roles: string[]
  award?: string
}

// Taken from his CV ("CREATIVIDAD y ARTE AUDIOVISUAL").
export const projects: Project[] = [
  { image: 'p01', title: 'Un lenguaje nuevo', subtitle: 'Agustín Donati', roles: ['Dirección videoclip', 'Dirección de arte', 'Conceptualización', 'Edición'] },
  { image: 'p02', title: 'Madre Tierra', roles: ['Dirección videoarte', 'Dirección de arte', 'Conceptualización', 'Edición'] },
  { image: 'p04', title: 'Piscinas de cielo', subtitle: 'Corto', roles: ['Dirección corto', 'Dirección de arte', 'Conceptualización'], award: 'Festival K-Lidoscopi 2023 · Secció Perspectiva' },
  { image: 'p05', title: 'Huejazz', subtitle: 'Corto', roles: ['Dirección corto', 'Dirección de arte', 'Conceptualización'], award: 'Finalista Notodofilmfest' },
  { image: 'p03', title: 'Un amor', subtitle: 'Video experimental', roles: ['Edición cuadro a cuadro'] },
  { image: 'p12', title: 'Nolby', subtitle: 'Corto en producción', roles: ['Escritura del cuento', 'del que trata el corto'] },
  { image: 'p06', title: 'Sombras de colores', subtitle: 'Instalación', roles: ['Arte', 'Conceptualización'] },
  { image: 'p07', title: 'Grafitis en braille', subtitle: 'Instalación', roles: ['Arte', 'Conceptualización'] },
  { image: 'p08', title: 'Homenaje Lorca', subtitle: 'Guitarras objetos', roles: ['Obras de arte en muestra'] },
  { image: 'p09', title: 'Carteles para obras de teatro', roles: ['Arte', 'Conceptualización'] },
  { image: 'p10', title: 'Collages en polaroid', roles: ['Arte', 'Conceptualización'] },
  { image: 'p11', title: 'Conceptos', roles: ['Arte', 'Conceptualización'] },
  { image: 'p13', title: 'Collages', roles: ['Arte'] },
]
