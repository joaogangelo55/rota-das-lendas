# Decisões Técnicas — POC v0.1

**Data:** 04/09/2026

## DT-01 — React mantido na prova de conceito

**Problema:** o texto atual do TCC declara desenvolvimento baseado em React, Leaflet.js e OpenStreetMap.

**Decisão:** manter React na POC para evitar divergência entre metodologia escrita e implementação.

**Justificativa:** React já faz parte da arquitetura declarada no TCC. Nesta etapa ele é usado de forma mínima: estado da interface, filtros e ciclo de vida do mapa. A integração cartográfica é feita diretamente com Leaflet, sem adicionar React-Leaflet.

**Resultado esperado:** coerência entre texto, código e defesa, com dependências reduzidas.

## DT-02 — Leaflet 1.9.4

**Decisão:** usar a versão estável 1.9.4.

**Justificativa:** o site oficial ainda identifica 1.9.4 como versão estável, enquanto a linha 2.0 aparece como pré-lançamento. Para um TCC em fase de conclusão, estabilidade é mais importante que adotar uma versão experimental.

## DT-03 — GeoJSON como base cartográfica

**Decisão:** manter os registros cartográficos em `public/data/registros.geojson`.

**Justificativa:** GeoJSON separa os dados culturais do código e permite representar propriedades documentais junto às geometrias. O formato é padronizado pela RFC 7946 e é suportado diretamente pelo Leaflet.

**Regra crítica:** coordenadas de pontos são armazenadas como `[longitude, latitude]`.

## DT-04 — OpenStreetMap como mapa-base

**Decisão:** usar os tiles padrão do OpenStreetMap somente para visualização interativa normal.

**Justificativa:** atende ao escopo acadêmico sem API paga. A aplicação mantém a atribuição visível e não implementa download em massa ou uso offline dos tiles.

## DT-05 — Sem backend nesta etapa

**Decisão:** aplicação estática, sem autenticação, banco relacional ou API própria.

**Justificativa:** nenhuma dessas camadas é necessária para comprovar os requisitos centrais do MVP. A base cultural é versionável como arquivo e pode ser publicada junto da aplicação.

## DT-06 — Registros pendentes não são descartados

**Decisão:** um registro pode permanecer no GeoJSON com `statusPublicacao: "pendente"`; se não houver localização segura, sua `geometry` pode ser `null`.

**Justificativa:** preserva o inventário documental sem transformar incerteza em marcador cartográfico. O código renderiza somente registros `apto` com geometria `Point` válida.
