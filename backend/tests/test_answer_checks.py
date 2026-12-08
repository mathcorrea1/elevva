from app.features.lessons import answer_checks as checks


def question(kind, prompt, texts, answer, instruction=''):
    return {'id': 'q1', 'kind': kind, 'prompt': prompt, 'instruction': instruction, 'answer': answer,
            'options': [{'id': f'o{i}', 'text': t} for i, t in enumerate(texts)]}


def test_the_ambiguity_seen_in_the_live_run_is_flagged():
    q = question('single', 'Qual palavra tem o mesmo som inicial de "casa"?', ['cavalo', 'sapo', 'copo', 'bola'], 'o0')
    [message] = checks.rules(q)
    assert 'cavalo, copo' in message


def test_wrong_alphabetical_key_from_the_live_run_is_flagged():
    q = question('order', 'Arraste para ordenar as palavras:', ['bola', 'casa', 'sapo', 'cavalo'],
                 ['o1', 'o3', 'o0', 'o2'])
    assert checks.rules(q, 'Organize na ordem do alfabeto.')


def test_sound_is_not_spelling_and_valid_keys_pass():
    soft = question('single', 'Qual tem o mesmo som inicial de "casa"?', ['cebola', 'queijo', 'sapo'], 'o1')
    assert checks.rules(soft) == []
    assert checks.rules(question('single', 'Qual rima com "pato"?', ['gato', 'bola'], 'o0')) == []
    assert checks.rules(question('single', 'Escolha.', ['Bola', 'bola'], 'o0')) == ['Há alternativas repetidas.']


def lesson(q):
    return {'screens': [{'title': 'Atividade', 'text': 'Leia.', 'question': q}]}


def test_second_reading_never_sees_the_key_and_reports_disagreement():
    q = question('single', 'Qual rima com "pato"?', ['gato', 'rato', 'bola'], 'o0')
    seen = {}

    def solve(payload, instruction, schema):
        seen.update(payload)
        return {'answers': [{'id': 'q1', 'indices': [0, 1], 'words': [], 'ambiguous': False}]}
    result = checks.review(lesson(q), solve)
    assert 'answer' not in str(seen) and result['second_reading'] == 'done'
    assert 'diferente' in result['doubts'][0]['message']

    def broken(*args):
        raise TimeoutError
    assert checks.review(lesson(q), broken) == {'second_reading': 'unavailable', 'doubts': []}


def test_written_answers_and_missing_media_are_questioned():
    q = question('text', 'O que usamos para apagar o quadro?', [], ['borracha'])
    result = checks.review(lesson(q), lambda *a: {'answers': [
        {'id': 'q1', 'indices': [], 'words': ['apagador'], 'ambiguous': False}]})
    assert 'apagador' in result['doubts'][0]['message']
    heard = question('single', 'Escute o som e escolha a figura.', ['pato', 'gato'], 'o0')
    assert 'imagem' in checks.rules(heard)[0]


def test_syllables_that_do_not_build_the_named_word_are_flagged():
    q = question('order', 'Forme a palavra.', ['ta', 'bla', 'qu'], ['o2', 'o0', 'o1'])
    q['feedback_correct'] = 'Você formou "quadro".'
    assert 'qutabla' in checks.rules(q)[0]
