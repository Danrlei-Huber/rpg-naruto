import { ELEMENTOS } from '../data/elementos.js';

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

export const RETRATO_MAX_CARACTERES = 200_000;

/** Só aceita data URL de imagem raster em base64, com tamanho limitado (vai para o localStorage). */
export function retratoValido(valor) {
  return typeof valor === 'string' && valor.length <= RETRATO_MAX_CARACTERES
    && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(valor);
}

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
      retrato: '', // data URL de imagem (WebP 256×256) ou vazio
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
    elemento: '', // opcional: id de ELEMENTOS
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
    // Sub-objeto vindo com tipo errado (string, número, null, array) conta como ausente.
    if (entrada === null || typeof entrada !== 'object' || Array.isArray(entrada)) return structuredClone(padrao);
    const saida = {};
    for (const chave of Object.keys(padrao)) {
      saida[chave] = chave in (entrada ?? {}) ? mesclarProfundo(padrao[chave], entrada[chave]) : structuredClone(padrao[chave]);
    }
    for (const chave of Object.keys(entrada ?? {})) if (!(chave in saida)) saida[chave] = structuredClone(entrada[chave]);
    return saida;
  }
  return entrada === undefined ? padrao : entrada;
}

function numeroOu(valor, padrao) {
  if (valor === null || valor === undefined || typeof valor === 'boolean') return padrao;
  if (typeof valor === 'string' && valor.trim() === '') return padrao;
  const n = Number(valor);
  return Number.isFinite(n) ? n : padrao;
}

function limitarNum(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

// Garante os tipos que a interface e as regras assumem (números onde há aritmética, ids como texto).
function sanear(ficha) {
  const padrao = fichaPadrao();
  for (const a of ATRIBUTOS) ficha.atributos[a] = limitarNum(numeroOu(ficha.atributos[a], padrao.atributos[a]), 0, 20);
  for (const r of RECURSOS) {
    const rec = ficha.recursos[r];
    rec.max = Math.max(0, numeroOu(rec.max, padrao.recursos[r].max));
    rec.atual = limitarNum(numeroOu(rec.atual, padrao.recursos[r].atual), 0, rec.max);
  }
  ficha.nivel = Math.max(1, numeroOu(ficha.nivel, 1));
  ficha.ataqueBasico = Math.max(0, numeroOu(ficha.ataqueBasico, 1));
  for (const k of Object.keys(ficha.missoes)) ficha.missoes[k] = Math.max(0, numeroOu(ficha.missoes[k], 0));
  ficha.inventario.ryous = Math.max(0, numeroOu(ficha.inventario.ryous, 0));
  ficha.estados = ficha.estados.filter((e) => typeof e === 'string' && e !== 'saudavel'); // Saudável é derivado
  if (!retratoValido(ficha.perfil.retrato)) ficha.perfil.retrato = '';
  ficha.tecnicas = ficha.tecnicas
    .filter((t) => t && typeof t === 'object')
    .map((t) => {
      const { id, ...resto } = t;
      const sobrescrever = { ...resto, nivel: Math.max(1, numeroOu(t.nivel, 1)) };
      if (typeof id === 'string' && id) sobrescrever.id = id;
      if (!ELEMENTOS.some((e) => e.id === sobrescrever.elemento)) sobrescrever.elemento = '';
      return novaTecnica(sobrescrever);
    });
  return ficha;
}

export function migrar(obj) {
  if (obj.versao > SCHEMA_VERSAO) {
    throw new Error(`Ficha na versão ${obj.versao} não suportada (esta aplicação lê até a versão ${SCHEMA_VERSAO}).`);
  }
  // Versão 1 é a única existente; versões futuras acrescentam passos aqui (v1 → v2 → …).
  const ficha = mesclarProfundo(fichaPadrao(), obj);
  ficha.versao = SCHEMA_VERSAO;
  return sanear(ficha);
}
