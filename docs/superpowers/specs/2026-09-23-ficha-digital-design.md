# Ficha Digital do RPG de Naruto — Design

Data: 2026-09-23

## 1. Objetivo

Um site estático (HTML, CSS e JavaScript puros, sem etapa de build e sem backend)
que funciona como ficha de personagem para o RPG de Naruto descrito nos arquivos
`ficha-naruto-rpg.txt`, `sistema-rpg.txt`, `classes.txt` e `clas.txt` deste repo.
O site deve ser publicável no GitHub Pages sem nenhuma configuração além de
"Deploy from a branch".

## 2. Premissas assumidas (a confirmar com o dono do repo)

| # | Premissa | Alternativa se estiver errada |
|---|----------|-------------------------------|
| P1 | Os dados ficam só no navegador (localStorage) e o jogador leva a ficha entre dispositivos exportando/importando um arquivo JSON. | Compartilhar pela URL (estado comprimido no `#hash`) pode entrar depois sem mudar o modelo. |
| P2 | Um navegador pode guardar várias fichas (lista com seletor). | Se for uma ficha só, o seletor some e o resto não muda. |
| P3 | Interface em português do Brasil, com os termos exatos dos arquivos do repo. | — |
| P4 | Existe um rolador de d20 embutido que aplica a regra "sucesso se dado ≤ atributo" e os modificadores dos estados. | Pode ser removido; nenhuma outra parte depende dele. |
| P5 | Nenhuma dependência externa em tempo de execução (sem CDN, sem framework). Testes automatizados rodam com `node --test` (só em desenvolvimento). | — |
| P6 | O site fica na raiz do repo (`index.html`), e os `.txt` originais continuam onde estão. | Pode mover para `docs/` e mudar a origem no GitHub Pages. |
| P7 | Nos estados negativos, "+3 na rolagem" soma 3 ao resultado do dado (dificulta, pois o alvo é rolar baixo). No estado Fortalecido, "+3 na habilidade" o jogador aplica manualmente no atributo. | Trocar o sinal em `rules.js`, num único lugar. |

## 3. Fora de escopo

Mesa virtual, chat, sincronização entre jogadores, login, editor de regras,
cálculo automático de dano em combate (o mestre decide), sistema de subida de nível.

## 4. Arquitetura

Aplicação de página única. Um objeto `ficha` em memória é a fonte de verdade;
a interface lê e escreve nele por meio de atributos `data-bind="caminho.no.objeto"`,
e cada alteração dispara salvamento automático no localStorage.

```
index.html                 casca da página: cabeçalho, seletor de ficha, abas, <main>
.nojekyll                  impede o Jekyll do GitHub Pages de processar a pasta
package.json               apenas "type": "module" e o script "test" (zero dependências)
css/
  base.css                 tokens de cor/tipografia, reset, layout, tema escuro
  components.css           abas, cartões, campos, botões, barras de recurso, diálogo
  print.css                versão para impressão em uma ou duas folhas
js/
  app.js                   inicializa: repositório → ficha ativa → render → eventos
  core/                    lógica pura, sem DOM, 100% testável em Node
    schema.js              novaFicha(), SCHEMA_VERSAO, migrar(), validar()
    storage.js             criarRepositorio(storage), exportarJSON(), importarJSON()
    dice.js                rolarDado(), rolarTeste()
    rules.js               aplicarClasse(), aplicarBonusDoCla(), adicionarTecnicasDoCla(),
                           modificadorDeEstado(), vantagemDeEstado()
  data/                    dados de referência transcritos dos .txt
    classes.js  vilas.js  clas.js  estados.js  elementos.js  ranks.js  materiais.js
  ui/
    bind.js                obterCaminho(), definirCaminho(), hidratar(), ligarEntradas()
    tabs.js                troca de abas com a aba ativa lembrada no localStorage
    dialogo.js             diálogo modal genérico (resultado de rolagem, confirmação)
    secoes/                cada seção exporta render(ficha, dados) e montar(root, ctx)
      ficha.js             classe, nível, atributos, recursos, ataque básico, estados, rolagem
      perfil.js            dados do personagem, vila, clã e painel do clã
      inventario.js        ryous e as três mochilas com número fixo de espaços
      progresso.js         missões por rank, elementos, invocações, bijuu, habilidades extras
      tecnicas.js          lista de ninjutsus/taijutsus/genjutsus/armas (criar, editar, excluir)
      diario.js            diário e anotações
      referencia.js        regras rápidas, estados, materiais, clãs por vila (só leitura)
tests/
  core/*.test.js  data/*.test.js  ui/bind.test.js
```

Fronteiras: `core/` e `data/` nunca importam nada de `ui/` nem tocam no DOM.
`ui/secoes/*` só conhece `ficha`, `dados` e um contexto `ctx` com
`{ salvar(), rerender(), abrirDialogo() }`.

## 5. Modelo de dados (schema versão 1)

```js
{
  versao: 1,
  id: "f_k3x9…",                 // gerado ao criar
  criadoEm: "2026-09-23T…", atualizadoEm: "…",
  nome: "", nivel: 1, classe: "",  // classe = id em data/classes.js ou ""
  perfil: { kekkeiGenkai: "", altura: "", idade: "", dataNascimento: "", cla: "",
            cargo: "", vilaOrigem: "", vilaAtual: "", moradia: "", salario: "", historia: "" },
  atributos: { ninjutsu: 1, taijutsu: 1, genjutsu: 1, selamentos: 1,
               destreza: 1, percepcao: 1, vigor: 1 },          // 0..20
  recursos: { vida: { atual: 5, max: 5 }, chakra: { atual: 1, max: 1 },
              estamina: { atual: 1, max: 1 } },
  ataqueBasico: 1,
  estados: [],                     // ids de data/estados.js; vários ao mesmo tempo
  elementos: { suiton: false, doton: false, katon: false, futon: false,
               raiton: false, senjutsu: false },
  invocacoes: "", bijuu: "", habilidadesExtras: "",
  missoes: { S: 0, A: 0, B: 0, C: 0, D: 0 },
  inventario: { ryous: 0, costas: ["", ×8], cintura: ["", ×4], pernas: ["", ×2] },
  tecnicas: [ { id, tipo: "ninjutsu"|"taijutsu"|"genjutsu"|"arma", nome, custo, dano,
                nivel, rank, exigencias, aoUsar } ],
  diario: ""
}
```

A ficha original tem um campo `ESTADO` único; o modelo usa lista porque as regras
combinam estados (por exemplo Sangrando + Exposto). `migrar()` recebe qualquer
objeto com `versao` menor e devolve um objeto na versão atual; hoje só existe a
versão 1, mas a função já existe para que importações antigas não quebrem.

## 6. Dados de referência

Transcritos dos `.txt` para módulos ES:

- **classes.js**: 7 classes iniciais com `atributos`, `recursos` e `ataqueBasico` base.
- **vilas.js**: 8 vilas com `id`, `nome`, `apelido`, `pais`, `descricao`.
- **clas.js**: 49 clãs com `id`, `nome`, `vila`, `descricao`, `bonus` opcional
  (`{ atributos: {…}, recursos: { chakra, vida, estamina } }` só para bônus
  passivos incondicionais) e `tecnicas` opcional (técnicas iniciais no mesmo formato
  do modelo). Mais uma opção "Família menor / outro" para clã livre.
- **estados.js**: 14 estados com `id`, `nome`, `descricao`, `penalidade`
  opcional (`{ atributos: [...], valor: 3 }`) e `dado` opcional
  (`"vantagem"` para Preservado, `"desvantagem"` para Exposto).
- **elementos.js**, **ranks.js** (`D, C, B, A, S`), **materiais.js** (por rank).

Um teste de integridade garante que toda `cla.vila` existe em `vilas.js`, que os
ids são únicos e que as contagens batem (7, 8, 49, 14).

## 7. Regras automatizadas

- **Escolher classe**: preenche atributos, recursos (atual = max) e ataque básico com
  a base da classe, após confirmação.
- **Aplicar bônus do clã**: soma `bonus.atributos` (limite 20) e `bonus.recursos`
  ao `max` e ao `atual`. Botão explícito, nunca automático, para não aplicar duas vezes.
- **Adicionar técnicas do clã**: acrescenta cópias das técnicas iniciais à lista.
- **Rolagem**: `rolarTeste({ atributo, valorAtributo, estados })` rola 1d20
  (2d20 com vantagem/desvantagem; Preservado + Exposto se anulam), soma
  `modificadorDeEstado` (+3 por estado que penaliza aquele atributo), e devolve
  `sucesso = resultado ≤ valorAtributo`. Botão de dado ao lado de cada atributo.
- **Recursos**: botões − / + no atual, limitado a `0..max`; barra visual.
- **Mochilas**: número fixo de espaços (8, 4, 2); não há como adicionar mais.

## 8. Persistência

- Chaves: `naruto-rpg:fichas` (objeto `{ [id]: ficha }`) e `naruto-rpg:ativa` (id).
- Salvamento automático com atraso de 300 ms após qualquer alteração.
- Exportar: baixa `ficha-<nome>.json` (a própria ficha, indentada).
- Importar: lê o arquivo, valida (`versao` numérica, `nome` string, `atributos`
  objeto), migra se preciso, gera novo `id` se já existir um igual, e adiciona à lista.
  JSON inválido mostra mensagem e não altera nada.
- Se `localStorage` lançar (modo privado, cota), a aplicação avisa uma vez e continua
  em memória.

## 9. Interface

Cabeçalho com seletor de ficha (nova, duplicar, excluir com confirmação, exportar,
importar) e abas: **Ficha · Perfil · Inventário · Progresso · Técnicas · Diário ·
Referência**. Layout em cartões; a partir de 900 px a aba Ficha mostra atributos e
recursos lado a lado. Tema escuro por padrão com laranja como cor de destaque, e
tema claro automático por `prefers-color-scheme`. Fonte do sistema. Impressão
oculta cabeçalho e abas e mostra todas as seções em sequência.

## 10. Tratamento de erros

| Situação | Comportamento |
|----------|---------------|
| localStorage indisponível | aviso único no topo; segue em memória |
| JSON importado inválido | diálogo com o motivo; nada muda |
| Ficha com `versao` futura | recusa importar com mensagem clara |
| Campo numérico com texto | `bind.js` converte com `Number()`; `NaN` vira 0 |
| Atributo fora de 0..20 | `bind.js` aplica `min`/`max` do input |
| Excluir última ficha | cria uma ficha vazia nova automaticamente |

## 11. Testes

- `node --test` cobre `core/`, `data/` e `ui/bind.js` (as funções de caminho são puras).
- A interface é verificada por uma lista de checagem manual no final do plano
  (criar ficha, escolher classe, rolar, exportar/importar, imprimir, celular).
- Sem framework de teste nem dependências.

## 12. Publicação

Repositório no GitHub, branch `main`, Pages com origem "Deploy from a branch" →
`main` / `/ (root)`. Todos os caminhos são relativos (`./css/base.css`), então o
site funciona tanto em `usuario.github.io/rpg-naruto/` quanto num domínio próprio.
Para testar localmente: `python3 -m http.server 8080` na raiz (módulos ES não
carregam via `file://`).
