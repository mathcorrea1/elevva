"""Bounded, versioned selection from the pedagogical Markdown base. No retrieval service, no training."""
import hashlib
import re
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / 'ia' / 'pedagogia'
CATALOG = 'bncc-competencias-e-habilidades.md'
RULES = {
    'creation': ('regras-e-limitacoes-da-ia.md', 'criacao-de-aulas-e-atividades.md',
                 'alfabetizacao-e-progressao.md', 'inclusao-e-acessibilidade.md'),
    'analysis': ('regras-e-limitacoes-da-ia.md', 'avaliacao-e-analise-de-desempenho.md',
                 'intervencoes-pedagogicas.md', 'inclusao-e-acessibilidade.md'),
}


def read(name):
    return (ROOT / name).read_text(encoding='utf-8')


@lru_cache
def catalog():
    text = read(CATALOG)
    skills = {code: {'code': code, 'stage': stage, 'text': body.strip()} for code, stage, body in
              re.findall(r'^- \*\*(E[IF]\d\d[A-Z]{2}\d\d)\*\* \(([^;]+); p\. \d+\) — (.+)$', text, re.M)}
    focus = {level: [c.strip() for c in codes.split(',')] for level, codes in
             re.findall(r'^- foco `([a-z-]+)`: (.+)$', text, re.M)}
    if not skills or not focus or any(c not in skills for codes in focus.values() for c in codes):
        raise RuntimeError('Catálogo pedagógico inconsistente')
    version = re.search(r'`(bncc-recorte-\d+)`', text).group(1)
    return {'skills': skills, 'focus': focus, 'version': version,
            'hash': hashlib.sha256(text.encode()).hexdigest()}


def select_skills(level, limit=5):
    data = catalog()
    # The old generic "silabico" record maps to the closest focus without relabelling the student.
    codes = data['focus'].get('silabico-com-valor' if level == 'silabico' else level, [])
    return [data['skills'][code] for code in codes[:limit]]


def instructions(operation):
    """The "Regras para a IA" section of each document that applies to this operation."""
    blocks = []
    for name in RULES[operation]:
        match = re.search(r'^## Regras para a IA\n(.*?)(?=^## |\Z)', read(name), re.M | re.S)
        if not match:
            raise RuntimeError('Documento pedagógico sem regras: ' + name)
        blocks.append(match.group(1).strip())
    return '\n\n## Base pedagógica Eleva (rascunho, não validado por especialista)\n' + '\n'.join(blocks)


def provenance(codes):
    data = catalog()
    return {'version': data['version'], 'hash': data['hash'], 'reviewed': False,
            'skills': [data['skills'][code] for code in codes]}
