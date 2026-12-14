import { modificadorDeEstado, vantagemDeEstado } from './rules.js';

export function rolarDado(faces, rng = Math.random) {
  return Math.floor(rng() * faces) + 1;
}

/**
 * Regra do sistema: rola 1d20; sucesso se o resultado for ≤ ao valor do atributo.
 * Estados com penalidade somam +3 ao dado. Confiante (vantagem) e Cegueira (desvantagem) rolam 2d20 e ficam com o menor/maior.
 */
export function rolarTeste({ atributo, valorAtributo, estados = [], rng = Math.random }) {
  const dado = vantagemDeEstado(estados);
  const dados = dado === 'nenhum' ? [rolarDado(20, rng)] : [rolarDado(20, rng), rolarDado(20, rng)];
  const dadoEscolhido = dado === 'vantagem' ? Math.min(...dados)
    : dado === 'desvantagem' ? Math.max(...dados)
      : dados[0];
  const { total: modificador, estados: estadosAplicados } = modificadorDeEstado(atributo, estados);
  const resultado = dadoEscolhido + modificador;
  return {
    atributo, valorAtributo, dados, dadoEscolhido, modificador, estadosAplicados, resultado,
    sucesso: resultado <= valorAtributo, dado,
  };
}
