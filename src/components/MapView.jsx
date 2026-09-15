import { useEffect, useRef } from 'react';
import L from 'leaflet';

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
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.toString() : '';
  } catch {
    return '';
  }
}

function criarIcone(categoria) {
  const letra = categoria === 'lenda' ? 'L' : 'P';
  const classe = categoria === 'lenda' ? 'marker-lenda' : 'marker-patrimonio';

  return L.divIcon({
    className: 'custom-marker-wrapper',
    html: `<span class="custom-marker ${classe}" aria-hidden="true"><span>${letra}</span></span>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -20],
  });
}

function resolverFonte(codigo, fontes) {
  if (!codigo) {
    return { referencia: 'Fonte não informada.', url: '' };
  }

  const fonte = fontes?.[codigo];
  if (!fonte) {
    return { referencia: codigo, url: '' };
  }

  return {
    referencia: fonte.referencia || codigo,
    url: urlSegura(fonte.url),
  };
}

function criarUrlComoChegar(feature) {
  if (feature.geometry?.type !== 'Point') return '';

  const [longitude, latitude] = feature.geometry.coordinates ?? [];
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return '';

  const destino = `${latitude},${longitude}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`;
}

function conteudoPopup(feature, fontes) {
  const p = feature.properties ?? {};
  const titulo = escaparHtml(p.titulo || 'Sem título');
  const categoria = escaparHtml(ROTULOS_CATEGORIA[p.categoria] || p.categoria || 'Sem categoria');
  const descricao = escaparHtml(p.descricao || 'Descrição não disponível.');
  const localizacao = escaparHtml(p.localizacao_nome || p.endereco || 'Localização não informada.');
  const id = escaparHtml(feature.id || p.id || 'Sem ID');
  const fonteResolvida = resolverFonte(p.fonte_principal, fontes);
  const fonte = escaparHtml(fonteResolvida.referencia);
  const fonteUrl = escaparHtml(fonteResolvida.url);
  const comoChegar = escaparHtml(criarUrlComoChegar(feature));
  const classeCategoria = p.categoria === 'lenda' ? 'popup-chip-lenda' : 'popup-chip-patrimonio';

  const botaoFonte = fonteUrl
    ? `<a class="popup-action popup-action-secondary" href="${fonteUrl}" target="_blank" rel="noopener noreferrer">Ver fonte</a>`
    : '';

  const botaoRota = comoChegar
    ? `<a class="popup-action popup-action-primary" href="${comoChegar}" target="_blank" rel="noopener noreferrer">Como chegar <span aria-hidden="true">↗</span></a>`
    : '';

  return `
    <article class="popup-content">
      <div class="popup-topline">
        <span class="popup-chip ${classeCategoria}">${categoria}</span>
        <span class="popup-id">${id}</span>
      </div>

      <h3>${titulo}</h3>
      <p class="popup-description">${descricao}</p>

      <div class="popup-detail">
        <span class="popup-detail-icon" aria-hidden="true">⌖</span>
        <div>
          <span class="popup-detail-label">Localização</span>
          <p>${localizacao}</p>
        </div>
      </div>

      <div class="popup-source">
        <span class="popup-detail-label">Fonte principal</span>
        <p>${fonte}</p>
      </div>

      <div class="popup-actions">
        ${botaoRota}
        ${botaoFonte}
      </div>
    </article>
  `;
}

export default function MapView({ registros, fontes }) {
  const elementoMapaRef = useRef(null);
  const mapaRef = useRef(null);
  const camadaRegistrosRef = useRef(null);

  useEffect(() => {
    if (mapaRef.current || !elementoMapaRef.current) return undefined;

    const mapa = L.map(elementoMapaRef.current, {
      center: CENTRO_ARACATI,
      zoom: ZOOM_INICIAL,
      minZoom: 11,
      maxZoom: 19,
      zoomControl: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapa);

    L.control.zoom({ position: 'bottomright' }).addTo(mapa);
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(mapa);

    camadaRegistrosRef.current = L.layerGroup().addTo(mapa);
    mapaRef.current = mapa;

    return () => {
      mapa.remove();
      mapaRef.current = null;
      camadaRegistrosRef.current = null;
    };
  }, []);

  useEffect(() => {
    const mapa = mapaRef.current;
    const camada = camadaRegistrosRef.current;

    if (!mapa || !camada) return;

    camada.clearLayers();
    const limites = [];

    registros.forEach((feature) => {
      if (feature.geometry?.type !== 'Point') return;

      const [longitude, latitude] = feature.geometry.coordinates;
      const categoria = feature.properties?.categoria;
      const titulo = feature.properties?.titulo ?? 'Registro cultural';

      const marcador = L.marker([latitude, longitude], {
        icon: criarIcone(categoria),
        keyboard: true,
        title: titulo,
        alt: `Abrir informações de ${titulo}`,
        riseOnHover: true,
      });

      marcador.bindPopup(conteudoPopup(feature, fontes), {
        maxWidth: 390,
        minWidth: 300,
        className: 'rota-popup',
        autoPanPadding: [24, 24],
      });

      marcador.bindTooltip(titulo, {
        direction: 'top',
        offset: [0, -18],
        opacity: 0.96,
        className: 'rota-tooltip',
      });

      marcador.addTo(camada);
      limites.push([latitude, longitude]);
    });

    if (limites.length > 1) {
      mapa.fitBounds(limites, { padding: [44, 44], maxZoom: 16 });
    } else if (limites.length === 1) {
      mapa.setView(limites[0], 16);
    } else {
      mapa.setView(CENTRO_ARACATI, ZOOM_INICIAL);
    }
  }, [registros, fontes]);

  return (
    <div
      ref={elementoMapaRef}
      className="map-container"
      role="region"
      aria-label="Mapa interativo de Aracati com registros culturais georreferenciados"
    />
  );
}
