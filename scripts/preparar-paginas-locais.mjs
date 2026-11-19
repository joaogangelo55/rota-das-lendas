/**
 * Rota das Lendas — catálogo de imagens para PRÉVIA EXCLUSIVAMENTE LOCAL.
 * Lê imagens colocadas em public/livro-antero/LD-001/01.webp, ...
 * Gera public/livro-antero/catalogo.local.json (ignorado pelo Git).
 * Não altera dados territoriais, catálogo principal, mapa ou imagens.
 * Execute: node scripts/preparar-paginas-locais.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const raiz = process.cwd();
const base = path.join(raiz, 'public', 'livro-antero');
const principal = path.join(base, 'catalogo.json');
const local = path.join(base, 'catalogo.local.json');
const ignore = path.join(raiz, '.gitignore');

function falhar(mensagem) {
  console.error('ERRO: ' + mensagem);
  process.exit(1);
}
if (!fs.existsSync(principal)) falhar('Não encontrei public/livro-antero/catalogo.json.');
let catalogo;
try { catalogo = JSON.parse(fs.readFileSync(principal, 'utf8')); }
catch { falhar('O catálogo principal não é JSON válido.'); }
if (!catalogo?.contos || typeof catalogo.contos !== 'object') {
  falhar('O catálogo principal precisa da chave "contos".');
}
const ids = Object.keys(catalogo.contos).sort();
if (ids.length !== 26 || ids.some(id => !/^LD-\d{3}$/.test(id))) {
  falhar('Esperados exatamente 26 identificadores LD-001...LD-026 no catálogo.');
}

// Coloca as regras de exclusão ANTES de criar as páginas/catálogo local.
const regras = [
  '/public/livro-antero/LD-*/',
  '/public/livro-antero/catalogo.local.json',
];
let ignorar = fs.existsSync(ignore) ? fs.readFileSync(ignore, 'utf8') : '';
for (const regra of regras) {
  if (!ignorar.split(/\r?\n/).includes(regra)) {
    ignorar += (ignorar && !ignorar.endsWith('\n') ? '\n' : '') + regra + '\n';
  }
}
fs.writeFileSync(ignore, ignorar);

const resultado = structuredClone(catalogo);
resultado.observacao_local = 'Arquivo para teste no computador; não distribuir digitalizações sem autorização.';
let comPaginas = 0, totalPaginas = 0;
for (const id of ids) {
  const pasta = path.join(base, id);
  fs.mkdirSync(pasta, { recursive: true });
  const nomes = fs.readdirSync(pasta, { withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => entry.name)
    .filter(nome => /^\d{2,3}\.(?:jpg|jpeg|png|webp)$/i.test(nome));
  const numerados = nomes.map(nome => ({nome, numero: Number(nome.match(/^\d+/)[0])}))
    .sort((a,b) => a.numero - b.numero);
  for (let i=0; i<numerados.length; i++) {
    if (numerados[i].numero !== i+1) {
      falhar(`${id}: nomes devem começar em 01, sem saltos ou números repetidos. Confira ${numerados[i].nome}.`);
    }
  }
  const paginas = numerados.map(item => `/livro-antero/${id}/${item.nome}`);
  resultado.contos[id].paginas = paginas;
  if (paginas.length) { comPaginas++; totalPaginas += paginas.length; }
}
fs.writeFileSync(local, JSON.stringify(resultado, null, 2) + '\n', 'utf8');
console.log(`Catálogo de teste gerado: ${ids.length} leitores, ${comPaginas} com imagens, ${totalPaginas} páginas.`);
console.log('Arquivo local: public/livro-antero/catalogo.local.json (ignorado pelo Git)');
console.log('Abra: http://localhost:5173/leitor-livro.html?conto=LD-001');
console.log('ATENÇÃO: não publique o diretório dist se houver imagens locais em public/.');
