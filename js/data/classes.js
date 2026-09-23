// Transcrito de classes.txt. Todas as classes iniciais são nível 1.
const base = { ninjutsu: 1, taijutsu: 1, genjutsu: 1, selamentos: 1, destreza: 1, percepcao: 1, vigor: 1 };

export const CLASSES = [
  { id: 'iniciado-taijutsu', nome: 'Iniciado em Taijutsu',
    atributos: { ...base, taijutsu: 4 }, recursos: { vida: 5, chakra: 1, estamina: 3 }, ataqueBasico: 2 },
  { id: 'iniciado-ninjutsu', nome: 'Iniciado em Ninjutsu',
    atributos: { ...base, ninjutsu: 4 }, recursos: { vida: 5, chakra: 3, estamina: 1 }, ataqueBasico: 1 },
  { id: 'iniciado-genjutsu', nome: 'Iniciado em Genjutsu',
    atributos: { ...base, genjutsu: 4 }, recursos: { vida: 3, chakra: 5, estamina: 1 }, ataqueBasico: 1 },
  { id: 'iniciado-fuinjutsu', nome: 'Iniciado em Fuinjutsu',
    atributos: { ...base, selamentos: 4 }, recursos: { vida: 5, chakra: 3, estamina: 1 }, ataqueBasico: 1 },
  { id: 'iniciado-ninjutsu-medico', nome: 'Iniciado em Ninjutsu Médico',
    atributos: { ...base, vigor: 4 }, recursos: { vida: 3, chakra: 3, estamina: 1 }, ataqueBasico: 1 },
  { id: 'iniciado-artes-sensoriais', nome: 'Iniciado em Artes Sensoriais',
    atributos: { ...base, percepcao: 4 }, recursos: { vida: 4, chakra: 3, estamina: 2 }, ataqueBasico: 1 },
  { id: 'iniciado-armas', nome: 'Iniciado em Armas',
    atributos: { ...base, destreza: 4 }, recursos: { vida: 5, chakra: 1, estamina: 3 }, ataqueBasico: 1 },
];

export function obterClasse(id) {
  return CLASSES.find((c) => c.id === id);
}
