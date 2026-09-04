# Plano de Testes — POC v0.1

## Testes automáticos da base

| ID | Verificação | Critério de sucesso |
|---|---|---|
| T01 | JSON/GeoJSON válido | arquivo parseia e raiz é `FeatureCollection` |
| T02 | IDs únicos | nenhum ID duplicado ou ausente |
| T03 | Categorias controladas | somente `patrimonio` e `lenda` |
| T04 | Coordenadas | pontos aptos possuem `[longitude, latitude]` numericamente válidos |
| T05 | Publicação | registro `apto` possui geometria, localização validada e descrição |
| T06 | Rastreabilidade | título e fonte principal presentes |

Execução:

```bash
npm run test:data
```

## Teste de compilação

```bash
npm run build
```

Critério: build finalizado sem erro impeditivo.

## Testes manuais desta POC

| ID | Ação | Resultado esperado |
|---|---|---|
| TS01 | Abrir a aplicação | mapa aparece centralizado em Aracati |
| TS02 | Movimentar e aplicar zoom | interação funciona sem erro impeditivo |
| TS03 | Abrir PH-001 | popup mostra título, categoria, descrição e fonte |
| TS04 | Filtrar Patrimônios | PH-001 permanece visível |
| TS05 | Filtrar Lendas | nenhum marcador aparece, pois LD-001 está pendente |
| TS06 | Voltar para Todos | PH-001 volta a ser exibido |
| TS07 | Conferir base | LD-001 existe no arquivo, mas não é renderizado |
| TS08 | Largura 360 px | sem rolagem horizontal impeditiva e controles utilizáveis |
| TS09 | Largura 768 px | mapa e controles legíveis |
| TS10 | Largura 1366 px | layout sem sobreposição |

## Evidências a guardar

Para cada ciclo de versão, armazenar em `docs/evidencias/`:

1. saída de `npm run test:data`;
2. saída de `npm run build`;
3. captura da aplicação aberta;
4. captura do popup;
5. captura dos filtros;
6. capturas 360 / 768 / 1366 px;
7. hash do commit correspondente.
