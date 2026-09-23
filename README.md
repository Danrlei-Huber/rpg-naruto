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
