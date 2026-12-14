# UX dos percursos para a apresentação — rodada complementar

## Pedido e ponto de partida
O usuário testou o APK 1.0.6 e relatou dificuldade nos três perfis, quebra de palavra em Acompanhar, cadastro sugerido sem turma e botões redundantes/desiguais. Prioridade: simplificar caminhos sem reescrever o produto ou remover requisitos. Base main 818ba54, API/web/Libras publicados, migration c9d4e1f7a230 e 44 verificações remotas. APK 1.0.6 obtido pelo usuário; mudanças desta rodada ainda precisam ser distinguidas dele. ZIP e dados existentes preservados.

## Responsabilidades sem sobreposição
- **Codex:** integração, navegação por perfil, abas compartilhadas, indicadores responsivos, validação independente e documentação. Professor: Início / Alunos / Aulas / Trilhas / Perfil; rotas anteriores preservadas. Configuração, Git e eventual publicação centralizados no Codex.
- **Claude Code CLI real:** TeacherHome, ContextPicker, students/ManagementScreen e students/screens, com seus testes. Início docente enxuto, filtro opcional e percurso adulto de acompanhamento. [Relatório 57](57-ux-docente-acompanhamento.md).
- **Antigravity CLI real:** ManagerHome, Dashboards, learners/Workspace e auth/ProfileScreen, com seus testes. Próximo passo por perfil, menos duplicação, configurações e troca de espaço claras. [Relatório 58](58-ux-gestor-estudante.md).

## Regras
Skill ux-ui-expert lida a partir do ZIP do projeto. Agentes trabalharam em terminais visíveis, sem publicar, migrar banco remoto, gerar APK ou chamar o modelo. Codex reservou o navegador compartilhado e executou percursos com identidades sintéticas no desenvolvimento SQLite/Better Auth local. Azul, Lumi, temas, persistência, vínculos, autoria e relatórios preservados; sem novos contratos ou rubricas. Não confundir screenshots web com testes no Xiaomi.

## Integração
Codex corrigiu também o espaço proporcional e a rolagem de abas, três indicadores em uma linha na fonte padrão e carregamento de pontos de atenção somente ao abrir. Na revisão independente encontrou e corrigiu um estado indevido do aluno: atividades atribuídas mas bloqueadas pela avaliação inicial não podem aparecer como todas concluídas. Há regressão específica. [Integração 59](59-integracao-ux-percursos.md): 148 testes em 53 suítes, tipos/lint/exports aprovados; [galeria](evidencias/ux-percursos-galeria.html). Aceite físico separado.

## Nota Claude Code — frente docente/acompanhamento CONGELADA (14/12/2026)
Arquivos congelados para integração: features/workspace/TeacherHome(.test).tsx, ContextPicker(.test).tsx, features/students/ManagementScreen(.test).tsx, screens(.test).tsx. Detalhes em 57-ux-docente-acompanhamento.md.

Comunicados ao Codex (rótulos que mudaram):
- Estudante: abas Registros (inicial) / Atividades / Cadastro, no lugar de Aprender / Acompanhar / Perfil.
- ContextPicker: "Filtrar por turma", "Trocar turma", "Filtrar por turma e período", "Trocar turma ou período". Também afeta Relatórios.
- Professor vê "Alunos"/"aluno" em ManagementScreen; rota e aba interna continuam Estudantes/Children.
- TeacherHome não tem mais atalhos de Aulas/Trilhas: depende das abas Aulas e Trilhas em journeys.
Sem alteração em shared/ui, navegação, backend ou contratos. Sem commit/push/deploy/build.

## Nota Antigravity CLI — frente gestor/responsável/estudante/perfil CONGELADA (14/12/2026)
Arquivos congelados para integração: `features/workspace/ManagerHome(.test).tsx`, `features/workspace/Dashboards(.test).tsx`, `features/learners/Workspace(.test).tsx`, `features/auth/ProfileScreen(.test).tsx`. Detalhes completos em `58-ux-gestor-estudante.md`.

Comunicados ao Codex (rótulos e contratos preservados):
- `ManagerHome`: card de `Próximo passo` prioriza `Gerenciar turmas e equipe` (`Schools`) quando escola ainda sem turmas/estudantes ou `Ver relatórios da escola` (`Reports`) + `Revisar acompanhamentos` (`Children`) quando ativa, sempre com linha complementar sem CTA repetido (`Turmas e equipe` ou `Relatórios da escola`).
- `Dashboards` (`GuardianHome`): estado vazio unificado em um único hero com Lumi + `Adicionar estudante` e `Vincular estudante por código` (sem repetir `Explorar trilhas`); com 1 estudante, card direto `Próximo passo`; seção separada `Resultados e apoio` (`Relatórios e resultados` e `Orientações pedagógicas`).
- `learners/Workspace`: `LearnerHome` mantém uma ação principal no card (`Continuar minha aula` / `Começar minha aula` com executor separado `LessonPlayer`/`Execute`, ou `Explorar minhas trilhas` via `goTo(navigation, 'Trails')` ao concluir tarefas), progresso + conquistas agrupados e linha secundária única `Todas as minhas aulas` (removida linha duplicada `Minhas trilhas`). `LearnerProfile` alinhado ao título `Meu espaço`.
- `ProfileScreen`: seções `Preferências e acesso` e `Apoio`; `Trocar espaço de trabalho` em linha dedicada somente quando `available_journeys.length > 1`; removido CTA duplicado de Configurações dentro de `Ajuda e sugestões`; guia docente atualizado para referenciar `Alunos`, `Aulas` e `Trilhas`.
- Verificação executada: Jest (5 suítes / 15 testes aprovados), `tsc --noEmit` (0 erros) e ESLint nos 8 arquivos (0 erros/avisos). Nenhuma validação física Android alegada. Sem alteração fora do escopo e sem commit/push/deploy/APK.
