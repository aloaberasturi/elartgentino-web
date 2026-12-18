export type Work = {
  id: string
  title: string
  date: string
  note?: string
}

const images = import.meta.glob<string>('./assets/works/*.jpg', {
  eager: true,
  import: 'default',
})

export const imageFor = (id: string) => images[`./assets/works/${id}.jpg`]
export const postUrl = (id: string) => `https://www.instagram.com/p/${id}/`

// Titles and notes taken from the Instagram captions.
export const works: Work[] = [
  { id: 'DalBi8MjD_b', title: 'Flores a Lorca', date: '2026-07-09', note: 'Collage. A4.' },
  { id: 'DeDDZ63xONW', title: 'Conjugar bien los derechos', date: '2026-10-03' },
  { id: 'Df99fWLxfyl', title: 'Ceci n’est pas un autoportrait', date: '2026-11-20' },
  { id: 'CzI6Q9mqLxa', title: 'Inmediotez', date: '2023-11-02', note: 'Que la inmediatez no nos vuelva idiotas.' },
  { id: 'Df4Qpcwkbri', title: 'Silencio, se come', date: '2026-11-18', note: 'Para el libro de Isabel Coixet.' },
  { id: 'DeaFNLxxbgI', title: 'Mira que nos acechan todavía', date: '2026-10-12' },
  { id: 'DesALoUEQSe', title: 'Prêt-a-Poet', date: '2026-10-19', note: 'Granada CF × Lorca. Obra en camiseta.' },
  { id: 'CoQuzLTKzKG', title: 'Por tu bien', date: '2023-02-04' },
  { id: 'DdpDx4gRxkk', title: 'Buitres', date: '2026-09-23' },
  { id: 'CxTNeesKNlb', title: 'No hay que inventar', date: '2023-09-17', note: 'Mi yo de 5 años lo tenía claro.' },
  { id: 'DeZGwwUkY5F', title: 'Madre', date: '2026-10-12' },
  { id: 'DTKyjyhDAkN', title: 'Art', date: '2026-01-06' },
  { id: 'DflBxzjxMUf', title: 'Huelga General. Por la vivienda', date: '2026-11-10' },
  { id: 'CYho5EtqzVB', title: 'Las cuerdas vocales de Lorca', date: '2022-01-09', note: 'Obra sobre guitarra.' },
  { id: 'DMKQKrAKqPG', title: 'Inmigrantes antes que...', date: '2025-07-16', note: 'A los fachas hay que ganarles pensando.' },
  { id: 'DdeynJ5kerZ', title: 'Mi última comunión', date: '2026-09-19', note: 'Recuerdos de segunda mano · Relato 2.' },
  { id: 'DcxwkQkEbQx', title: 'Pasta a la Marta', date: '2026-09-02', note: 'Una receta de Isabel Coixet.' },
  { id: 'CwnExuGKPDn', title: 'Y que arda', date: '2023-08-31' },
  { id: 'DdM2Fo2kaFe', title: 'Retrato de Alexa', date: '2026-09-12' },
  { id: 'Dd_Dc14R9MR', title: 'Flores', date: '2026-10-02' },
  { id: 'DdR9vhnkXC0', title: 'Recuerdos de segunda mano', date: '2026-09-14' },
  { id: 'DcbBWkLDFz6', title: 'Mapping sobre la Sagrada Familia', date: '2026-08-24' },
]
