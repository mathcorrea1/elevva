# 61 — Fechamento Mobile de Conteúdo (Aulas, Trilhas, Atribuição e Construtor)

- **Responsável:** Antigravity CLI
- **Documento de coordenação:** [60-fechamento-mobile-apresentacao.md](60-fechamento-mobile-apresentacao.md)
- **Status:** **CONGELADO PARA INTEGRAÇÃO CODEX**
- **Escopo exclusivo alterado:**
  - `alfabeta/src/features/lessons/LibraryScreen.tsx`
  - `alfabeta/src/features/lessons/LibraryScreen.test.tsx`
  - `alfabeta/src/features/lessons/AssignSheet.tsx`
  - `alfabeta/src/features/lessons/AssignSheet.test.tsx`
  - `alfabeta/src/features/lessons/BuilderScreen.tsx`
  - `alfabeta/src/features/lessons/BuilderScreen.test.tsx` (novo)
  - `alfabeta/src/features/trails/CatalogScreen.tsx`
  - `alfabeta/src/features/trails/CatalogScreen.test.tsx`
  - `Eleva V2/61-mobile-conteudo.md`
- **Fora de escopo (intocados):** backend, manager, charts, shared, data, root, a11y, versões, `.env`, `ux-ui-expert.zip`, commit/push/deploy/APK/seeds/LLM.

---

## 1. Diagnóstico do relato da web 1.0.7 (código e capturas existentes)

Inspeção dos arquivos originais e das capturas existentes (`TCC Imagens/2026-12-14/fechamento-20261214-online-professor-aulas.png`, `TCC Imagens/2026-12-14-percursos/ux-percursos-construtor-390.png`, `Eleva V2/evidencias/ux-final-trilhas.png`):

1. **Ação principal perdida entre ações secundárias (`LibraryScreen` e `CatalogScreen`):**
   - No painel de ações da aula, *"Disponibilizar aos estudantes e turmas"* aparecia em 3º lugar abaixo de *"Visualizar telas desta versão"* e *"Onde está sendo usada"*, e o formulário inline de compartilhamento com professor abria dentro da mesma lista com CTA primário concorrente.
   - No painel de opções da trilha, *"Disponibilizar para turmas e estudantes"* também aparecia abaixo de *"Onde está sendo usada"*.
2. **Uso e destinatários misturados no mesmo painel e com lista longa indistinta:**
   - `Onde está em uso` dividia o mesmo `Sheet` de ações via abas e empilhava turmas, estudantes e trilhas em textos corridos (`<Copy>`), com `Anteriores` / `Próximos` ao final de um scroll extenso.
3. **Scroll extenso em modais de atribuição e autoria (`AssignSheet` e `BuilderScreen`):**
   - `AssignSheet` empilhava um `<Card>` completo por turma e usava abas longas (`Por escola e turma` / `Estudantes avulsos`) que forçavam rolagem horizontal em telas estreitas.
   - `BuilderScreen` usava `<Pills>` com quebra de linha no cabeçalho de etapas, `Nível do público-alvo` ocupava quase toda a primeira dobra em 390 px, controles da prévia ficavam dentro do scroll e a etapa 3 não tinha atalho direto para salvar rascunho pendente.

---

## 2. Alterações Implementadas (com princípios da skill `ux-ui-expert`)

### 2.1 `alfabeta/src/features/lessons/LibraryScreen.tsx`
- **Ação principal destacada no topo do painel de ações:** bloco primário com **descrição curta antes dos destinatários** (*"Envie esta versão para turmas ou estudantes com vínculo ativo."*) e botão primário único de nome simples (**`Disponibilizar`**, `accessibilityLabel="Disponibilizar aula aos estudantes e turmas"`).
- **Ações secundárias claramente separadas por seções:**
  - *Acompanhamento:* `Ver uso e destinatários` (abre um `Sheet` separado).
  - *Conteúdo e equipe:* `Visualizar telas desta versão`, `Editar em nova versão`, `Duplicar para personalizar`, `Compartilhar com outro professor`.
  - *Organização* (separada por divisor): `Arquivar aula`, `Excluir rascunho`.
- **Subvisões isoladas sem CTA concorrente:**
  - `Compartilhar com professor` abre subvisão dedicada com `Voltar às ações`, campos de destinatário/permissões, `Compartilhamentos enviados` (com revogação preservada) e CTA `Enviar aula ao professor` fixo no `footer` do `Sheet`.
  - `Arquivar aula` e `Excluir rascunho` abrem confirmações dedicadas com ações finais fixas no `footer`, preservando consulta prévia de `/lessons/:id/usage`, estado de carregamento, bloqueio por erro com `Tentar novamente`, respeito a `usage.delete.allowed` e aviso de restauração de aula publicada como rascunho.
- **Visão dedicada e compacta de Uso e Destinatários (`Sheet` separado):**
  - Título `Uso e destinatários`, título da aula + badge `VERSÃO X`, resumo `Metrics` (Destinatários, Concluídas, Em andamento, Não iniciadas), aviso de avaliação inicial pendente quando aplicável e `SegmentedTabs` delimitado (`Estudantes` | `Turmas` | `Vínculos`) sem nenhum CTA concorrente de edição/arquivo.
  - Linhas compactas delimitadas com status textual explícito em pill acessível (`Concluída`, `Em andamento`, `Não iniciada`) usando tokens semânticos de tema e bordas reforçadas em alto contraste (sem depender apenas de cor).
  - Paginação (`Anteriores` / `Próximos` + aviso de lista parcial) fixada no **`footer` do `Sheet`**.

### 2.2 `alfabeta/src/features/lessons/AssignSheet.tsx`
- **Cabeçalho compacto com versão e descrição curta antes dos destinatários** (*"Escolha turmas ou estudantes com vínculo ativo..."*).
- **Abas curtas para 320/390 px:** `Por turma` | `Por estudante` (cabem lado a lado sem quebra/scroll horizontal).
- **Linhas selecionáveis compactas (`SelectableRow`):** substitui cards altos empilhados por linhas com alvo tátil mínimo de 52 px, indicador visual explícito de seleção (ícone `Check` + borda) e suporte a busca local quando houver mais de 6 turmas.
- **Fluxo escola → turmas → alunos preservado:** filtro `1. Escola` (quando houver >1 escola), seleção de `2. Turmas`, refinamento opcional de estudantes específicos da turma (`customizingRoom` com `Voltar às turmas` e `Enviar para a turma inteira`), aba `Por estudante` paginada (`/students-page`), limites `MAX_CLASSROOMS=20` e `MAX_STUDENTS=100`, payloads originais (`revision_id` em aulas, `version` em trilhas, `school_ids: []`) e tela de confirmação pós-envio.
- **Resumo de seleção + CTA único `Disponibilizar` fixos no `footer` do `Sheet`.**

### 2.3 `alfabeta/src/features/trails/CatalogScreen.tsx`
- **Mesma hierarquia mobile de Aulas no modo docente:**
  - Card de trilha com capa mais compacta no modo professor (`132 px`), contador de trilhas visíveis e barra de ações enxuta (`Disponibilizar` / `Continuar edição` / `Restaurar trilha` + `Editar` + `Mais opções`).
  - **Painel de opções da trilha (`Sheet` dedicado):** bloco primário no topo com descrição curta (*"Envie esta trilha para turmas ou estudantes com vínculo ativo."*) + botão **`Disponibilizar`**; seções separadas *Acompanhamento* (`Ver uso e destinatários`), *Edição* (`Editar trilha`) e *Organização* (`Arquivar trilha`, `Excluir rascunho` em subvisões com `footer` e proteção integral via `/trails/:id/usage`).
  - **Visão dedicada de Uso e Destinatários (`Sheet` separado):** `Metrics`, `SegmentedTabs` (`Estudantes` | `Turmas`), linhas compactas com progresso (`X/Y aulas`), `StatusPill` textual (`Concluída`, `Em andamento`, `Não iniciada`) e paginação `Anteriores` / `Próximos` fixa no `footer`.
- **Modo estudante/responsável (`!teacherMode`) 100% preservado** (seletor de estudante, matrícula/retomada, aviso de nova versão, percursos arquivados salvos, atalhos de aulas e atividades anteriores).

### 2.4 `alfabeta/src/features/lessons/BuilderScreen.tsx`
- **Cabeçalho compacto com `SegmentedTabs` (`1. Sobre`, `2. Telas`, `3. Publicar`)** e status de salvamento/versão em `accessibilityLiveRegion="polite"`.
- **Etapa 1 (`1. Sobre`):** título compacto (`size="title"`), `Nível do público-alvo` e `Dificuldade indicada pelo autor` em `Pills scrollable` para evitar paredão vertical em 320/390 px, preservando todos os campos e `Disclosure` de capa/público/adaptações.
- **Etapa 2 (`2. Telas`):** preservados todos os tipos de tela (`text`, `image`, `video`, `text_image`, `text_video`, `activity`, `completion`), miniaturas, reordenação, duplicação e exclusão.
- **Etapa 3 (`3. Publicar`):** resumo da versão imutável, atalho direto `Salvar rascunho agora` quando há pendências, opções de visibilidade/revisão separadas, bloco primário destacado com descrição curta + **`Disponibilizar à turma`** (`/lessons/:id/publish?synthetic=true`) e bloco secundário separado **`Publicar versão revisada`** (`/lessons/:id/publish`).
- **Modais com ações no `footer`:** `Prévia` (`Prévia anterior` / `Próxima prévia`), `Há alterações não salvas` e `Excluir tela do rascunho?`.

---

## 3. Contratos, Endpoints e Permissões Preservados

- Nenhum endpoint alterado ou removido; nenhum contrato de payload ou checagem de permissão relaxado:
  - Aulas: `/lessons`, `/lessons/:id/usage?offset=&limit=20`, `/lessons/:id/shares`, `/lessons/:id/copy`, `/lessons/:id/archive`, `/lessons/:id/restore`, `/lessons/:id/delete`, `/lesson-shares/:id/accept`, `/lesson-shares/:id/revoke`.
  - Atribuição: `/distribution/classrooms`, fallback `/schools` + `/classrooms`, `/distribution/classrooms/:id/students`, fallback `/students-page?classroom_id=`, `/students-page?q=`, `/lessons/:id/assign` (`revision_id`), `/trails/:id/assign` (`version`).
  - Construtor: `/lessons/:id`, `/lesson-drafts`, `/lesson-drafts/:id/revisions`, `/lessons/:id/publish?synthetic=true`, `/lessons/:id/publish`.
  - Trilhas: `/trails-page`, `/trails/:id/usage?offset=&limit=20`, `/trails/:id/archive`, `/trails/:id/restore`, `/trails/:id/delete`, `/students/:id/trails`, `/students-page`.

---

## 4. Validação Executada (com limites explícitos)

- **Jest (`--runInBand`) nas 4 suítes do escopo:**
  - `src/features/lessons/AssignSheet.test.tsx`: **APROVADO** (4 testes: turma vs subconjunto + avaliação pendente, limite 20 turmas, limite 100 estudantes, escola→turma + trilha com `version` em **320 px, fonte 1.5x, tema escuro + alto contraste**).
  - `src/features/lessons/LibraryScreen.test.tsx`: **APROVADO** (8 testes: card compacto + ações com `Disponibilizar` no topo + `Sheet` dedicado de uso com abas `Estudantes`/`Turmas`/`Vínculos`, subvisão isolada de compartilhamento com professor, exclusão protegida de rascunho, cache com erro de revalidação, paginação `Próximos`/`Anteriores` no footer com aviso de lista parcial, bloqueio em loading/erro com retry, restauração de aula publicada como rascunho, renderização em **320 px, fonte 1.5x e alto contraste**).
  - `src/features/trails/CatalogScreen.test.tsx`: **APROVADO** (3 testes: opções com `Disponibilizar` no topo + `Sheet` dedicado de uso com paginação `Próximos`/`Anteriores` e aba `Turmas`, exclusão protegida de rascunho com loading/erro/retry, renderização em **320 px, fonte 1.5x, tema escuro + alto contraste**).
  - `src/features/lessons/BuilderScreen.test.tsx`: **APROVADO** (3 testes: criação + `SegmentedTabs` + prévia com footer + atalho de salvar rascunho, hidratação com versão imutável + nova revisão + ambos os fluxos de publicação, renderização em **320 px, fonte 1.5x e alto contraste**).
  - **Total do escopo:** **4/4 suítes aprovadas, 18/18 testes aprovados** (25,6 s). Permanece apenas o aviso já conhecido de `act(...)` interno da `VirtualizedList` do React Native em `LibraryScreen.test.tsx`.
- **Type-check (`tsc --noEmit`):** **APROVADO** (`TSC_EXIT=0`).
- **Lint (`eslint` nos 8 arquivos do escopo):** **APROVADO** (`ESLINT_EXIT=0`, zero erros e zero warnings).
- **Limites declarados com transparência:**
  - Validação visual de 320/390 px, fonte 1.5x e alto contraste foi executada via **testes unitários/integração com mocks de `Dimensions`/`useWindowDimensions` e `ThemeProvider`/`AsyncStorage`**, além de inspeção das capturas anteriores já presentes no repositório.
  - **Não** foi executado teste físico em dispositivo Android, leitor de tela real (TalkBack/VoiceOver) nem navegador via Browser MCP (reservado ao Codex para integração e verificação visual final).

---

## 5. Congelamento

Os 8 arquivos de código/teste do escopo exclusivo (`LibraryScreen`, `AssignSheet`, `BuilderScreen`, `CatalogScreen` e respectivas suítes `.test.tsx`) + este relatório `Eleva V2/61-mobile-conteudo.md` estão **congelados** e prontos para conferência, navegação visual e integração pelo Codex. Nenhum commit, push, deploy, APK, seed ou chamada LLM foi realizado.
