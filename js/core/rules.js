import { obterEstado, REQUISITOS_CONFIANTE } from '../data/estados.js';
import { obterClasse } from '../data/classes.js';
import { obterCla } from '../data/clas.js';
import { novaTecnica, ATRIBUTOS, RECURSOS } from './schema.js';

export const ATRIBUTO_MAX = 20;

export function limitar(valor, min, max) {
  return Math.min(max, Math.max(min, valor));
}

export function modificadorDeEstado(atributo, estadosIds) {
  const estados = [];
  let total = 0;
  for (const id of estadosIds) {
    const e = obterEstado(id);
    if (e?.penalidade?.atributos.includes(atributo)) {
      estados.push(id);
      total += e.penalidade.valor;
    }
  }
  return { total, estados };
}

export function vantagemDeEstado(estadosIds) {
  const tipos = new Set(estadosIds.map((id) => obterEstado(id)?.dado).filter(Boolean));
  // Estratégia Forte + Fortalecido + Preservado = Confiante, mesmo sem marcar o estado.
  if (REQUISITOS_CONFIANTE.every((id) => estadosIds.includes(id))) tipos.add('vantagem');
  if (tipos.has('vantagem') && tipos.has('desvantagem')) return 'nenhum';
  if (tipos.has('vantagem')) return 'vantagem';
  if (tipos.has('desvantagem')) return 'desvantagem';
  return 'nenhum';
}

export function aplicarClasse(ficha, classeId) {
  const classe = obterClasse(classeId);
  if (!classe) throw new Error(`Classe desconhecida: ${classeId}`);
  const f = structuredClone(ficha);
  f.classe = classe.id;
  for (const a of ATRIBUTOS) f.atributos[a] = classe.atributos[a];
  for (const r of RECURSOS) f.recursos[r] = { atual: classe.recursos[r], max: classe.recursos[r] };
  f.ataqueBasico = classe.ataqueBasico;
  return f;
}

export function aplicarBonusDoCla(ficha, claId) {
  const f = structuredClone(ficha);
  const bonus = obterCla(claId)?.bonus;
  if (!bonus) return f;
  for (const [a, v] of Object.entries(bonus.atributos ?? {})) {
    f.atributos[a] = limitar(f.atributos[a] + v, 0, ATRIBUTO_MAX);
  }
  for (const [r, v] of Object.entries(bonus.recursos ?? {})) {
    f.recursos[r].max += v;
    f.recursos[r].atual += v;
  }
  return f;
}

export function adicionarTecnicasDoCla(ficha, claId) {
  const f = structuredClone(ficha);
  const tecnicas = obterCla(claId)?.tecnicas ?? [];
  for (const t of tecnicas) f.tecnicas.push(novaTecnica(structuredClone(t)));
  return f;
}

export function normalizarRecursos(ficha) {
  const f = structuredClone(ficha);
  for (const r of RECURSOS) {
    const rec = f.recursos[r];
    rec.max = Math.max(0, Number(rec.max) || 0);
    rec.atual = limitar(Number(rec.atual) || 0, 0, rec.max);
  }
  return f;
}
