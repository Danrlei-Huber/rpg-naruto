# Menu Lateral — Design

Data: 2026-12-14

## 1. Objetivo

Trocar o cabeçalho (seletor + 5 botões) e as abas horizontais por um **menu lateral**
com seletor de personagem, ações rápidas, navegação em árvore (seção → subitens),
breadcrumb e rodapé com utilidades. Mantém a stack do projeto: HTML, CSS e JS puros,
sem framework e sem build.

## 2. Decisões

| # | Decisão |
|---|---------|
| D1 | JS puro + CSS, no padrão atual do projeto. |
| D2 | Subitens são **âncoras dos blocos que já existem** (rolam a página até o `<h2>`); o conteúdo das seções não é reorganizado. |
| D3 | Tela de **Configurações fica fora** deste trabalho. O rodapé tem só recolher/expandir e "rolar d20". |
| D4 | Desktop: sidebar fixa (~272px, 100vh, rolagem interna). Recolhível para ~72px (só ícones), estado salvo em `localStorage`. Abaixo de **1024px**: gaveta deslizante com backdrop. |
| D5 | Ordem: Ficha, Perfil, Técnicas, Inventário, Progresso, Diário, Referência. Badges: nº de técnicas; espaços ocupados no inventário (`ocupados/14`). |
| D6 | Cores pelas **variáveis CSS do projeto** (`--cor-destaque` etc.), acompanhando o tema claro e o escuro. Textura de fundo a ~4% de opacidade. |
| D7 | Trabalho em branch `feat/menu-lateral`, depois de commitar as mudanças em andamento na Referência. |
| D8 | O seletor de personagem é um dropdown próprio (`role="listbox"`, teclado). Avatar: retrato → emblema da vila → ícone genérico. Subtítulo: `Nível N · <classe>` (cargo se a classe estiver vazia). A lista mostra avatar e subtítulo de cada ficha e marca a ativa. |
| D9 | **O hash é a rota**: `#<secao>` ou `#<secao>/<subsecao>`. Voltar/avançar do navegador funcionam. O `localStorage` guarda a última rota, usada ao abrir a página sem hash. Os links `#referencia/<id>` continuam valendo. |
| D10 | Accordion de **uma seção aberta por vez**: a seção ativa abre sozinha. Clicar no item pai navega para a seção (topo); um chevron separado abre e fecha sem navegar (`aria-expanded`). |
| D11 | Subitem ativo por **scroll-spy** (`IntersectionObserver`), sem reescrever o hash ao rolar. |
| D12 | "Rolar d20" no rodapé: 1d20 livre, sem atributo, com vantagem/desvantagem dos estados ativos (mostra os dois dados), no diálogo existente. |
| D13 | Sidebar recolhida: seletor vira só o avatar (abre a mesma lista); as ações ficam empilhadas como ícones com `title`/`aria-label`; os subitens somem; os badges viram um ponto no ícone. |
| D14 | Barra superior do conteúdo, fixa ao rolar (sticky): botão ☰ (só abaixo de 1024px) + breadcrumb `Seção › Subitem`. Na impressão, ela some junto com a sidebar. |
| D15 | Testes `node --test` (TDD) para a lógica pura: parse e geração de rota, badges, subtítulo e avatar do seletor. Os testes de abas são adaptados ou substituídos. Gaveta e scroll-spy são verificados à mão no navegador. |
| D16 | Cada seção declara `subsecoes: [{ id, titulo }]` e cada `<h2>` ganha o `id` correspondente (ver §3). |
| D17 | Teclado: `Tab` passa pelos blocos (seletor, ações, navegação, rodapé). Na árvore, ↑/↓ movem entre os itens visíveis, → abre, ← fecha ou vai ao pai, Enter navega. `Esc` fecha a gaveta e o dropdown. |
| D18 | As ações mantêm o comportamento atual. **Nova** → `#ficha` e foca o nome. **Duplicar** já acrescenta "(cópia)". **Excluir** usa o modal de confirmação. **Importar/Exportar** ficam como estão. Na gaveta, qualquer ação ou navegação fecha a gaveta. |

## 3. Subitens por seção

| Seção | Subitens (id) |
|-------|---------------|
| Ficha | Atributos (`atributos`) · Recursos (`recursos`) · Estado (`estado`) |
| Perfil | Retrato (`retrato`) · Perfil (`perfil`) · Clã (`cla`) |
| Técnicas | — |
| Inventário | Costas (`costas`) · Cintura (`cintura`) · Pernas (`pernas`) |
| Progresso | Missões (`missoes`) · Elementos (`elementos`) · Invocações (`invocacoes`) · Bijuu (`bijuu`) · Habilidades extras (`habilidades`) |
| Diário | — |
| Referência | Combate · Estados · Criação de técnicas · Itens · Personagem · Mundo · Regras da mesa (ids já existentes) |

As âncoras ganham o prefixo da seção no DOM (ex.: `id="sec-ficha-atributos"`) para não
colidir com ids de campos como `nome`.

## 4. Estrutura

```
<body>
  <aside class="sidebar" aria-label="Menu">
    marca (link #ficha) · seletor de personagem · ações rápidas
    <nav aria-label="Seções"> árvore </nav>
    rodapé: recolher/expandir · rolar d20
  </aside>
  <div class="backdrop" hidden></div>
  <div class="area">
    <div class="barra-topo"> ☰ · breadcrumb </div>
    <main id="conteudo"> ... </main>
  </div>
</body>
```

Módulos novos ou alterados:

- `js/ui/rotas.js`: lógica pura. `lerRota(hash, secoes)` → `{ secao, sub }` válida (com fallback); `hashDaRota(rota)`; `trilha(rota, secoes)` para o breadcrumb.
- `js/ui/menu.js`: monta a sidebar, a árvore, o accordion, o teclado, a gaveta e o modo recolhido. Substitui `tabs.js`.
- `js/ui/seletor-ficha.js`: dropdown de personagem. Funções puras `subtituloFicha(f)` e `avatarFicha(f)` testáveis.
- `js/ui/badges.js` (ou dentro de `menu.js`): `contarTecnicas(f)` e `ocupacaoInventario(f)`.
- `js/app.js`: troca `montarAbas` pelo menu e passa a usar o hash como fonte da rota.
- `css/components.css` / `css/base.css`: layout em grid, sidebar, estados (pai ativo com borda de 3px, subitem ativo com marcador, hover de 150ms, `:focus-visible` laranja).
- `css/print.css`: esconde a sidebar, o backdrop e a barra superior.

## 5. Acessibilidade

`<aside>` + `<nav>`; `aria-expanded` nos chevrons e no botão ☰; `aria-current="page"` no
item ativo mais específico (o subitem, se houver, senão a seção); `aria-label` em todos
os botões só de ícone; foco preso dentro da gaveta aberta e devolvido ao ☰ quando ela fecha.

## 6. Fora de escopo

Tela de Configurações (tema manual, regras opcionais, backup geral); reorganizar o
conteúdo da Ficha em subtelas novas; badge de patente (não existe esse campo).
