# Auditoria Territorial das Lendas — v0.4.0

**Projeto:** Rota das Lendas  
**Versão de trabalho:** v0.4.0  
**Escopo territorial do desenvolvimento:** Aracati-CE  
**Base canônica de conteúdo:** `src/data/dados.json`  
**Base cartográfica:** `public/data/dados.geojson`

## 1. Objetivo desta auditoria

Revisar individualmente as narrativas do corpus quanto à possibilidade e à forma de representação cartográfica, garantindo que cada representação espacial seja compatível com o grau de precisão sustentado pelas fontes consultadas.

A auditoria não tem como objetivo atribuir coordenadas a toda narrativa a qualquer custo. O objetivo é evitar falsa precisão cartográfica e tornar explícita, para o usuário e para a documentação do TCC, a diferença entre localização específica, referência territorial e associação geográfica ampla.

## 2. Delimitação do corpus para a v0.4.0

O Caderno Técnico registra 26 narrativas (`LD-001` a `LD-026`). Entretanto, a v0.4.0 adota como escopo de desenvolvimento apenas as narrativas pertencentes ao recorte territorial de Aracati-CE.

- **25 narrativas** permanecem no escopo de desenvolvimento e serão auditadas para representação cartográfica.
- **LD-018 — Assombração** permanece catalogada na base documental, mas com `status_publicacao: validado_nao_mvp`, pois sua referência territorial é Fortim e, portanto, está fora do recorte adotado para o desenvolvimento desta versão.
- A exclusão de `LD-018` do mapa não significa remoção do corpus documental. O registro continua preservado para rastreabilidade.

**Meta cartográfica da v0.4.0:** disponibilizar no sistema as **25 narrativas pertencentes ao recorte de Aracati**, utilizando a forma de representação espacial compatível com a evidência disponível.

## 3. Princípio de representação

O marcador ou outra representação cartográfica de uma lenda não deve ser interpretado como comprovação da ocorrência de acontecimentos sobrenaturais nem como localização exata de todos os fatos narrados.

A geometria representa a **referência territorial documentalmente associada à narrativa**.

## 4. Critérios G1–G5

### G1 — Associação documental

Deve existir fonte que relacione explicitamente a narrativa a algum território ou lugar identificável, como edifício, igreja, praça, cemitério, rua, bairro, praia, rio, localidade ou município.

Uma coordenada encontrada em mapa, isoladamente, não comprova a associação da narrativa ao local.

### G2 — Referência territorial identificável

A referência espacial mencionada deve poder ser identificada de forma suficientemente inequívoca para a representação pretendida.

A identificação pode ocorrer em diferentes escalas: imóvel, equipamento, rua, bairro, rio, praia, localidade ou município.

### G3 — Geometria verificável

A representação espacial adotada deve utilizar referência cartográfica verificável e compatível com o nível de precisão documental.

A fonte cartográfica serve para localizar a referência territorial. Ela não substitui a fonte histórica, cultural ou documental responsável pela associação da narrativa ao lugar.

### G4 — Representação não enganosa

A interface e os dados não devem indicar precisão superior àquela sustentada pelas fontes.

Não é permitido selecionar coordenadas arbitrárias apenas para que uma narrativa apareça isoladamente no mapa.

### G5 — Grau de precisão declarado

Toda narrativa publicada cartograficamente deve possuir nível de representação explicitamente declarado, permitindo ao sistema informar ao usuário o grau de precisão espacial da referência.

## 5. Níveis de representação T1–T3

### T1 — Localização específica

Aplicável quando a fonte associa a narrativa a um lugar específico e identificável, cuja posição cartográfica pode ser verificada.

Exemplos possíveis: igreja, prédio, praça, cemitério ou outro equipamento/local pontual.

**Semântica da interface:** `Localização específica` ou `Referência territorial específica`.

### T2 — Referência territorial

Aplicável quando a narrativa está associada a uma rua, rio, bairro, praia, localidade, conjunto de lugares ou outro território para o qual a fonte não determina um ponto exato do acontecimento narrado.

A implementação deve representar uma referência cartográfica compatível com esse território, sem apresentar o ponto escolhido como local exato do acontecimento.

**Semântica da interface:** `Referência territorial`.

### T3 — Associação geográfica ampla

Aplicável quando a documentação permite apenas vincular a narrativa de forma geral a Aracati, sem referência espacial mais precisa.

Essas narrativas não devem receber coordenadas artificiais distintas para simular lugares diferentes. A implementação poderá utilizar representação geral ou agregada, desde que a interface deixe explícita a ausência de localização específica.

**Semântica da interface:** `Referência geral — Aracati`.

## 6. Regra de decisão

Para cada narrativa no escopo:

1. identificar a fonte que sustenta a associação espacial;
2. registrar literalmente ou resumir com fidelidade qual referência territorial é sustentada;
3. determinar a escala espacial permitida pela fonte;
4. identificar a referência cartográfica correspondente;
5. classificar como T1, T2 ou T3;
6. definir a representação técnica somente após a classificação;
7. registrar a justificativa da decisão;
8. somente então alterar JSON, GeoJSON e interface.

Se houver conflito, ambiguidade ou insuficiência documental que impeça uma decisão segura, o registro permanece sem nova geometria até a pendência ser resolvida. Nenhuma coordenada será criada por inferência não documentada.

## 7. Separação obrigatória entre fontes

Para cada narrativa devem ser distinguidos, quando aplicável:

- **Fonte de associação cultural/territorial:** sustenta que a narrativa está relacionada ao lugar ou território.
- **Fonte cartográfica:** sustenta a posição ou geometria da referência territorial identificada.

A mesma fonte pode eventualmente ajudar em ambos os aspectos, mas as funções documentais devem permanecer conceitualmente distintas.

## 8. Matriz de auditoria

> **Importante:** os valores da coluna “Referência atualmente registrada” foram importados do `src/data/dados.json` da v0.3.0 apenas como ponto de partida. Eles **não equivalem à validação final da v0.4.0**.

| ID | Narrativa | Referência atualmente registrada | Estado no escopo | Fonte de associação | Fonte cartográfica | Nível T1/T2/T3 | Representação final | Decisão/justificativa | Auditoria |
|---|---|---|---|---|---|---|---|---|---|
| LD-001 | O Baile de Carnaval | Casa de Câmara; cadeia/quarto 7; cais/porto; rio Jaguaribe; carnaval | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-002 | O Clarinete da Orquestra | Rio Jaguaribe; conjunto do mestre Cazuza; música | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-003 | O Rosário do Mirinho | cemitério; jogo do bicho | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-004 | No Tempo dos Pontões | Jaguaribe; porto; hotel; Porto José Alves; Hotel Central/Rua Grande | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-005 | As Lavadeiras das Pedrinhas | Majorlândia; Igreja Matriz | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-006 | O Sobrado das Corujas | Beco da Viração; Travessa Cônego; sobrados | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-007 | A Morte da Escrava | Rua Cel. Alexanzito; Rua do Comércio; Rua Cel. Pompeu | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-008 | O Perfume do Sonho | Rio Jaguaribe; hidroavião; Casa de Câmara; Cemitério São Pedro | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-009 | O Cortejo | Cabaré da Albertiza; Cemitério São Pedro | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-010 | Mestre Romeiro | Matriz; sino; sons | INCLUIR | S02 — verificar | A verificar | A definir | A definir | Revisar `precisao_espacial: exata` | 🔴 |
| LD-011 | O Passeio da Moça Loura | ruas; Cemitério São Pedro; Igreja Matriz | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-012 | O Beco do Barão | Rua Grande; sobrado; beco; trilho | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-013 | O Rosto do Baú | sociabilidades na cidade | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-014 | A Botija da Cruz das Almas | praça/Cruz das Almas; Rio Jaguaribe | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-015 | A Moça do Castelo (Rigolleto) | “teatro do macabro” | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-016 | O Lobisomem da Várzea da Matriz | Canoa Quebrada; Aracati | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-017 | A Botija da Lagoa Nova | Lagoa Nova | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-018 | Assombração | Fortim | **FORA DO DESENVOLVIMENTO** | S02 | — | — | Não publicar na camada do MVP | Fora do recorte territorial de Aracati; preservar somente para catálogo/rastreabilidade | ⚪ |
| LD-019 | Sufraia | Maloca | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-020 | O Castigo da Oração | Várzea da Matriz | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-021 | O Galo Despertador | casa; tempo | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-022 | Velho Cabeleira | Várzea da Matriz | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-023 | O Garupeiro | CERNE; Centro; Rio Jaguaribe | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-024 | O Ofício | Centro da cidade | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-025 | Oração do Soldado 33 | Centro da cidade; Várzea Preta | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |
| LD-026 | O Choro do Bebê | Aracati | INCLUIR | S02 — verificar | A verificar | A definir | A definir | A verificar | 🔴 |

## 9. Critério de conclusão da Etapa 1

A Etapa 1 é considerada concluída quando:

- [x] o recorte territorial da v0.4.0 está explicitado;
- [x] LD-018 está formalmente registrada como fora do desenvolvimento, sem ser apagada do catálogo;
- [x] G1–G5 estão definidos;
- [x] T1–T3 estão definidos;
- [x] a diferença entre fonte de associação e fonte cartográfica está registrada;
- [x] a matriz contém os 26 registros do corpus e identifica os 25 que serão efetivamente auditados para desenvolvimento;
- [ ] nenhuma classificação T1/T2/T3 final foi atribuída sem auditoria individual.

## 10. Próxima etapa

**Etapa 2 — Auditoria individual das 25 narrativas do recorte.**

Ordem de execução:

`LD-001 → decisão completa → evidência → registrar na matriz → LD-002 → ... → LD-026`, pulando `LD-018` por estar fora do desenvolvimento.

A primeira narrativa a ser fechada será **LD-001 — O Baile de Carnaval**.
