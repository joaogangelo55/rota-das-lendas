import fs from 'node:fs';

const conteudos = JSON.parse(fs.readFileSync(new URL('../src/data/conteudos.json', import.meta.url), 'utf8'));
const geojson = JSON.parse(fs.readFileSync(new URL('../public/data/registros.geojson', import.meta.url), 'utf8'));

let erros = 0;
const falhar = (msg) => { console.error(`FALHOU — ${msg}`); erros++; };
const passar = (msg) => console.log(`PASSOU — ${msg}`);

const registros = conteudos.registros;

if (Array.isArray(registros) && registros.length === 21) passar('T01: conteudos.json contém 21 registros.');
else falhar(`T01: esperado 21 registros; encontrado ${registros?.length ?? 'inválido'}.`);

const ids = registros.map(r => r.id);
if (new Set(ids).size === ids.length) passar('T02: IDs são únicos.');
else falhar('T02: existem IDs duplicados.');

const categoriasValidas = new Set(['patrimonio', 'lenda']);
if (registros.every(r => categoriasValidas.has(r.categoria))) passar('T03: categorias controladas são válidas.');
else falhar('T03: existe categoria fora do conjunto patrimonio/lenda.');

const paresCoordenadasValidos = registros.every(r => {
  const lat = r.latitude;
  const lon = r.longitude;
  const ambosNulos = lat === null && lon === null;
  const ambosNumeros = typeof lat === 'number' && typeof lon === 'number'
    && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
  return ambosNulos || ambosNumeros;
});
if (paresCoordenadasValidos) passar('T04: latitude/longitude são nulas em par ou numericamente válidas.');
else falhar('T04: há par de coordenadas inválido.');

const publicacaoValida = registros.every(r => {
  if (r.statusPublicacao !== 'apto') return true;
  return r.statusLocalizacao === 'confirmada'
    && typeof r.latitude === 'number'
    && typeof r.longitude === 'number'
    && typeof r.fonteLocalizacao === 'string'
    && r.fonteLocalizacao.trim().length > 0;
});
if (publicacaoValida) passar('T05: somente registros com localização confirmada podem estar aptos.');
else falhar('T05: existe registro apto sem localização confirmada/rastreável.');

const camposMinimos = registros.every(r =>
  r.id && r.titulo && r.categoria && r.descricao && r.localReferencia &&
  r.fontePrincipal && Array.isArray(r.referencias) && r.referencias.length > 0 &&
  r.statusDocumental && r.statusLocalizacao && r.statusPublicacao
);
if (camposMinimos) passar('T06: campos mínimos de rastreabilidade estão presentes.');
else falhar('T06: existe registro sem campo mínimo.');

if (geojson.type === 'FeatureCollection' && geojson.features.length === 21)
  passar('T07: registros.geojson é FeatureCollection com 21 Features.');
else falhar('T07: estrutura/quantidade do GeoJSON está incorreta.');

const geoPublicaValida = geojson.features.every(f => {
  const apto = f.properties.statusPublicacao === 'apto';
  if (apto) {
    return f.geometry?.type === 'Point'
      && Array.isArray(f.geometry.coordinates)
      && f.geometry.coordinates.length === 2;
  }
  return f.geometry === null;
});
if (geoPublicaValida) passar('T08: somente registros aptos possuem geometria pública.');
else falhar('T08: registro pendente possui geometria pública ou apto está sem geometria.');

const idsConteudos = new Set(registros.map((registro) => registro.id));
const idsGeojson = new Set(geojson.features.map((feature) => feature.id));

const mesmosIds =
  idsConteudos.size === idsGeojson.size &&
  [...idsConteudos].every((id) => idsGeojson.has(id));

if (mesmosIds) {
  passar('T09: conteudos.json e registros.geojson possuem os mesmos IDs.');
} else {
  falhar('T09: há divergência de IDs entre conteudos.json e registros.geojson.');
}
const aptos = registros.filter(r => r.statusPublicacao === 'apto').length;
const pendentes = registros.filter(r => r.statusPublicacao === 'pendente').length;
console.log(`RESUMO — ${registros.length} registros; ${aptos} aptos; ${pendentes} pendentes.`);

if (erros > 0) {
  console.error(`RESULTADO: ${erros} erro(s).`);
  process.exit(1);
}
console.log('RESULTADO: base digital válida para a etapa atual.');
