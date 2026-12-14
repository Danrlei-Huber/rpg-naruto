import { obterVila } from '../data/vilas.js';

// Papel de parede da página conforme a vila de origem do personagem (Konoha por padrão).
// As imagens leves ficam em assets/fundos/<id>.webp e <id>-960.webp (celular).

export function fundoDaVila(idVila) {
  const id = obterVila(idVila)?.id ?? 'konoha';
  return { grande: `./assets/fundos/${id}.webp`, pequena: `./assets/fundos/${id}-960.webp` };
}

/** Troca as variáveis de fundo do base.css (vale para o tema escuro e o claro). */
export function aplicarFundo(ficha, raiz = document.documentElement) {
  const { grande, pequena } = fundoDaVila(ficha?.perfil?.vilaOrigem);
  // Endereço absoluto: url() relativa numa variável seria resolvida a partir de css/base.css.
  const abs = (caminho) => new URL(caminho, document.baseURI).href;
  raiz.style.setProperty('--fundo-imagem', `url("${abs(grande)}")`);
  raiz.style.setProperty('--fundo-imagem-pequena', `url("${abs(pequena)}")`);
}
