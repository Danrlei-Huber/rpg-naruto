// Ícones do sprite assets/icones.svg. Herdam a cor do texto (currentColor).
export const SPRITE = './assets/icones.svg';

/** Ícone decorativo (aria-hidden). Passe `rotulo` só quando o ícone estiver sozinho e precisar ser lido. */
export function icone(nome, { classe = '', rotulo = '' } = {}) {
  const a11y = rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="ico${classe ? ` ${classe}` : ''}" ${a11y}><use href="${SPRITE}#i-${nome}"></use></svg>`;
}
