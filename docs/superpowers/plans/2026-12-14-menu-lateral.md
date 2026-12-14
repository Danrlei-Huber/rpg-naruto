# Plano — Menu Lateral

Spec: `docs/superpowers/specs/2026-12-14-menu-lateral-design.md`

Ajuste em relação à spec: as âncoras dos subitens usam o atributo `data-subsecao="<id>"`
no cartão (em vez de ids prefixados), o que evita colisão com ids de campos e serve
também para a Referência. O avatar reusa `retrato()` (imagem ou silhueta na cor da vila).

## Tarefas

1. **Rotas (TDD)**: `js/ui/rotas.js` com `lerRota(hash, secoes)`, `hashDaRota(rota)` e `trilha(rota, secoes)`. Testes em `tests/ui/rotas.test.js`.
2. **Resumo da ficha (TDD)**: `js/ui/resumo-ficha.js` com `rotuloFicha`, `subtituloFicha(f, dados)`, `contarTecnicas`, `ocupacaoInventario` e `badgeSecao(id, f)`. Testes em `tests/ui/resumo-ficha.test.js`.
3. **Rolagem livre (TDD)**: `rolarLivre({ estados, rng })` em `js/core/dice.js`.
4. **Subseções**: `export const subsecoes` em ficha, perfil, inventário, progresso e referência, com `data-subsecao` nos cartões. Teste: toda subseção declarada existe no HTML renderizado.
5. **Menu**: `js/ui/menu.js` com marca, seletor de personagem (listbox), ações, árvore com accordion e chevron, teclado, scroll-spy, gaveta, modo recolhido e rodapé. Remove `tabs.js`.
6. **index.html + app.js**: novo esqueleto (aside, backdrop, área, barra superior com breadcrumb). O hash vira a fonte da rota e a última rota fica em `localStorage`.
7. **CSS**: layout em grid, sidebar, estados visuais, recolhido, gaveta abaixo de 1024px, `scroll-margin-top`, ajuste do `ref-topo` sticky e da impressão.
8. **Ícones**: `i-menu`, `i-chevron` e `i-recolher` no sprite.
9. **Verificação**: `npm test` e teste manual no navegador (desktop, recolhido, gaveta, teclado, voltar/avançar, impressão).
