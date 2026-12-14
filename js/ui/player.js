import { icone } from './icones.js';

// Player do tema no rodapé do menu. Nunca toca sozinho (só no clique), repete em loop
// e guarda apenas o volume. Se o arquivo não existir (ele fica fora do git), o player não aparece.

export const CHAVE_VOLUME = 'naruto-rpg:volume';
export const VOLUME_PADRAO = 0.4;
export const MUSICA = './assets/musicas/tema.mp3';

export function lerVolume(storage) {
  let bruto = null;
  try { bruto = storage?.getItem(CHAVE_VOLUME); } catch { return VOLUME_PADRAO; }
  if (bruto === null || bruto === undefined || bruto === '') return VOLUME_PADRAO;
  const v = Number(bruto);
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : VOLUME_PADRAO;
}

/** Monta o player dentro de `raiz` (fica oculto até confirmar que o arquivo existe). */
export async function montarPlayer(raiz, { src = MUSICA, storage = globalThis.localStorage } = {}) {
  try {
    const r = await fetch(src, { method: 'HEAD' });
    if (!r.ok) return null;
  } catch { return null; }

  const audio = new Audio();
  audio.src = src;
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = lerVolume(storage);

  raiz.innerHTML = `
    <button type="button" class="rodape__botao player__botao" aria-pressed="false" aria-label="Tocar o tema" title="Tocar o tema">${icone('musica', { classe: 'player__ico-tocar' })}${icone('pausa', { classe: 'player__ico-pausar' })}</button>
    <div class="player__volume">
      <label class="visualmente-oculto" for="player-volume">Volume da música</label>
      <input type="range" id="player-volume" min="0" max="100" step="5" value="${Math.round(audio.volume * 100)}">
    </div>`;
  raiz.hidden = false;

  const botao = raiz.querySelector('.player__botao');
  const volume = raiz.querySelector('#player-volume');

  function atualizar() {
    const tocando = !audio.paused;
    botao.setAttribute('aria-pressed', String(tocando));
    const rotulo = tocando ? 'Pausar o tema' : 'Tocar o tema';
    botao.setAttribute('aria-label', rotulo);
    botao.title = rotulo;
    raiz.classList.toggle('player--tocando', tocando);
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = tocando ? 'playing' : 'paused';
  }

  async function tocar() {
    try { await audio.play(); } catch (erro) { console.error(erro); }
  }

  botao.addEventListener('click', () => (audio.paused ? tocar() : audio.pause()));
  audio.addEventListener('play', atualizar);
  audio.addEventListener('pause', atualizar);
  volume.addEventListener('input', () => {
    audio.volume = Number(volume.value) / 100;
    try { storage?.setItem(CHAVE_VOLUME, String(audio.volume)); } catch { /* sem armazenamento */ }
  });

  // Teclas de mídia do teclado / controles do sistema.
  if ('mediaSession' in navigator && 'MediaMetadata' in globalThis) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: 'Tema', artist: 'Ficha RPG de Naruto' });
    navigator.mediaSession.setActionHandler('play', tocar);
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
  }

  return { audio, tocar, pausar: () => audio.pause() };
}
