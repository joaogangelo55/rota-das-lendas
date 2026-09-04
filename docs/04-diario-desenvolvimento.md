# Diário de Desenvolvimento

## 04/09/2026 — POC v0.1

### Objetivo do incremento

Comprovar tecnicamente a integração entre dados estruturados e mapa interativo, mantendo coerência com os requisitos e com a arquitetura declarada no TCC.

### Implementado

- estrutura React + Vite;
- Leaflet integrado diretamente a um componente React;
- OpenStreetMap como mapa-base;
- centro inicial de Aracati;
- GeoJSON separado do código da interface;
- regra de publicação por `statusPublicacao`;
- primeiro registro patrimonial real (`PH-001`);
- registro narrativo pendente (`LD-001`) mantido na base e bloqueado no mapa;
- popup com ID, título, categoria, descrição e fonte;
- filtros Todos / Patrimônios / Lendas;
- legenda com letra e cor, evitando diferenciação exclusivamente cromática;
- responsividade inicial;
- validação automática T01–T06;
- documentação de decisões e rastreabilidade.

### Decisões defensáveis

1. **React foi mantido** porque já consta na metodologia do TCC.
2. **Leaflet 1.9.4** foi escolhido por ser a versão estável, evitando pré-lançamento.
3. **Sem backend** porque a POC não precisa de persistência dinâmica, contas ou edição multiusuário.
4. **LD-001 não é exibido** porque o levantamento ainda classifica seu georreferenciamento como dependente de validação.
5. **PH-001 é usado como primeiro marcador** porque possui documentação verificada, C5 atendido e coordenadas registradas no caderno técnico.

### Limitações conhecidas

- a base ainda não contém todos os registros;
- apenas uma categoria possui registro apto, então a diferenciação visual entre categorias ainda não pode ser demonstrada completamente;
- testes de Chrome, Firefox e Edge ainda devem ser executados manualmente;
- testes responsivos com captura de evidência ainda devem ser realizados;
- o conteúdo definitivo de cada registro depende da auditoria final da Base Digital v1.0.

### Próximo incremento seguro

Converter os demais registros patrimoniais documentalmente verificados para o GeoJSON, executar a auditoria automática e produzir a tabela de conferência `ID → dado → marcador → fonte`.
