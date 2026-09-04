import { useEffect, useMemo, useState } from 'react';
import MapView from './components/MapView.jsx';

const CATEGORIAS = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'patrimonio', rotulo: 'Patrimônios' },
  { valor: 'lenda', rotulo: 'Lendas' },
];

function registroPublicavel(feature) {
  const properties = feature?.properties;
  const geometry = feature?.geometry;

  return (
    feature?.type === 'Feature' &&
    properties?.statusPublicacao === 'apto' &&
    geometry?.type === 'Point' &&
    Array.isArray(geometry?.coordinates) &&
    geometry.coordinates.length >= 2
  );
}

export default function App() {
  const [base, setBase] = useState(null);
  const [erro, setErro] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('todos');

  useEffect(() => {
    const controller = new AbortController();

    async function carregarBase() {
      try {
        const resposta = await fetch('/data/registros.geojson', {
          signal: controller.signal,
        });

        if (!resposta.ok) {
          throw new Error(`Falha HTTP ${resposta.status} ao carregar o GeoJSON.`);
        }

        const dados = await resposta.json();

        if (dados?.type !== 'FeatureCollection' || !Array.isArray(dados.features)) {
          throw new Error('A base não possui a estrutura FeatureCollection esperada.');
        }

        setBase(dados);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
          setErro('Não foi possível carregar a base cartográfica.');
        }
      }
    }

    carregarBase();
    return () => controller.abort();
  }, []);

  const registrosPublicaveis = useMemo(
    () => base?.features?.filter(registroPublicavel) ?? [],
    [base],
  );

  const registrosVisiveis = useMemo(() => {
    if (categoriaAtiva === 'todos') return registrosPublicaveis;

    return registrosPublicaveis.filter(
      (feature) => feature.properties?.categoria === categoriaAtiva,
    );
  }, [categoriaAtiva, registrosPublicaveis]);

  const totalBase = base?.features?.length ?? 0;
  const totalPendentes = totalBase - registrosPublicaveis.length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">TCC • Prova de Conceito v0.1</p>
          <h1>Rota das Lendas</h1>
          <p className="subtitle">
            Mapa interativo para organização e difusão de conteúdos históricos e culturais de Aracati-CE.
          </p>
        </div>
      </header>

      <main id="conteudo-principal" className="main-content">
        <section className="control-panel" aria-labelledby="filtros-titulo">
          <div>
            <h2 id="filtros-titulo">Explorar registros</h2>
            <p className="helper-text">
              A camada pública exibe somente registros classificados como aptos para publicação cartográfica.
            </p>
          </div>

          <div className="filter-group" aria-label="Filtrar registros por categoria">
            {CATEGORIAS.map((categoria) => (
              <button
                key={categoria.valor}
                className="filter-button"
                type="button"
                aria-pressed={categoriaAtiva === categoria.valor}
                onClick={() => setCategoriaAtiva(categoria.valor)}
              >
                {categoria.rotulo}
              </button>
            ))}
          </div>

          <dl className="summary-grid" aria-label="Resumo da base carregada">
            <div>
              <dt>Base</dt>
              <dd>{totalBase}</dd>
            </div>
            <div>
              <dt>Aptos</dt>
              <dd>{registrosPublicaveis.length}</dd>
            </div>
            <div>
              <dt>Visíveis</dt>
              <dd>{registrosVisiveis.length}</dd>
            </div>
            <div>
              <dt>Pendentes</dt>
              <dd>{totalPendentes}</dd>
            </div>
          </dl>
        </section>

        {erro ? (
          <section className="error-box" role="alert">
            <strong>Erro:</strong> {erro}
          </section>
        ) : (
          <section className="map-card" aria-labelledby="mapa-titulo">
            <div className="map-card-heading">
              <div>
                <h2 id="mapa-titulo">Mapa de Aracati</h2>
                <p>
                  Selecione um marcador para consultar título, categoria, descrição e fonte.
                </p>
              </div>
              <div className="legend" aria-label="Legenda das categorias">
                <span><i className="legend-symbol legend-patrimonio" aria-hidden="true">P</i> Patrimônio</span>
                <span><i className="legend-symbol legend-lenda" aria-hidden="true">L</i> Lenda</span>
              </div>
            </div>

            <MapView registros={registrosVisiveis} />
          </section>
        )}
      </main>

      <footer className="footer">
        <p>Protótipo acadêmico — Rota das Lendas • Aracati-CE</p>
      </footer>
    </div>
  );
}
