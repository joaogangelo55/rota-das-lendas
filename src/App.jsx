import { useEffect, useMemo, useState } from 'react';
import MapView from './components/MapView.jsx';

const CATEGORIAS = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'patrimonio', rotulo: 'Patrimônios' },
  { valor: 'lenda', rotulo: 'Lendas' },
];

function coordenadasValidas(geometry) {
  if (geometry?.type !== 'Point' || !Array.isArray(geometry.coordinates)) {
    return false;
  }

  const [longitude, latitude] = geometry.coordinates;

  return (
    typeof longitude === 'number' &&
    typeof latitude === 'number' &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
}

function registroMapeavel(feature) {
  return (
    feature?.type === 'Feature' &&
    feature?.properties?.status_publicacao === 'validado_incluir' &&
    coordenadasValidas(feature?.geometry)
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
        const resposta = await fetch('/data/dados.geojson', {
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

        const patrimoniosMapeaveis = dados.features.filter(
          (feature) => registroMapeavel(feature) && feature.properties?.categoria === 'patrimonio',
        ).length;

        const lendasMapeaveis = dados.features.filter(
          (feature) => registroMapeavel(feature) && feature.properties?.categoria === 'lenda',
        ).length;

        console.log(
          `[Rota das Lendas] Base carregada: ${dados.features.length} registros; ` +
          `${patrimoniosMapeaveis}/16 patrimônios mapeáveis; ` +
          `${lendasMapeaveis} lenda(s) com geometria disponível.`,
        );
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('[Rota das Lendas] Erro ao carregar a base:', error);
          setErro('Não foi possível carregar a base cartográfica.');
        }
      }
    }

    carregarBase();
    return () => controller.abort();
  }, []);

  const registrosMapeaveis = useMemo(
    () => base?.features?.filter(registroMapeavel) ?? [],
    [base],
  );

  const registrosVisiveis = useMemo(() => {
    if (categoriaAtiva === 'todos') return registrosMapeaveis;

    return registrosMapeaveis.filter(
      (feature) => feature.properties?.categoria === categoriaAtiva,
    );
  }, [categoriaAtiva, registrosMapeaveis]);

  const totalBase = base?.features?.length ?? 0;
  const totalPatrimonios = base?.features?.filter(
    (feature) => feature.properties?.categoria === 'patrimonio',
  ).length ?? 0;
  const totalLendas = base?.features?.filter(
    (feature) => feature.properties?.categoria === 'lenda',
  ).length ?? 0;
  const totalSemGeometriaPublicavel = totalBase - registrosMapeaveis.length;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#conteudo-principal">
        Ir para o conteúdo principal
      </a>

      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-mark" aria-hidden="true">RL</div>
          <div className="brand-copy">
            <div className="topbar-meta">
              <p className="eyebrow">TCC • MVP acadêmico</p>
              <span className="version-badge">Base v2.1.1</span>
            </div>
            <h1>Rota das Lendas</h1>
            <p className="subtitle">
              Patrimônio, território, narrativa e memória em um mapa interativo de Aracati-CE.
            </p>
          </div>
        </div>
      </header>

      <main id="conteudo-principal" className="main-content">
        <section className="control-panel" aria-labelledby="filtros-titulo">
          <div className="control-copy">
            <p className="section-kicker">Exploração cartográfica</p>
            <h2 id="filtros-titulo">Explore os registros</h2>
            <p className="helper-text">
              Patrimônios com coordenadas validadas são exibidos como marcadores. Narrativas sem ponto exato
              continuam preservadas na base sem receber localização artificial.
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
              <span>registros catalogados</span>
            </div>
            <div>
              <dt>Patrimônios</dt>
              <dd>{totalPatrimonios}</dd>
              <span>pontos validados</span>
            </div>
            <div>
              <dt>Lendas</dt>
              <dd>{totalLendas}</dd>
              <span>narrativas catalogadas</span>
            </div>
            <div className="summary-highlight">
              <dt>No mapa</dt>
              <dd>{registrosVisiveis.length}</dd>
              <span>no filtro atual</span>
            </div>
          </dl>

          {base && totalSemGeometriaPublicavel > 0 ? (
            <p className="data-note">
              <span aria-hidden="true">●</span>
              {totalSemGeometriaPublicavel} narrativa(s) permanecem catalogadas sem um ponto exato publicável.
            </p>
          ) : null}
        </section>

        {erro ? (
          <section className="error-box" role="alert">
            <strong>Erro:</strong> {erro}
          </section>
        ) : (
          <section className="map-card" aria-labelledby="mapa-titulo">
            <div className="map-card-heading">
              <div>
                <p className="section-kicker">Território de Aracati</p>
                <h2 id="mapa-titulo">Mapa interativo</h2>
                <p>
                  Clique em um marcador para consultar a ficha e abrir a rota até o local.
                </p>
              </div>
              <div className="legend" aria-label="Legenda das categorias">
                <span><i className="legend-symbol legend-patrimonio" aria-hidden="true">P</i> Patrimônio</span>
                <span><i className="legend-symbol legend-lenda" aria-hidden="true">L</i> Lenda</span>
              </div>
            </div>

            <MapView
              registros={registrosVisiveis}
              fontes={base?.fontes ?? {}}
            />
          </section>
        )}
      </main>

      <footer className="footer">
        <p>Protótipo acadêmico — Rota das Lendas • Aracati-CE</p>
      </footer>
    </div>
  );
}
