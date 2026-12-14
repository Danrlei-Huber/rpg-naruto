import { escapar } from './html.js';
import { obterVila } from '../data/vilas.js';

// Ícones do sprite assets/icones.svg. Herdam a cor do texto (currentColor).
// Mude a versão ao alterar o sprite: o navegador guarda o SVG em cache à parte do CSS e do JS.
export const SPRITE = './assets/icones.svg?v=4';

/** Ícone decorativo (aria-hidden). Passe `rotulo` só quando o ícone estiver sozinho e precisar ser lido. */
export function icone(nome, { classe = '', rotulo = '' } = {}) {
  const a11y = rotulo ? `role="img" aria-label="${rotulo}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="ico${classe ? ` ${classe}` : ''}" ${a11y}><use href="${SPRITE}#i-${nome}"></use></svg>`;
}

/** Vila que representa o personagem: a atual ou, se vazia, a de origem. */
export function vilaDoPersonagem(ficha) {
  return obterVila(ficha.perfil.vilaAtual) ?? obterVila(ficha.perfil.vilaOrigem);
}

export const SPRITE_EMBLEMAS = './assets/emblemas.svg';

/** Emblema original da vila (ou nada, se a vila for desconhecida). */
export function emblema(vila, { classe = '' } = {}) {
  if (!vila) return '';
  return `<svg class="emblema${classe ? ` ${classe}` : ''}" style="--cor-vila:${vila.cor}" role="img" aria-label="Emblema de ${vila.apelido}"><use href="${SPRITE_EMBLEMAS}#e-${vila.id}"></use></svg>`;
}

/** Retrato do personagem: a imagem enviada ou, sem ela, a silhueta com a bandana na cor da vila. */
export function retrato(urlImagem, vila, { classe = '' } = {}) {
  const cls = `retrato${classe ? ` ${classe}` : ''}`;
  if (urlImagem) return `<img class="${cls}" src="${escapar(urlImagem)}" alt="Retrato do personagem">`;
  const cor = vila ? ` style="--cor-vila:${vila.cor}"` : '';
  return `<svg class="${cls} retrato--silhueta"${cor} role="img" aria-label="Sem retrato"><use href="${SPRITE}#i-silhueta"></use></svg>`;
}
