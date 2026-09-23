# Ficha Digital do RPG de Naruto — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir um site estático (HTML, CSS e JS puros) que funcione como ficha de personagem do RPG de Naruto deste repo, salvo no navegador, com exportar/importar JSON e rolador de d20, publicável no GitHub Pages.

**Architecture:** Página única. Um objeto `ficha` em memória é a fonte de verdade; a interface lê e escreve nele via atributos `data-bind`, e cada alteração dispara salvamento automático no `localStorage`. A lógica de regras e persistência fica em `js/core/` (sem DOM, testada com `node --test`); os dados de referência transcritos dos `.txt` ficam em `js/data/`; a interface em `js/ui/`, com uma pasta `secoes/` onde cada aba exporta `render(ficha, dados)` (string HTML, testável) e `montar(root, ctx)` (eventos).

**Tech Stack:** HTML5, CSS3 (custom properties, grid), JavaScript ES2022 com módulos ES nativos, `node:test` + `node:assert/strict` para testes (Node ≥ 20, sem dependências), `python3 -m http.server` para servir localmente, GitHub Pages para publicar.

**Spec:** `docs/superpowers/specs/2026-09-23-ficha-digital-design.md`

## Global Constraints

- Nenhuma dependência de runtime: sem `npm install`, sem CDN, sem framework. `package.json` tem só `"type": "module"` e scripts.
- Todos os caminhos em HTML/CSS/JS são relativos (`./css/base.css`, `./js/app.js`), nunca começam com `/`.
- Interface e identificadores de domínio em português do Brasil; nomes dos atributos, recursos, estados, classes, clãs e vilas copiados exatamente dos `.txt`.
- Atributos vão de 0 a 20. Recursos têm `atual` e `max`, com `0 ≤ atual ≤ max`.
- Chaves do localStorage: `naruto-rpg:fichas`, `naruto-rpg:ativa`, `naruto-rpg:aba`.
- `js/core/` e `js/data/` nunca importam de `js/ui/` nem referenciam `document`/`window`.
- Todo texto vindo do usuário passa por `escapar()` antes de entrar em template HTML.
- Testes rodam com `npm test` (= `node --test 'tests/**/*.test.js'`) e devem passar em todo commit.
- Commits pequenos, mensagem no formato `tipo: descrição` (`feat:`, `test:`, `chore:`, `style:`, `docs:`), terminando com a linha `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Review Focus

1. **Recurso com `atual` maior que `max` após reduzir o máximo** — ao digitar um `max` menor que o `atual`, o `atual` deve ser rebaixado para o novo `max` (teste em Task 10).
2. **JSON importado que é válido mas tem `versao` maior que a suportada** — deve recusar com mensagem, não abrir uma ficha meio quebrada (teste em Task 5).
3. **Nome de técnica ou de item com `<script>`** — deve aparecer como texto literal na tela, nunca executar (teste de `render` em Task 14).
4. **Preservado e Exposto ao mesmo tempo** — se anulam: rola 1d20 só (teste em Task 6).
5. **Excluir a última ficha** — a aplicação deve criar uma nova vazia e não ficar sem ficha ativa (teste em Task 5 no repositório; comportamento na UI em Task 16).

---

## Estrutura de arquivos

```
index.html
.nojekyll
package.json
README.md
css/base.css            tokens, reset, layout, tema escuro/claro
css/components.css      abas, cartões, campos, botões, barra de recurso, diálogo, lista de técnicas
css/print.css           impressão
js/app.js               bootstrap
js/core/schema.js       novaFicha, novaTecnica, migrar, validar, ATRIBUTOS, RECURSOS
js/core/storage.js      criarRepositorio, criarStorageEmMemoria, exportarJSON, importarJSON
js/core/rules.js        modificadorDeEstado, vantagemDeEstado, aplicarClasse, aplicarBonusDoCla, adicionarTecnicasDoCla
js/core/dice.js         rolarDado, rolarTeste
js/data/classes.js      CLASSES, obterClasse
js/data/vilas.js        VILAS, obterVila
js/data/clas.js         CLAS, CLA_LIVRE, obterCla, clasDaVila
js/data/estados.js      ESTADOS, obterEstado
js/data/elementos.js    ELEMENTOS
js/data/ranks.js        RANKS
js/data/materiais.js    MATERIAIS
js/data/index.js        reexporta tudo como objeto `dados`
js/ui/html.js           escapar, opcoes (helper de <option>)
js/ui/bind.js           obterCaminho, definirCaminho, lerValorDoInput, hidratar, ligarEntradas
js/ui/tabs.js           montarAbas
js/ui/dialogo.js        abrirDialogo, confirmar, avisar
js/ui/secoes/ficha.js
js/ui/secoes/perfil.js
js/ui/secoes/inventario.js
js/ui/secoes/progresso.js
js/ui/secoes/tecnicas.js
js/ui/secoes/diario.js
js/ui/secoes/referencia.js
tests/core/schema.test.js
tests/core/storage.test.js
tests/core/rules.test.js
tests/core/dice.test.js
tests/data/dados.test.js
tests/ui/bind.test.js
tests/ui/secoes/*.test.js   (um por seção; testam só render())
```

---

### Task 1: Esqueleto do projeto e runner de testes

**Files:**
- Create: `package.json`, `.gitignore`, `.nojekyll`, `index.html`, `css/base.css`, `README.md`, `tests/smoke.test.js`

**Interfaces:**
- Produces: `npm test` funcional; `index.html` com `<header id="cabecalho">`, `<nav id="abas">`, `<main id="conteudo">`, `<dialog id="dialogo">`, `<div id="aviso" hidden>` e `<script type="module" src="./js/app.js">`. Tarefas posteriores só acrescentam conteúdo dentro desses elementos.

- [ ] **Step 1: Iniciar o repositório git**

```bash
cd /home/usuario/arquivos/projects/pessoal/rpg-naruto
git init -b main
```

- [ ] **Step 2: Criar `package.json` e `.gitignore`**

`package.json`:
```json
{
  "name": "ficha-rpg-naruto",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test 'tests/**/*.test.js'",
    "start": "python3 -m http.server 8080"
  }
}
```

`.gitignore`:
```
node_modules/
.DS_Store
```

- [ ] **Step 3: Escrever o teste de fumaça**

`tests/smoke.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('index.html referencia app.js como módulo com caminho relativo', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<script type="module" src="\.\/js\/app\.js"><\/script>/);
  assert.match(html, /<main id="conteudo">/);
  assert.match(html, /<dialog id="dialogo">/);
  assert.doesNotMatch(html, /src="\/|href="\//, 'caminhos absolutos quebram no GitHub Pages');
});
```

- [ ] **Step 4: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `ENOENT` (index.html não existe).

- [ ] **Step 5: Criar `index.html`**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
  <title>Ficha — RPG de Naruto</title>
  <link rel="stylesheet" href="./css/base.css">
  <link rel="stylesheet" href="./css/components.css">
  <link rel="stylesheet" href="./css/print.css" media="print">
</head>
<body>
  <div id="aviso" class="aviso" role="status" hidden></div>
  <header id="cabecalho" class="cabecalho">
    <h1 class="cabecalho__titulo">Ficha <span>RPG de Naruto</span></h1>
    <div class="cabecalho__fichas">
      <label class="visualmente-oculto" for="seletor-ficha">Ficha ativa</label>
      <select id="seletor-ficha"></select>
      <button type="button" id="btn-nova-ficha">Nova</button>
      <button type="button" id="btn-duplicar-ficha">Duplicar</button>
      <button type="button" id="btn-excluir-ficha" class="perigo">Excluir</button>
      <button type="button" id="btn-exportar">Exportar</button>
      <button type="button" id="btn-importar">Importar</button>
      <input type="file" id="input-importar" accept="application/json,.json" hidden>
    </div>
  </header>
  <nav id="abas" class="abas" aria-label="Seções da ficha"></nav>
  <main id="conteudo" class="conteudo"></main>
  <dialog id="dialogo"></dialog>
  <script type="module" src="./js/app.js"></script>
</body>
</html>
```

- [ ] **Step 6: Criar `css/base.css` com tokens e layout**

```css
:root {
  --cor-fundo: #14161b;
  --cor-superficie: #1e2129;
  --cor-superficie-2: #272b35;
  --cor-borda: #353a47;
  --cor-texto: #e8e6e3;
  --cor-texto-fraco: #9aa0ad;
  --cor-destaque: #f28c28;
  --cor-destaque-texto: #1a1206;
  --cor-perigo: #d9534f;
  --cor-vida: #d9534f;
  --cor-chakra: #4a90e2;
  --cor-estamina: #5cb85c;
  --raio: 10px;
  --espaco-1: 4px; --espaco-2: 8px; --espaco-3: 12px; --espaco-4: 16px; --espaco-6: 24px;
  --fonte: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --sombra: 0 1px 2px rgba(0,0,0,.4);
}
@media (prefers-color-scheme: light) {
  :root {
    --cor-fundo: #f5f3ef; --cor-superficie: #ffffff; --cor-superficie-2: #f0ede7;
    --cor-borda: #d8d3ca; --cor-texto: #1e1e1e; --cor-texto-fraco: #5f6572;
    --cor-destaque: #d9741a; --cor-destaque-texto: #fff; --sombra: 0 1px 2px rgba(0,0,0,.08);
  }
}
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0; font-family: var(--fonte); font-size: 16px; line-height: 1.45;
  background: var(--cor-fundo); color: var(--cor-texto);
}
h1, h2, h3 { margin: 0 0 var(--espaco-3); line-height: 1.2; }
h2 { font-size: 1.15rem; color: var(--cor-destaque); text-transform: uppercase; letter-spacing: .04em; }
h3 { font-size: 1rem; }
label { color: var(--cor-texto-fraco); font-size: .85rem; }
input, select, textarea, button { font: inherit; color: inherit; }
input:not([type=checkbox]):not([type=file]), select, textarea {
  width: 100%; padding: var(--espaco-2) var(--espaco-3);
  background: var(--cor-superficie-2); border: 1px solid var(--cor-borda); border-radius: 6px;
}
textarea { min-height: 120px; resize: vertical; }
input:focus-visible, select:focus-visible, textarea:focus-visible, button:focus-visible {
  outline: 2px solid var(--cor-destaque); outline-offset: 1px;
}
.visualmente-oculto {
  position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
}
.cabecalho {
  display: flex; flex-wrap: wrap; gap: var(--espaco-3); align-items: center;
  padding: var(--espaco-3) var(--espaco-4); background: var(--cor-superficie);
  border-bottom: 1px solid var(--cor-borda);
}
.cabecalho__titulo { font-size: 1.25rem; margin: 0; }
.cabecalho__titulo span { color: var(--cor-destaque); }
.cabecalho__fichas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; margin-left: auto; }
.cabecalho__fichas select { width: auto; min-width: 160px; }
.conteudo { padding: var(--espaco-4); max-width: 1100px; margin: 0 auto; }
.aviso {
  padding: var(--espaco-2) var(--espaco-4); background: var(--cor-perigo); color: #fff; text-align: center;
}
```

- [ ] **Step 7: Criar `css/components.css` e `css/print.css` vazios e `.nojekyll`**

```bash
printf '/* componentes: preenchido nas tarefas seguintes */\n' > css/components.css
printf '/* impressão: preenchido na Task 17 */\n' > css/print.css
touch .nojekyll
```

- [ ] **Step 8: Criar `README.md`**

```markdown
# Ficha Digital — RPG de Naruto

Ficha de personagem para o RPG de Naruto descrito em `sistema-rpg.txt`, `ficha-naruto-rpg.txt`,
`classes.txt` e `clas.txt`. Site estático em HTML, CSS e JavaScript puros.

## Rodar localmente

```bash
npm start          # serve em http://localhost:8080 (módulos ES não abrem via file://)
npm test           # testes com node --test (Node 20+)
```

## Publicar no GitHub Pages

1. Suba o repositório para o GitHub (branch `main`).
2. Em *Settings → Pages*, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`.
3. O site fica em `https://<usuario>.github.io/<repo>/`.

## Onde ficam os dados

Só no seu navegador (`localStorage`). Use **Exportar** para baixar um `.json` e **Importar**
para trazê-lo em outro dispositivo.
```

- [ ] **Step 9: Rodar e ver passar**

Run: `npm test`
Expected: `ℹ pass 1`, `ℹ fail 0`.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "chore: esqueleto do site estático e runner de testes

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 2: Dados de referência — classes, vilas, estados, elementos, ranks, materiais

**Files:**
- Create: `js/data/classes.js`, `js/data/vilas.js`, `js/data/estados.js`, `js/data/elementos.js`, `js/data/ranks.js`, `js/data/materiais.js`
- Test: `tests/data/dados.test.js`

**Interfaces:**
- Produces:
  - `CLASSES: Array<{ id, nome, atributos: {ninjutsu,taijutsu,genjutsu,selamentos,destreza,percepcao,vigor}, recursos: {vida,chakra,estamina}, ataqueBasico }>`, `obterClasse(id) → classe | undefined`
  - `VILAS: Array<{ id, nome, apelido, pais, descricao }>`, `obterVila(id)`
  - `ESTADOS: Array<{ id, nome, descricao, penalidade?: { atributos: string[], valor: number }, dado?: 'vantagem'|'desvantagem' }>`, `obterEstado(id)`
  - `ELEMENTOS: Array<{ id, nome, japones }>`
  - `RANKS: ['D','C','B','A','S']`
  - `MATERIAIS: Array<{ rank, itens: string[], dano, observacao }>`

- [ ] **Step 1: Escrever os testes**

`tests/data/dados.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES, obterClasse } from '../../js/data/classes.js';
import { VILAS, obterVila } from '../../js/data/vilas.js';
import { ESTADOS, obterEstado } from '../../js/data/estados.js';
import { ELEMENTOS } from '../../js/data/elementos.js';
import { RANKS } from '../../js/data/ranks.js';
import { MATERIAIS } from '../../js/data/materiais.js';

const ATRIBUTOS = ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor'];
const idsUnicos = (lista) => new Set(lista.map((x) => x.id)).size === lista.length;

test('há 7 classes iniciais com atributos, recursos e ataque básico', () => {
  assert.equal(CLASSES.length, 7);
  assert.ok(idsUnicos(CLASSES));
  for (const c of CLASSES) {
    assert.deepEqual(Object.keys(c.atributos).sort(), [...ATRIBUTOS].sort(), c.id);
    assert.deepEqual(Object.keys(c.recursos).sort(), ['chakra', 'estamina', 'vida'], c.id);
    assert.equal(typeof c.ataqueBasico, 'number', c.id);
  }
});

test('Iniciado em Taijutsu tem os valores de classes.txt', () => {
  const c = obterClasse('iniciado-taijutsu');
  assert.equal(c.nome, 'Iniciado em Taijutsu');
  assert.equal(c.atributos.taijutsu, 4);
  assert.equal(c.atributos.ninjutsu, 1);
  assert.deepEqual(c.recursos, { vida: 5, chakra: 1, estamina: 3 });
  assert.equal(c.ataqueBasico, 2);
});

test('há 8 vilas com ids únicos', () => {
  assert.equal(VILAS.length, 8);
  assert.ok(idsUnicos(VILAS));
  assert.equal(obterVila('konoha').pais, 'País do Fogo');
});

test('há 14 estados; penalidades apontam para atributos válidos', () => {
  assert.equal(ESTADOS.length, 14);
  assert.ok(idsUnicos(ESTADOS));
  for (const e of ESTADOS) {
    if (e.penalidade) {
      assert.equal(e.penalidade.valor, 3, e.id);
      for (const a of e.penalidade.atributos) assert.ok(ATRIBUTOS.includes(a), `${e.id}: ${a}`);
    }
    if (e.dado) assert.ok(['vantagem', 'desvantagem'].includes(e.dado), e.id);
  }
  assert.deepEqual(obterEstado('quebrado').penalidade, { atributos: ['genjutsu'], valor: 3 });
  assert.deepEqual(obterEstado('cegueira').penalidade.atributos, ['percepcao', 'taijutsu', 'ninjutsu']);
  assert.equal(obterEstado('exposto').dado, 'desvantagem');
  assert.equal(obterEstado('preservado').dado, 'vantagem');
});

test('elementos, ranks e materiais', () => {
  assert.deepEqual(ELEMENTOS.map((e) => e.id), ['suiton', 'doton', 'katon', 'futon', 'raiton', 'senjutsu']);
  assert.deepEqual(RANKS, ['D', 'C', 'B', 'A', 'S']);
  assert.deepEqual(MATERIAIS.map((m) => m.rank), ['C', 'B', 'A', 'S']);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `Cannot find module .../js/data/classes.js`.

- [ ] **Step 3: Criar `js/data/classes.js`**

```js
// Transcrito de classes.txt. Todas as classes iniciais são nível 1.
const base = { ninjutsu: 1, taijutsu: 1, genjutsu: 1, selamentos: 1, destreza: 1, percepcao: 1, vigor: 1 };

export const CLASSES = [
  { id: 'iniciado-taijutsu', nome: 'Iniciado em Taijutsu',
    atributos: { ...base, taijutsu: 4 }, recursos: { vida: 5, chakra: 1, estamina: 3 }, ataqueBasico: 2 },
  { id: 'iniciado-ninjutsu', nome: 'Iniciado em Ninjutsu',
    atributos: { ...base, ninjutsu: 4 }, recursos: { vida: 5, chakra: 3, estamina: 1 }, ataqueBasico: 1 },
  { id: 'iniciado-genjutsu', nome: 'Iniciado em Genjutsu',
    atributos: { ...base, genjutsu: 4 }, recursos: { vida: 3, chakra: 5, estamina: 1 }, ataqueBasico: 1 },
  { id: 'iniciado-fuinjutsu', nome: 'Iniciado em Fuinjutsu',
    atributos: { ...base, selamentos: 4 }, recursos: { vida: 5, chakra: 3, estamina: 1 }, ataqueBasico: 1 },
  { id: 'iniciado-ninjutsu-medico', nome: 'Iniciado em Ninjutsu Médico',
    atributos: { ...base, vigor: 4 }, recursos: { vida: 3, chakra: 3, estamina: 1 }, ataqueBasico: 1 },
  { id: 'iniciado-artes-sensoriais', nome: 'Iniciado em Artes Sensoriais',
    atributos: { ...base, percepcao: 4 }, recursos: { vida: 4, chakra: 3, estamina: 2 }, ataqueBasico: 1 },
  { id: 'iniciado-armas', nome: 'Iniciado em Armas',
    atributos: { ...base, destreza: 4 }, recursos: { vida: 5, chakra: 1, estamina: 3 }, ataqueBasico: 1 },
];

export function obterClasse(id) {
  return CLASSES.find((c) => c.id === id);
}
```

- [ ] **Step 4: Criar `js/data/vilas.js`**

```js
// Transcrito de sistema-rpg.txt, seção "VILAS DISPONÍVEIS PARA JOGAR".
export const VILAS = [
  { id: 'konoha', nome: 'Konohagakure', apelido: 'Konoha', pais: 'País do Fogo',
    descricao: 'Vila dos Hokages e a primeira vila na qual criou o sistema de vilas grandes com ninjas treinados.' },
  { id: 'suna', nome: 'Sunagakure', apelido: 'Suna', pais: 'País do Vento',
    descricao: 'Vila dos Kazekages e conhecida por estar no deserto e ter grandes clãs manipuladores de marionetes e areia.' },
  { id: 'kumo', nome: 'Kumogakure', apelido: 'Kumo', pais: 'País do Raio',
    descricao: 'Vila dos Raikages e conhecida por ter ninjas habilidosos e grandes lutadores.' },
  { id: 'iwa', nome: 'Iwagakure', apelido: 'Iwa', pais: 'País da Terra',
    descricao: 'Aldeia militarizada dos Tsuchikages, famosa por técnicas de Doton e manipulação de peso/terra.' },
  { id: 'kiri', nome: 'Kirigakure', apelido: 'Kiri', pais: 'País da Água',
    descricao: 'Vila dos Mizukages; famosa pelos Sete Espadachins da Névoa e pelo momento violento no qual vivem.' },
  { id: 'janguru', nome: 'Jangurugakure', apelido: 'Janguru', pais: 'País da Selva',
    descricao: 'Vila da Jangurukage, conhecida por vir de um forte histórico de guerras na região e um povo muito alegre por natureza.' },
  { id: 'tani', nome: 'Tanigakure', apelido: 'Tani', pais: 'País dos Rios',
    descricao: 'Vila sem kage, apenas um líder pequeno. Desconhecida pela maioria dos povos; conhecida pelos seus mercenários e ninjas extremamente especializados, mesmo com sua baixa população.' },
  { id: 'ame', nome: 'Amegakure', apelido: 'Ame', pais: 'País da Chuva',
    descricao: 'Vila sem kage, comandada por Hanzo da Salamandra. Um estado isolado que evita contato com as grandes vilas, cuida de seus setores internos e possui máquinas.' },
];

export function obterVila(id) {
  return VILAS.find((v) => v.id === id);
}
```

- [ ] **Step 5: Criar `js/data/estados.js`**

```js
// Transcrito de sistema-rpg.txt, seção "ESTADOS".
// penalidade: "+3 na rolagem" soma 3 ao dado (piora, pois o alvo é rolar baixo).
// dado: Preservado = vantagem (2d20, melhor); Exposto = desvantagem (2d20, pior).
export const ESTADOS = [
  { id: 'saudavel', nome: 'Saudável',
    descricao: 'Seu ninja está bem, a saúde está boa e não tem nada afetando o mental dele.' },
  { id: 'quebrado', nome: 'Quebrado',
    descricao: 'O seu ninja está com o mental afetado e não consegue tomar as decisões. (+3 na rolagem em genjutsu)',
    penalidade: { atributos: ['genjutsu'], valor: 3 } },
  { id: 'fragilizado', nome: 'Fragilizado',
    descricao: 'O seu ninja está ferido e não consegue usar um de seus membros em combate. (+3 na rolagem de ninjutsu e taijutsu)',
    penalidade: { atributos: ['ninjutsu', 'taijutsu'], valor: 3 } },
  { id: 'sangrando', nome: 'Sangrando',
    descricao: 'O seu ninja está sangrando e isso atrapalha ele de agir em combate. (Perde 1 de vida por turno dependendo do tamanho do sangramento)' },
  { id: 'exausto', nome: 'Exausto',
    descricao: 'O seu ninja precisa descansar, ele vai desmaiar no número de turnos de 1d6 no dado.' },
  { id: 'cegueira', nome: 'Cegueira',
    descricao: 'O seu ninja não está enxergando o cenário. (+3 na rolagem de percepção, taijutsu e ninjutsu)',
    penalidade: { atributos: ['percepcao', 'taijutsu', 'ninjutsu'], valor: 3 } },
  { id: 'exposto', nome: 'Exposto',
    descricao: 'O seu ninja está em uma posição péssima em combate. (Desvantagem no dado: role 2 vezes e pegue o pior resultado)',
    dado: 'desvantagem' },
  { id: 'estrategia-falha', nome: 'Estratégia Falha',
    descricao: 'O seu ninja foi completamente lido em combate e o adversário sabe como ele se movimenta. (Todos os ataques do oponente causam danos dobrados no seu ninja)' },
  { id: 'resistencia', nome: 'Resistência',
    descricao: 'O seu ninja consegue aguentar 1 hit no turno sem perder vida.' },
  { id: 'estrategia-forte', nome: 'Estratégia Forte',
    descricao: 'Ao ler o ninja adversário, você consegue fazer uma estratégia para combatê-lo. (Todos os seus ataques no alvo dão o dobro de dano)' },
  { id: 'fortalecido', nome: 'Fortalecido',
    descricao: 'O seu ninja ficou mais forte. (+3 na habilidade onde ele foi fortalecido — aplique manualmente no atributo)' },
  { id: 'regeneracao', nome: 'Regeneração',
    descricao: 'O seu ninja consegue se regenerar em combate. (+1 de vida ou mais dependendo da forma que ele está se recuperando)' },
  { id: 'recuperacao-chakra', nome: 'Recuperação de Chakra',
    descricao: 'O seu ninja começa a regenerar chakra em combate. (+1 de chakra por turno; ninjas mais experientes podem receber mais)' },
  { id: 'preservado', nome: 'Preservado',
    descricao: 'Seu ninja está lutando com segurança. (Vantagem no dado: role duas vezes e pegue o melhor resultado)',
    dado: 'vantagem' },
];

export function obterEstado(id) {
  return ESTADOS.find((e) => e.id === id);
}
```

- [ ] **Step 6: Criar `js/data/elementos.js`, `js/data/ranks.js`, `js/data/materiais.js`**

`js/data/elementos.js`:
```js
export const ELEMENTOS = [
  { id: 'suiton', nome: 'Água', japones: 'Suiton' },
  { id: 'doton', nome: 'Terra', japones: 'Doton' },
  { id: 'katon', nome: 'Fogo', japones: 'Katon' },
  { id: 'futon', nome: 'Ar', japones: 'Futon' },
  { id: 'raiton', nome: 'Raio', japones: 'Raiton' },
  { id: 'senjutsu', nome: 'Arte Sábia', japones: 'Senjutsu' },
];
```

`js/data/ranks.js`:
```js
export const RANKS = ['D', 'C', 'B', 'A', 'S'];
```

`js/data/materiais.js`:
```js
// Transcrito de sistema-rpg.txt, seção "MATERIAIS".
export const MATERIAIS = [
  { rank: 'C', itens: ['Ferro', 'Bronze', 'Cobre', 'Metal', 'Ouro', 'Madeira'],
    dano: '1 até 6', observacao: '' },
  { rank: 'B', itens: ['Aço', 'Ônix', 'Esmeralda', 'Madeira encantada', 'Diamante', 'Água-marinha', 'Safira', 'Rubi',
      'Ametista', 'Quartzo', 'Citrino', 'Turquesa', 'Topázio', 'Opala', 'Granada'],
    dano: '7 até 10', observacao: '' },
  { rank: 'A', itens: ['Hakum', 'Saizoku', 'Pedras de Gelel', 'Gelo Eterno', 'Hoshihoseki'],
    dano: '11 até 15', observacao: 'Também têm propriedades mágicas.' },
  { rank: 'S', itens: ['Evébros', 'Utacto', 'Diamante Negro', 'Édamos', 'Seinarukesshō'],
    dano: '16 até 20', observacao: 'Propriedades que podem decidir combates.' },
];
```

- [ ] **Step 7: Rodar e ver passar**

Run: `npm test`
Expected: todos os testes de `tests/data/dados.test.js` passam (`ℹ fail 0`).

- [ ] **Step 8: Commit**

```bash
git add js/data tests/data
git commit -m "feat: dados de referência de classes, vilas, estados, elementos, ranks e materiais

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 3: Dados de referência — clãs (49) e índice de dados

**Files:**
- Create: `js/data/clas.js`, `js/data/index.js`
- Test: `tests/data/clas.test.js`

**Interfaces:**
- Produces:
  - `CLAS: Array<{ id, nome, vila, descricao, bonus?: { atributos?: Record<string, number>, recursos?: { vida?, chakra?, estamina? } }, tecnicas?: Array<{ tipo, nome, custo, dano, nivel, rank, exigencias, aoUsar }> }>`
  - `CLA_LIVRE = { id: 'outro', nome: 'Família menor / outro', vila: null, descricao: '...' }`
  - `obterCla(id)`, `clasDaVila(vilaId) → CLAS filtrados`
  - `js/data/index.js` exporta `dados = { CLASSES, VILAS, CLAS, CLA_LIVRE, ESTADOS, ELEMENTOS, RANKS, MATERIAIS }`

- [ ] **Step 1: Escrever os testes**

`tests/data/clas.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAS, CLA_LIVRE, obterCla, clasDaVila } from '../../js/data/clas.js';
import { VILAS } from '../../js/data/vilas.js';
import { RANKS } from '../../js/data/ranks.js';
import { dados } from '../../js/data/index.js';

const ATRIBUTOS = ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor'];
const TIPOS = ['ninjutsu', 'taijutsu', 'genjutsu', 'arma'];

test('há 49 clãs com ids únicos e vila existente', () => {
  assert.equal(CLAS.length, 49);
  assert.equal(new Set(CLAS.map((c) => c.id)).size, 49);
  const vilas = new Set(VILAS.map((v) => v.id));
  for (const c of CLAS) assert.ok(vilas.has(c.vila), `${c.id} aponta para vila inexistente: ${c.vila}`);
});

test('contagem de clãs por vila bate com clas.txt', () => {
  const esperado = { konoha: 10, suna: 5, kumo: 5, iwa: 5, kiri: 7, janguru: 7, tani: 5, ame: 5 };
  for (const [vila, n] of Object.entries(esperado)) assert.equal(clasDaVila(vila).length, n, vila);
});

test('bônus e técnicas têm formato válido', () => {
  for (const c of CLAS) {
    if (c.bonus?.atributos) {
      for (const [a, v] of Object.entries(c.bonus.atributos)) {
        assert.ok(ATRIBUTOS.includes(a), `${c.id}: atributo ${a}`);
        assert.equal(typeof v, 'number');
      }
    }
    if (c.bonus?.recursos) {
      for (const r of Object.keys(c.bonus.recursos)) assert.ok(['vida', 'chakra', 'estamina'].includes(r), `${c.id}: ${r}`);
    }
    for (const t of c.tecnicas ?? []) {
      assert.ok(TIPOS.includes(t.tipo), `${c.id}: tipo ${t.tipo}`);
      assert.ok(RANKS.includes(t.rank), `${c.id}: rank ${t.rank}`);
      assert.equal(typeof t.nome, 'string');
      assert.equal(typeof t.nivel, 'number');
    }
  }
});

test('Senju tem bônus passivos; Inuzuka tem técnica inicial', () => {
  assert.deepEqual(obterCla('senju').bonus, {
    atributos: { vigor: 2, ninjutsu: 2, taijutsu: 2 }, recursos: { chakra: 10 },
  });
  const inu = obterCla('inuzuka');
  assert.equal(inu.tecnicas.length, 1);
  assert.equal(inu.tecnicas[0].nome, 'Ataque Giratório Inuzuka');
  assert.equal(inu.tecnicas[0].tipo, 'taijutsu');
  assert.equal(inu.tecnicas[0].custo, '1 de Estamina');
});

test('CLA_LIVRE existe e não está na lista', () => {
  assert.equal(CLA_LIVRE.id, 'outro');
  assert.equal(obterCla('outro'), CLA_LIVRE);
  assert.ok(!CLAS.includes(CLA_LIVRE));
});

test('índice de dados reexporta tudo', () => {
  assert.deepEqual(Object.keys(dados).sort(),
    ['CLASSES', 'CLAS', 'CLA_LIVRE', 'ELEMENTOS', 'ESTADOS', 'MATERIAIS', 'RANKS', 'VILAS']);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `Cannot find module .../js/data/clas.js`.

- [ ] **Step 3: Criar `js/data/clas.js`**

Transcreva **todos** os 49 clãs de `clas.txt` seguindo o formato abaixo. `descricao` é o texto do arquivo resumido em uma ou duas frases, mantendo nomes de habilidades. `bonus` só entra para bônus **passivos e incondicionais** (Senju, Hyuga taijutsu +2, Uzumaki, Nara, Yamanaka, Aburame, B, Yotsuki, Karyō, Hebikawa). Bônus condicionais (Akimichi via Baika no Jutsu, Sharingan por nível etc.) ficam só na `descricao`. `tecnicas` entra para cada bloco "NOME DO MOVIMENTO"/"NOME DA ARMA" do clã; campos ausentes no texto ficam `''` (para `dano` use `''` quando o texto traz `EFEITO`/`CURA` em vez de `DANO`, e coloque o efeito em `aoUsar`).

Lista completa de ids que devem existir, por vila:

| vila | ids |
|------|-----|
| konoha | senju, uchiha, hyuga, uzumaki, nara, akimichi, yamanaka, aburame, inuzuka, sarutobi |
| suna | shirogane, houki, shinosuna, hai, sabakusasori |
| kumo | chinoike, b, yotsuki, raijin, minashigo |
| iwa | kamizuru, sekiei, saikutsu, keikaku, kajiya |
| kiri | hozuki, hoshigaki, yuki, kaguya, karatachi, tachibana, funato |
| janguru | mokuren, karyo, dokugan, jurei, shizume, hebikawa, amehana |
| tani | kageito, mizukagami, iwabari, karasu, shigure |
| ame | meneki, reda, tishu, hiro, shinkokuna |

Início do arquivo, com três clãs completos como modelo (continue no mesmo formato até os 49):

```js
// Transcrito de clas.txt. `bonus` = só bônus passivos incondicionais; o resto vai em `descricao`.
export const CLAS = [
  // ---------- Konoha ----------
  { id: 'senju', nome: 'Senju', vila: 'konoha',
    descricao: 'Vantagens nos rolls para aprender/criar jutsus e elementos.',
    bonus: { atributos: { vigor: 2, ninjutsu: 2, taijutsu: 2 }, recursos: { chakra: 10 } } },
  { id: 'uchiha', nome: 'Uchiha', vila: 'konoha',
    descricao: 'Sharingan lvl 1: PERCEPÇÃO +2. Lvl 2: consegue copiar jutsus. Lvl 3: sabe quanto de vida o oponente tem e as próximas ações dele no combate. Facilidade com Katon.' },
  { id: 'inuzuka', nome: 'Inuzuka', vila: 'konoha',
    descricao: 'Possuem cachorros e podem fazer simbiose com eles para realizar movimentos giratórios em combate.',
    tecnicas: [
      { tipo: 'taijutsu', nome: 'Ataque Giratório Inuzuka', custo: '1 de Estamina', dano: '4', nivel: 1, rank: 'C',
        exigencias: 'Ser um Inuzuka.',
        aoUsar: 'Faz a simbiose com seu cão ninja e realizam ataques giratórios em conjunto causando danos no oponente com suas garras.' },
    ] },
  // … hyuga (bonus: { atributos: { taijutsu: 2 } }), uzumaki (bonus: { atributos: { selamentos: 2 }, recursos: { chakra: 10 } }),
  // nara (bonus: { atributos: { ninjutsu: 2, percepcao: 2 } }), akimichi, yamanaka (bonus: { atributos: { ninjutsu: 3 } }),
  // aburame (bonus: { atributos: { ninjutsu: 2 } }), sarutobi (bonus: { recursos: { chakra: 10 } })
  // ---------- Suna ---------- shirogane, houki (2 técnicas ninjutsu), shinosuna (1 ninjutsu), hai (1 arma), sabakusasori
  // ---------- Kumo ---------- chinoike, b (bonus: { atributos: { vigor: 2, percepcao: 2, destreza: 2 } }),
  //   yotsuki (bonus: { atributos: { taijutsu: 1 }, recursos: { estamina: 3 } }, 1 taijutsu), raijin (1 ninjutsu), minashigo (1 ninjutsu)
  // ---------- Iwa ---------- kamizuru, sekiei, saikutsu, kajiya (1 ninjutsu cada), keikaku
  // ---------- Kiri ---------- hozuki (1 ninjutsu), hoshigaki (1 taijutsu), yuki, kaguya (1 ninjutsu), karatachi (1 ninjutsu), tachibana, funato
  // ---------- Janguru ---------- mokuren, karyo (bonus: { atributos: { percepcao: 5, vigor: 5 }, recursos: { estamina: 5 } }, 1 ninjutsu),
  //   dokugan, jurei, shizume (1 ninjutsu), hebikawa (bonus: { atributos: { destreza: 5 } }), amehana
  // ---------- Tani ---------- kageito, mizukagami, iwabari, karasu, shigure (1 ninjutsu cada)
  // ---------- Ame ---------- meneki, reda (1 ninjutsu), tishu (1 ninjutsu), hiro (2 ninjutsu), shinkokuna (1 genjutsu)
];

export const CLA_LIVRE = {
  id: 'outro', nome: 'Família menor / outro', vila: null,
  descricao: 'Clã personalizável. Descreva as habilidades em "Habilidades extras".',
};

export function obterCla(id) {
  if (id === CLA_LIVRE.id) return CLA_LIVRE;
  return CLAS.find((c) => c.id === id);
}

export function clasDaVila(vilaId) {
  return CLAS.filter((c) => c.vila === vilaId);
}
```

Os comentários `// …` acima são o guia de transcrição; no arquivo final eles não existem, só os 49 objetos.

- [ ] **Step 4: Criar `js/data/index.js`**

```js
import { CLASSES } from './classes.js';
import { VILAS } from './vilas.js';
import { CLAS, CLA_LIVRE } from './clas.js';
import { ESTADOS } from './estados.js';
import { ELEMENTOS } from './elementos.js';
import { RANKS } from './ranks.js';
import { MATERIAIS } from './materiais.js';

export const dados = Object.freeze({ CLASSES, VILAS, CLAS, CLA_LIVRE, ESTADOS, ELEMENTOS, RANKS, MATERIAIS });
```

- [ ] **Step 5: Rodar e ver passar**

Run: `npm test`
Expected: `ℹ fail 0`. Se a contagem por vila falhar, compare com a tabela de ids acima.

- [ ] **Step 6: Commit**

```bash
git add js/data tests/data
git commit -m "feat: dados dos 49 clãs por vila e índice de dados de referência

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 4: `core/schema.js` — modelo da ficha, migração e validação

**Files:**
- Create: `js/core/schema.js`
- Test: `tests/core/schema.test.js`

**Interfaces:**
- Produces:
  - `SCHEMA_VERSAO = 1`
  - `ATRIBUTOS = ['ninjutsu','taijutsu','genjutsu','selamentos','destreza','percepcao','vigor']`
  - `RECURSOS = ['vida','chakra','estamina']`
  - `TIPOS_TECNICA = ['ninjutsu','taijutsu','genjutsu','arma']`
  - `gerarId(prefixo = 'f') → string` (ex.: `f_k3x9a1bq7`)
  - `novaFicha(sobrescrever = {}) → ficha` (mescla raso sobre o padrão)
  - `novaTecnica(sobrescrever = {}) → tecnica`
  - `validar(obj) → { ok: true } | { ok: false, erro: string }`
  - `migrar(obj) → ficha` (lança `Error` se `versao > SCHEMA_VERSAO`; preenche campos ausentes com o padrão)

- [ ] **Step 1: Escrever os testes**

`tests/core/schema.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCHEMA_VERSAO, ATRIBUTOS, RECURSOS, TIPOS_TECNICA, gerarId, novaFicha, novaTecnica, validar, migrar,
} from '../../js/core/schema.js';

test('novaFicha devolve o modelo padrão da versão atual', () => {
  const f = novaFicha();
  assert.equal(f.versao, SCHEMA_VERSAO);
  assert.match(f.id, /^f_[a-z0-9]{6,}$/);
  assert.equal(f.nome, '');
  assert.equal(f.nivel, 1);
  assert.equal(f.classe, '');
  assert.deepEqual(Object.keys(f.atributos), ATRIBUTOS);
  for (const a of ATRIBUTOS) assert.equal(f.atributos[a], 1);
  assert.deepEqual(Object.keys(f.recursos), RECURSOS);
  assert.deepEqual(f.recursos.vida, { atual: 5, max: 5 });
  assert.deepEqual(f.recursos.chakra, { atual: 1, max: 1 });
  assert.deepEqual(f.recursos.estamina, { atual: 1, max: 1 });
  assert.equal(f.ataqueBasico, 1);
  assert.deepEqual(f.estados, []);
  assert.deepEqual(f.elementos, { suiton: false, doton: false, katon: false, futon: false, raiton: false, senjutsu: false });
  assert.deepEqual(f.missoes, { S: 0, A: 0, B: 0, C: 0, D: 0 });
  assert.equal(f.inventario.ryous, 0);
  assert.equal(f.inventario.costas.length, 8);
  assert.equal(f.inventario.cintura.length, 4);
  assert.equal(f.inventario.pernas.length, 2);
  assert.deepEqual(f.tecnicas, []);
  assert.equal(f.diario, '');
  assert.equal(f.perfil.cla, '');
  assert.ok(!Number.isNaN(Date.parse(f.criadoEm)));
});

test('novaFicha aceita sobrescrita e gera ids diferentes', () => {
  const a = novaFicha({ nome: 'Kaito' });
  const b = novaFicha();
  assert.equal(a.nome, 'Kaito');
  assert.notEqual(a.id, b.id);
});

test('duas fichas novas não compartilham objetos internos', () => {
  const a = novaFicha();
  const b = novaFicha();
  a.inventario.costas[0] = 'kunai';
  assert.equal(b.inventario.costas[0], '');
});

test('novaTecnica tem os campos do sistema', () => {
  const t = novaTecnica({ nome: 'Tigre Diurno', tipo: 'taijutsu' });
  assert.match(t.id, /^t_/);
  assert.deepEqual(Object.keys(t).sort(),
    ['aoUsar', 'custo', 'dano', 'exigencias', 'id', 'nivel', 'nome', 'rank', 'tipo'].sort());
  assert.equal(t.tipo, 'taijutsu');
  assert.equal(t.nivel, 1);
  assert.equal(t.rank, 'D');
  assert.ok(TIPOS_TECNICA.includes(t.tipo));
});

test('gerarId usa o prefixo', () => {
  assert.match(gerarId('x'), /^x_/);
});

test('validar aceita ficha nova e rejeita lixo', () => {
  assert.deepEqual(validar(novaFicha()), { ok: true });
  assert.equal(validar(null).ok, false);
  assert.equal(validar('texto').ok, false);
  assert.equal(validar({}).ok, false);
  assert.equal(validar({ versao: 'um', nome: '', atributos: {} }).ok, false);
  assert.equal(validar({ versao: 1, nome: 3, atributos: {} }).ok, false);
  assert.equal(validar({ versao: 1, nome: 'ok', atributos: null }).ok, false);
  assert.match(validar({}).erro, /versao/);
});

test('migrar preenche campos ausentes e mantém os existentes', () => {
  const antiga = { versao: 1, id: 'f_abc123', nome: 'Rin', atributos: { ninjutsu: 7 } };
  const f = migrar(antiga);
  assert.equal(f.nome, 'Rin');
  assert.equal(f.id, 'f_abc123');
  assert.equal(f.atributos.ninjutsu, 7);
  assert.equal(f.atributos.vigor, 1);
  assert.deepEqual(f.recursos.chakra, { atual: 1, max: 1 });
  assert.equal(f.inventario.costas.length, 8);
  assert.equal(f.versao, SCHEMA_VERSAO);
});

test('migrar recusa versão futura', () => {
  assert.throws(() => migrar({ versao: 99, nome: '', atributos: {} }), /versão 99.*não suportada/i);
});

test('migrar não muta o objeto de entrada', () => {
  const entrada = { versao: 1, nome: 'A', atributos: {} };
  migrar(entrada);
  assert.deepEqual(entrada, { versao: 1, nome: 'A', atributos: {} });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `Cannot find module .../js/core/schema.js`.

- [ ] **Step 3: Implementar `js/core/schema.js`**

```js
export const SCHEMA_VERSAO = 1;
export const ATRIBUTOS = ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor'];
export const RECURSOS = ['vida', 'chakra', 'estamina'];
export const TIPOS_TECNICA = ['ninjutsu', 'taijutsu', 'genjutsu', 'arma'];

export function gerarId(prefixo = 'f') {
  const aleatorio = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  return `${prefixo}_${aleatorio}`;
}

function fichaPadrao() {
  const agora = new Date().toISOString();
  return {
    versao: SCHEMA_VERSAO,
    id: gerarId('f'),
    criadoEm: agora,
    atualizadoEm: agora,
    nome: '',
    nivel: 1,
    classe: '',
    perfil: {
      kekkeiGenkai: '', altura: '', idade: '', dataNascimento: '', cla: '', cargo: '',
      vilaOrigem: '', vilaAtual: '', moradia: '', salario: '', historia: '',
    },
    atributos: Object.fromEntries(ATRIBUTOS.map((a) => [a, 1])),
    recursos: {
      vida: { atual: 5, max: 5 },
      chakra: { atual: 1, max: 1 },
      estamina: { atual: 1, max: 1 },
    },
    ataqueBasico: 1,
    estados: [],
    elementos: { suiton: false, doton: false, katon: false, futon: false, raiton: false, senjutsu: false },
    invocacoes: '',
    bijuu: '',
    habilidadesExtras: '',
    missoes: { S: 0, A: 0, B: 0, C: 0, D: 0 },
    inventario: { ryous: 0, costas: Array(8).fill(''), cintura: Array(4).fill(''), pernas: Array(2).fill('') },
    tecnicas: [],
    diario: '',
  };
}

export function novaFicha(sobrescrever = {}) {
  return { ...fichaPadrao(), ...sobrescrever };
}

export function novaTecnica(sobrescrever = {}) {
  return {
    id: gerarId('t'),
    tipo: 'ninjutsu',
    nome: '',
    custo: '',
    dano: '',
    nivel: 1,
    rank: 'D',
    exigencias: '',
    aoUsar: '',
    ...sobrescrever,
  };
}

export function validar(obj) {
  if (!obj || typeof obj !== 'object') return { ok: false, erro: 'O arquivo não contém um objeto de ficha.' };
  if (typeof obj.versao !== 'number') return { ok: false, erro: 'Campo "versao" ausente ou inválido.' };
  if (typeof obj.nome !== 'string') return { ok: false, erro: 'Campo "nome" ausente ou inválido.' };
  if (!obj.atributos || typeof obj.atributos !== 'object') return { ok: false, erro: 'Campo "atributos" ausente ou inválido.' };
  return { ok: true };
}

function mesclarProfundo(padrao, entrada) {
  if (Array.isArray(padrao)) return Array.isArray(entrada) ? structuredClone(entrada) : structuredClone(padrao);
  if (padrao && typeof padrao === 'object') {
    const saida = {};
    for (const chave of Object.keys(padrao)) {
      saida[chave] = chave in (entrada ?? {}) ? mesclarProfundo(padrao[chave], entrada[chave]) : structuredClone(padrao[chave]);
    }
    for (const chave of Object.keys(entrada ?? {})) if (!(chave in saida)) saida[chave] = structuredClone(entrada[chave]);
    return saida;
  }
  return entrada === undefined ? padrao : entrada;
}

export function migrar(obj) {
  if (obj.versao > SCHEMA_VERSAO) {
    throw new Error(`Ficha na versão ${obj.versao} não suportada (esta aplicação lê até a versão ${SCHEMA_VERSAO}).`);
  }
  // Versão 1 é a única existente; versões futuras acrescentam passos aqui (v1 → v2 → …).
  const ficha = mesclarProfundo(fichaPadrao(), obj);
  ficha.versao = SCHEMA_VERSAO;
  return ficha;
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npm test`
Expected: `ℹ fail 0`.

- [ ] **Step 5: Commit**

```bash
git add js/core/schema.js tests/core/schema.test.js
git commit -m "feat: schema da ficha com criação, validação e migração

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 5: `core/storage.js` — repositório de fichas, exportar e importar

**Files:**
- Create: `js/core/storage.js`
- Test: `tests/core/storage.test.js`

**Interfaces:**
- Consumes: `novaFicha`, `validar`, `migrar`, `gerarId` de `schema.js`.
- Produces:
  - `CHAVE_FICHAS = 'naruto-rpg:fichas'`, `CHAVE_ATIVA = 'naruto-rpg:ativa'`
  - `criarStorageEmMemoria() → { getItem(k), setItem(k,v), removeItem(k) }`
  - `criarRepositorio(storage) → { listar(), carregar(id), salvar(ficha), excluir(id), obterAtivaId(), definirAtiva(id), garantirUmaFicha() }`
    - `listar()` → fichas ordenadas por `atualizadoEm` decrescente
    - `salvar(ficha)` atualiza `ficha.atualizadoEm` e devolve a ficha
    - `excluir(id)` remove; se era a ativa, ativa a mais recente restante (ou `null`)
    - `garantirUmaFicha()` → ficha ativa; cria uma nova se não houver nenhuma
  - `exportarJSON(ficha) → string` (JSON com indentação 2)
  - `importarJSON(texto) → ficha` (lança `Error` com mensagem em português)

- [ ] **Step 1: Escrever os testes**

`tests/core/storage.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAVE_FICHAS, CHAVE_ATIVA, criarStorageEmMemoria, criarRepositorio, exportarJSON, importarJSON,
} from '../../js/core/storage.js';
import { novaFicha } from '../../js/core/schema.js';

function repoNovo() {
  const storage = criarStorageEmMemoria();
  return { storage, repo: criarRepositorio(storage) };
}

test('repositório vazio lista nada e não tem ativa', () => {
  const { repo } = repoNovo();
  assert.deepEqual(repo.listar(), []);
  assert.equal(repo.obterAtivaId(), null);
});

test('salvar persiste no storage sob a chave certa e atualiza atualizadoEm', async () => {
  const { storage, repo } = repoNovo();
  const f = novaFicha({ nome: 'Kaito' });
  const antes = f.atualizadoEm;
  await new Promise((r) => setTimeout(r, 5));
  repo.salvar(f);
  const bruto = JSON.parse(storage.getItem(CHAVE_FICHAS));
  assert.equal(bruto[f.id].nome, 'Kaito');
  assert.notEqual(repo.carregar(f.id).atualizadoEm, antes);
});

test('listar ordena pela mais recente', async () => {
  const { repo } = repoNovo();
  const a = repo.salvar(novaFicha({ nome: 'A' }));
  await new Promise((r) => setTimeout(r, 5));
  repo.salvar(novaFicha({ nome: 'B' }));
  await new Promise((r) => setTimeout(r, 5));
  repo.salvar(a);
  assert.deepEqual(repo.listar().map((f) => f.nome), ['A', 'B']);
});

test('carregar devolve cópia independente', () => {
  const { repo } = repoNovo();
  const f = repo.salvar(novaFicha({ nome: 'X' }));
  const c = repo.carregar(f.id);
  c.nome = 'mudou';
  assert.equal(repo.carregar(f.id).nome, 'X');
  assert.equal(repo.carregar('inexistente'), null);
});

test('definirAtiva e obterAtivaId usam a chave certa', () => {
  const { storage, repo } = repoNovo();
  const f = repo.salvar(novaFicha());
  repo.definirAtiva(f.id);
  assert.equal(storage.getItem(CHAVE_ATIVA), f.id);
  assert.equal(repo.obterAtivaId(), f.id);
});

test('excluir a ativa passa a ativa para a restante mais recente; excluir tudo zera', () => {
  const { repo } = repoNovo();
  const a = repo.salvar(novaFicha({ nome: 'A' }));
  const b = repo.salvar(novaFicha({ nome: 'B' }));
  repo.definirAtiva(b.id);
  repo.excluir(b.id);
  assert.equal(repo.obterAtivaId(), a.id);
  repo.excluir(a.id);
  assert.equal(repo.obterAtivaId(), null);
  assert.deepEqual(repo.listar(), []);
});

test('garantirUmaFicha cria uma ficha quando não há nenhuma e a torna ativa', () => {
  const { repo } = repoNovo();
  const f = repo.garantirUmaFicha();
  assert.equal(repo.listar().length, 1);
  assert.equal(repo.obterAtivaId(), f.id);
  assert.equal(repo.garantirUmaFicha().id, f.id);
});

test('exportarJSON gera JSON indentado da ficha', () => {
  const f = novaFicha({ nome: 'Rin' });
  const texto = exportarJSON(f);
  assert.ok(texto.includes('\n  "nome": "Rin"'));
  assert.deepEqual(JSON.parse(texto), f);
});

test('importarJSON aceita ficha exportada e preenche campos ausentes', () => {
  const f = importarJSON(JSON.stringify({ versao: 1, id: 'f_abc', nome: 'Rin', atributos: { taijutsu: 9 } }));
  assert.equal(f.nome, 'Rin');
  assert.equal(f.atributos.taijutsu, 9);
  assert.equal(f.atributos.vigor, 1);
  assert.equal(f.tecnicas.length, 0);
});

test('importarJSON rejeita JSON quebrado, objeto inválido e versão futura', () => {
  assert.throws(() => importarJSON('{ nome: '), /não é um JSON válido/i);
  assert.throws(() => importarJSON('[1,2,3]'), /objeto de ficha/i);
  assert.throws(() => importarJSON('{"versao":1,"nome":5,"atributos":{}}'), /"nome"/);
  assert.throws(() => importarJSON('{"versao":42,"nome":"x","atributos":{}}'), /versão 42/i);
});

test('storage em memória se comporta como localStorage', () => {
  const s = criarStorageEmMemoria();
  assert.equal(s.getItem('x'), null);
  s.setItem('x', '1');
  assert.equal(s.getItem('x'), '1');
  s.removeItem('x');
  assert.equal(s.getItem('x'), null);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `Cannot find module .../js/core/storage.js`.

- [ ] **Step 3: Implementar `js/core/storage.js`**

```js
import { novaFicha, validar, migrar } from './schema.js';

export const CHAVE_FICHAS = 'naruto-rpg:fichas';
export const CHAVE_ATIVA = 'naruto-rpg:ativa';

export function criarStorageEmMemoria() {
  const mapa = new Map();
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => { mapa.set(k, String(v)); },
    removeItem: (k) => { mapa.delete(k); },
  };
}

export function criarRepositorio(storage) {
  function lerTodas() {
    const bruto = storage.getItem(CHAVE_FICHAS);
    if (!bruto) return {};
    try { return JSON.parse(bruto); } catch { return {}; }
  }
  function gravarTodas(mapa) {
    storage.setItem(CHAVE_FICHAS, JSON.stringify(mapa));
  }

  const repo = {
    listar() {
      return Object.values(lerTodas())
        .map((f) => structuredClone(f))
        .sort((a, b) => (a.atualizadoEm < b.atualizadoEm ? 1 : -1));
    },
    carregar(id) {
      const f = lerTodas()[id];
      return f ? structuredClone(f) : null;
    },
    salvar(ficha) {
      ficha.atualizadoEm = new Date().toISOString();
      const mapa = lerTodas();
      mapa[ficha.id] = structuredClone(ficha);
      gravarTodas(mapa);
      return ficha;
    },
    excluir(id) {
      const mapa = lerTodas();
      delete mapa[id];
      gravarTodas(mapa);
      if (repo.obterAtivaId() === id) {
        const restante = repo.listar()[0];
        repo.definirAtiva(restante ? restante.id : null);
      }
    },
    obterAtivaId() {
      return storage.getItem(CHAVE_ATIVA) || null;
    },
    definirAtiva(id) {
      if (id) storage.setItem(CHAVE_ATIVA, id);
      else storage.removeItem(CHAVE_ATIVA);
    },
    garantirUmaFicha() {
      const ativa = repo.carregar(repo.obterAtivaId());
      if (ativa) return ativa;
      const primeira = repo.listar()[0];
      if (primeira) { repo.definirAtiva(primeira.id); return primeira; }
      const nova = repo.salvar(novaFicha());
      repo.definirAtiva(nova.id);
      return nova;
    },
  };
  return repo;
}

export function exportarJSON(ficha) {
  return JSON.stringify(ficha, null, 2);
}

export function importarJSON(texto) {
  let obj;
  try {
    obj = JSON.parse(texto);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  if (Array.isArray(obj)) throw new Error('O arquivo não contém um objeto de ficha.');
  const v = validar(obj);
  if (!v.ok) throw new Error(v.erro);
  return migrar(obj);
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npm test`
Expected: `ℹ fail 0`.

- [ ] **Step 5: Commit**

```bash
git add js/core/storage.js tests/core/storage.test.js
git commit -m "feat: repositório de fichas em localStorage com exportar e importar JSON

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 6: `core/rules.js` — modificadores de estado, classe e clã

**Files:**
- Create: `js/core/rules.js`
- Test: `tests/core/rules.test.js`

**Interfaces:**
- Consumes: `ESTADOS`/`obterEstado` (estados.js), `obterClasse` (classes.js), `obterCla` (clas.js), `novaTecnica`, `ATRIBUTOS`, `RECURSOS` (schema.js).
- Produces (todas puras; devolvem **nova** ficha via `structuredClone`, nunca mutam a entrada):
  - `modificadorDeEstado(atributo, estadosIds) → { total: number, estados: string[] }`
  - `vantagemDeEstado(estadosIds) → 'nenhum' | 'vantagem' | 'desvantagem'`
  - `aplicarClasse(ficha, classeId) → ficha` (lança se classe desconhecida)
  - `aplicarBonusDoCla(ficha, claId) → ficha` (atributos limitados a 20; recursos somam em `max` e `atual`)
  - `adicionarTecnicasDoCla(ficha, claId) → ficha` (acrescenta cópias com `id` novo)
  - `limitar(valor, min, max) → number`

- [ ] **Step 1: Escrever os testes**

`tests/core/rules.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  modificadorDeEstado, vantagemDeEstado, aplicarClasse, aplicarBonusDoCla, adicionarTecnicasDoCla, limitar,
} from '../../js/core/rules.js';
import { novaFicha } from '../../js/core/schema.js';

test('modificadorDeEstado soma +3 por estado que penaliza o atributo', () => {
  assert.deepEqual(modificadorDeEstado('genjutsu', []), { total: 0, estados: [] });
  assert.deepEqual(modificadorDeEstado('genjutsu', ['quebrado']), { total: 3, estados: ['quebrado'] });
  assert.deepEqual(modificadorDeEstado('taijutsu', ['fragilizado', 'cegueira']), { total: 6, estados: ['fragilizado', 'cegueira'] });
  assert.deepEqual(modificadorDeEstado('vigor', ['fragilizado', 'cegueira', 'quebrado']), { total: 0, estados: [] });
  assert.deepEqual(modificadorDeEstado('ninjutsu', ['id-inexistente']), { total: 0, estados: [] });
});

test('vantagemDeEstado: preservado = vantagem, exposto = desvantagem, ambos se anulam', () => {
  assert.equal(vantagemDeEstado([]), 'nenhum');
  assert.equal(vantagemDeEstado(['preservado']), 'vantagem');
  assert.equal(vantagemDeEstado(['exposto', 'sangrando']), 'desvantagem');
  assert.equal(vantagemDeEstado(['preservado', 'exposto']), 'nenhum');
});

test('aplicarClasse preenche atributos, recursos e ataque básico e não muta a entrada', () => {
  const original = novaFicha();
  const f = aplicarClasse(original, 'iniciado-genjutsu');
  assert.equal(f.classe, 'iniciado-genjutsu');
  assert.equal(f.atributos.genjutsu, 4);
  assert.equal(f.atributos.taijutsu, 1);
  assert.deepEqual(f.recursos.chakra, { atual: 5, max: 5 });
  assert.deepEqual(f.recursos.vida, { atual: 3, max: 3 });
  assert.equal(f.ataqueBasico, 1);
  assert.equal(original.classe, '');
  assert.equal(original.atributos.genjutsu, 1);
});

test('aplicarClasse lança para classe desconhecida', () => {
  assert.throws(() => aplicarClasse(novaFicha(), 'ninja-lendario'), /Classe desconhecida/);
});

test('aplicarBonusDoCla soma atributos (máx. 20) e recursos em max e atual', () => {
  const base = novaFicha();
  base.atributos.vigor = 19;
  base.recursos.chakra = { atual: 2, max: 3 };
  const f = aplicarBonusDoCla(base, 'senju');
  assert.equal(f.atributos.vigor, 20);
  assert.equal(f.atributos.ninjutsu, 3);
  assert.equal(f.atributos.taijutsu, 3);
  assert.deepEqual(f.recursos.chakra, { atual: 12, max: 13 });
  assert.equal(base.atributos.vigor, 19);
});

test('aplicarBonusDoCla em clã sem bônus devolve cópia igual', () => {
  const base = novaFicha();
  const f = aplicarBonusDoCla(base, 'uchiha');
  assert.deepEqual(f, base);
  assert.notEqual(f, base);
});

test('adicionarTecnicasDoCla acrescenta cópias com id novo', () => {
  const base = novaFicha();
  const f = adicionarTecnicasDoCla(base, 'inuzuka');
  assert.equal(f.tecnicas.length, 1);
  assert.equal(f.tecnicas[0].nome, 'Ataque Giratório Inuzuka');
  assert.match(f.tecnicas[0].id, /^t_/);
  assert.equal(base.tecnicas.length, 0);
  const g = adicionarTecnicasDoCla(f, 'inuzuka');
  assert.equal(g.tecnicas.length, 2);
  assert.notEqual(g.tecnicas[0].id, g.tecnicas[1].id);
});

test('adicionarTecnicasDoCla em clã sem técnicas ou inexistente não muda nada', () => {
  const base = novaFicha();
  assert.equal(adicionarTecnicasDoCla(base, 'uchiha').tecnicas.length, 0);
  assert.equal(adicionarTecnicasDoCla(base, 'nao-existe').tecnicas.length, 0);
});

test('limitar', () => {
  assert.equal(limitar(25, 0, 20), 20);
  assert.equal(limitar(-1, 0, 20), 0);
  assert.equal(limitar(7, 0, 20), 7);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `Cannot find module .../js/core/rules.js`.

- [ ] **Step 3: Implementar `js/core/rules.js`**

```js
import { obterEstado } from '../data/estados.js';
import { obterClasse } from '../data/classes.js';
import { obterCla } from '../data/clas.js';
import { novaTecnica, ATRIBUTOS, RECURSOS } from './schema.js';

export const ATRIBUTO_MAX = 20;

export function limitar(valor, min, max) {
  return Math.min(max, Math.max(min, valor));
}

export function modificadorDeEstado(atributo, estadosIds) {
  const estados = [];
  let total = 0;
  for (const id of estadosIds) {
    const e = obterEstado(id);
    if (e?.penalidade?.atributos.includes(atributo)) {
      estados.push(id);
      total += e.penalidade.valor;
    }
  }
  return { total, estados };
}

export function vantagemDeEstado(estadosIds) {
  const tipos = new Set(estadosIds.map((id) => obterEstado(id)?.dado).filter(Boolean));
  if (tipos.has('vantagem') && tipos.has('desvantagem')) return 'nenhum';
  if (tipos.has('vantagem')) return 'vantagem';
  if (tipos.has('desvantagem')) return 'desvantagem';
  return 'nenhum';
}

export function aplicarClasse(ficha, classeId) {
  const classe = obterClasse(classeId);
  if (!classe) throw new Error(`Classe desconhecida: ${classeId}`);
  const f = structuredClone(ficha);
  f.classe = classe.id;
  for (const a of ATRIBUTOS) f.atributos[a] = classe.atributos[a];
  for (const r of RECURSOS) f.recursos[r] = { atual: classe.recursos[r], max: classe.recursos[r] };
  f.ataqueBasico = classe.ataqueBasico;
  return f;
}

export function aplicarBonusDoCla(ficha, claId) {
  const f = structuredClone(ficha);
  const bonus = obterCla(claId)?.bonus;
  if (!bonus) return f;
  for (const [a, v] of Object.entries(bonus.atributos ?? {})) {
    f.atributos[a] = limitar(f.atributos[a] + v, 0, ATRIBUTO_MAX);
  }
  for (const [r, v] of Object.entries(bonus.recursos ?? {})) {
    f.recursos[r].max += v;
    f.recursos[r].atual += v;
  }
  return f;
}

export function adicionarTecnicasDoCla(ficha, claId) {
  const f = structuredClone(ficha);
  const tecnicas = obterCla(claId)?.tecnicas ?? [];
  for (const t of tecnicas) f.tecnicas.push(novaTecnica(structuredClone(t)));
  return f;
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npm test`
Expected: `ℹ fail 0`.

- [ ] **Step 5: Commit**

```bash
git add js/core/rules.js tests/core/rules.test.js
git commit -m "feat: regras de estado, classe e clã

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 7: `core/dice.js` — rolagem de d20 com a regra do sistema

**Files:**
- Create: `js/core/dice.js`
- Test: `tests/core/dice.test.js`

**Interfaces:**
- Consumes: `modificadorDeEstado`, `vantagemDeEstado` (rules.js).
- Produces:
  - `rolarDado(faces, rng = Math.random) → 1..faces`
  - `rolarTeste({ atributo, valorAtributo, estados = [], rng = Math.random }) → { atributo, valorAtributo, dados: number[], dadoEscolhido: number, modificador: number, estadosAplicados: string[], resultado: number, sucesso: boolean, dado: 'nenhum'|'vantagem'|'desvantagem' }`
  - Regra: `resultado = dadoEscolhido + modificador`; `sucesso = resultado <= valorAtributo`. Vantagem escolhe o menor dos 2d20 (menor é melhor); desvantagem escolhe o maior.

- [ ] **Step 1: Escrever os testes**

`tests/core/dice.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { rolarDado, rolarTeste } from '../../js/core/dice.js';

// rng determinístico: devolve a sequência dada, em ordem
const seq = (...valores) => { let i = 0; return () => valores[i++]; };

test('rolarDado cobre o intervalo 1..faces', () => {
  assert.equal(rolarDado(20, () => 0), 1);
  assert.equal(rolarDado(20, () => 0.999999), 20);
  assert.equal(rolarDado(6, () => 0.5), 4);
  for (let i = 0; i < 200; i++) {
    const v = rolarDado(20);
    assert.ok(v >= 1 && v <= 20 && Number.isInteger(v));
  }
});

test('teste simples: sucesso quando dado ≤ atributo', () => {
  const r = rolarTeste({ atributo: 'ninjutsu', valorAtributo: 10, rng: seq(0.45) }); // d20 = 10
  assert.equal(r.dados.length, 1);
  assert.equal(r.dadoEscolhido, 10);
  assert.equal(r.modificador, 0);
  assert.equal(r.resultado, 10);
  assert.equal(r.sucesso, true);
  assert.equal(r.dado, 'nenhum');
});

test('teste simples: falha quando dado > atributo', () => {
  const r = rolarTeste({ atributo: 'ninjutsu', valorAtributo: 10, rng: seq(0.5) }); // d20 = 11
  assert.equal(r.sucesso, false);
});

test('penalidade de estado soma ao dado e pode virar falha', () => {
  const r = rolarTeste({ atributo: 'genjutsu', valorAtributo: 10, estados: ['quebrado'], rng: seq(0.45) }); // 10 + 3
  assert.equal(r.modificador, 3);
  assert.deepEqual(r.estadosAplicados, ['quebrado']);
  assert.equal(r.resultado, 13);
  assert.equal(r.sucesso, false);
});

test('estado que não penaliza o atributo não muda nada', () => {
  const r = rolarTeste({ atributo: 'vigor', valorAtributo: 10, estados: ['quebrado'], rng: seq(0.45) });
  assert.equal(r.modificador, 0);
  assert.equal(r.sucesso, true);
});

test('vantagem (Preservado) rola 2d20 e fica com o menor', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['preservado'], rng: seq(0.7, 0.2) }); // 15, 5
  assert.equal(r.dado, 'vantagem');
  assert.deepEqual(r.dados, [15, 5]);
  assert.equal(r.dadoEscolhido, 5);
  assert.equal(r.sucesso, true);
});

test('desvantagem (Exposto) rola 2d20 e fica com o maior', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['exposto'], rng: seq(0.7, 0.2) }); // 15, 5
  assert.equal(r.dado, 'desvantagem');
  assert.equal(r.dadoEscolhido, 15);
  assert.equal(r.sucesso, false);
});

test('Preservado + Exposto se anulam: 1d20 só', () => {
  const r = rolarTeste({ atributo: 'taijutsu', valorAtributo: 8, estados: ['preservado', 'exposto'], rng: seq(0.2) });
  assert.equal(r.dado, 'nenhum');
  assert.equal(r.dados.length, 1);
});

test('devolve atributo e valor de entrada para a interface exibir', () => {
  const r = rolarTeste({ atributo: 'percepcao', valorAtributo: 12, rng: seq(0.1) });
  assert.equal(r.atributo, 'percepcao');
  assert.equal(r.valorAtributo, 12);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `Cannot find module .../js/core/dice.js`.

- [ ] **Step 3: Implementar `js/core/dice.js`**

```js
import { modificadorDeEstado, vantagemDeEstado } from './rules.js';

export function rolarDado(faces, rng = Math.random) {
  return Math.floor(rng() * faces) + 1;
}

/**
 * Regra do sistema: rola 1d20; sucesso se o resultado for ≤ ao valor do atributo.
 * Estados com penalidade somam +3 ao dado. Preservado/Exposto rolam 2d20 (menor/maior).
 */
export function rolarTeste({ atributo, valorAtributo, estados = [], rng = Math.random }) {
  const dado = vantagemDeEstado(estados);
  const dados = dado === 'nenhum' ? [rolarDado(20, rng)] : [rolarDado(20, rng), rolarDado(20, rng)];
  const dadoEscolhido = dado === 'vantagem' ? Math.min(...dados)
    : dado === 'desvantagem' ? Math.max(...dados)
      : dados[0];
  const { total: modificador, estados: estadosAplicados } = modificadorDeEstado(atributo, estados);
  const resultado = dadoEscolhido + modificador;
  return {
    atributo, valorAtributo, dados, dadoEscolhido, modificador, estadosAplicados, resultado,
    sucesso: resultado <= valorAtributo, dado,
  };
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npm test`
Expected: `ℹ fail 0`.

- [ ] **Step 5: Commit**

```bash
git add js/core/dice.js tests/core/dice.test.js
git commit -m "feat: rolagem de d20 com penalidades e vantagem/desvantagem por estado

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 8: `ui/html.js` e `ui/bind.js` — escape e ligação de campos

**Files:**
- Create: `js/ui/html.js`, `js/ui/bind.js`
- Test: `tests/ui/bind.test.js`, `tests/ui/html.test.js`

**Interfaces:**
- Produces (`html.js`):
  - `escapar(valor) → string` (escapa `& < > " '`; `null`/`undefined` viram `''`)
  - `opcoes(lista, selecionado, { valor = 'id', rotulo = 'nome', vazio } = {}) → string` de `<option>`; `vazio` é o rótulo de uma primeira opção com value `""`
- Produces (`bind.js`):
  - `obterCaminho(obj, 'a.b.0') → valor | undefined`
  - `definirCaminho(obj, 'a.b.0', valor) → obj` (muta e devolve; cria objetos intermediários ausentes)
  - `lerValorDoInput(el) → valor tipado`: checkbox → boolean; `type="number"` ou `data-tipo="numero"` → `Number`, `NaN` → 0, limitado por `min`/`max` quando presentes; demais → string
  - `hidratar(root, ficha)` preenche todo `[data-bind]` dentro de `root`
  - `ligarEntradas(root, obterFicha, aoMudar)` escuta `input` em `root` (delegação) e chama `definirCaminho(obterFicha(), caminho, valor)` e depois `aoMudar(caminho, valor, el)`. Deve ser chamado sobre o elemento raiz de cada render **antes** de `montar()`, para que, no mesmo evento, a ficha já esteja atualizada quando os handlers da seção rodarem.

- [ ] **Step 1: Escrever os testes**

`tests/ui/html.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { escapar, opcoes } from '../../js/ui/html.js';

test('escapar neutraliza HTML', () => {
  assert.equal(escapar('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.equal(escapar("O'Neil & Cia"), 'O&#39;Neil &amp; Cia');
  assert.equal(escapar(null), '');
  assert.equal(escapar(undefined), '');
  assert.equal(escapar(42), '42');
});

test('opcoes gera <option> com selecionado e opção vazia', () => {
  const lista = [{ id: 'a', nome: 'Alfa' }, { id: 'b', nome: 'B<eta>' }];
  const html = opcoes(lista, 'b', { vazio: '— escolha —' });
  assert.equal(html,
    '<option value="">— escolha —</option>'
    + '<option value="a">Alfa</option>'
    + '<option value="b" selected>B&lt;eta&gt;</option>');
});

test('opcoes aceita outras chaves de valor/rótulo', () => {
  const html = opcoes([{ rank: 'S', texto: 'Rank S' }], 'S', { valor: 'rank', rotulo: 'texto' });
  assert.equal(html, '<option value="S" selected>Rank S</option>');
});
```

`tests/ui/bind.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { obterCaminho, definirCaminho, lerValorDoInput } from '../../js/ui/bind.js';

test('obterCaminho navega objetos e arrays', () => {
  const o = { a: { b: [10, { c: 'x' }] }, n: 0 };
  assert.equal(obterCaminho(o, 'a.b.0'), 10);
  assert.equal(obterCaminho(o, 'a.b.1.c'), 'x');
  assert.equal(obterCaminho(o, 'n'), 0);
  assert.equal(obterCaminho(o, 'a.z.q'), undefined);
});

test('definirCaminho grava, cria intermediários e devolve o objeto', () => {
  const o = { a: { b: ['', ''] } };
  assert.equal(definirCaminho(o, 'a.b.1', 'kunai'), o);
  assert.equal(o.a.b[1], 'kunai');
  definirCaminho(o, 'novo.campo', 5);
  assert.equal(o.novo.campo, 5);
});

test('lerValorDoInput tipa checkbox, número e texto', () => {
  assert.equal(lerValorDoInput({ type: 'checkbox', checked: true, dataset: {} }), true);
  assert.equal(lerValorDoInput({ type: 'number', value: '12', min: '0', max: '20', dataset: {} }), 12);
  assert.equal(lerValorDoInput({ type: 'number', value: '99', min: '0', max: '20', dataset: {} }), 20);
  assert.equal(lerValorDoInput({ type: 'number', value: '-4', min: '0', max: '20', dataset: {} }), 0);
  assert.equal(lerValorDoInput({ type: 'number', value: 'abc', min: '', max: '', dataset: {} }), 0);
  assert.equal(lerValorDoInput({ type: 'text', value: '7', dataset: { tipo: 'numero' } }), 7);
  assert.equal(lerValorDoInput({ type: 'text', value: ' Kaito ', dataset: {} }), ' Kaito ');
  assert.equal(lerValorDoInput({ tagName: 'SELECT', value: 'konoha', dataset: {} }), 'konoha');
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `Cannot find module .../js/ui/html.js`.

- [ ] **Step 3: Implementar `js/ui/html.js`**

```js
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
```

- [ ] **Step 4: Implementar `js/ui/bind.js`**

```js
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

export function ligarEntradas(root, obterFicha, aoMudar) {
  root.addEventListener('input', (evento) => {
    const el = evento.target.closest('[data-bind]');
    if (!el) return;
    const valor = lerValorDoInput(el);
    definirCaminho(obterFicha(), el.dataset.bind, valor);
    aoMudar(el.dataset.bind, valor, el);
  });
}
```

- [ ] **Step 5: Rodar e ver passar**

Run: `npm test`
Expected: `ℹ fail 0`.

- [ ] **Step 6: Commit**

```bash
git add js/ui/html.js js/ui/bind.js tests/ui
git commit -m "feat: helpers de escape de HTML e ligação de campos por data-bind

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 9: `ui/tabs.js`, `ui/dialogo.js` e `css/components.css`

**Files:**
- Create: `js/ui/tabs.js`, `js/ui/dialogo.js`
- Modify: `css/components.css` (substituir o conteúdo)

**Interfaces:**
- Produces (`tabs.js`): `CHAVE_ABA = 'naruto-rpg:aba'`; `montarAbas(nav, secoes, { aoTrocar, storage = localStorage }) → { ativar(id), ativa() }`. `secoes` é `Array<{ id, titulo }>`. Renderiza `<button class="aba" role="tab" data-aba="id" aria-selected="true|false">`. Ao montar, ativa a aba salva em `storage` ou a primeira, chamando `aoTrocar(id)`.
- Produces (`dialogo.js`): 
  - `abrirDialogo({ titulo, corpoHTML, botoes = [{ rotulo: 'Fechar', valor: 'fechar', primario: true }] }) → Promise<string>` (resolve com o `valor` do botão; Esc resolve `'cancelar'`)
  - `confirmar(mensagem, { titulo = 'Confirmar', rotuloOk = 'Confirmar', perigo = false } = {}) → Promise<boolean>`
  - `avisar(titulo, mensagem) → Promise<void>`
  - Usa `document.getElementById('dialogo')`; `corpoHTML` já deve vir escapado pelo chamador.

Não há teste em Node para estes arquivos (dependem do DOM); a verificação é manual na Task 10.

- [ ] **Step 1: Implementar `js/ui/tabs.js`**

```js
export const CHAVE_ABA = 'naruto-rpg:aba';

export function montarAbas(nav, secoes, { aoTrocar, storage = globalThis.localStorage }) {
  let atual = null;

  nav.innerHTML = secoes.map((s) =>
    `<button type="button" class="aba" role="tab" data-aba="${s.id}" aria-selected="false">${s.titulo}</button>`,
  ).join('');

  function ativar(id) {
    if (!secoes.some((s) => s.id === id)) id = secoes[0].id;
    atual = id;
    for (const b of nav.querySelectorAll('.aba')) b.setAttribute('aria-selected', String(b.dataset.aba === id));
    try { storage?.setItem(CHAVE_ABA, id); } catch { /* sem armazenamento: ignora */ }
    aoTrocar(id);
  }

  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.aba');
    if (b) ativar(b.dataset.aba);
  });

  let salva = null;
  try { salva = storage?.getItem(CHAVE_ABA); } catch { /* ignora */ }
  ativar(salva || secoes[0].id);

  return { ativar, ativa: () => atual };
}
```

- [ ] **Step 2: Implementar `js/ui/dialogo.js`**

```js
import { escapar } from './html.js';

function elemento() {
  return document.getElementById('dialogo');
}

export function abrirDialogo({ titulo, corpoHTML, botoes = [{ rotulo: 'Fechar', valor: 'fechar', primario: true }] }) {
  const dlg = elemento();
  dlg.innerHTML = `
    <form method="dialog" class="dialogo">
      <h2 class="dialogo__titulo">${escapar(titulo)}</h2>
      <div class="dialogo__corpo">${corpoHTML}</div>
      <div class="dialogo__botoes">
        ${botoes.map((b) =>
          `<button type="submit" value="${escapar(b.valor)}" class="${b.primario ? 'primario' : ''} ${b.perigo ? 'perigo' : ''}">${escapar(b.rotulo)}</button>`,
        ).join('')}
      </div>
    </form>`;
  return new Promise((resolver) => {
    dlg.addEventListener('close', () => resolver(dlg.returnValue || 'cancelar'), { once: true });
    dlg.returnValue = '';
    dlg.showModal();
  });
}

export async function confirmar(mensagem, { titulo = 'Confirmar', rotuloOk = 'Confirmar', perigo = false } = {}) {
  const r = await abrirDialogo({
    titulo,
    corpoHTML: `<p>${escapar(mensagem)}</p>`,
    botoes: [
      { rotulo: 'Cancelar', valor: 'cancelar' },
      { rotulo: rotuloOk, valor: 'ok', primario: !perigo, perigo },
    ],
  });
  return r === 'ok';
}

export async function avisar(titulo, mensagem) {
  await abrirDialogo({ titulo, corpoHTML: `<p>${escapar(mensagem)}</p>` });
}
```

- [ ] **Step 3: Escrever `css/components.css` (substituir o conteúdo)**

```css
/* Abas */
.abas { display: flex; gap: var(--espaco-1); overflow-x: auto; padding: var(--espaco-2) var(--espaco-4) 0;
  background: var(--cor-superficie); border-bottom: 1px solid var(--cor-borda); }
.aba { flex: 0 0 auto; padding: var(--espaco-2) var(--espaco-4); border: 1px solid transparent; border-bottom: none;
  border-radius: var(--raio) var(--raio) 0 0; background: transparent; color: var(--cor-texto-fraco); cursor: pointer; }
.aba:hover { color: var(--cor-texto); }
.aba[aria-selected="true"] { background: var(--cor-fundo); color: var(--cor-destaque); border-color: var(--cor-borda);
  margin-bottom: -1px; }

/* Botões */
button { padding: var(--espaco-2) var(--espaco-3); border: 1px solid var(--cor-borda); border-radius: 6px;
  background: var(--cor-superficie-2); cursor: pointer; }
button:hover { border-color: var(--cor-destaque); }
button.primario { background: var(--cor-destaque); color: var(--cor-destaque-texto); border-color: var(--cor-destaque); font-weight: 600; }
button.perigo { color: var(--cor-perigo); }
button.perigo:hover { background: var(--cor-perigo); color: #fff; }
button.icone { padding: var(--espaco-1) var(--espaco-2); line-height: 1; }
button:disabled { opacity: .5; cursor: not-allowed; }

/* Cartões e grades */
.secao { display: grid; gap: var(--espaco-4); }
.cartao { background: var(--cor-superficie); border: 1px solid var(--cor-borda); border-radius: var(--raio);
  padding: var(--espaco-4); box-shadow: var(--sombra); }
.cartao__cabecalho { display: flex; align-items: center; justify-content: space-between; gap: var(--espaco-3); margin-bottom: var(--espaco-3); }
.cartao__cabecalho h2 { margin: 0; }
.grade { display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); }
.grade--2 { grid-template-columns: 1fr; }
@media (min-width: 900px) { .grade--2 { grid-template-columns: 1fr 1fr; } }
.campo { display: grid; gap: var(--espaco-1); }
.campo--linha { grid-template-columns: 1fr auto; align-items: center; }
.campo--largo { grid-column: 1 / -1; }
.ajuda { color: var(--cor-texto-fraco); font-size: .85rem; margin: 0; }

/* Atributos */
.atributo { display: grid; grid-template-columns: 1fr 64px auto auto; align-items: center; gap: var(--espaco-2);
  padding: var(--espaco-2) 0; border-bottom: 1px solid var(--cor-borda); }
.atributo:last-child { border-bottom: none; }
.atributo__nome { font-weight: 600; }
.atributo__max { color: var(--cor-texto-fraco); }
.atributo input { text-align: center; }

/* Recursos */
.recurso { display: grid; gap: var(--espaco-2); padding: var(--espaco-3) 0; border-bottom: 1px solid var(--cor-borda); }
.recurso:last-child { border-bottom: none; }
.recurso__topo { display: flex; justify-content: space-between; align-items: baseline; }
.recurso__nome { font-weight: 600; }
.recurso__controles { display: grid; grid-template-columns: auto 72px auto 24px 72px; align-items: center; gap: var(--espaco-2); }
.recurso__controles input { text-align: center; }
.recurso__sep { text-align: center; color: var(--cor-texto-fraco); }
.barra { height: 10px; background: var(--cor-superficie-2); border-radius: 999px; overflow: hidden; }
.barra__preenchido { height: 100%; border-radius: 999px; transition: width .2s; }
.barra--vida .barra__preenchido { background: var(--cor-vida); }
.barra--chakra .barra__preenchido { background: var(--cor-chakra); }
.barra--estamina .barra__preenchido { background: var(--cor-estamina); }

/* Estados */
.estados { display: grid; gap: var(--espaco-2); grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
.estado { display: flex; gap: var(--espaco-2); align-items: flex-start; padding: var(--espaco-2); border-radius: 6px;
  border: 1px solid var(--cor-borda); cursor: pointer; }
.estado:has(input:checked) { border-color: var(--cor-destaque); background: color-mix(in srgb, var(--cor-destaque) 12%, transparent); }
.estado input { margin-top: 4px; }
.estado small { display: block; color: var(--cor-texto-fraco); }

/* Listas (técnicas, mochilas, missões) */
.lista { display: grid; gap: var(--espaco-3); }
.item { border: 1px solid var(--cor-borda); border-radius: var(--raio); padding: var(--espaco-3); background: var(--cor-superficie-2); }
.item__topo { display: flex; gap: var(--espaco-2); align-items: center; flex-wrap: wrap; margin-bottom: var(--espaco-2); }
.item__topo input, .item__topo select { width: auto; flex: 1 1 120px; }
.etiqueta { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: .75rem; font-weight: 700;
  background: var(--cor-destaque); color: var(--cor-destaque-texto); text-transform: uppercase; }
.mochila { display: grid; gap: var(--espaco-2); }
.mochila__slot { display: grid; grid-template-columns: 28px 1fr; align-items: center; gap: var(--espaco-2); }
.mochila__slot span { color: var(--cor-texto-fraco); text-align: right; }
.missoes { display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--espaco-2); }
.missoes .campo { text-align: center; }
.elementos { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
.elemento { display: flex; gap: var(--espaco-1); align-items: center; padding: var(--espaco-1) var(--espaco-3);
  border: 1px solid var(--cor-borda); border-radius: 999px; cursor: pointer; }
.elemento:has(input:checked) { border-color: var(--cor-destaque); color: var(--cor-destaque); }

/* Referência */
.referencia details { border: 1px solid var(--cor-borda); border-radius: var(--raio); padding: var(--espaco-2) var(--espaco-3); }
.referencia summary { cursor: pointer; font-weight: 600; }
.referencia table { width: 100%; border-collapse: collapse; font-size: .9rem; }
.referencia th, .referencia td { text-align: left; padding: var(--espaco-1) var(--espaco-2); border-bottom: 1px solid var(--cor-borda); vertical-align: top; }

/* Diálogo */
dialog { border: 1px solid var(--cor-borda); border-radius: var(--raio); background: var(--cor-superficie);
  color: var(--cor-texto); padding: 0; max-width: min(520px, 92vw); }
dialog::backdrop { background: rgba(0,0,0,.6); }
.dialogo { padding: var(--espaco-4); display: grid; gap: var(--espaco-3); }
.dialogo__titulo { margin: 0; }
.dialogo__botoes { display: flex; justify-content: flex-end; gap: var(--espaco-2); }
.rolagem { text-align: center; }
.rolagem__resultado { font-size: 3rem; font-weight: 800; line-height: 1; }
.rolagem__resultado.sucesso { color: var(--cor-estamina); }
.rolagem__resultado.falha { color: var(--cor-perigo); }
.rolagem__detalhe { color: var(--cor-texto-fraco); }

/* Vazio */
.vazio { color: var(--cor-texto-fraco); text-align: center; padding: var(--espaco-6); border: 1px dashed var(--cor-borda); border-radius: var(--raio); }
```

- [ ] **Step 4: Rodar os testes (garantia de que nada quebrou) e commit**

Run: `npm test`
Expected: `ℹ fail 0`.

```bash
git add js/ui/tabs.js js/ui/dialogo.js css/components.css
git commit -m "feat: abas, diálogo modal e estilos dos componentes

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 10: Seção Ficha e `app.js` — primeira versão navegável

**Files:**
- Modify: `js/core/schema.js` (acrescentar `ROTULOS_ATRIBUTO`, `ROTULOS_RECURSO`, `ROTULOS_TIPO_TECNICA`)
- Modify: `js/core/rules.js` (acrescentar `normalizarRecursos`)
- Create: `js/ui/secoes/ficha.js`, `js/app.js`
- Test: `tests/core/schema.test.js` (acrescentar), `tests/core/rules.test.js` (acrescentar), `tests/ui/secoes/ficha.test.js`

**Interfaces:**
- Consumes: `hidratar`, `ligarEntradas` (bind.js); `montarAbas` (tabs.js); `abrirDialogo/confirmar/avisar` (dialogo.js); `criarRepositorio`, `criarStorageEmMemoria` (storage.js); `rolarTeste` (dice.js); `aplicarClasse`, `limitar` (rules.js); `dados` (data/index.js).
- Produces:
  - `schema.js`: `ROTULOS_ATRIBUTO = { ninjutsu: 'Ninjutsu', taijutsu: 'Taijutsu', genjutsu: 'Genjutsu', selamentos: 'Selamentos', destreza: 'Destreza', percepcao: 'Percepção', vigor: 'Vigor' }`, `ROTULOS_RECURSO = { vida: 'Vida', chakra: 'Chakra', estamina: 'Estamina' }`, `ROTULOS_TIPO_TECNICA = { ninjutsu: 'Ninjutsu', taijutsu: 'Taijutsu', genjutsu: 'Genjutsu', arma: 'Arma' }`
  - `rules.js`: `normalizarRecursos(ficha) → ficha` (nova ficha; para cada recurso `max = max(0, max)`, `atual = limitar(atual, 0, max)`)
  - **Contrato de seção** (todas as seções seguintes seguem o mesmo): módulo exporta `id: string`, `titulo: string`, `render(ficha, dados) → string HTML` e `montar(root, ctx)`.
  - **`ctx`** (criado em `app.js`): `{ dados, obterFicha() → ficha, substituirFicha(nova) (salva e rerenderiza), salvar() (agenda salvamento), rerender(), abrirDialogo, confirmar, avisar }`
  - `app.js` expõe nada; registra `SECOES = [ficha]` (as tarefas 11–15 acrescentam à lista).

- [ ] **Step 1: Acrescentar testes de rótulos e `normalizarRecursos`**

No fim de `tests/core/schema.test.js`:
```js
import { ROTULOS_ATRIBUTO, ROTULOS_RECURSO, ROTULOS_TIPO_TECNICA } from '../../js/core/schema.js';

test('rótulos cobrem todos os atributos, recursos e tipos', () => {
  assert.deepEqual(Object.keys(ROTULOS_ATRIBUTO), ATRIBUTOS);
  assert.equal(ROTULOS_ATRIBUTO.percepcao, 'Percepção');
  assert.deepEqual(Object.keys(ROTULOS_RECURSO), RECURSOS);
  assert.deepEqual(Object.keys(ROTULOS_TIPO_TECNICA), TIPOS_TECNICA);
});
```
(Mova esse `import` para o topo do arquivo junto dos outros.)

No fim de `tests/core/rules.test.js`:
```js
import { normalizarRecursos } from '../../js/core/rules.js';

test('normalizarRecursos rebaixa atual quando max diminui e impede negativos', () => {
  const base = novaFicha();
  base.recursos.vida = { atual: 9, max: 4 };
  base.recursos.chakra = { atual: -2, max: 3 };
  base.recursos.estamina = { atual: 1, max: -5 };
  const f = normalizarRecursos(base);
  assert.deepEqual(f.recursos.vida, { atual: 4, max: 4 });
  assert.deepEqual(f.recursos.chakra, { atual: 0, max: 3 });
  assert.deepEqual(f.recursos.estamina, { atual: 0, max: 0 });
  assert.equal(base.recursos.vida.atual, 9);
});
```
(Idem: mova o `import` para o topo.)

- [ ] **Step 2: Escrever o teste de `render` da seção Ficha**

`tests/ui/secoes/ficha.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/ficha.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade da seção', () => {
  assert.equal(id, 'ficha');
  assert.equal(titulo, 'Ficha');
});

test('render tem campos ligados para nome, nível, classe, 7 atributos, 3 recursos, ataque básico', () => {
  const html = render(novaFicha(), dados);
  assert.match(html, /data-bind="nome"/);
  assert.match(html, /data-bind="nivel"/);
  assert.match(html, /<select[^>]*data-bind="classe"/);
  for (const a of ['ninjutsu', 'taijutsu', 'genjutsu', 'selamentos', 'destreza', 'percepcao', 'vigor']) {
    assert.match(html, new RegExp(`data-bind="atributos\\.${a}"[^>]*max="20"`), a);
    assert.match(html, new RegExp(`data-acao="rolar" data-atributo="${a}"`), a);
  }
  for (const r of ['vida', 'chakra', 'estamina']) {
    assert.match(html, new RegExp(`data-bind="recursos\\.${r}\\.atual"`), r);
    assert.match(html, new RegExp(`data-bind="recursos\\.${r}\\.max"`), r);
    assert.match(html, new RegExp(`data-acao="rec-menos" data-recurso="${r}"`), r);
  }
  assert.match(html, /data-bind="ataqueBasico"/);
});

test('render lista os 14 estados como checkboxes, marcando os ativos', () => {
  const f = novaFicha({ estados: ['sangrando'] });
  const html = render(f, dados);
  assert.equal((html.match(/data-estado="/g) ?? []).length, 14);
  assert.match(html, /data-estado="sangrando" checked/);
  assert.doesNotMatch(html, /data-estado="exausto" checked/);
});

test('render escapa o nome do personagem e mostra opções de classe', () => {
  const f = novaFicha({ nome: '<b>x</b>' });
  const html = render(f, dados);
  assert.doesNotMatch(html, /<b>x<\/b>/);
  assert.match(html, /Iniciado em Taijutsu/);
});

test('barra de recurso reflete a proporção atual/max', () => {
  const f = novaFicha();
  f.recursos.vida = { atual: 2, max: 8 };
  assert.match(render(f, dados), /barra--vida[\s\S]*?style="width:25%"/);
});
```

- [ ] **Step 3: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL (`ROTULOS_ATRIBUTO` não exportado; `normalizarRecursos` não exportado; módulo `ficha.js` ausente).

- [ ] **Step 4: Acrescentar rótulos em `js/core/schema.js`**

Logo após `TIPOS_TECNICA`:
```js
export const ROTULOS_ATRIBUTO = {
  ninjutsu: 'Ninjutsu', taijutsu: 'Taijutsu', genjutsu: 'Genjutsu', selamentos: 'Selamentos',
  destreza: 'Destreza', percepcao: 'Percepção', vigor: 'Vigor',
};
export const ROTULOS_RECURSO = { vida: 'Vida', chakra: 'Chakra', estamina: 'Estamina' };
export const ROTULOS_TIPO_TECNICA = { ninjutsu: 'Ninjutsu', taijutsu: 'Taijutsu', genjutsu: 'Genjutsu', arma: 'Arma' };
```

- [ ] **Step 5: Acrescentar `normalizarRecursos` em `js/core/rules.js`**

```js
export function normalizarRecursos(ficha) {
  const f = structuredClone(ficha);
  for (const r of RECURSOS) {
    const rec = f.recursos[r];
    rec.max = Math.max(0, Number(rec.max) || 0);
    rec.atual = limitar(Number(rec.atual) || 0, 0, rec.max);
  }
  return f;
}
```

- [ ] **Step 6: Implementar `js/ui/secoes/ficha.js`**

```js
import { ATRIBUTOS, RECURSOS, ROTULOS_ATRIBUTO, ROTULOS_RECURSO } from '../../core/schema.js';
import { aplicarClasse, limitar, normalizarRecursos } from '../../core/rules.js';
import { rolarTeste } from '../../core/dice.js';
import { escapar, opcoes } from '../html.js';

export const id = 'ficha';
export const titulo = 'Ficha';

function porcentagem(rec) {
  if (!rec.max) return 0;
  return Math.round(limitar(rec.atual / rec.max, 0, 1) * 100);
}

export function render(ficha, dados) {
  const atributos = ATRIBUTOS.map((a) => `
    <div class="atributo">
      <label class="atributo__nome" for="atr-${a}">${ROTULOS_ATRIBUTO[a]}</label>
      <input id="atr-${a}" type="number" data-bind="atributos.${a}" min="0" max="20">
      <span class="atributo__max">/20</span>
      <button type="button" class="icone" title="Rolar d20 de ${ROTULOS_ATRIBUTO[a]}" aria-label="Rolar ${ROTULOS_ATRIBUTO[a]}"
        data-acao="rolar" data-atributo="${a}">🎲</button>
    </div>`).join('');

  const recursos = RECURSOS.map((r) => `
    <div class="recurso">
      <div class="recurso__topo"><span class="recurso__nome">${ROTULOS_RECURSO[r]}</span></div>
      <div class="barra barra--${r}"><div class="barra__preenchido" data-barra="${r}" style="width:${porcentagem(ficha.recursos[r])}%"></div></div>
      <div class="recurso__controles">
        <button type="button" class="icone" aria-label="Diminuir ${ROTULOS_RECURSO[r]}" data-acao="rec-menos" data-recurso="${r}">−</button>
        <input type="number" min="0" aria-label="${ROTULOS_RECURSO[r]} atual" data-bind="recursos.${r}.atual">
        <button type="button" class="icone" aria-label="Aumentar ${ROTULOS_RECURSO[r]}" data-acao="rec-mais" data-recurso="${r}">+</button>
        <span class="recurso__sep">/</span>
        <input type="number" min="0" aria-label="${ROTULOS_RECURSO[r]} máximo" data-bind="recursos.${r}.max">
      </div>
    </div>`).join('');

  const estados = dados.ESTADOS.map((e) => `
    <label class="estado" title="${escapar(e.descricao)}">
      <input type="checkbox" data-estado="${e.id}"${ficha.estados.includes(e.id) ? ' checked' : ''}>
      <span>${escapar(e.nome)}<small>${escapar(e.descricao)}</small></span>
    </label>`).join('');

  return `
  <div class="secao">
    <section class="cartao">
      <div class="grade">
        <div class="campo campo--largo"><label for="nome">Nome</label><input id="nome" data-bind="nome" placeholder="Nome do ninja" value="${escapar(ficha.nome)}"></div>
        <div class="campo"><label for="nivel">Nível</label><input id="nivel" type="number" min="1" data-bind="nivel"></div>
        <div class="campo"><label for="classe">Classe</label>
          <select id="classe" data-bind="classe">${opcoes(dados.CLASSES, ficha.classe, { vazio: '— sem classe —' })}</select></div>
        <div class="campo"><label>&nbsp;</label><button type="button" data-acao="aplicar-classe">Aplicar base da classe</button></div>
        <div class="campo"><label for="ataque">Ataque básico</label><input id="ataque" type="number" min="0" data-bind="ataqueBasico"></div>
      </div>
      <p class="ajuda">Teste: role 1d20 no botão 🎲; sucesso se o resultado for menor ou igual ao atributo.</p>
    </section>
    <div class="grade--2 grade">
      <section class="cartao"><h2>Atributos</h2>${atributos}</section>
      <section class="cartao"><h2>Recursos</h2>${recursos}</section>
    </div>
    <section class="cartao"><h2>Estado</h2><div class="estados">${estados}</div></section>
  </div>`;
}

export function montar(root, ctx) {
  root.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const ficha = ctx.obterFicha();

    if (botao.dataset.acao === 'rolar') {
      const a = botao.dataset.atributo;
      const r = rolarTeste({ atributo: a, valorAtributo: ficha.atributos[a], estados: ficha.estados });
      const linhas = [
        r.dados.length > 1 ? `Dados: ${r.dados.join(' e ')} (${r.dado}) → ${r.dadoEscolhido}` : `Dado: ${r.dadoEscolhido}`,
        r.modificador ? `Penalidade de estado: +${r.modificador} (${r.estadosAplicados.join(', ')})` : null,
        `Alvo: ≤ ${r.valorAtributo}`,
      ].filter(Boolean);
      await ctx.abrirDialogo({
        titulo: `Teste de ${ROTULOS_ATRIBUTO[a]}`,
        corpoHTML: `<div class="rolagem">
          <div class="rolagem__resultado ${r.sucesso ? 'sucesso' : 'falha'}">${r.resultado}</div>
          <p><strong>${r.sucesso ? 'Sucesso' : 'Falha'}</strong></p>
          <p class="rolagem__detalhe">${linhas.map(escapar).join('<br>')}</p>
        </div>`,
      });
      return;
    }

    if (botao.dataset.acao === 'rec-menos' || botao.dataset.acao === 'rec-mais') {
      const r = botao.dataset.recurso;
      const delta = botao.dataset.acao === 'rec-mais' ? 1 : -1;
      ficha.recursos[r].atual = limitar(ficha.recursos[r].atual + delta, 0, ficha.recursos[r].max);
      ctx.salvar();
      atualizarRecurso(root, ficha, r);
      return;
    }

    if (botao.dataset.acao === 'aplicar-classe') {
      if (!ficha.classe) { await ctx.avisar('Classe', 'Escolha uma classe antes de aplicar a base.'); return; }
      const ok = await ctx.confirmar(
        'Isso substitui os atributos, recursos e ataque básico pelos valores iniciais da classe. Continuar?',
        { titulo: 'Aplicar base da classe', rotuloOk: 'Aplicar' },
      );
      if (ok) ctx.substituirFicha(aplicarClasse(ficha, ficha.classe));
    }
  });

  root.addEventListener('change', (e) => {
    const cb = e.target.closest('[data-estado]');
    if (!cb) return;
    const ficha = ctx.obterFicha();
    const idEstado = cb.dataset.estado;
    ficha.estados = cb.checked
      ? [...new Set([...ficha.estados, idEstado])]
      : ficha.estados.filter((x) => x !== idEstado);
    ctx.salvar();
  });

  root.addEventListener('input', (e) => {
    const el = e.target.closest('[data-bind^="recursos."]');
    if (!el) return;
    const r = el.dataset.bind.split('.')[1];
    const ficha = ctx.obterFicha();
    const normalizada = normalizarRecursos(ficha);
    ficha.recursos[r] = normalizada.recursos[r];
    atualizarRecurso(root, ficha, r, el);
    ctx.salvar();
  });

  // Ao sair do campo, sincroniza também o campo de origem (ex.: digitou 99 no atual com máx. 5 → mostra 5).
  root.addEventListener('change', (e) => {
    const el = e.target.closest('[data-bind^="recursos."]');
    if (el) atualizarRecurso(root, ctx.obterFicha(), el.dataset.bind.split('.')[1]);
  });
}

function atualizarRecurso(root, ficha, r, origem = null) {
  const rec = ficha.recursos[r];
  for (const input of root.querySelectorAll(`[data-bind="recursos.${r}.atual"], [data-bind="recursos.${r}.max"]`)) {
    if (input === origem) continue;
    input.value = input.dataset.bind.endsWith('.max') ? rec.max : rec.atual;
  }
  const barra = root.querySelector(`[data-barra="${r}"]`);
  if (barra) barra.style.width = `${porcentagem(rec)}%`;
}
```

- [ ] **Step 7: Implementar `js/app.js`**

```js
import { criarRepositorio, criarStorageEmMemoria } from './core/storage.js';
import { dados } from './data/index.js';
import { hidratar, ligarEntradas } from './ui/bind.js';
import { montarAbas } from './ui/tabs.js';
import { abrirDialogo, confirmar, avisar } from './ui/dialogo.js';
import * as secaoFicha from './ui/secoes/ficha.js';

const SECOES = [secaoFicha];

function mostrarAviso(texto) {
  const el = document.getElementById('aviso');
  el.textContent = texto;
  el.hidden = false;
}

function criarRepositorioSeguro() {
  try {
    const chave = 'naruto-rpg:teste';
    localStorage.setItem(chave, '1');
    localStorage.removeItem(chave);
    return { repo: criarRepositorio(localStorage), storage: localStorage };
  } catch {
    mostrarAviso('Não foi possível acessar o armazenamento do navegador. As alterações serão perdidas ao fechar a página.');
    const storage = criarStorageEmMemoria();
    return { repo: criarRepositorio(storage), storage };
  }
}

const { repo, storage } = criarRepositorioSeguro();
let ficha = repo.garantirUmaFicha();
let abaAtual = SECOES[0].id;
let temporizador = null;

const main = document.getElementById('conteudo');

function salvarAgora() {
  clearTimeout(temporizador);
  temporizador = null;
  repo.salvar(ficha);
}

function salvar() {
  clearTimeout(temporizador);
  temporizador = setTimeout(salvarAgora, 300);
}

function renderizar() {
  const secao = SECOES.find((s) => s.id === abaAtual) ?? SECOES[0];
  const raiz = document.createElement('div');
  raiz.className = 'secao-raiz';
  raiz.innerHTML = secao.render(ficha, dados);
  hidratar(raiz, ficha);
  // Ordem importa: o binding é registrado antes de montar(), então, num mesmo evento
  // "input", a ficha já está atualizada quando o handler da seção rodar.
  ligarEntradas(raiz, () => ficha, aoMudarCampo);
  secao.montar(raiz, ctx);
  main.replaceChildren(raiz);
}

function aoMudarCampo() {
  salvar();
}

const ctx = {
  dados,
  obterFicha: () => ficha,
  substituirFicha(nova) { ficha = nova; salvarAgora(); renderizar(); },
  salvar,
  rerender: renderizar,
  abrirDialogo, confirmar, avisar,
};

montarAbas(document.getElementById('abas'), SECOES, {
  storage,
  aoTrocar(id) { abaAtual = id; renderizar(); },
});

window.addEventListener('beforeunload', () => { if (temporizador) salvarAgora(); });
```

- [ ] **Step 8: Rodar os testes e ver passar**

Run: `npm test`
Expected: `ℹ fail 0`.

- [ ] **Step 9: Verificação manual no navegador**

Run: `npm start` e abra `http://localhost:8080`.

Checar:
1. A aba **Ficha** aparece com nome, nível, classe, 7 atributos, 3 barras e 14 estados.
2. Digitar um nome, recarregar a página: o nome persiste.
3. Escolher "Iniciado em Genjutsu" → "Aplicar base da classe" → confirmar: genjutsu vira 4, chakra 5/5, vida 3/3.
4. Clicar 🎲 em Genjutsu: diálogo com resultado e "Sucesso"/"Falha".
5. Marcar **Quebrado** e rolar Genjutsu: diálogo mostra "Penalidade de estado: +3".
6. Marcar **Preservado**: rolagem mostra dois dados; marcar também **Exposto**: volta a um dado.
7. Reduzir o máximo de vida para 2 com atual 3: o atual cai para 2 e a barra fica cheia.
8. Botões − / + não passam de 0 nem do máximo.
9. Nenhum erro no console do navegador.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: seção Ficha com atributos, recursos, estados e rolagem; bootstrap da aplicação

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 11: Seção Perfil — dados do personagem, vila, clã e painel do clã

**Files:**
- Create: `js/ui/secoes/perfil.js`
- Modify: `js/app.js` (importar e registrar a seção)
- Test: `tests/ui/secoes/perfil.test.js`

**Interfaces:**
- Consumes: contrato de seção e `ctx` da Task 10; `aplicarBonusDoCla`, `adicionarTecnicasDoCla` (rules.js); `obterCla`, `clasDaVila` (clas.js); `escapar`, `opcoes` (html.js).
- Produces: `id = 'perfil'`, `titulo = 'Perfil'`, `render`, `montar`, e o helper exportado `descreverBonus(bonus) → string` (ex.: `"Vigor +2, Ninjutsu +2, Taijutsu +2, Chakra +10"`; `''` se não houver bônus).

- [ ] **Step 1: Escrever os testes**

`tests/ui/secoes/perfil.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render, descreverBonus } from '../../../js/ui/secoes/perfil.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade', () => { assert.equal(id, 'perfil'); assert.equal(titulo, 'Perfil'); });

test('render liga todos os campos do perfil da ficha original', () => {
  const html = render(novaFicha(), dados);
  for (const c of ['kekkeiGenkai', 'altura', 'idade', 'dataNascimento', 'cargo', 'moradia', 'salario', 'historia']) {
    assert.match(html, new RegExp(`data-bind="perfil\\.${c}"`), c);
  }
  assert.match(html, /<select[^>]*data-bind="perfil\.vilaOrigem"/);
  assert.match(html, /<select[^>]*data-bind="perfil\.vilaAtual"/);
  assert.match(html, /<select[^>]*data-bind="perfil\.cla"/);
  assert.match(html, /<textarea[^>]*data-bind="perfil\.historia"/);
});

test('select de clã agrupa por vila e inclui a opção livre', () => {
  const html = render(novaFicha(), dados);
  assert.equal((html.match(/<optgroup label="/g) ?? []).length, 9); // 8 vilas + "Outro"
  assert.match(html, /<option value="senju">Senju<\/option>/);
  assert.match(html, /<option value="outro">Família menor \/ outro<\/option>/);
});

test('painel do clã mostra descrição, bônus e botões conforme o clã', () => {
  const senju = novaFicha(); senju.perfil.cla = 'senju';
  const h1 = render(senju, dados);
  assert.match(h1, /Vigor \+2, Ninjutsu \+2, Taijutsu \+2, Chakra \+10/);
  assert.match(h1, /data-acao="aplicar-bonus-cla"/);
  assert.doesNotMatch(h1, /data-acao="adicionar-tecnicas-cla"/);

  const inu = novaFicha(); inu.perfil.cla = 'inuzuka';
  const h2 = render(inu, dados);
  assert.match(h2, /Ataque Giratório Inuzuka/);
  assert.match(h2, /data-acao="adicionar-tecnicas-cla"/);
  assert.doesNotMatch(h2, /data-acao="aplicar-bonus-cla"/);

  const sem = render(novaFicha(), dados);
  assert.doesNotMatch(sem, /data-acao="aplicar-bonus-cla"/);
});

test('descreverBonus formata atributos e recursos', () => {
  assert.equal(descreverBonus({ atributos: { vigor: 2 }, recursos: { chakra: 10 } }), 'Vigor +2, Chakra +10');
  assert.equal(descreverBonus({ atributos: { destreza: 5 } }), 'Destreza +5');
  assert.equal(descreverBonus(undefined), '');
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL com `Cannot find module .../js/ui/secoes/perfil.js`.

- [ ] **Step 3: Implementar `js/ui/secoes/perfil.js`**

```js
import { ROTULOS_ATRIBUTO, ROTULOS_RECURSO, ROTULOS_TIPO_TECNICA } from '../../core/schema.js';
import { aplicarBonusDoCla, adicionarTecnicasDoCla } from '../../core/rules.js';
import { obterCla, clasDaVila } from '../../data/clas.js';
import { escapar, opcoes } from '../html.js';

export const id = 'perfil';
export const titulo = 'Perfil';

export function descreverBonus(bonus) {
  if (!bonus) return '';
  const partes = [];
  for (const [a, v] of Object.entries(bonus.atributos ?? {})) partes.push(`${ROTULOS_ATRIBUTO[a]} +${v}`);
  for (const [r, v] of Object.entries(bonus.recursos ?? {})) partes.push(`${ROTULOS_RECURSO[r]} +${v}`);
  return partes.join(', ');
}

function campo(rotulo, caminho, tipo = 'text') {
  const idCampo = `perfil-${caminho.split('.').at(-1)}`;
  return `<div class="campo"><label for="${idCampo}">${rotulo}</label><input id="${idCampo}" type="${tipo}" data-bind="${caminho}"></div>`;
}

function selectClas(dados, selecionado) {
  const grupos = dados.VILAS.map((v) =>
    `<optgroup label="${escapar(v.apelido)}">${opcoes(clasDaVila(v.id), selecionado)}</optgroup>`).join('');
  return `<select id="perfil-cla" data-bind="perfil.cla">
    <option value="">— sem clã —</option>${grupos}
    <optgroup label="Outro">${opcoes([dados.CLA_LIVRE], selecionado)}</optgroup>
  </select>`;
}

function painelCla(cla) {
  if (!cla) return '<p class="ajuda">Escolha um clã para ver suas habilidades.</p>';
  const bonus = descreverBonus(cla.bonus);
  const tecnicas = (cla.tecnicas ?? []).map((t) =>
    `<li><span class="etiqueta">${ROTULOS_TIPO_TECNICA[t.tipo]}</span> <strong>${escapar(t.nome)}</strong>
      — custo ${escapar(t.custo || '—')}${t.dano ? `, dano ${escapar(t.dano)}` : ''}, rank ${escapar(t.rank)}<br>
      <small>${escapar(t.aoUsar)}</small></li>`).join('');
  return `
    <h3>${escapar(cla.nome)}</h3>
    <p>${escapar(cla.descricao)}</p>
    ${bonus ? `<p><strong>Bônus passivos:</strong> ${escapar(bonus)}
      <button type="button" data-acao="aplicar-bonus-cla">Aplicar bônus do clã</button></p>` : ''}
    ${tecnicas ? `<p><strong>Técnicas iniciais:</strong></p><ul>${tecnicas}</ul>
      <button type="button" data-acao="adicionar-tecnicas-cla">Adicionar técnicas do clã à ficha</button>` : ''}`;
}

export function render(ficha, dados) {
  const p = ficha.perfil;
  return `
  <div class="secao">
    <section class="cartao"><h2>Perfil do personagem</h2>
      <div class="grade">
        ${campo('Kekkei Genkai', 'perfil.kekkeiGenkai')}
        ${campo('Altura', 'perfil.altura')}
        ${campo('Idade', 'perfil.idade')}
        ${campo('Data de nascimento', 'perfil.dataNascimento')}
        ${campo('Cargo', 'perfil.cargo')}
        ${campo('Moradia', 'perfil.moradia')}
        ${campo('Salário', 'perfil.salario')}
        <div class="campo"><label for="perfil-vilaOrigem">Vila de origem</label>
          <select id="perfil-vilaOrigem" data-bind="perfil.vilaOrigem">${opcoes(dados.VILAS, p.vilaOrigem, { vazio: '— escolha —' })}</select></div>
        <div class="campo"><label for="perfil-vilaAtual">Vila atual</label>
          <select id="perfil-vilaAtual" data-bind="perfil.vilaAtual">${opcoes(dados.VILAS, p.vilaAtual, { vazio: '— escolha —' })}</select></div>
        <div class="campo"><label for="perfil-cla">Clã</label>${selectClas(dados, p.cla)}</div>
        <div class="campo campo--largo"><label for="perfil-historia">História</label>
          <textarea id="perfil-historia" data-bind="perfil.historia"></textarea></div>
      </div>
    </section>
    <section class="cartao"><h2>Clã</h2>${painelCla(obterCla(p.cla))}</section>
  </div>`;
}

export function montar(root, ctx) {
  root.addEventListener('change', (e) => {
    if (e.target.matches('[data-bind="perfil.cla"]')) ctx.rerender();
  });
  root.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const ficha = ctx.obterFicha();
    const cla = obterCla(ficha.perfil.cla);
    if (!cla) return;
    if (botao.dataset.acao === 'aplicar-bonus-cla') {
      const ok = await ctx.confirmar(
        `Somar "${descreverBonus(cla.bonus)}" aos atributos e recursos atuais? Aplique só uma vez.`,
        { titulo: `Bônus do clã ${cla.nome}`, rotuloOk: 'Aplicar' },
      );
      if (ok) ctx.substituirFicha(aplicarBonusDoCla(ficha, cla.id));
    }
    if (botao.dataset.acao === 'adicionar-tecnicas-cla') {
      ctx.substituirFicha(adicionarTecnicasDoCla(ficha, cla.id));
      await ctx.avisar('Técnicas adicionadas', `${cla.tecnicas.length} técnica(s) do clã ${cla.nome} foram adicionadas à aba Técnicas.`);
    }
  });
}
```

- [ ] **Step 4: Registrar a seção em `js/app.js`**

```js
import * as secaoPerfil from './ui/secoes/perfil.js';
// …
const SECOES = [secaoFicha, secaoPerfil];
```

- [ ] **Step 5: Rodar os testes e verificar no navegador**

Run: `npm test` → `ℹ fail 0`.
Manual: aba Perfil aparece; escolher clã "Senju" mostra o painel com bônus; "Aplicar bônus do clã" soma +2/+2/+2 e chakra +10 (conferir na aba Ficha); escolher "Inuzuka" e "Adicionar técnicas" aumenta `tecnicas` (conferir via exportar depois da Task 16, ou pelo console: `JSON.parse(localStorage['naruto-rpg:fichas'])`).

- [ ] **Step 6: Commit**

```bash
git add js/ui/secoes/perfil.js js/app.js tests/ui/secoes/perfil.test.js
git commit -m "feat: seção Perfil com vila, clã e aplicação de bônus/técnicas do clã

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 12: Seção Inventário — ryous e mochilas com espaços fixos

**Files:**
- Create: `js/ui/secoes/inventario.js`
- Modify: `js/app.js`
- Test: `tests/ui/secoes/inventario.test.js`

**Interfaces:**
- Consumes: contrato de seção; `escapar`.
- Produces: `id = 'inventario'`, `titulo = 'Inventário'`, `render`, `montar` (sem eventos próprios: só `data-bind`).

- [ ] **Step 1: Escrever o teste**

`tests/ui/secoes/inventario.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render, montar } from '../../../js/ui/secoes/inventario.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade', () => { assert.equal(id, 'inventario'); assert.equal(titulo, 'Inventário'); });

test('render tem ryous e 8 + 4 + 2 espaços de mochila', () => {
  const html = render(novaFicha(), dados);
  assert.match(html, /type="number"[^>]*data-bind="inventario\.ryous"/);
  for (let i = 0; i < 8; i++) assert.match(html, new RegExp(`data-bind="inventario\\.costas\\.${i}"`));
  for (let i = 0; i < 4; i++) assert.match(html, new RegExp(`data-bind="inventario\\.cintura\\.${i}"`));
  for (let i = 0; i < 2; i++) assert.match(html, new RegExp(`data-bind="inventario\\.pernas\\.${i}"`));
  assert.doesNotMatch(html, /inventario\.costas\.8"/);
  assert.match(html, /Mochila das costas \(8\)/);
  assert.match(html, /Mochila da cintura \(4\)/);
  assert.match(html, /Mochila das pernas \(2\)/);
});

test('montar existe e não lança sem DOM', () => {
  assert.equal(typeof montar, 'function');
  montar({ addEventListener() {} }, {});
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test` → FAIL com `Cannot find module .../inventario.js`.

- [ ] **Step 3: Implementar `js/ui/secoes/inventario.js`**

```js
export const id = 'inventario';
export const titulo = 'Inventário';

const MOCHILAS = [
  { chave: 'costas', rotulo: 'Mochila das costas', espacos: 8 },
  { chave: 'cintura', rotulo: 'Mochila da cintura', espacos: 4 },
  { chave: 'pernas', rotulo: 'Mochila das pernas', espacos: 2 },
];

function mochila({ chave, rotulo, espacos }) {
  const slots = Array.from({ length: espacos }, (_, i) => `
    <div class="mochila__slot">
      <span>${i + 1}.</span>
      <input aria-label="${rotulo}, espaço ${i + 1}" data-bind="inventario.${chave}.${i}" placeholder="vazio">
    </div>`).join('');
  return `<section class="cartao"><h2>${rotulo} (${espacos})</h2><div class="mochila">${slots}</div></section>`;
}

export function render(ficha) {
  return `
  <div class="secao">
    <section class="cartao">
      <div class="campo" style="max-width:260px">
        <label for="ryous">Dinheiro (Ryous)</label>
        <input id="ryous" type="number" min="0" data-bind="inventario.ryous">
      </div>
    </section>
    <div class="grade">${MOCHILAS.map(mochila).join('')}</div>
  </div>`;
}

export function montar() {
  // Só campos ligados por data-bind; nenhum evento próprio.
}
```

- [ ] **Step 4: Registrar em `js/app.js`**

```js
import * as secaoInventario from './ui/secoes/inventario.js';
const SECOES = [secaoFicha, secaoPerfil, secaoInventario];
```

- [ ] **Step 5: Rodar, verificar no navegador e commit**

Run: `npm test` → `ℹ fail 0`. Manual: preencher "kunai" no espaço 1 das costas, recarregar: persiste.

```bash
git add js/ui/secoes/inventario.js js/app.js tests/ui/secoes/inventario.test.js
git commit -m "feat: seção Inventário com ryous e mochilas de espaços fixos

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 13: Seção Progresso — missões, elementos, invocações, bijuu, habilidades extras

**Files:**
- Create: `js/ui/secoes/progresso.js`
- Modify: `js/app.js`
- Test: `tests/ui/secoes/progresso.test.js`

**Interfaces:**
- Consumes: contrato de seção; `dados.ELEMENTOS`, `dados.RANKS`; `escapar`.
- Produces: `id = 'progresso'`, `titulo = 'Progresso'`, `render`, `montar` (sem eventos próprios).

- [ ] **Step 1: Escrever o teste**

`tests/ui/secoes/progresso.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/progresso.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade', () => { assert.equal(id, 'progresso'); assert.equal(titulo, 'Progresso'); });

test('render tem contadores de missão S..D em ordem, elementos e textos', () => {
  const html = render(novaFicha(), dados);
  const ordem = [...html.matchAll(/data-bind="missoes\.([SABCD])"/g)].map((m) => m[1]);
  assert.deepEqual(ordem, ['S', 'A', 'B', 'C', 'D']);
  for (const e of ['suiton', 'doton', 'katon', 'futon', 'raiton', 'senjutsu']) {
    assert.match(html, new RegExp(`type="checkbox"[^>]*data-bind="elementos\\.${e}"`), e);
  }
  assert.match(html, /Água \(Suiton\)/);
  assert.match(html, /Arte Sábia \(Senjutsu\)/);
  assert.match(html, /<textarea[^>]*data-bind="invocacoes"/);
  assert.match(html, /<textarea[^>]*data-bind="bijuu"/);
  assert.match(html, /<textarea[^>]*data-bind="habilidadesExtras"/);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test` → FAIL com `Cannot find module .../progresso.js`.

- [ ] **Step 3: Implementar `js/ui/secoes/progresso.js`**

```js
import { escapar } from '../html.js';

export const id = 'progresso';
export const titulo = 'Progresso';

export function render(ficha, dados) {
  const ranks = [...dados.RANKS].reverse(); // S, A, B, C, D como na ficha original
  const missoes = ranks.map((r) => `
    <div class="campo"><label for="missao-${r}">Rank ${r}</label>
      <input id="missao-${r}" type="number" min="0" data-bind="missoes.${r}"></div>`).join('');
  const elementos = dados.ELEMENTOS.map((e) => `
    <label class="elemento"><input type="checkbox" data-bind="elementos.${e.id}"> ${escapar(e.nome)} (${escapar(e.japones)})</label>`).join('');
  return `
  <div class="secao">
    <section class="cartao"><h2>Missões completadas</h2><div class="missoes">${missoes}</div></section>
    <section class="cartao"><h2>Elementos despertados</h2><div class="elementos">${elementos}</div></section>
    <div class="grade">
      <section class="cartao"><h2>Invocações</h2><textarea aria-label="Invocações" data-bind="invocacoes"></textarea></section>
      <section class="cartao"><h2>Bijuu</h2><textarea aria-label="Bijuu" data-bind="bijuu"></textarea></section>
      <section class="cartao"><h2>Habilidades extras</h2><textarea aria-label="Habilidades extras" data-bind="habilidadesExtras"></textarea></section>
    </div>
  </div>`;
}

export function montar() {
  // Só campos ligados por data-bind.
}
```

- [ ] **Step 4: Registrar em `js/app.js`**

```js
import * as secaoProgresso from './ui/secoes/progresso.js';
const SECOES = [secaoFicha, secaoPerfil, secaoInventario, secaoProgresso];
```

- [ ] **Step 5: Rodar, verificar e commit**

Run: `npm test` → `ℹ fail 0`. Manual: marcar Katon, recarregar: continua marcado; contador Rank D aceita só ≥ 0.

```bash
git add js/ui/secoes/progresso.js js/app.js tests/ui/secoes/progresso.test.js
git commit -m "feat: seção Progresso com missões, elementos, invocações e bijuu

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 14: Seção Técnicas — criar, editar e excluir ninjutsus, taijutsus, genjutsus e armas

**Files:**
- Create: `js/ui/secoes/tecnicas.js`
- Modify: `js/app.js`
- Test: `tests/ui/secoes/tecnicas.test.js`

**Interfaces:**
- Consumes: contrato de seção; `novaTecnica`, `TIPOS_TECNICA`, `ROTULOS_TIPO_TECNICA` (schema.js); `dados.RANKS`; `escapar`, `opcoes`.
- Produces: `id = 'tecnicas'`, `titulo = 'Técnicas'`, `render`, `montar`. Campos ligados por índice (`tecnicas.0.nome`), por isso toda inclusão/exclusão chama `ctx.rerender()`.

- [ ] **Step 1: Escrever o teste**

`tests/ui/secoes/tecnicas.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/tecnicas.js';
import { novaFicha, novaTecnica } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('identidade', () => { assert.equal(id, 'tecnicas'); assert.equal(titulo, 'Técnicas'); });

test('lista vazia mostra aviso e botão de adicionar', () => {
  const html = render(novaFicha(), dados);
  assert.match(html, /class="vazio"/);
  assert.match(html, /data-acao="add-tecnica"/);
});

test('cada técnica vira um cartão com todos os campos ligados por índice', () => {
  const f = novaFicha({ tecnicas: [novaTecnica({ nome: 'Tigre Diurno', tipo: 'taijutsu', rank: 'A' }), novaTecnica()] });
  const html = render(f, dados);
  for (const i of [0, 1]) {
    for (const c of ['nome', 'custo', 'dano', 'nivel', 'exigencias', 'aoUsar']) {
      assert.match(html, new RegExp(`data-bind="tecnicas\\.${i}\\.${c}"`), `${i}.${c}`);
    }
    assert.match(html, new RegExp(`<select[^>]*data-bind="tecnicas\\.${i}\\.tipo"`));
    assert.match(html, new RegExp(`<select[^>]*data-bind="tecnicas\\.${i}\\.rank"`));
  }
  assert.match(html, new RegExp(`data-acao="rm-tecnica" data-id="${f.tecnicas[0].id}"`));
  assert.match(html, /<option value="taijutsu" selected>Taijutsu<\/option>/);
  assert.match(html, /<option value="A" selected>A<\/option>/);
  assert.doesNotMatch(html, /class="vazio"/);
});

test('conteúdo do usuário é escapado', () => {
  const f = novaFicha({ tecnicas: [novaTecnica({ nome: '<script>alert(1)</script>', aoUsar: '<img src=x onerror=alert(1)>' })] });
  const html = render(f, dados);
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;script&gt;/);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test` → FAIL com `Cannot find module .../tecnicas.js`.

- [ ] **Step 3: Implementar `js/ui/secoes/tecnicas.js`**

```js
import { novaTecnica, TIPOS_TECNICA, ROTULOS_TIPO_TECNICA } from '../../core/schema.js';
import { escapar, opcoes } from '../html.js';

export const id = 'tecnicas';
export const titulo = 'Técnicas';

const TIPOS = TIPOS_TECNICA.map((t) => ({ id: t, nome: ROTULOS_TIPO_TECNICA[t] }));

function cartao(t, i, dados) {
  const b = (c) => `data-bind="tecnicas.${i}.${c}"`;
  const ranks = dados.RANKS.map((r) => ({ id: r, nome: r }));
  return `
  <article class="item" data-tecnica="${escapar(t.id)}">
    <div class="item__topo">
      <select aria-label="Tipo" ${b('tipo')}>${opcoes(TIPOS, t.tipo)}</select>
      <input aria-label="Nome do movimento" placeholder="Nome do movimento" ${b('nome')} value="${escapar(t.nome)}">
      <button type="button" class="icone perigo" aria-label="Excluir técnica" data-acao="rm-tecnica" data-id="${escapar(t.id)}">✕</button>
    </div>
    <div class="grade">
      <div class="campo"><label>Custo</label><input placeholder="ex.: 10 de Chakra" ${b('custo')} value="${escapar(t.custo)}"></div>
      <div class="campo"><label>Dano</label><input placeholder="ex.: 20" ${b('dano')} value="${escapar(t.dano)}"></div>
      <div class="campo"><label>Nível</label><input type="number" min="1" ${b('nivel')}></div>
      <div class="campo"><label>Rank</label><select aria-label="Rank" ${b('rank')}>${opcoes(ranks, t.rank)}</select></div>
      <div class="campo campo--largo"><label>Exigências</label><input ${b('exigencias')} value="${escapar(t.exigencias)}"></div>
      <div class="campo campo--largo"><label>Ao usar</label><textarea ${b('aoUsar')}>${escapar(t.aoUsar)}</textarea></div>
    </div>
  </article>`;
}

export function render(ficha, dados) {
  const lista = ficha.tecnicas.length
    ? `<div class="lista">${ficha.tecnicas.map((t, i) => cartao(t, i, dados)).join('')}</div>`
    : '<p class="vazio">Nenhuma técnica ainda. Crie um ninjutsu, taijutsu, genjutsu ou arma seguindo o modelo do sistema.</p>';
  return `
  <div class="secao">
    <section class="cartao">
      <div class="cartao__cabecalho">
        <h2>Técnicas e armas</h2>
        <button type="button" class="primario" data-acao="add-tecnica">+ Nova técnica</button>
      </div>
      <p class="ajuda">Cada técnica precisa de autorização do mestre. Ninjutsu/genjutsu gastam chakra; taijutsu gasta estamina.</p>
      ${lista}
    </section>
  </div>`;
}

export function montar(root, ctx) {
  root.addEventListener('click', async (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const ficha = ctx.obterFicha();
    if (botao.dataset.acao === 'add-tecnica') {
      ficha.tecnicas.push(novaTecnica());
      ctx.salvar();
      ctx.rerender();
      const ultimo = ctx.obterFicha().tecnicas.length - 1;
      root.ownerDocument.querySelector(`[data-bind="tecnicas.${ultimo}.nome"]`)?.focus();
      return;
    }
    if (botao.dataset.acao === 'rm-tecnica') {
      const t = ficha.tecnicas.find((x) => x.id === botao.dataset.id);
      const ok = await ctx.confirmar(`Excluir "${t?.nome || 'técnica sem nome'}"?`, { titulo: 'Excluir técnica', rotuloOk: 'Excluir', perigo: true });
      if (!ok) return;
      ficha.tecnicas = ficha.tecnicas.filter((x) => x.id !== botao.dataset.id);
      ctx.salvar();
      ctx.rerender();
    }
  });
}
```

- [ ] **Step 4: Registrar em `js/app.js`**

```js
import * as secaoTecnicas from './ui/secoes/tecnicas.js';
const SECOES = [secaoFicha, secaoPerfil, secaoInventario, secaoProgresso, secaoTecnicas];
```

- [ ] **Step 5: Rodar, verificar e commit**

Run: `npm test` → `ℹ fail 0`. Manual: "+ Nova técnica" cria cartão e foca o nome; preencher, recarregar: persiste; "✕" pede confirmação e remove; técnicas adicionadas pelo clã (Task 11) aparecem aqui.

```bash
git add js/ui/secoes/tecnicas.js js/app.js tests/ui/secoes/tecnicas.test.js
git commit -m "feat: seção Técnicas com criação, edição e exclusão

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 15: Seções Diário e Referência

**Files:**
- Create: `js/ui/secoes/diario.js`, `js/ui/secoes/referencia.js`
- Modify: `js/app.js`
- Test: `tests/ui/secoes/diario.test.js`, `tests/ui/secoes/referencia.test.js`

**Interfaces:**
- Produces: `diario.js` (`id = 'diario'`, `titulo = 'Diário'`); `referencia.js` (`id = 'referencia'`, `titulo = 'Referência'`), ambos com `render` e `montar` vazio. Referência é só leitura e não usa `data-bind`.

- [ ] **Step 1: Escrever os testes**

`tests/ui/secoes/diario.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/diario.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('diário: identidade e textarea ligada', () => {
  assert.equal(id, 'diario'); assert.equal(titulo, 'Diário');
  assert.match(render(novaFicha(), dados), /<textarea[^>]*data-bind="diario"/);
});
```

`tests/ui/secoes/referencia.test.js`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { id, titulo, render } from '../../../js/ui/secoes/referencia.js';
import { novaFicha } from '../../../js/core/schema.js';
import { dados } from '../../../js/data/index.js';

test('referência: identidade', () => { assert.equal(id, 'referencia'); assert.equal(titulo, 'Referência'); });

test('referência lista regras, 14 estados, 4 ranks de material, 7 classes, 8 vilas e 49 clãs', () => {
  const html = render(novaFicha(), dados);
  assert.match(html, /Como jogar/);
  assert.match(html, /d20/);
  for (const e of dados.ESTADOS) assert.match(html, new RegExp(e.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), e.id);
  for (const m of dados.MATERIAIS) assert.match(html, new RegExp(`Rank ${m.rank}`));
  for (const c of dados.CLASSES) assert.match(html, new RegExp(c.nome));
  for (const v of dados.VILAS) assert.match(html, new RegExp(v.nome));
  for (const c of dados.CLAS) assert.match(html, new RegExp(c.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), c.id);
  assert.doesNotMatch(html, /data-bind=/);
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test` → FAIL com `Cannot find module .../diario.js`.

- [ ] **Step 3: Implementar `js/ui/secoes/diario.js`**

```js
export const id = 'diario';
export const titulo = 'Diário';

export function render() {
  return `
  <div class="secao">
    <section class="cartao"><h2>Diário e anotações</h2>
      <textarea aria-label="Diário e anotações" data-bind="diario" style="min-height:60vh"
        placeholder="Sessões, NPCs, pistas, dívidas, promessas…"></textarea>
    </section>
  </div>`;
}

export function montar() {}
```

- [ ] **Step 4: Implementar `js/ui/secoes/referencia.js`**

```js
import { ROTULOS_ATRIBUTO, ROTULOS_TIPO_TECNICA, ATRIBUTOS } from '../../core/schema.js';
import { clasDaVila } from '../../data/clas.js';
import { escapar } from '../html.js';

export const id = 'referencia';
export const titulo = 'Referência';

const COMO_JOGAR = [
  'Teste: role 1d20. Se cair um número menor ou igual ao seu atributo, passou. Em combate o adversário também rola; se tirar menos que você, ele desvia.',
  'Vida é gasta quando você é atacado. Estamina é gasta em movimentos especiais de taijutsu. Chakra é gasto em jutsus e genjutsus.',
  'Quando acabam estamina e chakra, a luta segue com taijutsu simples: o dano é o seu ataque básico.',
  'Cada habilidade tem dano próprio e cada classe tem seu limitador para balanceamento.',
  'Armas podem ser apoiadas por ninjutsu (1d20 taijutsu + 1d20 ninjutsu), genjutsu (1d20 genjutsu + 1d20 percepção) ou taijutsu especial (1d20 taijutsu + 1d20 destreza). Usar a perícia duas vezes aumenta o dano, mas com azar o ataque erra automaticamente.',
];

function tabela(cabecalhos, linhas) {
  return `<table><thead><tr>${cabecalhos.map((c) => `<th>${escapar(c)}</th>`).join('')}</tr></thead>
    <tbody>${linhas.map((l) => `<tr>${l.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function blocoClas(vila) {
  const linhas = clasDaVila(vila.id).map((c) => {
    const tecnicas = (c.tecnicas ?? []).map((t) =>
      `<div><span class="etiqueta">${ROTULOS_TIPO_TECNICA[t.tipo]}</span> <strong>${escapar(t.nome)}</strong> (${escapar(t.rank)}) — ${escapar(t.custo || 'sem custo')}${t.dano ? `, dano ${escapar(t.dano)}` : ''}</div>`).join('');
    return [`<strong>${escapar(c.nome)}</strong>`, escapar(c.descricao), tecnicas || '—'];
  });
  return `<details><summary>${escapar(vila.nome)} (${escapar(vila.apelido)}) — ${escapar(vila.pais)}</summary>
    <p class="ajuda">${escapar(vila.descricao)}</p>${tabela(['Clã', 'Habilidades', 'Técnicas iniciais'], linhas)}</details>`;
}

export function render(_ficha, dados) {
  const estados = tabela(['Estado', 'Efeito'], dados.ESTADOS.map((e) => [`<strong>${escapar(e.nome)}</strong>`, escapar(e.descricao)]));
  const materiais = tabela(['Rank', 'Materiais', 'Dano'], dados.MATERIAIS.map((m) =>
    [`Rank ${m.rank}`, escapar(m.itens.join(', ')), `${escapar(m.dano)}${m.observacao ? ` — ${escapar(m.observacao)}` : ''}`]));
  const classes = tabela(['Classe', ...ATRIBUTOS.map((a) => ROTULOS_ATRIBUTO[a]), 'Vida', 'Chakra', 'Estamina', 'Atq.'],
    dados.CLASSES.map((c) => [escapar(c.nome), ...ATRIBUTOS.map((a) => c.atributos[a]), c.recursos.vida, c.recursos.chakra, c.recursos.estamina, c.ataqueBasico]));
  return `
  <div class="secao referencia">
    <section class="cartao"><h2>Como jogar</h2><ul>${COMO_JOGAR.map((t) => `<li>${escapar(t)}</li>`).join('')}</ul></section>
    <section class="cartao"><h2>Estados</h2>${estados}</section>
    <section class="cartao"><h2>Classes iniciais (nível 1)</h2>${classes}</section>
    <section class="cartao"><h2>Materiais</h2>${materiais}</section>
    <section class="cartao"><h2>Vilas e clãs</h2><div class="lista">${dados.VILAS.map(blocoClas).join('')}</div></section>
  </div>`;
}

export function montar() {}
```

- [ ] **Step 5: Registrar em `js/app.js`**

```js
import * as secaoDiario from './ui/secoes/diario.js';
import * as secaoReferencia from './ui/secoes/referencia.js';
const SECOES = [secaoFicha, secaoPerfil, secaoInventario, secaoProgresso, secaoTecnicas, secaoDiario, secaoReferencia];
```

- [ ] **Step 6: Rodar, verificar e commit**

Run: `npm test` → `ℹ fail 0`. Manual: Diário persiste; Referência abre cada vila em `<details>` e a tabela de classes cabe na tela (rola horizontalmente no celular se preciso).

```bash
git add js/ui/secoes/diario.js js/ui/secoes/referencia.js js/app.js tests/ui/secoes
git commit -m "feat: seções Diário e Referência de regras, estados, classes, materiais e clãs

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 16: Gerenciamento de fichas — seletor, nova, duplicar, excluir, exportar, importar

**Files:**
- Modify: `js/core/storage.js` (acrescentar `nomeDoArquivo`, `duplicarFicha`)
- Modify: `js/app.js`
- Test: `tests/core/storage.test.js` (acrescentar)

**Interfaces:**
- Produces (`storage.js`):
  - `nomeDoArquivo(ficha) → string` — `ficha-<slug>.json`; slug = nome em minúsculas, sem acentos, não alfanuméricos → `-`, sem `-` nas pontas; nome vazio → `ficha-sem-nome.json`
  - `duplicarFicha(ficha) → ficha` — cópia com `id` novo, `nome + ' (cópia)'`, `criadoEm`/`atualizadoEm` = agora
- `app.js`: liga os botões do cabeçalho criados na Task 1 (`#seletor-ficha`, `#btn-nova-ficha`, `#btn-duplicar-ficha`, `#btn-excluir-ficha`, `#btn-exportar`, `#btn-importar`, `#input-importar`).

- [ ] **Step 1: Acrescentar testes em `tests/core/storage.test.js`**

```js
import { nomeDoArquivo, duplicarFicha } from '../../js/core/storage.js';

test('nomeDoArquivo gera slug seguro', () => {
  assert.equal(nomeDoArquivo(novaFicha({ nome: 'Kaito Ōtsuki da Névoa!' })), 'ficha-kaito-otsuki-da-nevoa.json');
  assert.equal(nomeDoArquivo(novaFicha({ nome: '' })), 'ficha-sem-nome.json');
  assert.equal(nomeDoArquivo(novaFicha({ nome: '   ' })), 'ficha-sem-nome.json');
});

test('duplicarFicha copia tudo com id novo e sufixo no nome', () => {
  const a = novaFicha({ nome: 'Rin' });
  a.tecnicas.push({ id: 't_1', nome: 'X' });
  const b = duplicarFicha(a);
  assert.notEqual(b.id, a.id);
  assert.equal(b.nome, 'Rin (cópia)');
  assert.deepEqual(b.tecnicas, a.tecnicas);
  b.tecnicas[0].nome = 'Y';
  assert.equal(a.tecnicas[0].nome, 'X');
});
```
(Mova o `import` para o topo, junto do outro import de `storage.js`.)

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test` → FAIL: `nomeDoArquivo` não exportado.

- [ ] **Step 3: Implementar em `js/core/storage.js`**

Acrescente `gerarId` ao import de `./schema.js` e, no fim do arquivo:
```js
export function nomeDoArquivo(ficha) {
  const slug = String(ficha.nome ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `ficha-${slug || 'sem-nome'}.json`;
}

export function duplicarFicha(ficha) {
  const copia = structuredClone(ficha);
  const agora = new Date().toISOString();
  copia.id = gerarId('f');
  copia.nome = `${ficha.nome} (cópia)`.trim();
  copia.criadoEm = agora;
  copia.atualizadoEm = agora;
  return copia;
}
```

- [ ] **Step 4: Ligar o cabeçalho em `js/app.js`**

Acrescente aos imports:
```js
import { criarRepositorio, criarStorageEmMemoria, exportarJSON, importarJSON, nomeDoArquivo, duplicarFicha } from './core/storage.js';
import { novaFicha } from './core/schema.js';
import { escapar } from './ui/html.js';
```

Logo abaixo de `const main = document.getElementById('conteudo');`, acrescente:
```js
const seletor = document.getElementById('seletor-ficha');
```

Acrescente antes de `montarAbas(...)` (e chame `atualizarSeletor();` como última linha deste bloco, antes de `montarAbas`):
```js
function rotuloFicha(f) {
  return f.nome?.trim() || 'Sem nome';
}

function atualizarSeletor() {
  seletor.innerHTML = repo.listar()
    .map((f) => `<option value="${escapar(f.id)}"${f.id === ficha.id ? ' selected' : ''}>${escapar(rotuloFicha(f))}</option>`)
    .join('');
}

function trocarPara(id) {
  if (temporizador) salvarAgora();
  const carregada = repo.carregar(id);
  if (!carregada) return;
  ficha = carregada;
  repo.definirAtiva(ficha.id);
  atualizarSeletor();
  renderizar();
}

seletor.addEventListener('change', () => trocarPara(seletor.value));

document.getElementById('btn-nova-ficha').addEventListener('click', () => {
  if (temporizador) salvarAgora();
  const nova = repo.salvar(novaFicha());
  trocarPara(nova.id);
  document.getElementById('nome')?.focus();
});

document.getElementById('btn-duplicar-ficha').addEventListener('click', () => {
  salvarAgora();
  const copia = repo.salvar(duplicarFicha(ficha));
  trocarPara(copia.id);
});

document.getElementById('btn-excluir-ficha').addEventListener('click', async () => {
  const ok = await confirmar(`Excluir a ficha "${rotuloFicha(ficha)}"? Isso não pode ser desfeito.`,
    { titulo: 'Excluir ficha', rotuloOk: 'Excluir', perigo: true });
  if (!ok) return;
  clearTimeout(temporizador); temporizador = null;
  repo.excluir(ficha.id);
  ficha = repo.garantirUmaFicha();
  atualizarSeletor();
  renderizar();
});

document.getElementById('btn-exportar').addEventListener('click', () => {
  salvarAgora();
  const blob = new Blob([exportarJSON(ficha)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: nomeDoArquivo(ficha) });
  document.body.append(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
});

const inputImportar = document.getElementById('input-importar');
document.getElementById('btn-importar').addEventListener('click', () => { inputImportar.value = ''; inputImportar.click(); });
inputImportar.addEventListener('change', async () => {
  const arquivo = inputImportar.files?.[0];
  if (!arquivo) return;
  try {
    const importada = importarJSON(await arquivo.text());
    if (repo.carregar(importada.id)) importada.id = novaFicha().id;
    repo.salvar(importada);
    trocarPara(importada.id);
    await avisar('Ficha importada', `"${rotuloFicha(importada)}" foi adicionada e está ativa.`);
  } catch (erro) {
    await avisar('Não foi possível importar', erro.message);
  }
});

atualizarSeletor();
```

Em `aoMudarCampo`, atualize o seletor quando o nome mudar:
```js
function aoMudarCampo(caminho) {
  salvar();
  if (caminho === 'nome') atualizarSeletor();
}
```

- [ ] **Step 5: Rodar os testes e verificar no navegador**

Run: `npm test` → `ℹ fail 0`.
Manual:
1. "Nova" cria ficha "Sem nome" selecionada; digitar o nome atualiza o seletor ao vivo.
2. Trocar no seletor alterna fichas sem perder alterações da anterior.
3. "Duplicar" cria "<nome> (cópia)" com as mesmas técnicas.
4. "Exportar" baixa `ficha-<slug>.json`; abrir o arquivo mostra JSON indentado.
5. "Importar" o arquivo baixado: cria uma nova ficha (id diferente) e a ativa.
6. Importar um `.txt` qualquer: diálogo "Não foi possível importar — O arquivo não é um JSON válido."
7. Importar `{"versao":9,"nome":"x","atributos":{}}`: diálogo com "versão 9 não suportada".
8. Excluir todas as fichas: uma nova vazia aparece automaticamente.

- [ ] **Step 6: Commit**

```bash
git add js/core/storage.js js/app.js tests/core/storage.test.js
git commit -m "feat: gerenciamento de fichas com seletor, duplicar, excluir, exportar e importar

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 17: Impressão, responsivo, verificação final e publicação

**Files:**
- Modify: `css/print.css`, `js/app.js`, `README.md`

**Interfaces:**
- `app.js` passa a reagir a `beforeprint` (renderiza todas as seções, menos Referência, em sequência) e `afterprint` (volta à aba ativa).

- [ ] **Step 1: Escrever `css/print.css`**

```css
@page { margin: 12mm; }
body { background: #fff; color: #000; font-size: 11pt; }
.cabecalho__fichas, .abas, .aviso, button, .ajuda, dialog { display: none !important; }
.cabecalho { border: none; padding: 0 0 8pt; background: none; }
.conteudo { max-width: none; padding: 0; }
.impressao__titulo { font-size: 14pt; margin: 14pt 0 6pt; border-bottom: 2px solid #000; }
.secao-raiz { break-inside: avoid; }
.cartao { border: 1px solid #999; box-shadow: none; background: none; break-inside: avoid; }
input, select, textarea { border: none; border-bottom: 1px solid #999; background: none; border-radius: 0; padding: 2pt 0; }
textarea { min-height: 0; }
.barra { border: 1px solid #000; }
.barra__preenchido { background: #000 !important; }
.estado:not(:has(input:checked)) { display: none; }
.estado input { display: none; }
.grade--2 { grid-template-columns: 1fr 1fr; }
```

- [ ] **Step 2: Acrescentar impressão em `js/app.js`**

```js
function renderizarTudo() {
  const raizes = SECOES.filter((s) => s.id !== 'referencia').map((secao) => {
    const raiz = document.createElement('div');
    raiz.className = 'secao-raiz';
    raiz.innerHTML = `<h2 class="impressao__titulo">${secao.titulo}</h2>${secao.render(ficha, dados)}`;
    hidratar(raiz, ficha);
    return raiz;
  });
  main.replaceChildren(...raizes);
}

window.addEventListener('beforeprint', renderizarTudo);
window.addEventListener('afterprint', renderizar);
```

- [ ] **Step 3: Verificação manual completa**

Run: `npm test` → `ℹ fail 0`, e `npm start`.

Lista de checagem (marque cada item):
1. Ctrl+P: pré-visualização mostra Ficha, Perfil, Inventário, Progresso, Técnicas e Diário em sequência, sem botões nem abas; só os estados marcados aparecem. Cancelar volta à aba que estava.
2. DevTools em largura 360 px: nenhuma rolagem horizontal na Ficha, Perfil, Inventário e Técnicas; abas rolam horizontalmente; controles de recurso cabem na linha.
3. Alternar `prefers-color-scheme` para claro (DevTools → Rendering): contraste legível, laranja de destaque mantido.
4. Console sem erros em todas as abas.
5. Fluxo completo do zero: limpar `localStorage`, recarregar, criar personagem "Iniciado em Armas", aplicar classe, clã Hai (Suna), adicionar técnica do clã (arma "Abanador" aparece em Técnicas), marcar Futon, exportar, limpar `localStorage`, importar: tudo volta.

- [ ] **Step 4: Atualizar o `README.md`**

Acrescente, depois de "Onde ficam os dados":
```markdown
## Estrutura

- `js/core/` — regras e persistência (sem DOM, testadas).
- `js/data/` — classes, clãs, vilas, estados e materiais transcritos dos `.txt`.
- `js/ui/` — seções da ficha (`secoes/`), ligação de campos (`bind.js`), abas e diálogo.
- `tests/` — `node --test`.

## Regras automatizadas

- Rolagem: 1d20 ≤ atributo é sucesso. Estados com "+3 na rolagem" somam ao dado.
  Preservado rola 2d20 e fica com o menor; Exposto fica com o maior; os dois juntos se anulam.
- "Aplicar base da classe" e "Aplicar bônus do clã" são botões explícitos e pedem confirmação.
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: impressão da ficha completa, ajustes responsivos e documentação

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

- [ ] **Step 6: Publicar no GitHub Pages**

```bash
gh repo create rpg-naruto --public --source=. --remote=origin --push
gh api -X POST repos/{owner}/rpg-naruto/pages -f 'source[branch]=main' -f 'source[path]=/' 
```
Se o segundo comando falhar por permissão, ative manualmente em *Settings → Pages → Deploy from a branch → main / (root)*. Aguarde ~1 min e abra `https://<usuario>.github.io/rpg-naruto/`. Repita a checagem 5 do Step 3 no site publicado.

---

## Lista de checagem final (antes de considerar pronto)

- [ ] `npm test` passa com 0 falhas.
- [ ] Todas as 7 abas renderizam sem erro no console.
- [ ] Recarregar a página mantém tudo (nome, atributos, técnicas, mochilas, aba ativa).
- [ ] Exportar → importar em outro navegador/perfil reproduz a ficha.
- [ ] Impressão mostra a ficha inteira legível em preto e branco.
- [ ] Site publicado no GitHub Pages carrega CSS e JS (nenhum 404 na aba Network).
