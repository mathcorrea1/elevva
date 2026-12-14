# Estabilização após teste do APK — 14/12/2026

## Contexto compartilhado e autoridade

O usuário testou o APK 1.0.5 e encontrou falhas reais. A entrega anterior é uma base publicada, **não uma aceitação final**. Pedido integral vigente: `C:/Users/math_/.codex/attachments/e12fcd49-7b36-46db-b6bf-ee6423a470d8/Pasted text.txt`. Ler integralmente. Apresentação em 16/12. Não reconstruir o aplicativo. O trabalho desta rodada fica local; publicar ou alterar produção exige nova autorização concreta. Nenhum seed destrutivo, reset, descarte de trabalho, upgrade pago ou credenciais em relatórios/terminal. Não executar chamadas autenticadas de escrita remotas.

## Base conhecida

- Git: main `bf02622`, com documentação da entrega anterior ainda em acabamento no começo desta rodada. Preservar alterações.
- App: `alfabeta/`, React Native 0.79 / Expo 53 / React 19 / TypeScript, React Navigation, Zustand para sessão, temas reativos semânticos. Não mudar stack.
- Backend: `backend/`, FastAPI/Pydantic/SQLAlchemy/Alembic; SQLite descartável de desenvolvimento, PostgreSQL Neon final.
- Identidade: `identity/`, Better Auth. Segredos apenas nos arquivos locais ignorados. Nunca imprimir seu conteúdo.
- Hospedagem existente: Railway; autodeploy desligado. Não publicar nesta rodada.
- IA: backend → Groq `openai/gpt-oss-120b`, instruções versionadas em Markdown, contexto BNCC em `knowledge.py`; revisão humana, sem diagnóstico, nível só confirmado separadamente. Não treinar modelos nem trocar fornecedor.
- Baseline anterior: 153 testes backend, 80 frontend, 8 identidade; typecheck/lint/export web e Android JS. Esses testes não cobriram o Xiaomi físico, em que o usuário constatou falhas.
- Dados: 22 alunos sintéticos principais, 18 aulas ilustradas novas e 128 tentativas reais de seed protegido, três escolas/turmas principais; preservar identidades e histórico. Relatórios devem derivar dos mesmos eventos, sem estatísticas paralelas.
- Documento de referência: `49-fechamento-integrado-20261214.md`, `47-contratos-fechamento-20261214.md`, `44-roteiro-apresentacao-20-minutos.md`; FRDs F01–F11, 00-regras-comuns, 03/12 rastreabilidade. TCC em `alfabeta/Eleva-para-Codex/` e pacote `TCC-Eleva-md/`. RF009 orientações e UC011 vínculos adulto-aluno permanecem; podem mudar de posição, não desaparecer.
- Design: azul/branco, Lumi, Trilhas como referência. Preservar componentes e tokens; não redesign indiscriminado. Termos Alunos/Estudantes na UI. Sem diagnósticos impostos para adaptações.

## Divisão de arquivos desta rodada

**Codex:** coordenação, integração, navegação/segurança de área Android (`src/app/ElevaRoot.tsx`, arquivos nativos Android se necessário), identidade `/me` e seleção de perfis reais, quadro de contratos, documentação final e validações independentes. Não editar arquivos dos agentes enquanto estiverem em execução sem combinar via documento.

**Claude Code (CLI real):** backend de relatórios/IA/distribuição de aulas e trilhas, permissões desses módulos, medição SQL/latência; frontend **somente** `src/shared/data/` (hooks/paged/cache), `src/shared/http/` e contratos quando necessário. Testes correspondentes. Não editar telas/components/navigation/accessibility, identidade `/me`, versão/build/env, docs de outros agentes. Documentar endpoints/DTO novos para o responsável pela UI. Sem commit/push/deploy nesta rodada, Codex integra.

**Antigravity (CLI real, instalação/autenticação em verificação):** telas frontend, componentes compartilhados, acessibilidade/VLibras, onboarding e perfil visual. Não tocar backend, hooks/data/http/contracts, `src/app/ElevaRoot.tsx`, native/build/env. Se API necessária, registrar contrato e aguardar implementação do Claude. Não inventar integração concluída. Sem commit/push/deploy. Usar e ler a skill `ux-ui-expert.skill` (arquivo ZIP na raiz, SKILL.md interno) se útil, e registrar uso efetivo.

Não simular participação. Cada agente registra arquivos, causas, alterações, testes executados e limites no próprio relatório: Claude `51-engenharia-estabilizacao.md`; Antigravity `52-ux-acessibilidade-estabilizacao.md`. Discussões/contratos adicionais na seção abaixo. Codex revisará cruzado e executará integração independente.

## Prioridades de correção

1. P0: relatórios detalhados/timeouts, erro `Recorte de evidências excede limite`, carregamentos frequentes. Investigar SQL/N+1, payloads, limites de snapshot, foco/AppState e duplicações. Não apenas elevar timeout. Cache por identidade/escopo com invalidação em mutações/logout/revogação.
2. P0: criar/editar/revisar/distribuir aulas e trilhas por escola → turmas → alunos opcionais. Recebimento e progresso persistidos, permissões e snapshots preservados. Aula compartilhada não dá acesso a alunos. Consultar utilização/destinatários; exclusão apenas rascunho não referenciado, sem apagar histórico.
3. P0: Safe Area Xiaomi, navegação, teclado/fontes/contraste/foco. Não afirmar teste físico ou VoiceOver sem executá-lo.
4. P1: simplificar biblioteca (abas de origem + filtros), gestor (Início resumo / Escolas estrutura / Relatórios acompanhamento), tirar acompanhamento individual de Trilhas do professor. Ações claras Criar/Explorar trilhas e atribuir por turma. Inputs/filtros com alturas coerentes e sem rótulos espremidos.
5. P1: remover dock flutuante global de IA e mão, oferecer IA contextual em Estudantes/Relatórios/Aulas; manter acesso claro a acessibilidade centralizada em Configurações. Sugestões em Ajuda. Preservar login e solicitação institucional. Onboarding curto/opcional por perfil.
6. P1: VLibras em contexto claro; widget web não é nativo. Não transmitir dados privados automaticamente. Avaliar tradutor adulto de instruções com consentimento e limite; testar avatar/erros/foco, não confundir TTS com TalkBack nem vídeo inexistente com integração concluída. Conteúdo essencial em Libras continua dependente de mídias revisadas ainda não fornecidas.

## Indícios que devem ser reproduzidos antes de concluir

- `shared/data/hooks.ts`: limpa dados no blur e recarrega em todo foco; assinaturas AppState por recurso podem recarregar telas ocultas. `paged.ts`: reset a cada foco. Preservar as proteções existentes de epoch/path/sessão.
- `backend/app/features/ai.py` rejeita snapshot acima do orçamento ao invés de selecionar evidências dentro dele. Não truncar JSON ou descartar IDs/fontes silenciosamente.
- Relatórios usam agregações e consultas em `features/reports/cohort.py` e `learning.py`. Medir antes/depois com dados locais existentes. Não transformar relato de latência em resultado inventado.
- `/me` apresenta guardian/teacher para todo adulto, mesmo sem vínculos. Codex corrigirá para vínculos reais, sem usar profissão como permissão de leitura global.
- Navegação native-stack oculta cabeçalho inicial e usa insets no conteúdo; cabeçalhos e edge-to-edge precisam investigação, não padding fixo em cada tela.
- RF009 orientações é obrigatório. UC011 "Recebi convite" é vínculo adulto-aluno, não convite de compartilhamento pedagógico; contextualizar sem eliminar o fluxo.

## Contratos / comunicação entre agentes

Escrever abaixo decisões e pedidos de API com método, caminho, campos e estados. Ler esta seção antes de alterar um contrato compartilhado.

## Estado da execução

- Recuperação do pedido e do baseline realizada pelo Codex. Nova auditoria em andamento; nenhuma correção desta rodada foi publicada.
- Instalador oficial Antigravity baixado para inspeção, SHA-256 `51c2cb4fada22ce0228da71b9506370383d6544bfebcec85fe7616a52b805344`; baixa manifesto oficial, verifica SHA-512 e instala `agy.exe`. Participação ainda não iniciada.
