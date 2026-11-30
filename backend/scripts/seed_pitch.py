"""Reproducible local presentation dataset; never connects to a remote DB or sends mail."""
import argparse
import json
from datetime import date
from app.core.database import SessionLocal
from scripts.prepare_local import ROOT, require_local_database
from scripts.seed_review import prepare_review, prepare_accounts, ACTORS
from scripts.institution_import import load_rows
from scripts.pitch_data import seed_pitch_data


def write_accounts(accounts):
    path = ROOT / 'identity/ACESSOS-PITCH.local.md'
    labels = {'A': 'Responsável · Ana', 'B': 'Responsável · Bruno',
              'P': 'Professor · Marina', 'Q': 'Professor · Paula',
              'G': 'Gestão · Gustavo', 'H': 'Gestão · Helena'}
    lines = ['# Acessos locais da apresentação', '',
             'Somente http://localhost:8081. Contas fictícias com identidade Better Auth real local. Não são contas de produção.', '',
             '| Pessoa | E-mail | Senha temporária |', '|---|---|---|']
    for key, label in labels.items():
        value = accounts[key]
        lines.append(f"| {label} | {value['email']} | {value['password']} |")
    lines += ['', '## Percursos', '',
              '- G: gestão das escolas Horizonte e das Nuvens; H: gestão da Escola Jardim. A escolha do contexto é feita após entrar.',
              '- P: turmas nas escolas Horizonte e das Nuvens; Q: turmas da Escola Jardim. Compartilhar aula não compartilha estudantes.',
              '- A/B: acompanham somente seus vínculos. Valentina é o cenário independente de A, sem matrícula escolar.',
              '- Em um estudante: Preparar acesso do estudante → Gerar código. Saia da conta adulta; em Sou estudante, use o código uma vez.',
              '- O código não é senha de adulto, expira em15 minutos e abre apenas a jornada daquele estudante. Sessão de até8 horas, sujeita a revogação.',
              '- Para trocar contas, use Perfil → Sair da conta; não reutilize abas adultas durante uma entrega de dispositivo ao estudante.',
              '- Dados históricos são eventos sintéticos. Níveis não estão confirmados e conteúdos não foram aprovados pedagogicamente.',
              '- O seed não chama IA. Exemplos pré-gerados ficam identificados; chamadas reais são um teste separado.',
              '', 'Arquivo privado ignorado pelo Git. Não incluir no APK, slides, prints ou repositório.']
    path.write_text('\n'.join(lines) + '\n', encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--local-development', action='store_true', required=True)
    parser.add_argument('--reference-date', type=date.fromisoformat, default=date(2026, 11, 30))
    args = parser.parse_args()
    require_local_database()
    accounts, base = prepare_review()
    actors = {**ACTORS, 'H': ('Helena', 'teacher', 'helena')}
    accounts = prepare_accounts(ROOT / 'identity/review-accounts.local.json', actors)
    rows = load_rows(ROOT / 'backend/demo/estudantes-pitch.csv')
    with SessionLocal.begin() as db:
        receipt = seed_pitch_data(db, {k: v['id'] for k, v in accounts.items()}, base, rows, args.reference_date)
    (ROOT / '.eleva-local/seed-pitch.local.json').write_text(json.dumps(receipt, indent=2, ensure_ascii=False), encoding='utf-8')
    write_accounts(accounts)
    print('Carga do pitch pronta: 6 contas adultas, 3 escolas do roteiro e22 estudantes fictícios (inclui1 independente).')
    print('Novos registros: ' + str(sum(receipt['created'].values())) + '. Dados e revogações anteriores foram preservados.')
    print('Acessos privados: identity/ACESSOS-PITCH.local.md. O seed não enviou e-mails nem chamou IA.')


if __name__ == '__main__':
    main()
