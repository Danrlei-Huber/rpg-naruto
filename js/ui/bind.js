export function obterCaminho(obj, caminho) {
  return caminho.split('.').reduce((atual, chave) => (atual == null ? undefined : atual[chave]), obj);
}

export function definirCaminho(obj, caminho, valor) {
  const chaves = caminho.split('.');
  let atual = obj;
  for (let i = 0; i < chaves.length - 1; i++) {
    if (atual[chaves[i]] == null || typeof atual[chaves[i]] !== 'object') atual[chaves[i]] = {};
    atual = atual[chaves[i]];
  }
  atual[chaves.at(-1)] = valor;
  return obj;
}

export function lerValorDoInput(el) {
  if (el.type === 'checkbox') return Boolean(el.checked);
  if (el.type === 'number' || el.dataset?.tipo === 'numero') {
    let n = Number(el.value);
    if (Number.isNaN(n)) n = 0;
    if (el.min !== '' && el.min !== undefined) n = Math.max(n, Number(el.min));
    if (el.max !== '' && el.max !== undefined) n = Math.min(n, Number(el.max));
    return n;
  }
  return el.value;
}

export function hidratar(root, ficha) {
  for (const el of root.querySelectorAll('[data-bind]')) {
    const valor = obterCaminho(ficha, el.dataset.bind);
    if (el.type === 'checkbox') el.checked = Boolean(valor);
    else el.value = valor ?? '';
  }
}

// Registrar sobre a raiz de cada render ANTES de montar(): assim, num mesmo evento
// "input", a ficha já está atualizada quando os handlers da seção rodarem.
export function ligarEntradas(root, obterFicha, aoMudar) {
  root.addEventListener('input', (evento) => {
    const el = evento.target.closest('[data-bind]');
    if (!el) return;
    const valor = lerValorDoInput(el);
    definirCaminho(obterFicha(), el.dataset.bind, valor);
    aoMudar(el.dataset.bind, valor, el);
  });
}
