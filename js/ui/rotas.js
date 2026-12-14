// Rota = { secao, sub }. O hash do endereço é a fonte: #<secao> ou #<secao>/<subsecao>.

/** Lê "#ficha/estado" (ou "ficha/estado") e devolve uma rota válida, ou null se a seção não existir. */
export function lerRota(hash, secoes) {
  const [idSecao, idSub] = String(hash ?? '').replace(/^#/, '').split('/');
  const secao = secoes.find((s) => s.id === idSecao);
  if (!secao) return null;
  const sub = secao.subsecoes?.some((x) => x.id === idSub) ? idSub : null;
  return { secao: secao.id, sub };
}

export function hashDaRota({ secao, sub }) {
  return sub ? `#${secao}/${sub}` : `#${secao}`;
}

/** Itens do breadcrumb: a seção e, se houver, a subseção. */
export function trilha(rota, secoes) {
  const secao = secoes.find((s) => s.id === rota.secao);
  if (!secao) return [];
  const itens = [{ titulo: secao.titulo, hash: hashDaRota({ secao: secao.id, sub: null }) }];
  const sub = secao.subsecoes?.find((x) => x.id === rota.sub);
  if (sub) itens.push({ titulo: sub.titulo, hash: hashDaRota(rota) });
  return itens;
}
