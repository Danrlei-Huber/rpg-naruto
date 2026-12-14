# Ficha Digital — RPG de Naruto

Ficha de personagem para o RPG *Naruto: Years of the Ashes*. As regras, os estados e as vilas vêm de
`SISTEMA_NARUTO_YEARS_OF_THE_ASHES_ABNT.docx` (1ª edição aprimorada), e os materiais e armas básicas de
`Estados e rebalanceamento de materiais.xlsx`. A ficha, as classes e os clãs vêm de `ficha-naruto-rpg.txt`,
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
- `js/data/` — classes, clãs, vilas, estados e materiais transcritos do `.docx`, do `.xlsx` e dos `.txt`.
- `js/ui/` — seções da ficha (`secoes/`), ligação de campos (`bind.js`), abas e diálogo.
- `tests/` — `node --test`.

## Regras automatizadas

- Rolagem: 1d20 ≤ atributo é sucesso. Estados com "+3 na rolagem" somam ao dado.
  Confiante rola 2d20 e fica com o menor (vantagem); Cegueira fica com o maior (desvantagem); os dois juntos se anulam.
  Estratégia Forte + Fortalecido + Preservado já contam como Confiante. Preservado/Exposto mudam o dano (−50%/+50%), não o dado.
- "Aplicar base da classe" e "Aplicar bônus do clã" são botões explícitos e pedem confirmação.
