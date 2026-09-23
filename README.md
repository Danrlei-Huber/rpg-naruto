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

## Estrutura

- `js/core/` — regras e persistência (sem DOM, testadas).
- `js/data/` — classes, clãs, vilas, estados e materiais transcritos dos `.txt`.
- `js/ui/` — seções da ficha (`secoes/`), ligação de campos (`bind.js`), abas e diálogo.
- `tests/` — `node --test`.

## Regras automatizadas

- Rolagem: 1d20 ≤ atributo é sucesso. Estados com "+3 na rolagem" somam ao dado.
  Preservado rola 2d20 e fica com o menor; Exposto fica com o maior; os dois juntos se anulam.
- "Aplicar base da classe" e "Aplicar bônus do clã" são botões explícitos e pedem confirmação.
