# UX, UI e Acessibilidade — Estabilização pós-APK (Antigravity CLI) — 14/12/2026

Estado: **CONCLUÍDO** (implementação transversal, auditoria, novos testes unitários, typecheck, ESLint, export web e suíte completa Jest 100% aprovados).
Referências lidas integralmente: `50-estabilizacao-pos-apk-20261214.md`, pedido integral do usuário, `47-contratos-fechamento-20261214.md`, `49-fechamento-integrado-20261214.md`, `ELEVVA-ACESSIBILIDADE-LIBRAS.md`, `51-engenharia-estabilizacao.md` e skill local `ux-ui-expert.skill` (`SKILL.md` e `references/accessibility.md`).

## Uso efetivo da skill `ux-ui-expert.skill`

Princípios da skill aplicados diretamente nas correções transversais:
- **Hierarquia visual e densidade:** redução de controles simultâneos redundantes (biblioteca com abas de origem + filtros sob demanda com chips removíveis; separação clara entre Início/indicadores, Escolas/estrutura e Relatórios/acompanhamento no gestor).
- **Coerência de controles e áreas de toque:** altura escalada compartilhada (`controlHeight`) para inputs e botões de filtro adjacentes (`SearchFilterRow`), centralização vertical em inputs de linha única no Android (`textAlignVertical: multiline ? 'top' : 'center'`), alvo mínimo ≥ 48–52 px.
- **Acessibilidade React Native + Web:** `SegmentedTabs` com `accessibilityRole="tablist"`/`"tab"` e `aria-selected`, adaptação automática para rolagem horizontal em telas estreitas ou fonte ampliada (> 1,25×), métricas agrupadas (`accessible` + `accessibilityLabel` unificado), `accessibilityLiveRegion="assertive"` em alertas de erro e utilitários `decorativeProps` / `decorativeContainerProps` para ocultar ícones/imagens decorativas sem vazar atributos nativos (`accessible`, `importantForAccessibility`) para o DOM web.

## Arquivos alterados e criados (escopo Antigravity)

Nenhum arquivo fora do escopo foi editado (`ElevaRoot.tsx`, `AndroidHeader.tsx`, `learners/Workspace.tsx`, `app/Workspace.tsx`, `shared/data/*`, `shared/http/*`, `shared/contracts/*`, `backend/*`, arquivos nativos/build/env/versões foram integralmente preservados).

### Componentes compartilhados (`shared/ui` e `app`)
- `alfabeta/src/shared/ui/index.tsx`: `controlHeight(fontScale)`, `decorativeProps`, `decorativeContainerProps`, `Field` com `textAlignVertical` coerente em linha única vs. multilinha e altura padronizada, `Notice` com `accessibilityLiveRegion` assertivo para erro, `Loading` com `accessibilityRole="progressbar"`, ícone do `Action` oculto de leitores de tela.
- `alfabeta/src/shared/ui/IconAction.tsx`: altura/largura escaladas por `controlHeight`, suporte a `active` (destaque de filtro aplicado) e `destructive` (ações de exclusão), ícone decorativo seguro por plataforma.
- `alfabeta/src/shared/ui/FilterChoices.tsx`: novo `SearchFilterRow` compartilhado entre Aulas e Trilhas, garantindo mesma altura entre busca e filtro em todas as escalas de fonte.
- `alfabeta/src/shared/ui/learning.tsx`: novo `SegmentedTabs` (abas limpas em uma linha para 2–3 seções e rolagem horizontal automática para 4+ opções ou fonte ampliada) e prop `scrollable` em `Pills`.
- `alfabeta/src/shared/ui/presentation.tsx`: agrupamento semântico (`accessible` + `accessibilityLabel`) em cada célula de `Metrics`.
- `alfabeta/src/shared/ui/Sheet.tsx`: uso de `decorativeContainerProps` e `decorativeProps` na alça e no ícone `X` de fechar (sem duplicar `role="dialog"` na web).
- `alfabeta/src/shared/ui/ResourceState.tsx`: compatibilidade com `refreshing?: boolean` do novo cache (`51-engenharia-estabilizacao.md`) sem apagar conteúdo durante revalidação.
- `alfabeta/src/app/TabNavigation.tsx`: ícones decorativos das abas protegidos com `decorativeProps`.

### Perfis reais, Perfil, Ajuda e Onboarding
- `alfabeta/src/features/onboarding/JourneyPicker.tsx`: corrigido para renderizar **estritamente** os perfis presentes em `available` (vindos de `/me.available_journeys`), sem expor `Responsável` ou `Professor` não vinculados.
- `alfabeta/src/features/auth/ProfileScreen.tsx`: lê `available_journeys` de `/me`, **oculta** troca de espaço quando há apenas 1 perfil efetivo, posiciona `Trocar espaço` de forma compacta ao lado de `Editar perfil` quando há 2+ perfis; preserva **RF009** (`Orientações pedagógicas`) com descrição contextualizada; unifica **Ajuda e sugestões** (abas `Como usar` e `Sugestão` com formulário `/feedback` + `FollowupCard`, atalho para o guia rápido do perfil, Configurações e Tradutor em Libras).
- `alfabeta/src/features/onboarding/OnboardingGate.tsx`: mantém abertura direta no login (não bloqueia entrada nem solicitação institucional) e adiciona **guia curto opcional por perfil** (`teacher`, `manager`, `guardian`, `learner`, `general`) via `replayOnboarding(audience)`.

### Configurações, Acessibilidade e VLibras
- `alfabeta/src/features/accessibility/SettingsScreen.tsx`: renomeada de "Do seu jeito" para **"Configurações"** ("Acessibilidade, aparência, leitura em voz alta e Libras."), abas `SegmentedTabs` (`Aparência` | `Leitura` | `Libras`), remoção de duplicação de sugestões (movidas para Perfil → Ajuda), diferenciação explícita entre **síntese de voz (TTS)** e **leitor de tela nativo (TalkBack/VoiceOver)**.
- `alfabeta/src/features/accessibility/Libras.tsx`: removida menção ao botão flutuante global (retirado pelo Codex); botão direto **"Abrir tradutor em Libras"** + estado honesto dos vídeos essenciais em Libras (manifesto vazio, aguardando produção/revisão).
- `alfabeta/src/features/accessibility/GlobalLibras.tsx`: modo adulto com abas `Digitar instrução` (até 500 caracteres, validado por `allowedFragment` contra e-mails, links, CPF e telefones, lembrete de privacidade e consentimento explícito antes do envio) e `Guias prontos`; sessão de estudante mantida estritamente em instruções públicas seguras; exibição de status real vindo do frame isolado (`elevva-libras-status`); nunca envia dados privados automaticamente.
- `alfabeta/public/libras-frame.js`: validação de telefone alinhada com `translation.ts` e retorno de status ao atualizar trecho já carregado.
- `alfabeta/src/features/accessibility/QuickAccessibility.tsx`: título padronizado para "Acessibilidade rápida".

### Biblioteca de Aulas, Distribuição, Trilhas, Gestor, Relatórios e IA Contextual
- `alfabeta/src/features/lessons/LibraryScreen.tsx`: eliminação das duas linhas espremidas de pills (uma barra `SegmentedTabs` de origem: `Minhas | Equipe | Recebidas | Explorar` + filtros de Situação e Nível no Sheet com `FilterChip` removíveis); `SearchFilterRow` alinhado; ações rápidas no card com ícones acessíveis (`Disponibilizar`, `Continuar edição`, `Editar`, `Onde está sendo usada`, `Arquivar`/`Restaurar`, `Excluir rascunho`); separação clara entre **Disponibilizar aos estudantes** e **Compartilhar com outro professor**; aba **"Onde está em uso"** (`GET /lessons/{id}/usage`) e exclusão apenas de rascunho não referenciado (`POST /lessons/{id}/delete`) com confirmação e respeito a `delete.allowed`/`reason`.
- `alfabeta/src/features/lessons/AssignSheet.tsx`: fluxo hierárquico **Escola → Turmas → (opcional) Estudantes específicos** integrado a `GET /distribution/classrooms` e `GET /distribution/classrooms/{cid}/students` (com fallback para `/schools` + `/classrooms` + `/students-page`); respeita estritamente a regra de união da API (ao escolher estudantes específicos de uma turma, envia apenas `student_ids` e omite o `classroom_id` daquela turma); exibe resumo com `created`, `already_assigned` e aviso explícito quando `pending_assessment > 0`.
- `alfabeta/src/features/trails/CatalogScreen.tsx`: **removido** "Escolher estudante para acompanhar" da visão docente em Trilhas; ações claras **Criar trilha**, **Aulas** e **Disponibilizar para turmas**; `SearchFilterRow` alinhado; filtro de situação (`GET /trails-page?status=...`), consulta **"Onde está em uso"** (`GET /trails/{id}/usage`), arquivar, restaurar (`POST /trails/{id}/restore`) e excluir rascunho (`POST /trails/{id}/delete`). Fluxo de responsável e jornada por estudante preservados.
- `alfabeta/src/features/workspace/TeacherHome.tsx`: `Trilhas` promovido no grid principal e ações diretas `Explorar trilhas` + `Criar trilha`.
- `alfabeta/src/features/workspace/ManagerHome.tsx` e `SchoolWorkspace.tsx`: `Início` focado em visão geral/indicadores (com seleção automática quando há apenas 1 escola autorizada) e CTA direto para Relatórios; `Escolas` focado em estrutura (escolas → turmas → equipe e matrículas), removendo cartões duplicados entre as duas abas.
- `alfabeta/src/features/reports/OverviewScreen.tsx`, `InvestigationScreen.tsx`, `CollectiveScreen.tsx`, `EvidenceGroups.tsx`, `TimelineChart.tsx`, `TrendChart.tsx`: `SegmentedTabs` nos relatórios; **IA coletiva contextual** integrada na aba `Análise IA` de `CollectiveScreen` (`GET/POST /classrooms/{cid}/analyses` e `/review`, rótulo `"SUGESTÃO DA IA — REVISAR"`, dados agregados sem nomes); remoção de `accessible={false}`/`importantForAccessibility` vazando no DOM web.
- `alfabeta/src/features/students/ManagementScreen.tsx` e `screens.tsx`: **UC011** preservado e contextualizado como **"Vincular estudante por código"** com orientação explícita diferenciando vínculo adulto-estudante de aulas compartilhadas (`Aulas → Recebidas`); `SegmentedTabs` no perfil do estudante; removido `useFocusEffect` redundante que forçava `reload()` a cada retorno em `StudentScreen` (alinhado ao cache do Doc 51).
- `alfabeta/src/features/activities/ExecuteScreen.tsx`, `lessons/ScreenThumbnail.tsx`, `trails/TrailScreen.tsx`: limpeza residual de `accessible={false}` na web via `decorativeProps`/`decorativeContainerProps` (resolvendo integralmente o achado de console web registrado pelo Codex no Doc 50).

### Proposta de ajuste para arquivo sob responsabilidade do Codex
- `alfabeta/src/features/learners/Workspace.tsx` (não editado pelo Antigravity): o atalho `Configurações` na tela `LearnerProfile` já aponta para o `SettingsScreen` atualizado (com acesso direto a Aparência, Leitura e Libras sem botão flutuante). Nenhuma alteração obrigatória pendente lá.

## Como demonstrar Configurações e Acessibilidade na apresentação

1. Em qualquer perfil, abrir **Perfil → Configurações**.
2. Na aba **Aparência**: alternar entre **Claro / Escuro**, ativar **Alto contraste** independentemente do tema e mudar **Tamanho do texto** para **Maior** ou **Muito maior**, demonstrando que os botões, abas (`SegmentedTabs`) e campos mantêm alinhamento e legibilidade sem cortar conteúdo. Mostrar que o efeito é imediato e tocar em **Salvar** para persistir na conta.
3. Na aba **Leitura**: ativar/desativar o botão de leitura nas atividades e testar **Ouvir / Parar / Repetir** no exemplo (síntese de voz PT-BR), destacando a separação em relação ao leitor de tela nativo (TalkBack/VoiceOver).
4. Na aba **Libras**: tocar em **Abrir tradutor em Libras**, digitar uma instrução pedagógica curta (ex.: `"Leia a frase e marque a primeira letra."`), marcar a caixa de consentimento explícito e abrir o avatar do VLibras. Explicar de forma transparente os limites (serviço web externo, sem captura automática de dados privados, vídeos essenciais em Libras aguardam produção/revisão).

## Acessibilidade nativa: TalkBack (Android) e VoiceOver (iOS)

### O que foi verificado no código e em testes automatizados/web
- Rótulos acessíveis (`accessibilityLabel`) em todos os botões de ícone (`IconAction`, fechar de `Sheet`, ações de cards de Aulas/Trilhas, abas de navegação).
- Papéis semânticos (`button`, `tab`, `tablist`, `header`, `progressbar`) e estados (`selected`, `disabled`, `expanded`) em componentes compartilhados.
- `accessibilityViewIsModal` em `Sheet` no nativo e `role="dialog"` + foco contido + Escape + retorno de foco no web (validado também pelo Codex).
- `accessibilityLiveRegion` (`assertive` em erros, `polite` em avisos e carregamento) e agrupamento de métricas (`Metrics`).
- Ocultação de ícones/ilustrações decorativas com `decorativeProps`/`decorativeContainerProps` sem gerar avisos no DOM web.
- Diferenciação explícita entre TTS (`expo-speech`, botão Ouvir) e leitores de tela nativos do SO.

### O que depende de teste físico no Xiaomi (NÃO validado fisicamente nesta rodada)
- **Roteiro objetivo para testar TalkBack no Xiaomi:**
  1. Em *Configurações do Android → Acessibilidade → TalkBack*, ativar o TalkBack (ou o atalho de volume).
  2. Abrir o Elevva e deslizar com um dedo para a direita no login: conferir leitura de `Estudante` / `Escola`, campos `E-mail` e `Senha`, botão `Entrar` e `Solicitar uma apresentação`.
  3. Entrar como professor ou gestor e percorrer as abas inferiores: conferir se cada aba anuncia nome e estado `"selecionado"` sem anunciar ícones decorativos em duplicidade.
  4. Abrir **Aulas**, testar busca + botão `Filtrar aulas`, abrir um card e acionar `Onde está sendo usada` e `Disponibilizar`: confirmar que o foco entra no modal (`Sheet`), não vaza para os elementos atrás e retorna ao fechar.
  5. Testar com *Tamanho da fonte* do Android aumentado + *Texto Muito maior* no Elevva, verificando Safe Area superior (`AndroidHeader`), rolagem e ausência de sobreposição com a barra de gestos/botões do Xiaomi.
- **VoiceOver (iOS)** e **WebView VLibras em APK físico** não foram executados e permanecem como validação física separada.

## VLibras — resumo técnico e limites honestos

- **Base técnica:** o VLibras oficial (`vlibras.gov.br`) é um widget web HTML/WebGL; não existe SDK React Native nativo oficial que traduza views nativas automaticamente.
- **Solução implementada:** tradutor de instruções com consentimento explícito em documento web isolado (`libras-frame.html`/`.js`, origem pública separada, sem cookies/sessão/URL query). Adultos podem digitar instruções curtas (até 500 caracteres, filtradas por `allowedFragment`) ou usar guias prontos; estudantes ficam restritos a guias públicos seguros.
- **Validação efetiva:** testes unitários (`GlobalLibras.test.tsx`, `translation.test.tsx`, `librasFrame.test.ts`, `libras-help.test.ts`) + validação web ao vivo pelo Codex (`50-estabilizacao-pos-apk-20261214.md` linha 61) em 390×844 escuro/alto contraste/1.5× com resposta HTTP 200 real do tradutor oficial, iframe isolado e retorno de foco por Escape.
- **Limites mantidos explícitos:** depende de internet e do serviço externo VLibras; não traduz automaticamente conteúdo privado nem substitui intérprete humano; não validado fisicamente em WebView Android; vídeos essenciais em Libras aguardam produção e revisão linguística.

## Requisitos do TCC preservados

- **RF001/RF002:** login, recuperação de senha e formulário institucional de apresentação intactos.
- **RF005/RF006:** análise individual por IA preservada em Estudantes/Relatórios; análise coletiva adicionada contextualmente em Relatórios da turma, sempre com revisão humana e sem diagnóstico/confirmação automática de nível.
- **RF009:** Orientações pedagógicas preservadas no Perfil, acompanhamento do estudante e relatório individual.
- **UC011:** Vínculo adulto-estudante preservado e contextualizado ("Vincular estudante por código"), claramente separado do compartilhamento pedagógico entre professores.

## Evidências de verificação executadas pelo Antigravity

- **TypeScript (`tsc --noEmit`):** aprovado (0 erros).
- **ESLint (todos os 22 arquivos editados + 5 arquivos de teste novos/atualizados):** aprovado (0 erros, 0 avisos).
- **Sintaxe `public/libras-frame.js` (`node --check`):** aprovado.
- **Export Web (`expo export --platform web`):** aprovado (2.717 módulos compilados; pasta temporária removida após teste).
- **Novos testes criados e executados:**
  - `src/features/onboarding/JourneyPicker.test.tsx` (perfis efetivos apenas)
  - `src/shared/ui/SegmentedTabs.test.tsx` (tablist/tab e alinhamento de altura `SearchFilterRow`)
  - `src/features/accessibility/GlobalLibras.test.tsx` (tradutor adulto com consentimento/bloqueio PII vs. modo estudante)
  - `src/features/lessons/AssignSheet.test.tsx` (regra Escola → Turmas → Estudantes específicos + aviso `pending_assessment`)
  - `src/features/onboarding/OnboardingGate.test.tsx` (ampliado para onboarding curto por perfil)
- **Suítes focadas de UX/acessibilidade (10 suítes / 18 testes):** 100% aprovadas.
- **Suíte completa Jest (`alfabeta`):** **41 suítes aprovadas / 41 total — 96 testes aprovados / 96 total** (0 falhas; inclui suítes novas do Antigravity, `AndroidHeader.test.tsx` do Codex e `cache.test.tsx` do Claude).
- **APK físico no Xiaomi:** **não validado fisicamente** pelo Antigravity.

---

## Rodada de revisão cruzada e refinamentos finais (14/12/2026)

Estado: **CONGELADO PARA VALIDAÇÃO FINAL DO CODEX** (nenhuma nova edição será feita pelo Antigravity nos arquivos do frontend após este registro).

### 1. Inspeção crítica dos screenshots reais e justificativa UX dos refinamentos

Imagens reais inspecionadas: `evidencias/estabilizacao-20261214-biblioteca-clara.png` (390px, tema claro, fonte padrão) e `evidencias/estabilizacao-20261214-biblioteca-mobile.png` (tema escuro, alto contraste, fonte ampliada).

1. **Abas de origem na Biblioteca (`alfabeta/src/shared/ui/learning.tsx` — `SegmentedTabs`):**
   - **Problema observado na imagem clara (390px, fonte padrão):** a quarta aba `Explorar` aparecia cortada na borda direita (`Expl`) porque `SegmentedTabs` forçava rolagem horizontal para qualquer barra com `options.length > 3`, usando `paddingHorizontal: 16` em cada aba.
   - **Decisão UX fundamentada:** para exatamente 4 abas com rótulos curtos (`totalChars <= 34`, cada rótulo `<= 11` caracteres) em telas com `width >= 360` e escala de fonte padrão (`effectiveScale <= 1.15`), `SegmentedTabs` agora renderiza em **uma única linha sem rolagem** usando `flexGrow: 1` (distribuição proporcional ao conteúdo, evitando `flex: 1` igualitário que espremeria `Recebidas`), `numberOfLines={1}` e `paddingHorizontal` responsivo (`5px` em 360–379px, `8px` em `>= 380px`).
   - **Acessibilidade preservada:** em telas estreitas (`width < 360`, como 320px) ou fonte ampliada (`effectiveScale > 1.15`, incluindo 1.25× e 1.5× do app/SO como no screenshot escuro), volta automaticamente para `ScrollView horizontal` acessível, sem quebrar palavras nem sobrepor rótulos.

2. **Ações no card de aula (`alfabeta/src/features/lessons/LibraryScreen.tsx`) e coerência em trilhas (`alfabeta/src/features/trails/CatalogScreen.tsx`):**
   - **Problema observado na imagem clara:** 4 ícones secundários sem rótulo (`Editar`, `Onde está em uso`, `Arquivar`, `Mais`) ao lado do CTA `Disponibilizar` quebravam em duas linhas, adicionando ~60px de altura por card e reduzindo a clareza do significado de cada ícone.
   - **Decisão UX fundamentada:** o card passa a manter **uma única linha limpa** em 360–390px com o CTA principal (`Disponibilizar` / `Continuar edição` / `Restaurar`, `minWidth: 140`) + `Editar` (quando aplicável e não rascunho) + `Mais` (`MoreHorizontal`). As ações secundárias (`Onde está sendo usada`, `Compartilhar com outro professor`, `Duplicar para personalizar`, `Arquivar`/`Restaurar`, `Excluir rascunho`) ficam concentradas e **explicitamente rotuladas com ícone** no menu `Sheet` aberto por `Mais`, incluindo botão direto `Onde está sendo usada` na aba `Ações` além da aba `Onde está em uso`. A mesma simplificação foi aplicada ao card docente de `CatalogScreen.tsx` para consistência entre Aulas e Trilhas. Todos os fluxos e permissões foram preservados.

### 2. Revisão dos consumidores dos contratos 51 (`51-engenharia-estabilizacao.md`)

Verificação por leitura cruzada contra `backend/app/features/ai_collective.py`, `backend/app/features/distribution.py`, `alfabeta/src/shared/data/hooks.ts` e `paged.ts` (somente leitura) + testes:
- **Ajustes cirúrgicos aplicados no nosso escopo:**
  - `LibraryScreen.tsx`: exibido `<Notice error text={lessons.error} />` mesmo quando `lessons.items.length > 0` (aderência explícita ao contrato de cache do Doc 51: erro de revalidação pode coexistir com dados em cache).
  - `LibraryScreen.tsx` e `CatalogScreen.tsx`: ao abrir confirmação de exclusão de rascunho, respeita `usage.loading` exibindo `"Conferindo vínculos…"` e desabilitando `Confirmar exclusão do rascunho` até a resposta de `/usage` (`delete.allowed`/`reason`).
- **Demais consumidores conferidos sem divergência:** `AssignSheet.tsx` (regra de união `classroom_ids`/`student_ids`, `created`/`already_assigned`/`pending_assessment`), `CollectiveScreen.tsx` (DTO de `GET/POST /classrooms/{cid}/analyses` e `/review`), `AnalysisScreen.tsx` (`result.limitations`), `ResourceState.tsx` (`refreshing?: boolean`).

### 3. Revisão cruzada de Safe Area / insets e acessos contextuais (Codex shells)

- **Corrigido no arquivo do Antigravity (`alfabeta/src/features/lessons/BuilderScreen.tsx`):** removido `paddingTop: Math.max(16, insets.top + 8)` redundante no cabeçalho do Ateliê, pois `ElevaRoot.tsx` já aplica o inset superior tanto no Android (`SafeAreaView` raiz com `edges={['left', 'right', 'top']}`) quanto no iOS (`contentStyle.paddingTop = insets.top` para `LessonBuilder`), evitando duplicação do inset superior.
- **Achados em arquivos sob responsabilidade do Codex (NÃO editados — registrados para avaliação/correção do Codex):**
  1. **`alfabeta/src/app/AndroidHeader.tsx` (defeito funcional no Android):** `AndroidHeader` monta sempre `HeaderBackButton` direto para `navigation.goBack` e **ignora `options.headerLeft`** (e `options.headerRight`). Como `ExecuteScreen.tsx` (linha 58) usa `navigation.setOptions({ headerLeft: () => <Action ... onPress={() => setPause(true)} /> })` para abrir a confirmação de pausa antes de sair da atividade, no Android o toque na seta Voltar do cabeçalho sai imediatamente sem abrir o diálogo de pausa (o botão físico Back continua interceptado pelo `BackHandler`). Além disso, `AndroidHeader` não propaga `options.headerTitle` customizado (usado em `learners/Workspace.tsx` linhas 215–231).
  2. **`alfabeta/src/app/ElevaRoot.tsx` (defesa de área segura inferior em execução):** quando `executing === true` (`Execute` / `LessonPlayer`), `TabNavigation` retorna `null` e o `SafeAreaView` raiz no Android continua com `edges={['left', 'right', 'top']}` (sem `'bottom'`). `PlayerScreen` aplica `insets.bottom` na barra fixa inferior enquanto a tentativa não terminou, mas `ExecuteScreen` e o estado concluído de `PlayerScreen` dependem apenas do `paddingBottom: 60` fixo de `Page`. Incluir `'bottom'` na raiz quando `executing` (ou `insets.bottom` em `Page`) evita qualquer risco com barra de navegação/gestos no Android.
  3. **`alfabeta/src/features/learners/Workspace.tsx` (melhoria opcional de acesso contextual):** `LearnerProfile` oferece acesso claro a `Configurações` (`SettingsScreen audience="learner"` com Aparência, Leitura e Libras, sem dock flutuante). Como refinamento opcional, não há atalho em `LearnerProfile` para o guia rápido do estudante (`replayOnboarding('learner')`), embora os 3 slides já existam em `OnboardingGate.tsx`.
  4. **`ElevaRoot.tsx` vs. `AndroidHeader.tsx` (detalhe estético menor):** `StatusBar` usa `backgroundColor={colors.background}` enquanto `AndroidHeader` usa `colors.surface`, criando transição sutil entre status bar e cabeçalho no tema claro em telas empilhadas.
- **Verificados sem conflitos:** `PublicEntry` e `JourneyPicker` (`edges={['top', 'bottom']}` com raiz apenas `['left', 'right']`), `OnboardingGate` (fora de `Root`), e acessos contextuais a IA (`LessonLibrary` → `Com IA`, `TeacherHome` → `Criar com IA`, `InvestigationScreen`/`StudentScreen` → `Analysis`, `CollectiveScreen` → aba `Análise IA`), Configurações (`Perfil → Configurações` e `Meu espaço → Configurações`) e Libras (`Configurações → Libras` e `Perfil → Ajuda`).

### 4. Verificações desta rodada e limites

- **Playwright local:** não instalado no workspace/ambiente; conforme instrução, nenhuma dependência foi instalada e a validação visual baseou-se diretamente nos screenshots reais do Codex combinados a testes unitários/RNTL parametrizados por largura e escala de fonte (`320px`, `360px`, `390px`, `fontScale: 1` e `1.5`).
- **Nenhuma chamada live à IA** foi disparada; nenhuma edição em backend, cache, versões, env, build ou arquivos de Codex/Claude; sem commit/push/deploy/APK/seed remoto.
- **Arquivos tocados nesta rodada (somente escopo Antigravity):**
  - `alfabeta/src/shared/ui/learning.tsx`
  - `alfabeta/src/shared/ui/SegmentedTabs.test.tsx`
  - `alfabeta/src/features/lessons/LibraryScreen.tsx`
  - `alfabeta/src/features/lessons/LibraryScreen.test.tsx` (novo)
  - `alfabeta/src/features/trails/CatalogScreen.tsx`
  - `alfabeta/src/features/lessons/BuilderScreen.tsx`
  - `Eleva V2/52-ux-acessibilidade-estabilizacao.md`
- **Verificações executadas após as alterações:**
  - `tsc --noEmit`: **0 erros**.
  - `eslint` nos 6 arquivos TS/TSX alterados/criados: **0 erros, 0 avisos**.
  - Jest (9 suítes afetadas e de regressão, incluindo `SegmentedTabs.test.tsx`, `LibraryScreen.test.tsx`, `AssignSheet.test.tsx`, `Sheet.test.tsx`, `GlobalLibras.test.tsx`, `JourneyPicker.test.tsx`, `OnboardingGate.test.tsx`, `AndroidHeader.test.tsx` e `cache.test.tsx`): **9 suítes aprovadas / 9 total — 31 testes aprovados / 31 total**.

**Congelamento confirmado:** todos os arquivos sob responsabilidade do Antigravity estão congelados para a validação final integrada do Codex.

---

## Correção pontual pós-revisão cruzada do Claude (6 achados de `51-engenharia-estabilizacao.md`) — 14/12/2026

Estado: **NOVO CONGELAMENTO CONFIRMADO PARA VALIDAÇÃO FINAL DO CODEX** (nenhuma edição adicional será feita pelo Antigravity após este registro).

Todos os 6 achados concretos da seção **"Contratos backend ↔ telas"** de `51-engenharia-estabilizacao.md` foram implementados estritamente nos 4 arquivos de tela do escopo (`CollectiveScreen.tsx`, `LibraryScreen.tsx`, `CatalogScreen.tsx`, `AssignSheet.tsx`), preservando integralmente os refinamentos de UX/acessibilidade da rodada anterior e sem tocar backend, `shared/data`, `shared/http`, `shared/contracts`, `shared/ui`, `ElevaRoot`, `AndroidHeader`, `Workspace`, `PlayerScreen`, `ExecuteScreen`, versões, build ou env.

### Achados resolvidos

1. **`CollectiveScreen.tsx` — Estados HTTP 200 de IA em português, sem "Salvo." enganoso, retry explícito e preservação do último resultado válido:**
   - Removido `<SaveState command={aiCommand} />` da geração coletiva (eliminando `"Salvo."` quando o servidor retorna HTTP 200 com `status` de falha/pendência). Separado `reviewCommand` para decisões de revisão docente (`aceitar`/`rejeitar`).
   - Traduzidos em português todos os códigos de status (`pending`, `completed`, `timeout`, `invalid_response`, `unavailable`, `interrupted`, `quota`, `provider_error`, `refused`, `truncated`) com explicação clara de que relatórios da turma e análises válidas anteriores permanecem preservados.
   - Oferecida ação explícita de nova tentativa (`Tentar novamente` com aviso de respeito ao intervalo mínimo e ao limite diário de uso da IA; para `pending`, ação `Atualizar situação da análise` via `reload()` sem consumir cota).
   - Preservado o último resultado válido (`preservedValid` + listagem) mesmo quando a tentativa mais recente falha ou retorna `result: null`.

2. **`CollectiveScreen.tsx` — Evidências por grupo relacionado, contagens absolutas, recorte `selection` e `revised_result`:**
   - Expandidos os tipos locais (`CollectiveEvidenceGroup`, `CollectiveSelection`, `CollectiveResult`, `CollectiveAnalysis`) conforme `backend/app/features/ai_collective.py`.
   - Cada item de `attention_points[]` e `recommendations[]` agora resolve `group_ids` contra `evidence.groups` e exibe título, habilidade, enunciado (`prompt`) e contagens absolutas (`corretas` de `respondidas`, `aguardando revisão` e `estudantes`), além de um bloco `Disclosure` com todas as evidências agregadas consideradas — **sem inventar percentuais de alfabetização**.
   - Exibido o recorte `selection` (`groups_included`/`groups_total`, `activities_included`/`activities_total` e critério `rule`), com `<Notice>` destacado sempre que houver recorte pelo orçamento.
   - Exibido `revised_result` com destaque (`RESULTADO AJUSTADO PELO ADULTO`) e `review_note`/`reviewed_at` quando presentes, mantendo a sugestão original da IA acessível em `Disclosure` (`Ver sugestão original da IA`).

3. **`LibraryScreen.tsx` e `CatalogScreen.tsx` — Paginação e aviso de recorte na aba "Onde está em uso":**
   - Passado `offset` dinâmico (`usageOffset`, reiniciado ao abrir/fechar o `Sheet`) para `GET /lessons/{id}/usage?offset=...&limit=20` e `GET /trails/{id}/usage?offset=...&limit=20`.
   - Adicionados faixa exibida (`Exibindo X–Y de Z estudantes vinculados`), `<Notice>` explícito de lista parcial (`até 20 por página`, esclarecendo que os totais no topo consideram todos os destinatários) e controles `Anteriores` / `Próximos` respeitando `next_offset`, além de botão `Tentar novamente` em caso de falha na consulta de uso.

4. **`AssignSheet.tsx` — Limites explícitos de seleção (20 turmas inteiras / 100 estudantes específicos):**
   - Adicionadas constantes locais `MAX_CLASSROOMS = 20` e `MAX_STUDENTS = 100`, contador explícito (`X/20 turmas inteiras · Y/100 estudantes específicos`), prevenção antes de ultrapassar o limite em turmas, subconjunto de turma, limpeza de filtro para turma inteira e estudantes avulsos, e `<Notice>` claro orientando envio em etapas ou remoção de seleção.
   - Contratos de envio (`student_ids`, `classroom_ids`, `school_ids: []`, `revision_id`/`version`) integralmente preservados.

5. **`LibraryScreen.tsx` e `CatalogScreen.tsx` — Exclusão de rascunho estritamente condicionada a `usage.delete.allowed === true`:**
   - Corrigida a ramificação de confirmação para **nunca** renderizar `"Confirmar exclusão do rascunho"` enquanto `usage.loading` for `true`, quando `!usage.data` ou quando `usage.error` ocorrer.
   - Adicionados estados explícitos de carregamento (`Conferindo vínculos e utilização…`), erro com botão `Tentar novamente` (`usage.reload()`) e bloqueio com `usage.data.delete.reason`.

6. **`LibraryScreen.tsx` — Aviso de restauração `published → draft`:**
   - Adicionado aviso prévio no menu da aula arquivada publicada (`volta como rascunho e precisará ser publicada novamente antes de novas atribuições`) e `<Notice>` persistente após a restauração (tanto pelo botão do card quanto pelo menu `Sheet`) informando explicitamente que a aula retornou como rascunho e precisa ser publicada novamente para voltar a ser disponibilizada aos estudantes.

### Arquivos alterados e criados nesta correção pontual
- `alfabeta/src/features/reports/CollectiveScreen.tsx`
- `alfabeta/src/features/reports/CollectiveScreen.test.tsx` (novo)
- `alfabeta/src/features/lessons/LibraryScreen.tsx`
- `alfabeta/src/features/lessons/LibraryScreen.test.tsx` (ampliado)
- `alfabeta/src/features/trails/CatalogScreen.tsx`
- `alfabeta/src/features/trails/CatalogScreen.test.tsx` (novo)
- `alfabeta/src/features/lessons/AssignSheet.tsx`
- `alfabeta/src/features/lessons/AssignSheet.test.tsx` (ampliado)
- `Eleva V2/52-ux-acessibilidade-estabilizacao.md`

### Verificações exatas executadas
- `tsc --noEmit` (em `alfabeta/`): **aprovado (0 erros)**.
- `npx eslint` nos 8 arquivos TS/TSX alterados/criados: **aprovado (0 erros, 0 avisos)**.
- Jest (`node node_modules/jest/bin/jest.js --runInBand src/features/reports/CollectiveScreen.test.tsx src/features/lessons/LibraryScreen.test.tsx src/features/trails/CatalogScreen.test.tsx src/features/lessons/AssignSheet.test.tsx --testTimeout=20000`): **4 suítes aprovadas / 4 total — 14 testes aprovados / 14 total**:
  - `src/features/reports/CollectiveScreen.test.tsx` (3/3): HTTP 200 `timeout` sem `"Salvo."` + retry + preservação do último resultado válido; tradução PT-BR de `pending`/`invalid_response`/`unavailable`/`interrupted`; evidências por grupo (`correct`/`responses`/`pending_review`) em pontos e recomendações + recorte `selection` + `revised_result` sem percentuais inventados.
  - `src/features/lessons/LibraryScreen.test.tsx` (6/6): ações compactas no card + menu rotulado; exclusão bloqueada por `usage.delete.allowed=false`; erro de revalidação coexistindo com cache; paginação de uso (`Próximos`/`Anteriores` + aviso de lista parcial); bloqueio de exclusão durante `loading`/erro com retry; aviso de restauração `published → draft`.
  - `src/features/trails/CatalogScreen.test.tsx` (2/2): paginação de uso de trilhas (`Próximos`/`Anteriores` + aviso de lista parcial); bloqueio de exclusão de rascunho durante `loading`/erro com retry.
  - `src/features/lessons/AssignSheet.test.tsx` (3/3): união `classroom_ids`/`student_ids` + feedback `pending_assessment`; limite explícito e prevenção em 20 turmas inteiras; limite explícito e prevenção em 100 estudantes específicos.
- Nenhuma chamada real à IA, commit, push, deploy, APK, escrita em nuvem ou migration foi executada.

**Novo congelamento confirmado:** todos os arquivos sob responsabilidade do Antigravity estão novamente congelados para a validação final integrada do Codex.
