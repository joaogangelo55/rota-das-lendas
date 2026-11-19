#!/usr/bin/env python3
"""Atualiza as referências territoriais das 26 lendas em dois arquivos do projeto.

Uso (na RAIZ do repositório):
    python3 aplicar_revisao_territorial.py --simular
    python3 aplicar_revisao_territorial.py --aplicar

Coloque revisao_territorial_26_lendas.json na mesma pasta deste script.
São criadas cópias de segurança antes das modificações.

IMPORTANTE: 11 coordenadas ainda precisam de conferência cartográfica. O script
não cria números geográficos nem transforma ocorrência narrada em fato.
"""
import argparse
import copy
import json
import shutil
from collections import Counter
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CANON = ROOT / "src" / "data" / "dados.json"
MAP = ROOT / "public" / "data" / "dados.geojson"
REV = ROOT / "revisao_territorial_26_lendas.json"
FONTE_ID = "S33"
FONTE = {
    "referencia": "PEREIRA FILHO, Antero. Histórias de assombração do Aracati. 2. ed. Fortaleza: Expressão Gráfica e Editora, 2016. 120 p. ISBN 978-85-420-0893-7.",
    "url": None,
    "nota": "Obra consultada em exemplar digitalizado fornecido pelo pesquisador; edição de 2016."
}


def ler(path):
    if not path.exists():
        raise FileNotFoundError(f"Arquivo não encontrado: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def gravar(path, dados):
    tmp = path.with_name(path.name + ".tmp-revisao")
    tmp.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    g = parser.add_mutually_exclusive_group(required=True)
    g.add_argument('--simular', action='store_true', help='Apenas audita; não grava arquivo')
    g.add_argument('--aplicar', action='store_true', help='Grava os dois JSON, com cópias de segurança')
    args = parser.parse_args()

    revisao = ler(REV)
    linhas = revisao['registros']
    if len(linhas) != 26 or len({r['id'] for r in linhas}) != 26:
        raise ValueError('A revisão deve conter exatamente 26 IDs distintos.')

    canon = ler(CANON)
    geo = ler(MAP)
    catalogo = canon.get('lendas', [])
    features = {f.get('id') or f.get('properties', {}).get('id'): f for f in geo.get('features', [])}
    ids = {r['id'] for r in linhas}
    if len(catalogo) != 26 or {r['id'] for r in catalogo} != ids:
        raise ValueError('Os 26 IDs não coincidem com src/data/dados.json. Verifique a versão do projeto.')
    if any(id not in features for id in ids):
        raise ValueError('Um ou mais IDs não aparecem em public/data/dados.geojson.')
    if 'fontes' not in canon or 'fontes' not in geo:
        raise ValueError('Catálogo de fontes ausente em um dos arquivos.')
    if FONTE_ID in canon['fontes'] and canon['fontes'][FONTE_ID].get('referencia') != FONTE['referencia']:
        raise ValueError(f'{FONTE_ID} já pertence a uma fonte diferente; edite FONTE_ID no script.')

    # Congele todas as coordenadas de origem antes de atualizar qualquer registro.
    origens = {
        r['id']: (r.get('latitude'), r.get('longitude'))
        for r in canon.get('patrimonios', []) + catalogo
    }
    por_id = {r['id']: r for r in catalogo}
    for doc in (canon, geo):
        doc['fontes'][FONTE_ID] = copy.deepcopy(FONTE)

    realizados = []
    pendentes = []
    excluidos = []
    for linha in linhas:
        id = linha['id']
        registro = por_id[id]
        feature = features[id]
        props = feature['properties']
        nivel = linha['nivel_proposto']
        ref = linha['reutilizar_coordenada_de']
        loc = linha['referencia_principal_livro']

        destino = None
        if ref:
            if ref not in origens:
                raise ValueError(f'{id} cita ponto {ref} inexistente no projeto.')
            lat, lon = origens[ref]
            if not all(isinstance(v, (float, int)) for v in (lat, lon)):
                raise ValueError(f'{id}: {ref} não possui coordenadas numéricas.')
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                raise ValueError(f'{id}: coordenadas inválidas na origem {ref}.')
            destino = (float(lat), float(lon))

        # Campo em que as 26 referências bibliográficas são realmente atualizadas.
        for x in (registro, props):
            x['localizacao_nome'] = loc
            x['referencias_territoriais_secundarias'] = linha['referencias_secundarias_e_informacoes_adicionais']
            x['revisao_territorial_2ed'] = {
                'obra': 'Pereira Filho, Histórias de assombração do Aracati, 2. ed., 2016',
                'paginas': [linha['pagina_inicial_livro'], linha['pagina_final_livro']],
                'nivel_proposto': nivel,
                'situacao_coordenada': linha['situacao_coordenada'],
                'local_prioritario': loc,
                'ponto_reutilizado': ref,
                'justificativa': linha['justificativa_e_limites'],
                'origem_referencias': linha['origem_referencias'],
                'revisado_em': '2026-11-18',
            }
            # Preserve a fonte principal já vinculada ao botão "Ver fonte" da interface.
            # O livro é a referência documental prioritária desta auditoria, mas
            # não há URL pública autorizada para indicá-lo como link navegável.
            complementares = list(x.get('fontes_complementares') or [])
            if FONTE_ID not in complementares:
                complementares.append(FONTE_ID)
            x['fontes_complementares'] = complementares
            x['fonte_livro_revisao_territorial'] = FONTE_ID

        if id == 'LD-018':
            # Exclusão por delimitação do MVP, NÃO descarte da narrativa da obra.
            for x in (registro, props):
                x['status_publicacao'] = 'validado_nao_mvp'
                x['decisao_cartografica'] = 'Galego, município de Fortim; catalogada, porém fora do recorte territorial atual do MVP.'
            registro['latitude'] = registro['longitude'] = None
            props['latitude'] = props['longitude'] = None
            feature['geometry'] = None
            props['geometria_disponivel'] = False
            excluidos.append(id)
            continue

        if destino:
            lat, lon = destino
            for x in (registro, props):
                x['latitude'] = lat
                x['longitude'] = lon
                x['nivel_representacao'] = nivel
                x['precisao_espacial'] = {'T1':'especifica','T2':'territorial','T3':'municipal'}[nivel]
                x['decisao_cartografica'] = (
                    f'Referência bibliográfica: {loc}. ' + linha['justificativa_e_limites'] +
                    ' A coordenada é referência mapeada no projeto, sem comprovar o episódio literário.'
                )
                x['ponto_referencia'] = {
                    'nome': loc,
                    'tipo': 'associado' if nivel == 'T1' else 'territorial',
                    'observacao': linha['justificativa_e_limites'] + ' Coordenada reutilizada de '+ref+'.',
                }
            feature['geometry'] = {'type':'Point','coordinates':[lon,lat]}
            props['geometria_disponivel'] = True
            realizados.append(id)
        else:
            # A posição existente não foi alterada: não confundir dado do livro com geocodificação.
            for x in (registro, props):
                x['decisao_cartografica'] = (
                    'REFERÊNCIA LITERÁRIA REVISADA; COORDENADA A CONFERIR. ' +
                    linha['justificativa_e_limites'] +
                    ' O marcador atual, se existente, permanece provisório e não deve ser apresentado como destino exato.'
                )
                if x.get('ponto_referencia'):
                    p = copy.deepcopy(x['ponto_referencia'])
                    p['observacao'] = x['decisao_cartografica']
                    x['ponto_referencia'] = p
            pendentes.append(id)

    for doc in (canon, geo):
        doc.setdefault('metadata', {})['revisao_territorial_2ed_2016'] = {
            'data': '2026-11-18',
            'fonte_documental_revisao': FONTE_ID,
            'catalogo_total': 26,
            'reutilizacoes_de_coordenadas_cartografadas': len(realizados),
            'coordenadas_a_conferir': len(pendentes),
            'fora_do_mvp': excluidos,
            'integridade': 'O ponto não prova o acontecimento da narrativa.',
            'situacao': 'revisao_documental_concluida_geocodificacao_parcial',
        }

    # Pré-validação cruzada, antes de gravar.
    for linha in linhas:
        id=linha['id']
        reg=por_id[id]
        fea=features[id]
        if reg['localizacao_nome'] != fea['properties']['localizacao_nome']:
            raise ValueError(f'Divergência entre JSON e GeoJSON para {id}.')
        if id in realizados:
            a=fea['geometry']['coordinates']
            if a != [reg['longitude'],reg['latitude']]:
                raise ValueError(f'Coordenadas diferentes nos arquivos para {id}.')
    if len(geo['features']) != 42:
        raise ValueError('O GeoJSON deve preservar 42 Features.')

    print(f'26 lendas revisadas documentalmente; {len(realizados)} usam âncoras previamente mapeadas;')
    print(f'{len(pendentes)} ainda exigem confirmação de coordenada; {len(excluidos)} continua fora do MVP.')
    print('Pontos pendentes: ' + ', '.join(pendentes))
    if args.simular:
        print('SIMULAÇÃO: nenhum arquivo foi modificado.')
        return
    for p in (CANON, MAP):
        copia = p.with_name(p.name + '.backup-antes-revisao-2ed')
        if not copia.exists():
            shutil.copy2(p,copia)
    gravar(CANON,canon)
    gravar(MAP,geo)
    print('ATUALIZAÇÃO APLICADA AOS DOIS ARQUIVOS; backups preservados.')
    print('Próximo comando no projeto: npm run test:data && npm run build')
    print('ATENÇÃO: confira os pontos pendentes antes de publicar o deploy.')

if __name__ == '__main__':
    main()
