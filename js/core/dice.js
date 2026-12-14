import { modificadorDeEstado, vantagemDeEstado } from './rules.js';

export function rolarDado(faces, rng = Math.random) {
  return Math.floor(rng() * faces) + 1;
}

/**
 * Regra do sistema: rola 1d20; sucesso se o resultado for ≤ ao valor do atributo.
 * Crítico (rolagem sem inimigo, menor é melhor): 1 natural é acerto crítico e 20 natural é falha
 * crítica; decidem o teste mesmo com penalidade de estado.
 * Estados com penalidade somam +3 ao dado. Confiante (vantagem) e Cegueira (desvantagem) rolam 2d20 e ficam com o menor/maior.
 */
/** Rolagem livre de 1d20 (sem atributo): só aplica a vantagem/desvantagem dos estados. */
export function rolarLivre({ estados = [], rng = Math.random } = {}) {
  const dado = vantagemDeEstado(estados);
  const dados = dado === 'nenhum' ? [rolarDado(20, rng)] : [rolarDado(20, rng), rolarDado(20, rng)];
  const dadoEscolhido = dado === 'vantagem' ? Math.min(...dados)
    : dado === 'desvantagem' ? Math.max(...dados)
      : dados[0];
  return { dados, dadoEscolhido, dado };
}

export function rolarTeste({ atributo, valorAtributo, estados = [], rng = Math.random }) {
  const { dados, dadoEscolhido, dado } = rolarLivre({ estados, rng });
  const { total: modificador, estados: estadosAplicados } = modificadorDeEstado(atributo, estados);
  const resultado = dadoEscolhido + modificador;
  const critico = dadoEscolhido === 1 ? 'positivo' : dadoEscolhido === 20 ? 'negativo' : null;
  const sucesso = critico ? critico === 'positivo' : resultado <= valorAtributo;
  return {
    atributo, valorAtributo, dados, dadoEscolhido, modificador, estadosAplicados, resultado,
    sucesso, critico, dado,
  };
}
