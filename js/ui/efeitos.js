// Efeitos visuais compostos por camadas do sprite assets/efeitos.svg; a animação fica no CSS (.fx).
export const SPRITE_EFEITOS = './assets/efeitos.svg';

const COMPOSICOES = {
  sucesso: ['anel', 'espiral'],
  'critico-positivo': ['anel', 'espiral', 'estrela'],
  falha: ['corte', 'fumaca'],
  'critico-negativo': ['rachadura', 'fumaca'],
};

export function tipoDeEfeito({ sucesso, critico }) {
  if (critico) return `critico-${critico}`;
  return sucesso ? 'sucesso' : 'falha';
}

/** SVG decorativo com as camadas do efeito; cada camada é um <use> animado separadamente. */
export function efeitoRolagem(resultado) {
  const tipo = tipoDeEfeito(resultado);
  const camadas = COMPOSICOES[tipo].map((c) =>
    `<use class="fx__camada fx__${c}" href="${SPRITE_EFEITOS}#fx-${c}" width="100" height="100"></use>`).join('');
  return `<svg class="fx fx--${tipo}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${camadas}</svg>`;
}

export const ROTULOS_RESULTADO = {
  sucesso: 'Sucesso', falha: 'Falha', 'critico-positivo': 'Acerto crítico!', 'critico-negativo': 'Falha crítica!',
};
