# Revisão após execução do Claude — 08/12/2026

Base: branch `feat/consolidacao-institucional`, HEAD `b190951`; relatório 33, código e capturas produzidas. Revisão feita pelo Codex, sem alterar produto, publicar código ou executar migrations/deploy. Não foi repetida nesta revisão a suíte completa nem a navegação de todas as telas.

## Resultado

Houve entrega real de código: entrada institucional, login estudantil, importação CSV, solicitação de apresentação, filtros, base pedagógica ligada à IA e seed com nomes naturais. Claude registrou 119 testes backend, 68 frontend e 8 identidade aprovados, além de tipos/lint/exportações. Esses números são o registro da execução dele; não representam auditoria independente integral nem validade pedagógica.

Foram examinados visualmente os prints de entrada estudantil, início docente, filtros e conferência de importação. A entrada está mais direcionada ao contexto institucional e os seletores melhoraram. O início docente permanece próximo da versão anterior: hero grande e ação adicional de IA consomem a primeira área visível, deixando ações operacionais abaixo. A sheet de filtros ainda reúne limpar/cancelar/fechar e ocupa quase toda a altura. Cabe uma rodada objetiva de redução de carga, sem reescrever telas que funcionam.

## P0 — autorização de professor desligado: reproduzido

`backend/app/features/classrooms/imports.py`, função `apply`, cria um `Grant(role='teacher')` para `room.teacher_id` sem conferir se esse docente permanece ativo na escola/turma. O desligamento em `classrooms/staff.py` não altera essa referência titular.

Prova executada exclusivamente no fixture FastAPI/SQLite em memória:

1. Gestor autorizado desativa o docente na equipe e turma: HTTP 200.
2. Gestor importa um estudante novo nessa turma: HTTP 200.
3. O docente desativado consulta o cadastro novo: **HTTP 200 indevido**.
4. O mesmo docente consulta o relatório novo: **HTTP 200 indevido**.

O estudante não existia antes do desligamento; não se trata de preservar um vínculo familiar anterior. [Recibo](evidencias/revisao-autorizacao-2026-12-08.json). Reprodutor privado: `.eleva-local/review-claude-security.py`.

Correção necessária: validar os destinatários institucionais atuais antes da concessão automática; turma sem docente ativo deve ter tratamento explícito no preview/aplicação. Acrescentar teste de regressão com desligamento seguido de importação e tentativa de leitura. Para revogar vínculos institucionais já existentes, definir origem/proveniência sem apagar vínculos familiares/manuais independentes. Não resolver removendo indiscriminadamente todos os grants de uma pessoa.

## P1 — credenciais e falhas parciais: leitura de código

- `learners/credentials.py`, `issue`: POST repetido gera nova senha se já houver cadastro; não recebe chave de idempotência. Retry após perda de resposta pode invalidar o cartão anterior. Separar provisionamento de redefinição deliberada e testar retry/conflito.
- `classrooms/imports.py`, `credentials`: há commit por estudante, mas a resposta só é enviada no fim. Se o provedor falhar no segundo item, o primeiro já foi salvo; numa nova tentativa ele é ignorado por já existir, embora sua senha de uso único não tenha sido entregue. Implementar resultado por item e recuperação segura, sem gravar senhas em texto no banco ou resetar silenciosamente quem já usa o acesso. Reproduzir com falha injetada antes de declarar corrigido.
- Limites de falha permanecem em memória de um processo. Antes de exposição institucional ampla, testar reinício, múltiplos processos e abuso por muitos nomes sem bloquear uma turma legítima.

Esses pontos são achados de leitura, distintos da prova P0 executada. A normalização de espaços já ocorre em `contracts.Input`; não atribuir um suposto bypass por espaços sem considerar esse contrato.

## IA e pedagogia

A BNCC está integrada ao contexto do backend e houve chamada real de criação, conforme recibo do Claude. Houve ambiguidade de gabarito nessa própria resposta; acrescentar instrução não comprova resolução. Preparar pequeno conjunto revisado de exemplos, validar alternativas/gabaritos e repetir a prova. Manter currículo separado da rubrica e revisão humana antes de publicação. Análise individual com a nova base não foi chamada ao vivo nesta sessão; trilhas e análises coletivas por IA não foram entregues. D03/D15 continuam abertas.

## Git, nuvem e APK

- Mudanças estão commitadas na branch de integração, mas ainda não incorporadas nem publicadas na `main`. Claude registrou bloqueio da ferramenta para o comando de publicação; esta revisão não tentou contorná-lo.
- Deploy e migration remotos não executados. Autodeploy havia sido desativado por autorização do usuário; reconferir antes de publicar.
- Consulta real ao Expo nesta revisão: build `1cf72061-dd2a-4eb2-a23f-935868b18eaf`, **1.0.2 (3), IN_PROGRESS**, sem artefato disponível naquele momento. Não é APK já baixado/inspecionado.
- O perfil usa a API online anterior. Novidades ficam desabilitadas por capacidades até implantação compatível; instalar o APK sozinho não habilita login novo/importação.

## Próxima rodada, em ordem

1. Corrigir P0 e adicionar regressão; revisar origem e revogação dos vínculos institucionais.
2. Corrigir retry e entrega parcial de credenciais; ensaiar falhas de identidade sem perda de acesso.
3. Completar auditoria renderizada: listagem docente, construtor, trilhas/executor/retomada, análise, configurações, escuro/contraste/fonte e modais. Refinar início docente e filtros; preservar acessibilidade.
4. Revisar gabaritos/contexto BNCC e repetir chamadas reais pequenas com dados sintéticos. Não converter essa prova em validação pedagógica.
5. Rodar as verificações após as correções, conferir migrations em PostgreSQL de teste autorizado e revisar retenção das solicitações comerciais.
6. Consolidar a `main` e push conforme autorização já existente, resolvendo o bloqueio da ferramenta sem bypass. Conferir autodeploy desligado. Preparar backup, segredo compartilhado e plano de migration; deploy depende de aprovação própria.
7. Acompanhar/inspecionar o APK final e testar no Android real. Se o código mobile mudar, gerar outra build. Só considerar as novidades online após deploy e ensaio integrado.

Dependências do usuário: revisão pedagógica e de Libras; decisões de privacidade/termos para dados reais; remetente verificado e canal comercial; teste no aparelho. Não há necessidade de recontratar stack, treinar IA ou reconstruir o app.

## Resolução — continuação 35 (Claude, 08/12/2026)

O texto acima é preservado como registro do achado. Detalhes e limites na seção 0 do [relatório 33](33-relatorio-execucao-claude.md).

| Achado | Estado | Evidência |
|---|---|---|
| P0 professor desligado | Corrigido no código; não implantado | `tests/test_institution_authorization.py`; reprodutor retornou 404/404 |
| Repetição trocava senha | Corrigido | Criar separado de redefinir; recibo sem senha |
| Falha parcial no lote | Corrigido | Falha injetada: `created, failed, failed` e recuperação |
| Limites em memória (login) | Passaram ao banco | Não testado com PostgreSQL nem vários processos |
| Gabarito ambíguo | Mitigado, não resolvido | Regras e segunda leitura; o modelo continua errando |
| Início docente e filtros | Ajustados | Capturas `final-*.png` |

A execução do reprodutor gravou o resultado novo em `.eleva-local/claude-review/security-review-result.json`; o recibo `evidencias/revisao-autorizacao-2026-12-08.json` mantém o resultado original. Não houve revisão independente das correções.
