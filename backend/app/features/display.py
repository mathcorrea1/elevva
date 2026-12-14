"""Presentation labels do not rewrite immutable content or its synthetic provenance."""

_FIXTURE_TEXT = {
    'Percurso fictício com três encontros. Conteúdos, datas e interações são cenários técnicos, sem aprovação pedagógica.':
        'Três encontros para explorar letras, sílabas e palavras no seu ritmo.',
    'Encontro sintético para comparar registros da mesma versão, sem validação pedagógica.':
        'Explore as palavras e acompanhe suas descobertas.',
    'Um cenário de demonstração para explorar aulas e observar cada descoberta. Não é currículo pedagógico validado.':
        'Explore as aulas e acompanhe cada descoberta.',
    'Demonstração técnica: explorar escolhas e registrar respostas, com apoio do adulto. Conteúdo e ordem aguardam revisão pedagógica.':
        'Explore as opções e registre suas respostas, com apoio quando precisar.',
    'Oito telas com cinco mecânicas para revisão técnica. Conteúdo não validado pedagogicamente.':
        'Oito telas para explorar escolhas, formação de palavras, associações e escrita.',
    'Uma aula reutilizável criada na conta Q, sem validação pedagógica.':
        'Uma aula para observar e reconhecer letras.',
    'Na palavra CASA, podemos observar as partes CA e SA. Estes são exemplos sintéticos para testar o aplicativo, ainda sem revisão pedagógica.':
        'Na palavra CASA, podemos observar as partes CA e SA.',
}


def content_metadata(value, publication_status):
    """Only exact legacy fixture labels in display fields; answers, rules and stored data stay intact."""
    if publication_status != 'synthetic':
        return value
    if isinstance(value, list):
        return [content_metadata(item, publication_status) for item in value]
    if not isinstance(value, dict):
        return value
    result = {}
    for key, item in value.items():
        if key == 'title' and isinstance(item, str):
            result[key] = content_title(item, publication_status)
        elif key in ('description', 'objective', 'instructions', 'instruction', 'text') and isinstance(item, str):
            result[key] = _FIXTURE_TEXT.get(item, item)
        elif isinstance(item, (dict, list)) and key not in ('answer', 'normalization'):
            result[key] = content_metadata(item, publication_status)
        else:
            result[key] = item
    return result


def content_title(title, publication_status):
    if publication_status != 'synthetic':
        return title
    for suffix in (' · cenário fictício', ' · demonstração técnica', ' · demonstração', ' · fictícia', ' · fictício'):
        if title.endswith(suffix):
            return title[:-len(suffix)]
    return title


def assignment_title(assignment):
    revision = assignment.revision if assignment.content_revision_id else None
    return content_title(assignment.snapshot['title'], revision.publication_status if revision else None)
