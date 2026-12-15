# Fechamento mobile para apresentação

## Pedido vigente
Usuário relatou na web 1.0.7: disponibilização perdida entre ações de aula/trilha, utilização no mesmo painel sem hierarquia, lista enorme de valores ao expandir gráficos e Início do gestor parecido com Escolas. Quer corrigir os percursos mobile, revisar acessibilidade/VLibras, preparar Matheus e um aluno sintético principal com aulas/trilhas/histórico coerentes e roteiro curto, publicar e gerar APK ao final. Link pode ser usado na apresentação, sem afirmar prontidão irrestrita de produção. Validar com evidências; sem promessas de conformidade.

Base main 9418387; código publicado 7109f52; 148 testes frontend/53 suítes, tipos/lint/exports aprovados. APK existente 1.0.6; candidato fonte 1.0.7/code8 ainda não compilado. Preservar ZIP do usuário, dados, credenciais e permissões. Sem upgrade pago. Autodeploy desligado.

## Responsabilidades exclusivas
- **Codex:** ManagerHome e seus testes; relatórios TrendChart/TimelineChart e componente comum de consulta por dia; acessibilidade/Settings/Profile/Root e versão/build. Integração, navegador e publicação/APK. Início de gestor deve apresentar resumo, Escolas administrar estrutura; evitar duas entradas iguais sem inventar agregações.
- **Antigravity CLI real:** lessons/LibraryScreen, AssignSheet, BuilderScreen e trails/CatalogScreen, com testes. Uma ação principal de disponibilizar, edição/compartilhamento/arquivo/exclusão secundários; utilização numa visão delimitada com destinatários e situação, não longa lista indistinta. Preservar versão e seleção escola→turmas→alunos, permissões, páginas de uso e confirmação de exclusão. Não tocar charts/manager/root/shared/data/backend. Relatório61-mobile-conteudo.md.
- **Claude Code CLI real:** backend e scripts de preparação do cenário principal, auditoria de apresentação, contratos adicionais de resumo institucional se realmente necessário (com testes). Leia dados privados sem imprimir segredos. Confirmar Matheus existente, seus perfis e vínculos reais, escolher um aluno existente inteiramente sintético e um roteiro coerente. Usuário autorizou organizar dados da apresentação: qualquer escrita remota exige identificar Neon/schema/ambiente e alvos sintéticos explicitamente, backup verificado novo, transação e proteção contra repetição; sem reset, remoção de histórico, fabricação de aprovação pedagógica, mudança de senha pessoal ou bypass master. Preferir completar aula/trilha/avaliação/observações pelos comandos/casos de uso existentes. Sem estatísticas paralelas; relatórios derivados de eventos. Não chamar IA desnecessariamente. Credenciais do aluno somente em folha local ignorada; documento público sem senha. Relatório62-cenario-principal-banca.md e script reproduzível com guarda.

## Fluxo de trabalho
Agents não fazem commit/push/deploy/APK. Codex reserva browser MCP; abrir CLI real em terminal visível. Skill ux-ui-expert do projeto para UI. Cada um executa testes do escopo, registra contratos e congela arquivos; Codex confere no app, integra, executa checagens finais e publica usando autorização vigente. APK só após código congelado. Não anunciar teste físico Android, leitor de tela completo ou revisão linguística a partir de exportação/web.

## Contratos para o resumo do gestor
Codex solicita avaliação do contrato GET /institutional/overview sem school_id: hoje devolve lista, summary null, igual ao seletor de Escolas. Se tecnicamente simples e seguro, incluir summary e scope='all_authorized_schools' com contagens de escolas/turmas/equipe únicas e estudantes apenas com grants ativos, mantendo escolas paginadas. Nunca somar alunos/atividades duplicados entre escolas. Sem alterar seleção automaticamente nem ampliar acesso. Documentar aqui antes da UI. Pode manter campos opcionais para compatibilidade. Se não viável, Codex pode fazer resumo de acesso sem métricas inventadas e seleção de escola compacta.

### Contrato implementado (Claude, backend) — disponível para a UI

`GET /institutional/overview` (sem `school_id`):

```json
{
  "scope": "all_authorized_schools",
  "school_count": 3,
  "schools": [{"id": "…", "name": "…"}],
  "summary": {
    "school_count": 3, "classrooms": 0, "team_members": 0, "students": 0,
    "completed_tasks": 0, "pending_followups": 0, "pending_assessments": 0,
    "assessments": 0, "observations": 0, "finished_attempts": 0,
    "completed_lessons": 0, "completed_trails": 0, "pending_reviews": 0
  },
  "series": [{"day": "AAAA-MM-DD", "activities": 0, "assessments": 0, "observations": 0}],
  "pagination": {"total": 3, "next_offset": null},
  "note": "…"
}
```

- Os zeros acima só ilustram o formato.
- `summary` cobre **todas** as escolas geridas, não apenas a página de `schools`; não somar no cliente.
- Turmas, equipe (pessoa única entre escolas/turmas) e estudantes sem duplicação. Estudantes e evidências só com grant individual ativo de quem consulta.
- Sem nenhuma escola gerida: `summary: null` (manter o estado de acesso não liberado), `scope` presente, sem `series`.
- Com `school_id`: contrato anterior preservado, mais `scope: "school"` (sem `school_count`). Escola não gerida continua 404.
- Na UI, tratar `scope`, `school_count` e `series` como opcionais (API publicada anterior não os envia).

