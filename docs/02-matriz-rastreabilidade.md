# Matriz de Rastreabilidade — POC v0.1

| Requisito | Implementação | Evidência automática/manual | Estado |
|---|---|---|---|
| RF01 — mapa interativo de Aracati | `src/components/MapView.jsx` | build + teste visual de pan/zoom | 🟡 Parcial |
| RF02 — representar registros aptos | `App.jsx` + `registros.geojson` | `npm run test:data` + conferência ID → mapa | 🟡 Parcial |
| RF03 — diferenciar categorias | ícones `P` e `L` + estilos | inspeção visual por categoria | 🟡 Parcial; falta lenda apta |
| RF04 — consultar informações | popup em `MapView.jsx` | abrir PH-001 e conferir campos | 🟢 Implementado na POC |
| RF05 — filtrar categorias | botões em `App.jsx` | selecionar Todos/Patrimônios/Lendas | 🟢 Implementado na POC |
| RF06 — exibir fonte | popup em `MapView.jsx` | conferir fonte de PH-001 | 🟢 Implementado na POC |
| RNF01 — responsividade | `src/styles.css` | testar 360, 768 e 1366 px | 🟡 Parcial; teste manual pendente |
| RNF02 — legibilidade | estilos e hierarquia tipográfica | checklist visual | 🟡 Parcial |
| RNF03 — compatibilidade | React/Vite/Leaflet | Chrome, Firefox e Edge | 🔴 Pendente |
| RNF04 — rastreabilidade | `id` preservado no GeoJSON e popup | `npm run test:data` + tabela ID → interface | 🟢 Base criada |
| RNF05 — acessibilidade básica | skip link, foco visível, aria-label, ícone com letra + cor | navegação por teclado | 🟡 Parcial |
| RNF06 — consistência dos dados | `scripts/validar-dados.mjs` | testes T01–T06 | 🟢 Automatizado |

## Cadeia de evidência usada na POC

`PH-001 no caderno → PH-001 no GeoJSON → PH-001 carregado pela aplicação → PH-001 exibido no mapa → fonte exibida no popup`

Essa cadeia deverá ser repetida para cada registro publicado quando a base v1.0 estiver completa.
