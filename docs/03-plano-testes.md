# Plano de Testes — v0.4.0

## Testes automáticos da base (T01–T12)

Implementados em `scripts/validar-dados.mjs`. Executar:

```bash
npm run test:data
```

| ID | Verificação | Critério de sucesso |
|---|---|---|
| T01 | contagem do JSON canônico | 16 patrimônios + 4 não-MVP + 26 lendas |
| T02 | IDs JSON | únicos e preenchidos |
| T03 | estrutura GeoJSON | `FeatureCollection` com 42 Features |
| T04 | categorias | apenas `patrimonio` e `lenda` |
| T05 | contagem GeoJSON | 16 patrimônios + 26 lendas |
| T06 | georreferenciamento patrimonial | 16/16 patrimônios com `Point` válido |
| T07 | geometrias das lendas | `Point` válido ou `geometry: null` |
| T08 | estados finais | `validado_incluir` ou `validado_nao_mvp` |
| T09 | fontes | todos os códigos existem no catálogo S01–S32 |
| T10 | rastreabilidade JSON ↔ GeoJSON | mesmos 42 IDs de produção |
| T11 | checkpoint patrimonial | 16 patrimônios mapeáveis |
| T12 | correção PH-006 | Cruz das Almas = `-4.570617, -37.774423` no JSON e GeoJSON |

## Testes automáticos de identidade cultural (T13–T19)

Implementados em `scripts/validar-identidade.mjs`. Executar:

```bash
npm run test:identity
```

Os testes leem `src/data/dados.json` (base canônica) e `public/data/dados.geojson` (base usada pelo mapa).

| ID | Verificação | Critério de sucesso |
|---|---|---|
| T13 | estrutura das narrativas | toda lenda do JSON possui o campo `narrativa` (texto não vazio ou `null`) e um objeto `imagem` com os campos `src`, `alt`, `credito`, `fonte` e `licenca` (string ou `null`); se `imagem.src` estiver preenchido, `alt` e `credito` também devem estar |
| T14 | estrutura dos textos históricos | todo patrimônio do JSON possui o campo `texto_historico` (texto não vazio ou `null`) e um objeto `imagem` com as mesmas regras do T13 |
| T15 | sincronização JSON ↔ GeoJSON | para os 42 registros, cada ID existe no GeoJSON; `narrativa` (lendas) e `texto_historico` (patrimônios) são idênticos nos dois arquivos; o objeto `imagem` é idêntico nos dois arquivos e também é estruturalmente válido no GeoJSON |
| T16 | narrativas preenchidas | 26/26 lendas com `narrativa` em texto não vazio |
| T17 | textos históricos preenchidos | 16/16 patrimônios com `texto_historico` em texto não vazio |
| T18 | imagens locais | toda `imagem.src` que não seja URL `http://`/`https://` deve começar com `/`, permanecer dentro de `public/` e apontar para um arquivo existente |
| T19 | fonte principal rastreável | todo registro possui `fonte_principal` preenchida, o código existe no catálogo de fontes, e a fonte tem `referencia` textual e `url` com protocolo `http` ou `https` |

## Verificação completa

```bash
npm run check
```

Executa, nesta ordem:

1. `npm run test:data` (T01–T12);
2. `npm run test:identity` (T13–T19);
3. `npm run build` (compilação de produção com Vite).

As etapas são encadeadas com `&&`: se uma etapa falhar, o comando para nela e as seguintes não são executadas. Dentro de cada script, todos os testes são avaliados e as falhas são listadas antes de o script encerrar com código de saída 1.

Critério de sucesso: as três etapas concluídas e código de saída 0.

## O que os testes não verificam

Os testes automáticos validam estrutura, consistência e rastreabilidade dos dados. Eles **não** verificam:

- **interface**: renderização do mapa, marcadores, fichas, filtros, responsividade e comportamento no navegador;
- **exatidão histórica**: se o conteúdo das narrativas, dos textos históricos e das fontes está correto;
- **exatidão das coordenadas**: se os pontos correspondem à localização real; a única exceção é PH-006 — Cruz das Almas, cuja coordenada corrigida é conferida no T12;
- **compreensão dos níveis T1–T3 pelos usuários**: avaliada apenas na avaliação com usuários, não pelos testes automáticos.

## Testes manuais (registro do incremento v0.3)

Roteiro definido para o incremento v0.3. As contagens de marcadores de lendas (TS03 e TS05) refletem aquela etapa, quando apenas `LD-010` tinha `Point` publicável, e não foram atualizadas para a v0.4.0.

| ID | Ação | Resultado esperado |
|---|---|---|
| TS01 | abrir a aplicação | mapa e interface aparecem |
| TS02 | observar resumo | Base = 42; Patrimônios = 16; Lendas = 26 |
| TS03 | filtro Todos | 17 marcadores visíveis nesta rodada |
| TS04 | filtro Patrimônios | exatamente 16 marcadores |
| TS05 | filtro Lendas | exatamente 1 marcador (`LD-010`) |
| TS06 | abrir PH-001 | popup mostra ID, título, categoria, descrição, localização e fonte |
| TS07 | abrir LD-010 | popup apresenta narrativa como lenda e sua fonte |
| TS08 | comparar lendas sem Point | não aparecem como marcador artificial |
| TS09 | largura 360 px | sem rolagem horizontal impeditiva |
| TS10 | largura 768 px | interface e mapa legíveis |
| TS11 | largura 1366 px | layout sem sobreposição |
| TS12 | console | nenhuma falha HTTP para `/data/dados.geojson` |
| TS13 | abrir ficha de patrimônio | popup refinado exibe categoria, ID, descrição, localização e fonte |
| TS14 | clicar em Como chegar | Google Maps abre com a coordenada do marcador como destino |
| TS15 | abrir PH-006 | Cruz das Almas aparece na posição corrigida `-4.570617, -37.774423` |

## Evidências

Guardadas em `docs/evidencias/`. Na v0.4.0:

- `docs/evidencias/v0.4.0/2026-09-27-baseline-v0.4.0.txt`: registro de linha de base;
- `docs/evidencias/v0.4.0/2026-12-09-check-v0.4.0.txt`: saída completa de `npm run check` no commit `8bd4017` (tag `v0.4.0`), com data, versões de Node e npm e sistema operacional.

Evidências previstas no roteiro do incremento v0.3:

1. saída de `npm run check`;
2. captura do mapa com filtro **Patrimônios** mostrando os 16 pontos;
3. captura do popup de um patrimônio;
4. captura do filtro **Lendas** com `LD-010`;
5. capturas 360 / 768 / 1366 px;
6. captura da ficha refinada com botão **Como chegar**;
7. evidência da correção de PH-006;
8. hash do commit após o teste.
