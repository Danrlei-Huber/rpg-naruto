export const SCHEMA_VERSAO = 1;
export const ATRIBUTOS = ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor'];
export const RECURSOS = ['vida', 'chakra', 'estamina'];
export const TIPOS_TECNICA = ['ninjutsu', 'taijutsu', 'genjutsu', 'arma'];
export const ROTULOS_ATRIBUTO = {
  ninjutsu: 'Ninjutsu', taijutsu: 'Taijutsu', genjutsu: 'Genjutsu', selamentos: 'Selamentos',
  destreza: 'Destreza', percepcao: 'Percepção', vigor: 'Vigor',
};
export const ROTULOS_RECURSO = { vida: 'Vida', chakra: 'Chakra', estamina: 'Estamina' };
export const ROTULOS_TIPO_TECNICA = { ninjutsu: 'Ninjutsu', taijutsu: 'Taijutsu', genjutsu: 'Genjutsu', arma: 'Arma' };

export function gerarId(prefixo = 'f') {
  const aleatorio = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  return `${prefixo}_${aleatorio}`;
}

function fichaPadrao() {
  const agora = new Date().toISOString();
  return {
    versao: SCHEMA_VERSAO,
    id: gerarId('f'),
    criadoEm: agora,
    atualizadoEm: agora,
    nome: '',
    nivel: 1,
    classe: '',
    perfil: {
      kekkeiGenkai: '', altura: '', idade: '', dataNascimento: '', cla: '', cargo: '',
      vilaOrigem: '', vilaAtual: '', moradia: '', salario: '', historia: '',
    },
    atributos: Object.fromEntries(ATRIBUTOS.map((a) => [a, 1])),
    recursos: {
      vida: { atual: 5, max: 5 },
      chakra: { atual: 1, max: 1 },
      estamina: { atual: 1, max: 1 },
    },
    ataqueBasico: 1,
    estados: [],
    elementos: { suiton: false, doton: false, katon: false, futon: false, raiton: false, senjutsu: false },
    invocacoes: '',
    bijuu: '',
    habilidadesExtras: '',
    missoes: { S: 0, A: 0, B: 0, C: 0, D: 0 },
    inventario: { ryous: 0, costas: Array(8).fill(''), cintura: Array(4).fill(''), pernas: Array(2).fill('') },
    tecnicas: [],
    diario: '',
  };
}

export function novaFicha(sobrescrever = {}) {
  return { ...fichaPadrao(), ...sobrescrever };
}

export function novaTecnica(sobrescrever = {}) {
  return {
    id: gerarId('t'),
    tipo: 'ninjutsu',
    nome: '',
    custo: '',
    dano: '',
    nivel: 1,
    rank: 'D',
    exigencias: '',
    aoUsar: '',
    ...sobrescrever,
  };
}

export function validar(obj) {
  if (!obj || typeof obj !== 'object') return { ok: false, erro: 'O arquivo não contém um objeto de ficha.' };
  if (typeof obj.versao !== 'number') return { ok: false, erro: 'Campo "versao" ausente ou inválido.' };
  if (typeof obj.nome !== 'string') return { ok: false, erro: 'Campo "nome" ausente ou inválido.' };
  if (!obj.atributos || typeof obj.atributos !== 'object') return { ok: false, erro: 'Campo "atributos" ausente ou inválido.' };
  return { ok: true };
}

function mesclarProfundo(padrao, entrada) {
  if (Array.isArray(padrao)) return Array.isArray(entrada) ? structuredClone(entrada) : structuredClone(padrao);
  if (padrao && typeof padrao === 'object') {
    const saida = {};
    for (const chave of Object.keys(padrao)) {
      saida[chave] = chave in (entrada ?? {}) ? mesclarProfundo(padrao[chave], entrada[chave]) : structuredClone(padrao[chave]);
    }
    for (const chave of Object.keys(entrada ?? {})) if (!(chave in saida)) saida[chave] = structuredClone(entrada[chave]);
    return saida;
  }
  return entrada === undefined ? padrao : entrada;
}

export function migrar(obj) {
  if (obj.versao > SCHEMA_VERSAO) {
    throw new Error(`Ficha na versão ${obj.versao} não suportada (esta aplicação lê até a versão ${SCHEMA_VERSAO}).`);
  }
  // Versão 1 é a única existente; versões futuras acrescentam passos aqui (v1 → v2 → …).
  const ficha = mesclarProfundo(fichaPadrao(), obj);
  ficha.versao = SCHEMA_VERSAO;
  return ficha;
}
