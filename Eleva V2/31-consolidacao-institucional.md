# Consolidação institucional — em execução

Estado em 07/12/2026: implementação e auditoria em andamento. Este registro centraliza decisões, inventário, provas e pendências da etapa; não substitui o TCC nem declara produto comercial homologado. Base anterior: [prontidão 30](30-prontidao-apresentacao.md), código `7dd7a70` e APK 1.0.1.

## Preservação e publicação

- O texto original de 63 páginas em `alfabeta/Eleva-para-Codex/Eleva-TCC.md` foi relido por intervalos, incluindo contextualização, pesquisa, comercialização, requisitos, UC, modelagem e proposta técnica. Conversão e requisitos originais não serão reescritos para justificar cortes.
- RF001–007/RF009 e RNF001–003/005–006/008 continuam obrigatórios; RF008/RF010 e RNF004/007 desejáveis. As matrizes 03/12/30 mantêm todos os IDs; UC001–014 sem prioridade própria.
- `main` local estava 11 commits atrás do remoto, sem commits exclusivos. Foi atualizada por fast-forward. A branch anterior já estava integralmente publicada. Integração corrente: `feat/consolidacao-institucional`. `TCC Imagens/` e ZIP do usuário preservados.
- Por autorização específica do usuário, autodeploy **desativado** em web, API, identidade e Libras do projeto Railway existente, com vínculo GitHub preservado. Publicar `main` não autoriza reativar esse gatilho, executar migrations remotas ou implantar a revisão.
- Testes visuais novos serão locais. A aplicação publicada permanece na revisão anterior até aprovação de deploy. Nenhum novo ambiente em nuvem ou serviço pago foi criado.

## Decisões e aderência

| Decisão | Classificação / fonte | Aplicação e limite |
|---|---|---|
| Entrada institucional B2G/B2B | Complementar; TCC §§1.2–1.3 pp.13–16, institucional pp.18–19/27–28 | Prioridade comercial sem apagar família, orientação ou cadastro RF001/RF003. Sem ERP, checkout ou sistema licitatório. |
| Manter responsáveis e seus estudantes vinculados | Obrigatório preservar RF001/003/007/009, UC001–004/008–014 | Acesso adulto unificado em permissões; alternância explícita por estudante e acompanhamento. Não compartilhar senha ou herdar poderes docentes. |
| Usuário/senha estudantil sem e-mail pessoal | Complementar ao UC005; solicitação atual | Better Auth continua autoridade de senha. Isolamento servidor e recuperação assistida são condições de entrega; código temporário pode permanecer como alternativa supervisionada, sem ser a entrada principal. |
| Solicitar apresentação comercial | Complementar ao Canvas | Fluxo distinto de explorar demonstração. Canal comercial configurável, confirmação de recebimento distinta de entrega; sem e-mail oficial inventado. |
| Importação CSV por instituição | Complementar a RF003/F09 | Preview, duplicação por referência institucional, erro por linha, autorização e aplicação confirmada. Não deduplicar por nome ou inserir diagnóstico. Excel poderá exportar CSV; suporte nativo XLSX não é prometido sem implementação. |
| Seletores pesquisáveis e filtros visíveis | Compatível RNF001/008 e RF007 | Escola limpa turma/estudante dependentes; aplicar/cancelar/limpar distintos; busca ativa nunca invisível. |
| Referências BNCC consultadas na IA | Compatível RF005/006/009, restrição pedagógica p.37 | Catálogo limitado, versionado, com códigos/fontes verificáveis e trechos selecionados no backend. Não é RAG vetorial nem treinamento. |
| BNCC como rubrica de classificação | Requer validação, não implementar como equivalência | Documento curricular não define limiares do aplicativo ou níveis silábicos. Fontes curriculares separadas das fontes do instrumento; D03/D15 permanecem. |
| Rótulos naturais em seed | Complementar de UX | Ambiente sintético identificado uma vez por contexto. Nunca apresentar nomes/indicadores como clientes ou aprendizagem real. Conteúdo não revisado mantém estado explícito. |
| Acesso a dados pela profissão ou contrato | Incompatível RNF002/003/F02 | Rejeitado: gestores/docentes continuam limitados por concessões. Vínculos institucionais devem ter origem e revogação verificáveis sem remover vínculos familiares independentes. |

## Auditoria e contraposição

Claude Code 2.1.335 disponível e autenticado. Revisão inicial executada sem ferramentas, MCP ou leitura de arquivos privados: recebeu somente material selecionado e verificado contra segredos configurados. [Parecer original](evidencias/claude-consolidacao-inicial.md). Foi uma revisão estática: não afirma ter usado o app, visto capturas ou executado testes.

Achados a verificar e tratar: cadastro invisível no filtro escolar; busca oculta no resumo; limites por IP incompatíveis com turma; origem/revogação institucional; conflitos de reimportação; preferências estudantis por sessão; seleção limitada de catálogo para IA; recuperação da trava após falha. O bootstrap já recupera execuções após reinício: o parecer não tinha esse trecho e seu diagnóstico de trava permanente exige essa ressalva.

Discordância registrada: Claude recomenda manter o código infantil como entrada principal até pesquisa com usuários. A preferência atual do usuário é login convencional; será implementado com recuperação assistida e alternativa supervisionada, sem alegar que foi validado com alunos. Revisão profissional/usabilidade observada continua pendente.

## Sequência e checkpoint

1. Auditoria renderizada antes das alterações e inventário das rotas, componentes e modais.
2. Filtros e correções comprovadas de navegação/estado; testes de regressão.
3. Identidade estudantil, permissões e importação institucional com persistência.
4. Solicitação comercial, onboarding e contextos por público; seed natural com cenário coerente.
5. Base pedagógica oficial integrada à IA, revisão independente final e ensaios visuais.
6. Testes, APK novo, consolidação por fast-forward para `main` e push, mantendo autodeploy desligado.

Não marcar os itens como concluídos antes das provas. Configuração comercial, domínio para envio geral, revisão pedagógica/Libras, aceite Android e validação iOS permanecem dependências externas; a implementação deve continuar nas partes independentes.

## Checkpoint — 08/12/2026 (Claude Code, implementador único)

Concluído e commitado em `feat/consolidacao-institucional`: incremento de filtros/cadastro; login estudantil por usuário e senha; importação CSV; solicitação de apresentação; entrada institucional; base BNCC integrada à IA (uma chamada real); nomes naturais no seed. Validado no ambiente local com Edge/Playwright (capturas `evidencias/depois-*`). Próximo: relatório 33, build e consolidação Git. Deploy e migrations remotas **não** executados.

## Checkpoint — continuação 35, parte 1 (08/12)

- P0 corrigido: vínculos institucionais têm origem (`grants.institution_id`) e são revogados ao desligar da escola ou da turma; titular conferido na aplicação da importação; turma sem titular é avisada; novo `POST /classrooms/{id}/teacher`. Reprodutor do Codex: 404/404.
- Credenciais: criar separado de redefinir; lote com resultado por item; recuperação só de quem nunca entrou; limites de login no banco.
- Importação de professores (associa contas existentes) e retenção de 180 dias dos contatos comerciais.
- Migration nova `a27c4e91b5d0` (testada em SQLite, inclusive backfill; PostgreSQL não executado, daemon Docker desligado).
- 128 backend, 68 frontend, tsc/eslint ok. Próximo: IA/gabaritos, auditoria visual, APK, publicação.

## Checkpoint — continuação 35, final (08/12)

IA com verificação de gabaritos, auditoria renderizada com correções, seed temporal, APK 1.0.3 (4) pedido. 134/8/68 testes. Pendentes: concluir e inspecionar a build, reconferir autodeploy, publicar `main` (usuário), deploy com aprovação própria. Ver seção 0 do relatório 33.

## Checkpoint — publicação autorizada (08/12, Codex)

Usuário autorizou migrations, integração e publicação, pedindo APK somente ao final. `main` integrada por fast-forward e push efetuado. Autodeploy conferido desligado nos quatro serviços. Backup PostgreSQL custom dos schemas de aplicação/identidade, migrations até `a27c4e91b5d0`, metadata e contagens conferidos; deploys de identidade, API e web concluídos. PostgreSQL descartável passou fluxo completo; três processos validaram o limite persistido de login. Novas provas online de isolamento, importações, senha estudantil/retry/revogação, cinco mecânicas/retomada/PDF, duas análises Groq live diferentes e uma autoria live em rascunho. 134/68/8 testes e tipos/lint aprovados. Seed remoto aditivo atualizado e cartões estudantis privados preparados. Sem novo APK. Claude revisa localmente os fluxos visuais restantes, sem mudar código/deploy; relatório esperado em 37. Evidências e limites no [documento 36](36-publicacao-e-testes-online.md).

## Checkpoint — alinhamento com o TCC (08/12, Claude Code)

Documento [38](38-passagem-alinhamento-tcc.md) cumprido: [matriz 39](39-alinhamento-tcc-app.md), [ajustes e roteiro 40](40-ajustes-documentais-e-roteiro-banca.md) e correção de A1, A2, B1–B4 ([resolução no 37](37-auditoria-final-fluxos.md)). 135/69/8 testes, tipos e lint. **Sem deploy, migration remota ou APK**; online segue API/web `720ec4e` e identidade `bd7432c`. Prioridade do grupo: comprovar ou retirar a validação pedagógica e conferir o total da pesquisa.
