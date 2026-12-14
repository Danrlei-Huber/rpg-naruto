export const RETRATO_LADO = 256;

/** Recorte quadrado centralizado: devolve a origem (sx, sy) e o lado do quadrado na imagem original. */
export function calcularRecorte(largura, altura) {
  const lado = Math.min(largura, altura);
  return { sx: Math.round((largura - lado) / 2), sy: Math.round((altura - lado) / 2), lado };
}
