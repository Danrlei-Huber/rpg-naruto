import { novaFicha, validar, migrar, gerarId } from './schema.js';

export const CHAVE_FICHAS = 'naruto-rpg:fichas';
export const CHAVE_ATIVA = 'naruto-rpg:ativa';

export function criarStorageEmMemoria() {
  const mapa = new Map();
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => { mapa.set(k, String(v)); },
    removeItem: (k) => { mapa.delete(k); },
  };
}

export function criarRepositorio(storage) {
  function lerTodas() {
    const bruto = storage.getItem(CHAVE_FICHAS);
    if (!bruto) return {};
    try { return JSON.parse(bruto); } catch { return {}; }
  }
  function gravarTodas(mapa) {
    storage.setItem(CHAVE_FICHAS, JSON.stringify(mapa));
  }

  const repo = {
    listar() {
      return Object.values(lerTodas())
        .map((f) => structuredClone(f))
        .sort((a, b) => (a.atualizadoEm < b.atualizadoEm ? 1 : -1));
    },
    carregar(id) {
      const f = lerTodas()[id];
      return f ? structuredClone(f) : null;
    },
    salvar(ficha) {
      ficha.atualizadoEm = new Date().toISOString();
      const mapa = lerTodas();
      mapa[ficha.id] = structuredClone(ficha);
      gravarTodas(mapa);
      return ficha;
    },
    excluir(id) {
      const mapa = lerTodas();
      delete mapa[id];
      gravarTodas(mapa);
      if (repo.obterAtivaId() === id) {
        const restante = repo.listar()[0];
        repo.definirAtiva(restante ? restante.id : null);
      }
    },
    obterAtivaId() {
      return storage.getItem(CHAVE_ATIVA) || null;
    },
    definirAtiva(id) {
      if (id) storage.setItem(CHAVE_ATIVA, id);
      else storage.removeItem(CHAVE_ATIVA);
    },
    garantirUmaFicha() {
      const ativa = repo.carregar(repo.obterAtivaId());
      if (ativa) return ativa;
      const primeira = repo.listar()[0];
      if (primeira) { repo.definirAtiva(primeira.id); return primeira; }
      const nova = repo.salvar(novaFicha());
      repo.definirAtiva(nova.id);
      return nova;
    },
  };
  return repo;
}

export function exportarJSON(ficha) {
  return JSON.stringify(ficha, null, 2);
}

export function importarJSON(texto) {
  let obj;
  try {
    obj = JSON.parse(texto);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  if (Array.isArray(obj)) throw new Error('O arquivo não contém um objeto de ficha.');
  const v = validar(obj);
  if (!v.ok) throw new Error(v.erro);
  return migrar(obj);
}

export function nomeDoArquivo(ficha) {
  const slug = String(ficha.nome ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `ficha-${slug || 'sem-nome'}.json`;
}

export function duplicarFicha(ficha) {
  const copia = structuredClone(ficha);
  const agora = new Date().toISOString();
  copia.id = gerarId('f');
  copia.nome = `${ficha.nome} (cópia)`.trim();
  copia.criadoEm = agora;
  copia.atualizadoEm = agora;
  return copia;
}
