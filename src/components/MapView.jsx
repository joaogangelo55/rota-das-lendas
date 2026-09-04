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

function criarIcone(categoria) {
  const letra = categoria === 'lenda' ? 'L' : 'P';
  const classe = categoria === 'lenda' ? 'marker-lenda' : 'marker-patrimonio';

  return L.divIcon({
    className: 'custom-marker-wrapper',
    html: `<span class="custom-marker ${classe}" aria-hidden="true"><span>${letra}</span></span>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
}

function conteudoPopup(feature) {
  const p = feature.properties ?? {};
  const titulo = escaparHtml(p.titulo || 'Sem título');
  const categoria = escaparHtml(ROTULOS_CATEGORIA[p.categoria] || p.categoria || 'Sem categoria');
  const descricao = escaparHtml(p.descricao || 'Descrição não disponível.');
  const fonte = escaparHtml(p.fontePrincipal || 'Fonte não informada.');
  const id = escaparHtml(feature.id || p.id || 'Sem ID');

  return `
    <article class="popup-content">
      <p class="popup-id">${id}</p>
      <h3>${titulo}</h3>
      <p><strong>Categoria:</strong> ${categoria}</p>
      <p>${descricao}</p>
      <p class="popup-source"><strong>Fonte:</strong> ${fonte}</p>
    </article>
  `;
}

export default function MapView({ registros }) {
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
      zoomControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapa);

    L.control.scale({ imperial: false }).addTo(mapa);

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
      const [longitude, latitude] = feature.geometry.coordinates;
      const categoria = feature.properties?.categoria;
      const titulo = feature.properties?.titulo ?? 'Registro cultural';

      const marcador = L.marker([latitude, longitude], {
        icon: criarIcone(categoria),
        keyboard: true,
        title: titulo,
        alt: `Abrir informações de ${titulo}`,
      });

      marcador.bindPopup(conteudoPopup(feature), {
        maxWidth: 360,
      });

      marcador.addTo(camada);
      limites.push([latitude, longitude]);
    });

    if (limites.length > 1) {
      mapa.fitBounds(limites, { padding: [40, 40], maxZoom: 16 });
    } else if (limites.length === 1) {
      mapa.setView(limites[0], 16);
    } else {
      mapa.setView(CENTRO_ARACATI, ZOOM_INICIAL);
    }
  }, [registros]);

  return (
    <div
      ref={elementoMapaRef}
      className="map-container"
      role="region"
      aria-label="Mapa interativo de Aracati com registros culturais aptos para publicação"
    />
  );
}
