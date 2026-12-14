import { calcularRecorte, RETRATO_LADO } from '../core/retrato.js';
import { retratoValido } from '../core/schema.js';

/** Lê a imagem, corta o quadrado central, reduz para 256×256 e devolve um data URL (WebP; JPEG se o navegador não gerar WebP). */
export async function processarRetrato(arquivo) {
  if (!arquivo?.type?.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
  const bitmap = await createImageBitmap(arquivo);
  const { sx, sy, lado } = calcularRecorte(bitmap.width, bitmap.height);
  const canvas = Object.assign(document.createElement('canvas'), { width: RETRATO_LADO, height: RETRATO_LADO });
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(bitmap, sx, sy, lado, lado, 0, 0, RETRATO_LADO, RETRATO_LADO);
  bitmap.close?.();
  let url = canvas.toDataURL('image/webp', 0.8);
  if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/jpeg', 0.85);
  if (!retratoValido(url)) throw new Error('A imagem ficou grande demais depois de reduzida. Tente outra.');
  return url;
}
