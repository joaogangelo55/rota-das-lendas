import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const arquivo = resolve('public/data/registros.geojson');
const categoriasValidas = new Set(['patrimonio', 'lenda']);
const statusPublicacaoValidos = new Set(['apto', 'pendente']);
const erros = [];
const avisos = [];
let dados;

function erro(codigo, mensagem) {
  erros.push(`${codigo}: ${mensagem}`);
}

function aviso(codigo, mensagem) {
  avisos.push(`${codigo}: ${mensagem}`);
}

function coordenadasValidas(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length < 2) return false;

  const [longitude, latitude] = coordinates;
  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
}

try {
  const texto = await readFile(arquivo, 'utf8');
  dados = JSON.parse(texto);
  console.log('T01 PASSOU — JSON válido.');
} catch (error) {
  console.error('T01 FALHOU — arquivo inexistente ou JSON inválido.');
  console.error(error.message);
  process.exit(1);
}

if (dados.type !== 'FeatureCollection' || !Array.isArray(dados.features)) {
  erro('T01', 'a raiz deve ser uma FeatureCollection com um array features.');
}

const ids = new Set();

for (const [indice, feature] of dados.features.entries()) {
  const contexto = `features[${indice}]`;
  const id = feature?.id;
  const p = feature?.properties ?? {};

  if (feature?.type !== 'Feature') {
    erro('T01', `${contexto} não é um objeto Feature.`);
    continue;
  }

  if (!id) {
    erro('T02', `${contexto} não possui id.`);
  } else if (ids.has(id)) {
    erro('T02', `id duplicado: ${id}.`);
  } else {
    ids.add(id);
  }

  if (!categoriasValidas.has(p.categoria)) {
    erro('T03', `${id ?? contexto} possui categoria inválida: ${p.categoria}.`);
  }

  if (!statusPublicacaoValidos.has(p.statusPublicacao)) {
    erro('T05', `${id ?? contexto} possui statusPublicacao inválido.`);
  }

  if (!p.titulo?.trim()) {
    erro('T06', `${id ?? contexto} não possui título.`);
  }

  if (!p.fontePrincipal?.trim()) {
    erro('T06', `${id ?? contexto} não possui fontePrincipal.`);
  }

  if (p.statusPublicacao === 'apto') {
    if (feature.geometry?.type !== 'Point') {
      erro('T05', `${id} está apto, mas não possui geometria Point.`);
    }

    if (!coordenadasValidas(feature.geometry?.coordinates)) {
      erro('T04', `${id} está apto, mas possui coordenadas inválidas.`);
    }

    if (p.statusLocalizacao !== 'validada') {
      erro('T05', `${id} está apto, mas statusLocalizacao não é "validada".`);
    }

    if (!p.descricao?.trim()) {
      erro('T05', `${id} está apto, mas não possui descrição.`);
    }
  } else if (feature.geometry === null) {
    aviso('T05', `${id} permanece pendente e sem geometria; corretamente não deverá aparecer no mapa.`);
  }
}

if (erros.length > 0) {
  console.error('\nVALIDAÇÃO FALHOU');
  erros.forEach((item) => console.error(`- ${item}`));
  process.exit(1);
}

console.log(`T02 PASSOU — ${ids.size} IDs únicos.`);
console.log('T03 PASSOU — categorias controladas válidas.');
console.log('T04 PASSOU — coordenadas dos registros aptos são válidas e seguem [longitude, latitude].');
console.log('T05 PASSOU — regra de publicação respeitada.');
console.log('T06 PASSOU — campos mínimos de rastreabilidade presentes.');

if (avisos.length > 0) {
  console.log('\nAVISOS ESPERADOS');
  avisos.forEach((item) => console.log(`- ${item}`));
}

console.log(`\nRESULTADO: ${dados.features.length} registros analisados; ${erros.length} erros.`);
