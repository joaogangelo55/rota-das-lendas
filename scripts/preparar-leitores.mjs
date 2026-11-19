/**
 * Rota das Lendas — prepara 26 leitores visuais e liga o botão existente.
 * Arquivos de entrada: src/data/dados.json e src/components/MapView.jsx.
 * Não modifica os dados culturais nem arquivos de território.
 * Execute: node scripts/preparar-leitores.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const raiz = process.cwd();
const caminhoDados = path.join(raiz, 'src/data/dados.json');
const caminhoMapa = path.join(raiz, 'src/components/MapView.jsx');
const caminhoCatalogo = path.join(raiz, 'public/livro-antero/catalogo.json');
const caminhoLeitor = path.join(raiz, 'public/leitor-livro.html');

function falhar(mensagem) {
  console.error(`\nERRO: ${mensagem}\nNenhuma alteração foi aplicada por este script.`);
  process.exit(1);
}
for (const arquivo of [caminhoDados, caminhoMapa, caminhoLeitor]) {
  if (!fs.existsSync(arquivo)) falhar(`Arquivo obrigatório não encontrado: ${path.relative(raiz, arquivo)}`);
}

const dados = JSON.parse(fs.readFileSync(caminhoDados, 'utf8'));
if (!Array.isArray(dados.lendas)) falhar('src/data/dados.json precisa ter um array chamado "lendas".');

const registros = dados.lendas;
if (registros.length !== 26) {
  falhar(`Esperados 26 registros de lendas; encontrados ${registros.length}. Revise a base antes de prosseguir.`);
}
const ids = new Set();
for (const registro of registros) {
  if (!/^LD-\d{3}$/.test(registro.id) || typeof registro.titulo !== 'string' || !registro.titulo.trim()) {
    falhar(`Registro com id/título inesperado: ${JSON.stringify({ id: registro.id, titulo: registro.titulo })}`);
  }
  if (ids.has(registro.id)) falhar(`ID duplicado: ${registro.id}`);
  ids.add(registro.id);
}

// Preserva as páginas caso sejam acrescentadas futuramente.
let catalogoAnterior = {};
if (fs.existsSync(caminhoCatalogo)) {
  try { catalogoAnterior = JSON.parse(fs.readFileSync(caminhoCatalogo, 'utf8')); }
  catch { falhar('O catálogo atual não é JSON válido. Corrija-o antes de executar o script.'); }
}

const mapaOriginal = fs.readFileSync(caminhoMapa, 'utf8');
const linkDemonstracao = 'href="/leitor-livro.html?conto=demonstracao"';
const linkIndividual = 'href="/leitor-livro.html?conto=${encodeURIComponent(obterId(feature))}"';
const padraoVisibilidade = /(const\s+botaoLivro\s*=\s*)paginaLivro(\s*\?\s*`)/;
if (!mapaOriginal.includes('function conteudoPopup') || !mapaOriginal.includes('function obterId(')) {
  falhar('A estrutura do MapView.jsx está diferente da versão analisada. Nenhum arquivo será modificado.');
}
const quantidadeLinks = mapaOriginal.split(linkDemonstracao).length - 1;
if (quantidadeLinks !== 1 && !mapaOriginal.includes(linkIndividual)) {
  falhar('O link demonstrativo não foi encontrado exatamente uma vez. Verifique MapView.jsx antes de modificar.');
}

const contos = Object.fromEntries(
  [...registros].sort((a,b) => a.id.localeCompare(b.id)).map((registro) => {
    const anterior = catalogoAnterior.contos?.[registro.id] || catalogoAnterior[registro.id] || {};
    const paginas = Array.isArray(anterior.paginas) ? anterior.paginas : [];
    return [registro.id, {
      id: registro.id,
      titulo: registro.titulo.trim(),
      paginas,
    }];
  })
);
const novoCatalogo = {
  versao: 2,
  observacao: 'Os títulos são extraídos da base local; as imagens só devem ser acrescentadas com autorização de reprodução e disponibilização.',
  contos,
};

fs.mkdirSync(path.dirname(caminhoCatalogo), { recursive: true });
fs.writeFileSync(caminhoCatalogo, JSON.stringify(novoCatalogo, null, 2) + '\n');
if (quantidadeLinks === 1 || padraoVisibilidade.test(mapaOriginal)) {
  const backup = path.join(os.tmpdir(), `MapView.jsx-antes-leitores-${Date.now()}.bak`);
  fs.copyFileSync(caminhoMapa, backup);
  let mapaAtualizado = mapaOriginal.replace(linkDemonstracao, linkIndividual);
  // Exibe o botão em todas as lendas presentes no mapa, ainda que a imagem
  // digitalizada esteja pendente. Não adiciona LD-018 à camada cartográfica.
  if (padraoVisibilidade.test(mapaAtualizado)) {
    mapaAtualizado = mapaAtualizado.replace(
      padraoVisibilidade,
      '$1(p.categoria === \'lenda\')$2',
    );
    console.log('Botão de leitura habilitado para as lendas exibidas no mapa.');
  } else if (!mapaAtualizado.includes("(p.categoria === 'lenda')")) {
    console.log('AVISO: condição de exibição do botão não localizada. Confira a função conteudoPopup.');
  }
  fs.writeFileSync(caminhoMapa, mapaAtualizado);
  console.log(`Backup de MapView.jsx salvo em: ${backup}`);
} else {
  console.log('MapView.jsx já estava ligado aos IDs individuais.');
}
console.log(`Catálogo gerado com ${Object.keys(contos).length} leitores únicos.`);
console.log('Exemplos locais:');
console.log('http://localhost:5173/leitor-livro.html?conto=LD-001');
console.log('http://localhost:5173/leitor-livro.html?conto=LD-026');
console.log('IMPORTANTE: não execute git add .: há alterações territoriais independentes no diretório.');
