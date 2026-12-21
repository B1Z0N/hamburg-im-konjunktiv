export const provider='Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV)'
export const geodata=[
  ['Gebäudemodell LoD2-DE 2026','https://metaver.de/trefferanzeige?docuuid=2C1F2EEC-CF9F-4D8B-ACAC-79D8C1334D5E'],
  ['Gebäudemodell LoD3.0-HH · Innenstadt','https://metaver.de/trefferanzeige?docuuid=B438AD57-223B-43A4-8E74-767CEC8A96D7'],
  ['Orthophotos 2026 · unbelaubt','https://metaver.de/trefferanzeige?docuuid=86bbb89e-df36-4436-b394-913998629ba5'],
  ['Gelände · DGM 25, 2021','https://suche.transparenz.hamburg.de/dataset/digitales-hohenmodell-hamburg-dgm-2510'],
  ['Datenlizenz Deutschland · BY 2.0','https://www.govdata.de/dl-de/by-2-0']
]
export const attribution=[
  provider+' · Ausschnitte und 3D-Aufbereitung, Gelände geglättet, Texturen teils ergänzt.',
  ...geodata.map(a=>a.join(' · ')),
  '© OpenStreetMap-Mitwirkende · https://www.openstreetmap.org/copyright · ODbL 1.0',
  'Pflaster · Concrete Tiles · Poly Haven · CC0 · https://polyhaven.com/a/concrete_tiles'
].join('\n')

