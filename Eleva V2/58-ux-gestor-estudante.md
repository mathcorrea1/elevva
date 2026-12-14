# UX dos percursos de Gestor, Responsável, Estudante e Perfil (Antigravity CLI) — 14/12/2026

Estado: **CONGELADO PARA INTEGRAÇÃO E VALIDAÇÃO FINAL DO CODEX** (implementação concluída, testes Jest/TypeScript/ESLint 100% aprovados e evidências visuais 390 px inspecionadas).
Referências lidas integralmente: `Eleva V2/56-ux-percursos-apresentacao.md`, `ux-ui-expert.skill` (`SKILL.md` e `references/accessibility.md`), evidências visuais existentes (`ux-final-estudante.png`, `ux-final-perfil.png`, `ux-final-responsavel.png`) e novas capturas 390 px geradas na rodada (`ux-percursos-gestor-390.png`, `ux-percursos-estudante-390.png`).

## Escopo exclusivo (sem sobreposição)

Arquivos alterados/criados exclusivamente pelo Antigravity CLI (congelados a partir deste registro):
- `alfabeta/src/features/workspace/ManagerHome.tsx` + `alfabeta/src/features/workspace/ManagerHome.test.tsx`
- `alfabeta/src/features/workspace/Dashboards.tsx` + `alfabeta/src/features/workspace/Dashboards.test.tsx`
- `alfabeta/src/features/learners/Workspace.tsx` + `alfabeta/src/features/learners/Workspace.test.tsx`
- `alfabeta/src/features/auth/ProfileScreen.tsx` + `alfabeta/src/features/auth/ProfileScreen.test.tsx`

Nenhum arquivo fora do escopo foi editado (`TeacherHome.tsx`, `ContextPicker.tsx`, `students/ManagementScreen.tsx`, `students/screens.tsx`, `shared/ui/*`, `app/*`, `shared/data/*`, `shared/http/*`, `backend/*`, arquivos nativos/build/env e ZIPs do usuário permaneceram intactos).

## Decisões UX implementadas com `ux-ui-expert.skill`

Princípios aplicados: máximo de 3 níveis de hierarquia por tela, um próximo passo dominante por contexto, eliminação de CTAs repetidos e mapas redundantes de atalhos, agrupamento por proximidade, contraste WCAG AA via tokens (`useTheme()`), áreas de toque ≥ 48 px e compatibilidade com modo escuro, alto contraste, escala de fonte até 1,5× e Safe Area nativa.

### 1. Gestor — `features/workspace/ManagerHome.tsx`
- **Diagnóstico pós-APK 1.0.6:** após selecionar a escola, a tela apresentava apenas indicadores e um CTA para Relatórios, escondendo turmas/equipe em uma frase no subtítulo; escolas ainda sem turmas ou estudantes não recebiam orientação direta de configuração inicial.
- **Implementação:**
  - **Nível 1 (Contexto):** título da escola (preservando seleção automática para 1 escola, busca quando > 5 e paginação) + botão `Trocar` somente quando há múltiplas escolas.
  - **Nível 2 (Indicadores da escola):** `Metrics` com as 4 contagens reais (`Turmas`, `Equipe`, `Estudantes`, `Tarefas concluídas`).
  - **Nível 3 (Próximo passo + gestão complementar sem repetição):**
    - escola sem turmas ou estudantes → card de próximo passo com CTA principal `Gerenciar turmas e equipe` (`Schools`) e linha complementar `Relatórios da escola` (`Reports`);
    - escola ativa com acompanhamentos em aberto → card destacando o total pendente com CTA principal `Ver relatórios da escola` (`Reports`) + ação secundária `Revisar acompanhamentos` (`Children`) e linha complementar `Turmas e equipe` (`Schools`) com contagem real;
    - escola ativa sem pendências → card com CTA principal `Ver relatórios da escola` (`Reports`) e linha complementar `Turmas e equipe` (`Schools`).
  - Estado sem acesso liberado preservado (`Seu acesso ainda não está liberado` → `Abrir meu perfil`).

### 2. Responsável — `features/workspace/Dashboards.tsx` (`GuardianHome`)
- **Diagnóstico pós-APK 1.0.6:** estado vazio exibia dois blocos concorrentes (hero azul com `Explorar trilhas` — redundante com a aba `Trilhas` — seguido por card `Sua primeira jornada` com `Adicionar estudante`); com estudantes, a lista se misturava sem separação visual com relatórios e orientações; com apenas 1 estudante, a pergunta "Quem vamos acompanhar?" adicionava atrito.
- **Implementação:**
  - Remoção do badge em caixa alta redundante acima do título e subtítulo contextual.
  - **0 estudantes:** um único bloco acolhedor com Lumi + CTA principal `Adicionar estudante` (`Children`, `{ add }`) e ação secundária `Vincular estudante por código` (`Children`, `{ invite }`), sem duplicar card vazio nem repetir `Explorar trilhas`.
  - **1 estudante (`total === 1`):** seção `Próximo passo` com card focado contendo `Initial`, nome, situação real e **uma ação principal** (`Iniciar ponto de partida` ou `Continuar acompanhamento`).
  - **2+ estudantes:** seção `Seus estudantes` com lista clara e botão `Ver todos os estudantes` quando paginado.
  - **Seção separada `Resultados e apoio`:** `Relatórios e resultados` (`Reports`) e `Orientações pedagógicas` (`Library`, preservando RF009).
  - Exports existentes (`AIHub`, `Initial`, `DashboardScreen`, `SchoolsScreen`) preservados integralmente.

### 3. Estudante — `features/learners/Workspace.tsx`
- **Diagnóstico pós-APK 1.0.6:** quando todas as aulas prontas estavam concluídas, o card principal não oferecia botão de ação; `Minhas trilhas` aparecia como linha repetida abaixo do card apesar de já existir como aba inferior; conquistas ficavam empilhadas com espaçamento vertical excessivo; `LearnerTrails` vazio não tinha saída direta para aulas; título `Perfil` divergia do rótulo da aba `Meu espaço`.
- **Implementação:**
  - **`LearnerHome` (`Aprender`):** card dominante com o Lumi, selo `Em andamento` quando aplicável, síntese de leitura (`Reading`) e **uma única ação principal** (`Continuar minha aula` / `Começar minha aula`, preservando a separação entre `LessonPlayer` e `Execute`; ou `Explorar minhas trilhas` via `goTo(navigation, 'Trails')` quando todas as tarefas prontas foram concluídas).
  - Progresso (`X de Y atividades concluídas`) e conquistas (`Badge warm`) agrupados em linha compacta com `flexWrap: 'wrap'`.
  - Acesso secundário único `Todas as minhas aulas` (`AssignedLessons`), eliminando a linha duplicada `Minhas trilhas`.
  - **`LearnerTrails`:** texto de progresso claro (`continuar` / `rever trilha`) e ação `Ver minhas aulas` no estado vazio.
  - **`LearnerProfile`:** título alinhado à aba (`Meu espaço`) com seção `Preferências e ajuda` preservando `Configurações`, `Como usar o Elevva` e confirmação de `Sair da conta`.
  - Preservados integralmente: `AndroidHeader`, `SafeAreaInsets`, `TabNavigation`, ocultação de barra durante execução, tema/contraste/escala de fonte e executor separado.

### 4. Perfil Adulto — `features/auth/ProfileScreen.tsx`
- **Diagnóstico pós-APK 1.0.6:** botão `Configurações e acessibilidade` era duplicado na tela principal e dentro do modal `Ajuda e sugestões`; `Trocar espaço` dividia linha com `Editar perfil` (espremendo em fonte ampliada e escondendo os espaços vinculados); texto do guia docente ainda citava `Estudantes` e `Relatórios` como abas em vez de `Alunos`, `Aulas` e `Trilhas`.
- **Implementação:**
  - **Card da conta:** avatar, nome, selo do espaço ativo e `Editar perfil` em largura total.
  - **Seção `Preferências e acesso`:** `Configurações e acessibilidade` em primeiro lugar; `Trocar espaço de trabalho` em `MenuRow` dedicado **somente quando `available_journeys.length > 1`**, exibindo explicitamente o espaço ativo e os espaços reais vinculados; `Meu identificador` preservando compartilhamento/cópia e UC011 (`Vincular estudante por código`).
  - **Seção `Apoio`:** `Orientações pedagógicas` (RF009) e `Ajuda e sugestões`, removendo o CTA repetido de Configurações de dentro da ajuda, atualizando o guia por perfil (`Alunos` / `Aulas` / `Trilhas` para docente; `Início` / `Escolas` / `Relatórios` para gestor; `Estudantes` / `Trilhas` para responsável) e preservando replay do guia rápido, Tradutor em Libras e envio de sugestões (`/feedback` + `FollowupCard`).

## Inspeção visual (capturas 390 px da rodada)
- `Eleva V2/evidencias/ux-percursos-estudante-390.png`: tela `Aprender` cabe em uma única dobra mobile com hierarquia imediata (`Oi, Camila!`, card dominante com Lumi + `Reading` + CTA único `Explorar minhas trilhas`, faixa compacta de progresso + conquistas e única linha secundária `Todas as minhas aulas`).
- `Eleva V2/evidencias/ux-percursos-gestor-390.png`: tela `Início` do gestor com `Escola Horizonte` + `Trocar`, grade 2×2 de `Indicadores da escola` limpa sem quebra de rótulos e card `Próximo passo` priorizando `Ver relatórios da escola` e `Revisar acompanhamentos`, mantendo `Turmas e equipe` logo abaixo sem duplicação.

## Evidências de verificação executadas pelo Antigravity CLI

- **Jest (5 suítes focadas — 4 novas + `ProfileCard.test.tsx`):** **5/5 suítes aprovadas, 15/15 testes aprovados, 0 falhas**:
  - `src/features/workspace/ManagerHome.test.tsx` (3 testes)
  - `src/features/workspace/Dashboards.test.tsx` (4 testes)
  - `src/features/learners/Workspace.test.tsx` (3 testes)
  - `src/features/auth/ProfileScreen.test.tsx` (3 testes)
  - `src/features/auth/ProfileCard.test.tsx` (2 testes)
- **TypeScript (`npm run type-check` / `tsc --noEmit`):** aprovado (0 erros).
- **ESLint específico nos 8 arquivos (4 telas + 4 testes):** aprovado (0 erros, 0 avisos).
- **Limites honestos:** nenhuma validação física em aparelho Android foi executada pelo Antigravity CLI nesta rodada; sem commit, push, deploy, build de APK, migration, seed remoto ou chamadas a LLM.
