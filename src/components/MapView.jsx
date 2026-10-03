import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import './MapView.css';

const CENTRO_ARACATI = [-4.57, -37.77];
const ZOOM_INICIAL = 14;

const ROTULOS_CATEGORIA = {
  patrimonio: 'Patrimônio',
  lenda: 'Lenda',
};

function escaparHtml(valor = '') {
  return String(valor)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function urlSegura(url) {
  if (typeof url !== 'string') return '';

  try {
    const parsed = new URL(url);

    return ['http:', 'https:'].includes(parsed.protocol)
      ? parsed.toString()
      : '';
  } catch {
    return '';
  }
}

function criarIcone(categoria) {
  const letra =
    categoria === 'lenda'
      ? 'L'
      : 'P';

  const classe =
    categoria === 'lenda'
      ? 'marker-lenda'
      : 'marker-patrimonio';

  return L.divIcon({
    className: 'custom-marker-wrapper',

    html: `
      <span
        class="custom-marker ${classe}"
        aria-hidden="true"
      >
        <span>${letra}</span>
      </span>
    `,

    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -20],
  });
}

function resolverFonte(codigo, fontes) {
  if (!codigo) {
    return {
      url: '',
    };
  }

  const fonte =
    fontes?.[codigo];

  if (!fonte) {
    return {
      url: '',
    };
  }

  return {
    url:
      urlSegura(
        fonte.url,
      ),
  };
}

function criarUrlComoChegar(feature) {
  if (
    feature.geometry?.type !==
    'Point'
  ) {
    return '';
  }

  const [
    longitude,
    latitude,
  ] =
    feature.geometry.coordinates ??
    [];

  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number'
  ) {
    return '';
  }

  const destino =
    `${latitude},${longitude}`;

  return (
    'https://www.google.com/maps/dir/?api=1&destination=' +
    encodeURIComponent(destino)
  );
}

function obterTextoIdentidade(properties) {
  if (
    properties.categoria ===
    'lenda'
  ) {
    if (
      typeof properties.narrativa ===
        'string' &&
      properties.narrativa.trim()
    ) {
      return properties.narrativa.trim();
    }

    return (
      'Narrativa ainda não cadastrada para esta lenda.'
    );
  }

  if (
    properties.categoria ===
    'patrimonio'
  ) {
    if (
      typeof properties.texto_historico ===
        'string' &&
      properties.texto_historico.trim()
    ) {
      return properties.texto_historico.trim();
    }

    if (
      typeof properties.descricao ===
        'string' &&
      properties.descricao.trim()
    ) {
      return properties.descricao.trim();
    }

    return (
      'Texto histórico ainda não cadastrado para este patrimônio.'
    );
  }

  return (
    properties.descricao ||
    'Conteúdo ainda não disponível.'
  );
}

function formatarTextoEmParagrafos(texto) {
  const blocos =
    String(texto ?? '')
      .split(/\n\s*\n/)
      .map(
        (bloco) =>
          bloco.trim(),
      )
      .filter(Boolean);

  if (
    blocos.length === 0
  ) {
    return (
      '<p>Conteúdo ainda não disponível.</p>'
    );
  }

  return blocos
    .map(
      (bloco) => {
        const seguro =
          escaparHtml(
            bloco,
          ).replaceAll(
            '\n',
            '<br>',
          );

        return (
          `<p>${seguro}</p>`
        );
      },
    )
    .join('');
}

function criarHtmlImagem(properties) {
  const imagem =
    properties.imagem;

  if (
    !imagem ||
    typeof imagem !==
      'object'
  ) {
    return '';
  }

  const src =
    typeof imagem.src ===
      'string'
      ? imagem.src.trim()
      : '';

  if (!src) {
    return '';
  }

  const titulo =
    properties.titulo ||
    'registro cultural';

  const alt =
    typeof imagem.alt ===
      'string' &&
    imagem.alt.trim()
      ? imagem.alt.trim()
      : `Imagem relacionada a ${titulo}`;

  const credito =
    typeof imagem.credito ===
      'string'
      ? imagem.credito.trim()
      : '';

  const licenca =
    typeof imagem.licenca ===
      'string'
      ? imagem.licenca.trim()
      : '';

  const fonteImagem =
    urlSegura(
      imagem.fonte,
    );

  const srcSeguro =
    escaparHtml(src);

  const altSeguro =
    escaparHtml(alt);

  const creditoSeguro =
    escaparHtml(
      credito,
    );

  const licencaSegura =
    escaparHtml(
      licenca,
    );

  const fonteImagemSegura =
    escaparHtml(
      fonteImagem,
    );

  const creditoHtml =
    creditoSeguro
      ? `
        <span>
          ${creditoSeguro}
        </span>
      `
      : '';

  const licencaHtml =
    licencaSegura
      ? `
        <span class="popup-media-license">
          ${licencaSegura}
        </span>
      `
      : '';

  const fonteHtml =
    fonteImagemSegura
      ? `
        <a
          href="${fonteImagemSegura}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Origem da imagem ↗
        </a>
      `
      : '';

  const possuiLegenda =
    creditoHtml ||
    licencaHtml ||
    fonteHtml;

  return `
    <figure class="popup-media">

      <img
        src="${srcSeguro}"
        alt="${altSeguro}"
        loading="lazy"
        decoding="async"
        onerror="this.closest('.popup-media').style.display='none'"
      >

      ${
        possuiLegenda
          ? `
            <figcaption class="popup-media-caption">
              ${creditoHtml}
              ${licencaHtml}
              ${fonteHtml}
            </figcaption>
          `
          : ''
      }

    </figure>
  `;
}

function conteudoPopup(
  feature,
  fontes,
) {
  const p =
    feature.properties ?? {};

  const titulo =
    escaparHtml(
      p.titulo ||
      'Sem título',
    );

  const categoria =
    escaparHtml(
      ROTULOS_CATEGORIA[
        p.categoria
      ] ||
        p.categoria ||
        'Sem categoria',
    );

  const textoIdentidade =
    formatarTextoEmParagrafos(
      obterTextoIdentidade(
        p,
      ),
    );

  const id =
    escaparHtml(
      feature.id ||
      p.id ||
      'Sem ID',
    );

  const fonteResolvida =
    resolverFonte(
      p.fonte_principal,
      fontes,
    );

  const fonteUrl =
    escaparHtml(
      fonteResolvida.url,
    );

  const comoChegar =
    escaparHtml(
      criarUrlComoChegar(
        feature,
      ),
    );

  const classeCategoria =
    p.categoria === 'lenda'
      ? 'popup-chip-lenda'
      : 'popup-chip-patrimonio';

  const imagemHtml =
    criarHtmlImagem(
      p,
    );

  const botaoFonte =
    fonteUrl
      ? `
        <a
          class="popup-action popup-action-secondary"
          href="${fonteUrl}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver fonte
        </a>
      `
      : '';

  const botaoRota =
    comoChegar
      ? `
        <a
          class="popup-action popup-action-primary"
          href="${comoChegar}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Como chegar
          <span aria-hidden="true">
            ↗
          </span>
        </a>
      `
      : '';

  return `
    <article class="popup-content">

      <div class="popup-topline">

        <span
          class="popup-chip ${classeCategoria}"
        >
          ${categoria}
        </span>

        <span class="popup-id">
          ${id}
        </span>

      </div>

      <h3>
        ${titulo}
      </h3>

      ${imagemHtml}

      <div class="popup-description">
        ${textoIdentidade}
      </div>

      <div class="popup-actions">
        ${botaoRota}
        ${botaoFonte}
      </div>

    </article>
  `;
}

function obterId(feature) {
  return (
    feature?.id ||
    feature?.properties?.id ||
    ''
  );
}

function obterTitulo(feature) {
  return (
    feature?.properties?.titulo ||
    'Sem título'
  );
}

function obterCoordenadas(feature) {
  if (
    feature?.geometry?.type !==
    'Point'
  ) {
    return null;
  }

  const [
    longitude,
    latitude,
  ] =
    feature.geometry.coordinates ??
    [];

  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number'
  ) {
    return null;
  }

  return [
    latitude,
    longitude,
  ];
}

export default function MapView({
  registros,
  fontes,
}) {
  const elementoMapaRef =
    useRef(null);

  const mapaRef =
    useRef(null);

  const camadaRegistrosRef =
    useRef(null);

  const marcadoresPorIdRef =
    useRef(new Map());

  const botoesPorIdRef =
    useRef(new Map());

  const [
    registroSelecionadoId,
    setRegistroSelecionadoId,
  ] =
    useState('');

  const registrosOrdenados =
    useMemo(() => {
      return [...registros].sort(
        (a, b) =>
          obterTitulo(a).localeCompare(
            obterTitulo(b),
            'pt-BR',
            {
              sensitivity:
                'base',
            },
          ),
      );
    }, [registros]);

  useEffect(() => {
    if (
      mapaRef.current ||
      !elementoMapaRef.current
    ) {
      return undefined;
    }

    const mapa =
      L.map(
        elementoMapaRef.current,
        {
          center:
            CENTRO_ARACATI,

          zoom:
            ZOOM_INICIAL,

          minZoom:
            11,

          maxZoom:
            19,

          zoomControl:
            false,
        },
      );

    L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom:
          19,

        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
    ).addTo(
      mapa,
    );

    L.control
      .zoom({
        position:
          'bottomright',
      })
      .addTo(
        mapa,
      );

    L.control
      .scale({
        imperial:
          false,

        position:
          'bottomleft',
      })
      .addTo(
        mapa,
      );

    camadaRegistrosRef.current =
      L.layerGroup().addTo(
        mapa,
      );

    mapaRef.current =
      mapa;

    return () => {
      marcadoresPorIdRef.current.clear();

      botoesPorIdRef.current.clear();

      mapa.remove();

      mapaRef.current =
        null;

      camadaRegistrosRef.current =
        null;
    };
  }, []);

  useEffect(() => {
    const mapa =
      mapaRef.current;

    const camada =
      camadaRegistrosRef.current;

    if (
      !mapa ||
      !camada
    ) {
      return;
    }

    camada.clearLayers();

    marcadoresPorIdRef.current.clear();

    const limites =
      [];

    registros.forEach(
      (feature) => {
        if (
          feature.geometry?.type !==
          'Point'
        ) {
          return;
        }

        const [
          longitude,
          latitude,
        ] =
          feature.geometry.coordinates;

        const categoria =
          feature.properties?.categoria;

        const titulo =
          obterTitulo(
            feature,
          );

        const id =
          obterId(
            feature,
          );

        const marcador =
          L.marker(
            [
              latitude,
              longitude,
            ],
            {
              icon:
                criarIcone(
                  categoria,
                ),

              keyboard:
                true,

              title:
                titulo,

              alt:
                `Abrir informações de ${titulo}`,

              riseOnHover:
                true,
            },
          );

        marcador.bindPopup(
          conteudoPopup(
            feature,
            fontes,
          ),
          {
            maxWidth:
              420,

            minWidth:
              300,

            className:
              'rota-popup',

            autoPanPadding:
              [24, 24],
          },
        );

        marcador.bindTooltip(
          titulo,
          {
            direction:
              'top',

            offset:
              [0, -18],

            opacity:
              0.96,

            className:
              'rota-tooltip',
          },
        );

        if (id) {
          marcador.on(
            'popupopen',
            () => {
              setRegistroSelecionadoId(
                id,
              );
            },
          );

          marcador.on(
            'popupclose',
            () => {
              setRegistroSelecionadoId(
                (
                  idAtual,
                ) =>
                  idAtual ===
                  id
                    ? ''
                    : idAtual,
              );
            },
          );
        }

        marcador.addTo(
          camada,
        );

        if (id) {
          marcadoresPorIdRef.current.set(
            id,
            marcador,
          );
        }

        limites.push([
          latitude,
          longitude,
        ]);
      },
    );

    if (
      limites.length >
      1
    ) {
      mapa.fitBounds(
        limites,
        {
          padding:
            [44, 44],

          maxZoom:
            16,
        },
      );
    } else if (
      limites.length ===
      1
    ) {
      mapa.setView(
        limites[0],
        16,
      );
    } else {
      mapa.setView(
        CENTRO_ARACATI,
        ZOOM_INICIAL,
      );
    }
  }, [
    registros,
    fontes,
  ]);

  useEffect(() => {
    setRegistroSelecionadoId(
      (
        idAtual,
      ) => {
        if (!idAtual) {
          return '';
        }

        const continuaVisivel =
          registros.some(
            (feature) =>
              obterId(
                feature,
              ) ===
              idAtual,
          );

        return continuaVisivel
          ? idAtual
          : '';
      },
    );
  }, [
    registros,
  ]);

  useEffect(() => {
    if (
      !registroSelecionadoId
    ) {
      return;
    }

    const botao =
      botoesPorIdRef.current.get(
        registroSelecionadoId,
      );

    if (!botao) {
      return;
    }

    botao.scrollIntoView({
      block:
        'nearest',

      inline:
        'nearest',

      behavior:
        'smooth',
    });
  }, [
    registroSelecionadoId,
  ]);

  function abrirRegistro(
    feature,
  ) {
    const id =
      obterId(
        feature,
      );

    const marcador =
      marcadoresPorIdRef.current.get(
        id,
      );

    const mapa =
      mapaRef.current;

    const coordenadas =
      obterCoordenadas(
        feature,
      );

    if (
      !marcador ||
      !mapa ||
      !coordenadas
    ) {
      return;
    }

    const [
      latitude,
      longitude,
    ] =
      coordenadas;

    const destino =
      L.latLng(
        latitude,
        longitude,
      );

    const zoomDestino =
      17;

    const precisaMover =
      mapa.getZoom() !==
        zoomDestino ||
      mapa
        .getCenter()
        .distanceTo(
          destino,
        ) >
        2;

    mapa.closePopup();

    setRegistroSelecionadoId(
      id,
    );

    if (
      !precisaMover
    ) {
      marcador.openPopup();

      return;
    }

    mapa.once(
      'moveend',
      () => {
        marcador.openPopup();
      },
    );

    mapa.flyTo(
      destino,
      zoomDestino,
      {
        animate:
          true,

        duration:
          0.65,
      },
    );
  }

  return (
    <div className="map-view-shell">

      <div
        ref={
          elementoMapaRef
        }
        className="map-container"
        role="region"
        aria-label="Mapa interativo de Aracati com registros culturais georreferenciados"
      />

      {registrosOrdenados.length >
      0 ? (
        <nav
          className="map-record-list"
          aria-label="Registros culturais visíveis no mapa"
        >

          {registrosOrdenados.map(
            (feature) => {
              const p =
                feature.properties ??
                {};

              const id =
                obterId(
                  feature,
                );

              const titulo =
                obterTitulo(
                  feature,
                );

              const categoria =
                ROTULOS_CATEGORIA[
                  p.categoria
                ] ||
                'Registro';

              const classeCategoria =
                p.categoria ===
                'lenda'
                  ? 'popup-chip-lenda'
                  : 'popup-chip-patrimonio';

              const ativo =
                Boolean(id) &&
                registroSelecionadoId ===
                  id;

              return (
                <button
                  key={
                    id ||
                    titulo
                  }
                  ref={(
                    elemento,
                  ) => {
                    if (!id) {
                      return;
                    }

                    if (
                      elemento
                    ) {
                      botoesPorIdRef.current.set(
                        id,
                        elemento,
                      );
                    } else {
                      botoesPorIdRef.current.delete(
                        id,
                      );
                    }
                  }}
                  className={
                    `map-record-item${
                      ativo
                        ? ' is-active'
                        : ''
                    }`
                  }
                  type="button"
                  onClick={() =>
                    abrirRegistro(
                      feature,
                    )
                  }
                  aria-label={
                    `Abrir ${categoria.toLowerCase()} ${titulo}`
                  }
                  aria-current={
                    ativo
                      ? 'true'
                      : undefined
                  }
                >

                  <span
                    className="map-record-title"
                    title={
                      titulo
                    }
                  >
                    {titulo}
                  </span>

                  <span
                    className="map-record-meta"
                    aria-hidden="true"
                  >

                    <span
                      className={
                        `popup-chip ${classeCategoria}`
                      }
                    >
                      {categoria}
                    </span>

                    <span className="popup-id">
                      {id ||
                        'Sem ID'}
                    </span>

                  </span>

                </button>
              );
            },
          )}

        </nav>
      ) : null}

    </div>
  );
}