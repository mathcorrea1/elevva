"""Explicit add-only synthetic demo provisioning; never runs from startup or touches external schemas."""
import argparse,json
from pathlib import Path
from urllib.parse import urlsplit
from datetime import date
from sqlalchemy import select
from app.core.config import settings
from app.core.database import SessionLocal
from app.features import models as m
from scripts.review_data import seed_review_data
from scripts.pitch_data import seed_pitch_data
from scripts.institution_import import load_rows

ROOT=Path(__file__).resolve().parents[2]
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--expected-host',required=True);p.add_argument('--expected-database',required=True);p.add_argument('--apply',action='store_true',required=True);a=p.parse_args()
    cfg=settings();target=urlsplit(cfg.database_url)
    if target.hostname!=a.expected_host or target.path[1:]!=a.expected_database or cfg.database_schema!='eleva' or cfg.eleva_env!='demo' or not cfg.demo_synthetic_content or cfg.enable_test_identities:
        raise SystemExit('Target guard rejected. Nothing written.')
    accounts=json.loads((ROOT/'.eleva-local/railway/demo-accounts.local.json').read_text(encoding='utf-8'))
    if set(accounts)!=set('ABPQGH') or any(not v['email'].endswith('.demo@eleva.example.invalid') for v in accounts.values()):raise SystemExit('Use only operator-provisioned synthetic subjects.')
    actors={k:v['id'] for k,v in accounts.items()}
    with SessionLocal.begin() as db:
        for label,name in [('A','Ana'),('B','Bruno'),('P','Marina'),('Q','Paula'),('G','Gustavo'),('H','Helena')]:
            if not db.get(m.Adult,actors[label]):db.add(m.Adult(id=actors[label],display_name=name+' · demonstração',profession='guardian' if label in 'AB' else 'teacher'))
        db.flush()
        base=seed_review_data(db,actors,reference_day=date(2026,11,30),authorized_demo=True)
        receipt=seed_pitch_data(db,actors,base,load_rows(ROOT/'backend/demo/estudantes-pitch.csv'))
        # Explicit institutional and individual grants, never occupation-based access.
        for room_index,label,student_keys in [(0,'G',['lia','theo','nina']),(3,'G',[])]:
            room=db.get(m.Classroom,base['classrooms'][room_index])
            if not db.scalar(select(m.SchoolAccess.id).where(m.SchoolAccess.school_id==room.school_id,m.SchoolAccess.adult_id==actors[label])):db.add(m.SchoolAccess(school_id=room.school_id,adult_id=actors[label],role='manager',active=True))
            for key in student_keys:
                if not db.scalar(select(m.Grant.id).where(m.Grant.student_id==base['students'][key],m.Grant.adult_id==actors[label])):db.add(m.Grant(student_id=base['students'][key],adult_id=actors[label],role='teacher',active=True))
    (ROOT/'.eleva-local/railway/seed-remote.local.json').write_text(json.dumps({'base':base,'pitch':receipt},ensure_ascii=False,indent=2),encoding='utf-8')
    lines=['# Acessos remotos da demonstração','','https://web-production-56933b0d.up.railway.app','','Contas fictícias provisionadas pelo operador; sem caixa de e-mail ou confirmação por mensagem. Não usar para dados reais.','','| Perfil | E-mail | Senha temporária |','|---|---|---|']
    for label in 'ABPQGH':lines.append('| '+label+' | '+accounts[label]['email']+' | '+accounts[label]['password']+' |')
    lines.extend(['','A/B: responsáveis; P/Q: professores; G/H: gestores. Estudantes usam usuário e senha do cartão gerado por adulto vinculado; código temporário permanece como alternativa supervisionada. Não há senhas de adulto no APK.'])
    (ROOT/'identity/ACESSOS-RAILWAY.local.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
    print('Remote demo provisioned add-only: six adult subjects, three scenario schools and22 synthetic students. Private access sheet saved. No mail or AI called.')
if __name__=='__main__':main()
