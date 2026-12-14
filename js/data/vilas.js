// Transcrito de sistema-rpg.txt, seção "VILAS DISPONÍVEIS PARA JOGAR" (população do .docx).
export const VILAS = [
  { id: 'konoha', cor: '#e8742c', populacao: 750000, nome: 'Konohagakure', apelido: 'Konoha', pais: 'País do Fogo',
    descricao: 'Vila dos Hokages e a primeira vila na qual criou o sistema de vilas grandes com ninjas treinados.' },
  { id: 'suna', cor: '#d6a85a', populacao: 430000, nome: 'Sunagakure', apelido: 'Suna', pais: 'País do Vento',
    descricao: 'Vila dos Kazekages e conhecida por estar no deserto e ter grandes clãs manipuladores de marionetes e areia.' },
  { id: 'kumo', cor: '#e3c33a', populacao: 523000, nome: 'Kumogakure', apelido: 'Kumo', pais: 'País do Raio',
    descricao: 'Vila dos Raikages e conhecida por ter ninjas habilidosos e grandes lutadores.' },
  { id: 'iwa', cor: '#9a7a5a', populacao: 472000, nome: 'Iwagakure', apelido: 'Iwa', pais: 'País da Terra',
    descricao: 'Aldeia militarizada dos Tsuchikages, famosa por técnicas de Doton e manipulação de peso/terra.' },
  { id: 'kiri', cor: '#5aa3c8', populacao: 620000, nome: 'Kirigakure', apelido: 'Kiri', pais: 'País da Água',
    descricao: 'Vila dos Mizukages; famosa pelos Sete Espadachins da Névoa e pelo momento violento no qual vivem.' },
  { id: 'janguru', cor: '#4fa36b', populacao: 431000, nome: 'Jangurugakure', apelido: 'Janguru', pais: 'País da Selva',
    descricao: 'Vila da Jangurukage, conhecida por vir de um forte histórico de guerras na região e um povo muito alegre por natureza.' },
  { id: 'tani', cor: '#3f8f9a', populacao: 90000, nome: 'Tanigakure', apelido: 'Tani', pais: 'País dos Rios',
    descricao: 'Vila sem kage, apenas um líder pequeno. Costuma virar cenário de combates das grandes nações, mas é desconhecida pela maioria dos povos (só os kages e grandes geógrafos a conhecem); conhecida pelos seus mercenários e ninjas extremamente especializados, mesmo com sua baixa população.' },
  { id: 'ame', cor: '#7f8aa3', populacao: 357000, nome: 'Amegakure', apelido: 'Ame', pais: 'País da Chuva',
    descricao: 'Vila sem kage, comandada por Hanzo da Salamandra. Um estado isolado que evita contato com as grandes vilas, cuida de seus setores internos e possui máquinas.' },
];

// cor: fundo do emblema original da vila (assets/emblemas.svg).
export function obterVila(id) {
  return VILAS.find((v) => v.id === id);
}
