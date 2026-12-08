# Publicação e testes online — 08/12/2026

Continuação autorizada pelo usuário após a execução do Claude. **Não foi gerado outro APK.** O ambiente continua sendo uma demonstração com dados sintéticos, não uma liberação para estudantes reais.

## Publicação

- `feat/consolidacao-institucional` integrada por fast-forward à `main`, preservando histórico e arquivos do usuário. Push efetuado em `https://github.com/mathcorrea1/elevva`.
- Autodeploy conferido desligado nos quatro serviços existentes: web, API, identidade e Libras. Não foi contratado plano nem provisionado outro serviço.
- Identidade: deploy `c079e6de-4259-4356-910e-4ba0730b8c06`, fonte `bd7432c`, sucesso.
- API: deploy `52ab4063-5ebd-4132-91a2-ff6e74856e9d`, fonte `720ec4e`, sucesso.
- Web: deploy `632c2738-88c6-4332-8b94-86f196efb111`, fonte `720ec4e`, sucesso. Commits posteriores de documentação/roteiros não significam novo deploy automático.
- Libras: serviço público isolado preservado, sem necessidade de rebuild nesta rodada.
- `STUDENT_IDENTITY_SECRET` configurado igualmente na API e identidade, exclusivamente no servidor. Atualização sem deploy automático; serviços implantados explicitamente na ordem identidade → API → web. Nenhuma chave foi incluída no frontend ou nos documentos.

## Banco e backup

Alvo conferido: banco `neondb` do endpoint Neon já utilizado pelo projeto; schemas `eleva` e `eleva_identity`, distintos de `neon_auth`.

Backup lógico PostgreSQL em formato custom, contendo aplicação e identidade, salvo em `.eleva-local/backups/` (privado e ignorado). SHA-256 `35f011b71164c78da7acbd616371002388b9b4209d5d15ce70adc50e56f8e54a`. O arquivo tem 182.166 bytes; o índice foi lido com `pg_restore --list`. Isso comprova leitura do arquivo, **não uma restauração integral ensaiada**. Não apagar esse backup antes da aceitação da versão.

O Neon está em PostgreSQL 18.7; a ferramenta 17 existente não era compatível. Foram obtidos os utilitários oficiais EDB 18.7 em pasta privada, com assinatura válida do publicador no executável, sem instalar servidor PostgreSQL.

Aplicadas `f10a2b7c9d31` e `a27c4e91b5d0`, partindo de `c51e68d9a240`. Nova revisão confirmada e execução repetida sem alteração adicional. A comparação de metadata passou após corrigir a identificação da tabela interna `alembic_version` refletida pelo `search_path`. Essa tabela não é uma tabela de domínio a remover. As contagens das tabelas preexistentes permaneceram iguais imediatamente após as migrations, antes dos testes sintéticos posteriores.

Evidência: [migration](evidencias/deploy-2026-12-08-migration.json). Não foi alterado o schema de autenticação externo do Neon.

## Verificações efetivamente executadas

- **134 testes backend, 68 frontend em 30 suítes, 8 identidade**, aprovados nesta rodada. TypeScript e ESLint aprovados. Aviso existente de depreciação Starlette/httpx, sem atualização ampla de dependências.
- Cadeia completa de migrations e Better Auth em schemas temporários PostgreSQL: cadastro de quatro contas, sessão real, isolamento, convite/aceite, avaliação, atividade, persistência após reabrir conexão, relatório, revogação e logout. IA indisponível não impediu histórico/núcleo. Os schemas exclusivos dessa prova foram removidos; dados do aplicativo preservados. [Prova PostgreSQL](evidencias/postgres-live.json).
- Três processos independentes concorrendo sobre o limite de login no PostgreSQL: 15 reservas, 8 admitidas antes de verificar senha; novo processo continuou bloqueado pelo estado persistido. Prova em schema temporário exclusivo, removido ao final. [Concorrência](evidencias/deploy-2026-12-08-concurrency.json).
- No Railway: contas adultas A/B/P/Q/G/H, negação entre contas, visão institucional autorizada, criação/vínculo de estudante, avaliação sintética, aula com cinco mecânicas, publicação explicitamente sintética, compartilhamento sem conceder acesso ao estudante, atribuição, rascunho/retomada, conclusão idempotente, relatório com cinco respostas corretas e PDF privado/autorizado. Revogação de vínculo e do acesso de estudante verificadas. [Provas online](evidencias/deploy-2026-12-08-live.json).
- No Railway: importação CSV com repetição sem duplicação; importação docente associa **contas já existentes**, não cria contas de professores; login estudantil usa identidade real; provisionar novamente retorna conflito sem trocar senha; reset repetido não troca a senha outra vez e encerra sessão anterior; professor desligado perde acesso, inclusive a estudante importado depois. [Prova institucional](evidencias/deploy-2026-12-08-institutional.json).
- Duas análises individuais Groq `openai/gpt-oss-120b`, `origin=live`, evidências e resultados diferentes; uma geração real de aula com quatro telas, convertida em rascunho. Nada publicado automaticamente e nenhuma validade pedagógica presumida. Referências/request IDs constam no recibo online.
- Navegação web publicada: onboarding → Escola → gestão autorizada; onboarding → Estudante → login convencional → início → trilhas. Capturas `deploy-2026-12-08-*-online.png` em `evidencias/`. A revisão dos demais fluxos locais está delegada ao Claude e será registrada no documento 37.

O roteiro privado antigo precisou de três correções para executar a prova atual: chaves novas por execução (um código antigo corretamente expirava), distinção das escolas adicionais de verificação e decodificação do PDF no contrato JSON/base64. Esses ajustes não são correções do produto nem motivos para retirar verificações de autorização.

## Como testar

Web: **https://web-production-56933b0d.up.railway.app/**.

Contas adultas fictícias: `identity/ACESSOS-RAILWAY.local.md`. A/B são responsáveis; P/Q, docentes; G/H, gestores. Na aba Escola, gestor e professor usam a mesma entrada; as permissões definem o espaço. O responsável tem entrada própria secundária.

Dois cartões de estudantes: `identity/ACESSOS-RAILWAY-ESTUDANTES.local.md`, cenários Alice e Heloísa. Não compartilhar senha de conta real. Essas senhas são locais/privadas e não estão no Git/APK. O seed sintético remoto foi reaplicado de forma aditiva para incluir histórico temporal; os testes também deixaram escola e estudantes identificados como verificação técnica. Não tratá-los como usuários/clientes reais.

O APK 1.0.3 já existente usa essa mesma API remota e passa a receber as novas capacidades do servidor. **Não foi gerada uma nova versão nem realizado aceite no Android nesta rodada.** Se o código mobile mudar após a revisão visual, gerar somente a versão final solicitada pelo usuário.

## Limites e continuidade

- Revisão pedagógica D03, termos/liberação de dados reais D15 e produção/revisão de vídeos em Libras continuam externos. As verificações adicionais da IA mitigam erros, mas o modelo ainda pode produzir gabaritos incorretos.
- Cadastro público/e-mail geral permanecem indisponíveis com remetente Resend de teste. A confirmação/recuperação do e-mail do operador foi testada em fase anterior, não repetida agora. Para amigos, usar as contas sintéticas provisionadas. Ainda faltam domínio/remetente verificado e canal comercial oficial.
- Finalizar a auditoria visual do documento 37 e corrigir eventuais problemas reproduzidos antes do APK final. Não confundir as exportações e o uso web com TalkBack, instalação Android ou validação iOS.
- Acompanhar o crédito/prazo trial do Railway. Não foi ativado pagamento automático nem assumida hospedagem gratuita permanente.
