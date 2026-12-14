// Textos curtos sobre a ficha, usados no seletor de personagem e nos badges do menu.

export function rotuloFicha(f) {
  return f.nome?.trim() || 'Sem nome';
}

export function nomeClasse(f, dados) {
  return dados.CLASSES.find((c) => c.id === f.classe)?.nome ?? 'Sem classe';
}

/** "Nível 3 · Iniciado em Taijutsu"; sem classe usa o cargo; sem os dois, só o nível. */
export function subtituloFicha(f, dados) {
  const classe = dados.CLASSES.find((c) => c.id === f.classe)?.nome;
  const extra = classe || f.perfil?.cargo?.trim();
  return extra ? `Nível ${f.nivel} · ${extra}` : `Nível ${f.nivel}`;
}

export function contarTecnicas(f) {
  return f.tecnicas?.length ?? 0;
}

export function ocupacaoInventario(f) {
  const espacos = ['costas', 'cintura', 'pernas'].flatMap((m) => f.inventario?.[m] ?? []);
  return { ocupados: espacos.filter((x) => String(x ?? '').trim()).length, total: espacos.length };
}

/** Texto do badge de uma seção no menu ('' = sem badge). */
export function badgeSecao(id, f) {
  if (id === 'tecnicas') { const n = contarTecnicas(f); return n ? String(n) : ''; }
  if (id === 'inventario') { const { ocupados, total } = ocupacaoInventario(f); return `${ocupados}/${total}`; }
  return '';
}
