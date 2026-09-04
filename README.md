# Rota das Lendas — Prova de Conceito v0.1

Primeira implementação executável do TCC **Rota das Lendas**, destinada a provar a integração:

`base documental → GeoJSON → React → Leaflet → mapa interativo`

## Estado desta versão

- **Implementado:** estrutura React/Vite, mapa Leaflet, base OpenStreetMap, carregamento de GeoJSON, regra `statusPublicacao === "apto"`, marcador, popup com fonte, filtro por categoria, responsividade básica e validação automática dos dados.
- **Base usada na prova:** 1 patrimônio apto (`PH-001`) e 1 narrativa pendente (`LD-001`). O registro pendente permanece no arquivo, mas não aparece no mapa.
- **Ainda não é MVP completo:** faltam conversão/auditoria dos demais registros, testes manuais de navegador e dispositivo, refinamento visual e publicação.

## Tecnologias

- React 19.2.7
- Vite 8.2.2
- Leaflet 1.9.4
- OpenStreetMap
- GeoJSON (RFC 7946)

## Como executar

Requisitos: Node.js compatível com Vite 8.

```bash
npm install
npm run dev
```

Abra o endereço informado pelo Vite no navegador.

## Como validar antes de cada commit

```bash
npm run check
```

Esse comando executa:

1. `npm run test:data` — valida o GeoJSON e as regras de publicação;
2. `npm run build` — comprova que o projeto compila para produção.

## Resultado esperado

Ao abrir a aplicação:

1. o mapa deve iniciar em Aracati;
2. o marcador `PH-001` deve aparecer;
3. ao clicar no marcador, devem aparecer título, categoria, descrição e fonte;
4. `LD-001` deve permanecer fora do mapa por estar pendente;
5. o filtro **Lendas** deve resultar em zero registros visíveis nesta versão;
6. o filtro **Todos** deve restaurar o patrimônio visível.

## Estrutura

```text
rota-das-lendas-poc-v0.1/
├── public/
│   └── data/
│       └── registros.geojson
├── scripts/
│   └── validar-dados.mjs
├── src/
│   ├── components/
│   │   └── MapView.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── docs/
│   ├── 01-decisoes-tecnicas.md
│   ├── 02-matriz-rastreabilidade.md
│   ├── 03-plano-testes.md
│   ├── 04-diario-desenvolvimento.md
│   └── evidencias/
├── index.html
├── package.json
└── vite.config.js
```

## Regra de integridade central

Um registro só entra na camada pública quando:

- possui conteúdo suficiente;
- possui fonte identificada;
- possui localização validada;
- possui coordenadas válidas;
- `statusPublicacao` é `apto`.

Registros pendentes podem continuar na base, inclusive com `geometry: null`, mas não são renderizados.

## Rotina profissional sugerida

Após cada incremento:

```text
implementar → executar → validar dados → compilar → testar manualmente → registrar evidência → commit
```

Não alterar o formato dos dados durante a programação sem registrar a decisão no documento técnico.
