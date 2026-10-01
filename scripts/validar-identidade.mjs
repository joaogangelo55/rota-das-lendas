import fs from 'node:fs';

const caminhoJson = new URL(
  '../src/data/dados.json',
  import.meta.url,
);

const caminhoGeojson = new URL(
  '../public/data/dados.geojson',
  import.meta.url,
);

function lerJson(caminho) {
  return JSON.parse(
    fs.readFileSync(
      caminho,
      'utf8',
    ),
  );
}

const dados = lerJson(
  caminhoJson,
);

const geojson = lerJson(
  caminhoGeojson,
);

const erros = [];

const CAMPOS_IMAGEM = [
  'src',
  'alt',
  'credito',
  'fonte',
  'licenca',
];

function falhar(
  contexto,
  mensagem,
) {
  erros.push(
    `${contexto}: ${mensagem}`,
  );
}

function valorNuloOuTexto(
  valor,
) {
  return (
    valor === null ||
    typeof valor === 'string'
  );
}

function textoValidoOuNull(
  valor,
) {
  if (valor === null) {
    return true;
  }

  if (
    typeof valor !== 'string'
  ) {
    return false;
  }

  return (
    valor.trim().length > 0
  );
}

function obterIdGeojson(
  feature,
) {
  return (
    feature?.id ||
    feature?.properties?.id ||
    null
  );
}

function validarImagem(
  imagem,
  contexto,
) {
  if (
    !imagem ||
    typeof imagem !== 'object' ||
    Array.isArray(imagem)
  ) {
    falhar(
      contexto,
      'imagem deve ser um objeto.',
    );

    return;
  }

  for (
    const campo of
    CAMPOS_IMAGEM
  ) {
    if (
      !Object.prototype.hasOwnProperty.call(
        imagem,
        campo,
      )
    ) {
      falhar(
        contexto,
        `imagem não possui o campo "${campo}".`,
      );

      continue;
    }

    if (
      !valorNuloOuTexto(
        imagem[campo],
      )
    ) {
      falhar(
        contexto,
        `imagem.${campo} deve ser string ou null.`,
      );
    }
  }

  const src =
    typeof imagem.src === 'string'
      ? imagem.src.trim()
      : '';

  if (!src) {
    return;
  }

  const alt =
    typeof imagem.alt === 'string'
      ? imagem.alt.trim()
      : '';

  const credito =
    typeof imagem.credito === 'string'
      ? imagem.credito.trim()
      : '';

  if (!alt) {
    falhar(
      contexto,
      'imagem com src preenchido também deve possuir alt.',
    );
  }

  if (!credito) {
    falhar(
      contexto,
      'imagem com src preenchido também deve possuir credito.',
    );
  }
}

function validarLenda(
  registro,
  contexto,
) {
  if (
    !Object.prototype.hasOwnProperty.call(
      registro,
      'narrativa',
    )
  ) {
    falhar(
      contexto,
      'campo narrativa ausente.',
    );
  } else if (
    !textoValidoOuNull(
      registro.narrativa,
    )
  ) {
    falhar(
      contexto,
      'narrativa deve ser texto não vazio ou null.',
    );
  }

  validarImagem(
    registro.imagem,
    contexto,
  );
}

function validarPatrimonio(
  registro,
  contexto,
) {
  if (
    !Object.prototype.hasOwnProperty.call(
      registro,
      'texto_historico',
    )
  ) {
    falhar(
      contexto,
      'campo texto_historico ausente.',
    );
  } else if (
    !textoValidoOuNull(
      registro.texto_historico,
    )
  ) {
    falhar(
      contexto,
      'texto_historico deve ser texto não vazio ou null.',
    );
  }

  validarImagem(
    registro.imagem,
    contexto,
  );
}

const patrimonios =
  dados.patrimonios ?? [];

const lendas =
  dados.lendas ?? [];

const features =
  geojson.features ?? [];

const featuresPorId =
  new Map(
    features.map(
      (feature) => [
        obterIdGeojson(feature),
        feature,
      ],
    ),
  );

/* =========================================================
   T13 — narrativas das lendas
   ========================================================= */

for (
  const lenda of
  lendas
) {
  validarLenda(
    lenda,
    `Lenda ${lenda.id ?? 'sem ID'}`,
  );
}

if (
  erros.length === 0
) {
  console.log(
    `PASSOU — T13: ${lendas.length} lendas possuem campo narrativa estruturado.`,
  );
}

/* =========================================================
   T14 — textos históricos dos patrimônios
   ========================================================= */

const quantidadeErrosAntesT14 =
  erros.length;

for (
  const patrimonio of
  patrimonios
) {
  validarPatrimonio(
    patrimonio,
    `Patrimônio ${patrimonio.id ?? 'sem ID'}`,
  );
}

if (
  erros.length ===
  quantidadeErrosAntesT14
) {
  console.log(
    `PASSOU — T14: ${patrimonios.length} patrimônios possuem campo texto_historico estruturado.`,
  );
}

/* =========================================================
   T15 — estrutura e sincronização do conteúdo da identidade
   ========================================================= */

const quantidadeErrosAntesT15 =
  erros.length;

const registrosCanonicos = [
  ...patrimonios,
  ...lendas,
];

for (
  const registro of
  registrosCanonicos
) {
  const id =
    registro.id;

  if (!id) {
    falhar(
      'Sincronização',
      'registro canônico sem ID.',
    );

    continue;
  }

  const feature =
    featuresPorId.get(id);

  if (!feature) {
    falhar(
      id,
      'registro não encontrado no GeoJSON.',
    );

    continue;
  }

  const propriedades =
    feature.properties ?? {};

  if (
    registro.categoria ===
    'lenda'
  ) {
    if (
      propriedades.narrativa !==
      registro.narrativa
    ) {
      falhar(
        id,
        'narrativa difere entre dados.json e dados.geojson.',
      );
    }
  }

  if (
    registro.categoria ===
    'patrimonio'
  ) {
    if (
      propriedades.texto_historico !==
      registro.texto_historico
    ) {
      falhar(
        id,
        'texto_historico difere entre dados.json e dados.geojson.',
      );
    }
  }

  validarImagem(
    propriedades.imagem,
    `GeoJSON ${id}`,
  );

  const imagemCanonica =
    JSON.stringify(
      registro.imagem,
    );

  const imagemGeojson =
    JSON.stringify(
      propriedades.imagem,
    );

  if (
    imagemCanonica !==
    imagemGeojson
  ) {
    falhar(
      id,
      'imagem difere entre dados.json e dados.geojson.',
    );
  }
}

if (
  erros.length ===
  quantidadeErrosAntesT15
) {
  console.log(
    `PASSOU — T15: ${registrosCanonicos.length} registros possuem conteúdo de identidade sincronizado entre JSON e GeoJSON.`,
  );
}

/* =========================================================
   Resultado
   ========================================================= */

if (
  erros.length > 0
) {
  console.error('');

  console.error(
    'FALHOU — validação da Identidade Cultural v1.0.',
  );

  console.error('');

  for (
    const erro of
    erros
  ) {
    console.error(
      `- ${erro}`,
    );
  }

  process.exit(1);
}

console.log('');

console.log(
  'RESULTADO: modelo de narrativa, texto histórico e imagem válido.',
);

console.log(
  `Resumo — ${lendas.length} lendas; ${patrimonios.length} patrimônios; ${registrosCanonicos.length} registros editoriais.`,
);