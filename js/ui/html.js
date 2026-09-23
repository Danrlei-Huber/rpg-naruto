const MAPA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapar(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => MAPA[c]);
}

export function opcoes(lista, selecionado, { valor = 'id', rotulo = 'nome', vazio } = {}) {
  const partes = [];
  if (vazio !== undefined) partes.push(`<option value="">${escapar(vazio)}</option>`);
  for (const item of lista) {
    const v = item[valor];
    const sel = v === selecionado ? ' selected' : '';
    partes.push(`<option value="${escapar(v)}"${sel}>${escapar(item[rotulo])}</option>`);
  }
  return partes.join('');
}
