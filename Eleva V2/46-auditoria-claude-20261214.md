# Auditoria frontend — Claude — 14/12/2026

Base: pedido integral (Xiaomi), docs 45 e 47, skill `ux-ui-expert`, leitura do código em `alfabeta/src` na branch `feat/fechamento-tcc-20261214`. Stack mantida (RN/Expo/TypeScript). Achados de código foram confirmados nos arquivos citados; os visuais serão confirmados nas capturas `evidencias/fechamento-20261214-*` descritas no 48.

## P0 — causas encontradas

| # | Problema | Causa no código | Correção proposta |
|---|---|---|---|
| 1 | Campo "Código do estudante" aparece ao alternar Estudante/Escola | `features/learners/EntryScreen.tsx`: `byCode = useCode \|\| !passwordAvailable`. Enquanto `/health/ready` não respondeu, `server` é `null`, `passwordAvailable` é `false` e o fluxo legado é escolhido. Não é CSS: é estado derivado de capability pendente. | Remover o fluxo por código (UI, `useCode`, `redeem`, texto "código temporário" em `AccessCard`). Usuário e senha sempre. A ajuda deixa de oferecer troca de modo. |
| 2 | "Para escolas e secretarias" leva a uma tela intermediária | `PublicEntry` → `choose('demo')` → `DemoTour` (visita com exemplo, abas Aprender/Ensinar/Gerir, selo "demonstração"). | Botão "Solicitar uma apresentação" abre direto `PresentationRequest` (Sheet existente). `DemoTour` e a intenção `demo` saem da UI. |
| 3 | "Ambiente de demonstração · dados fictícios" no login | `PublicEntry` (`environment` development/demo). Também em Configurações, Análise, Avaliação, Trilhas, Ateliê, Biblioteca. | Remover da entrada. Nas demais telas reescrever por finalidade (ver Textos); flags técnicas `synthetic` ficam. |
| 4 | "Adicionar estudante" empilha cópia sob Início | `navigation.navigate('Children')` a partir da pilha da aba Início: `Children` existe na pilha de **todas** as abas (`LearningNavigator`), então abre uma segunda cópia e a navbar continua em Início. Idem `Schools`, `Reports`, `Trails`, `LessonLibrary`. | Helper único `goTo(route, params)` que navega para a **aba dona** da rota (`Estudantes`, `Escolas`, `Relatórios`, `Trilhas`, `Aulas`, `Perfil`) com `{ screen, params }`; se o perfil não tem a aba, mantém a pilha. `ManagementScreen` abre o formulário com `params.add`. |
| 5 | Cabeçalhos colados na status bar do Android | `contentStyle.paddingTop = insets.top` só para a rota inicial/construtor; demais rotas usam o header nativo, mas `PublicEntry`, `JourneyPicker` e Sheet dependem de `SafeAreaView` isolado. | Auditar rota a rota no 48; aplicar inset onde faltar. **Sem aparelho, só afirmo o que o layout garante.** |
| 6 | Modais sob a navbar | `Sheet` é `Modal` RN; o `AssistantDock` fica fora dele. Em Android a navbar custom é renderizada dentro da árvore, não do Modal. | Conferir `Sheet` e `AssistantDock` (z-order/`statusBarTranslucent`) e esconder o dock quando um Sheet está aberto. |

## P1

- **Gestor** (`ManagerHome`, `OverviewScreen`, `SchoolWorkspace`): sem seções nomeadas; métricas com rótulos longos ("Estudantes com vínculo", "Pessoas na equipe") quebram em card estreito; "Sua escola, mais perto." e "Escolha uma instituição para acompanhar." são textos vagos; lista de turmas sem escola/professor. Plano: cabeçalho com nome da instituição + trocar; seção **Indicadores** com 4 números de contagem real (turmas, equipe, estudantes, tarefas concluídas) em rótulos curtos; seção **Escolas e turmas** (busca + escola/turma via `ContextPicker`); uma próxima ação ("Ver relatórios"). Nada de percentuais novos.
- **Perfil** (`features/auth/ProfileScreen`): "Minha conta adulta" está em `ProfileCard`; "Convites" é só o identificador. Plano: cabeçalho padrão (avatar, nome, papel), "Meu identificador" (copiar), Configurações, Sair padronizado; remover "Recursos de IA/módulo opcional", "Trocar espaço de uso" só se houver mais de um espaço, "Ajuda e sobre" curto. Foto: depende do contrato 47 (`avatar_uri`, `PUT /me/avatar`).
- **Estudante**: "Ouvir instrução" vira botão-ícone com `accessibilityLabel` e alvo ≥ 44 px; revisar `Workspace` do estudante (trilhas/aulas primeiro).
- **Biblioteca de aulas**: abas Disponíveis / Rascunhos / Arquivadas (contrato 47: `status`, `archive`, `restore`). Compartilhamento por identificador permanece.
- **Textos**: lista do pedido ("Qual contexto vamos acompanhar?", "Como quero usar", "Estudantes comigo", "Carregando registro"…) revisada por tela e perfil, sem busca-e-troca global.
- **Loading**: `Skeleton`/texto solto → indicador centralizado em tela, e no próprio botão em ações.

## Contrapontos às escolhas dos docs 45/47

1. **Gestor "sem tela nova" (doc 45 §3).** Concordo. Mas sem novo endpoint não há "evolução da aprendizagem" confiável; ficam contagens persistidas e o relatório coletivo existente. Não vou desenhar gráfico sem dado.
2. **Remover "Convites" do perfil (doc 45 §6 × contraponto 1 do Codex).** Concordo com o Codex: o identificador é necessário ao compartilhamento e ao vínculo UC011. Renomear para "Meu identificador"; o aceite de convite fica em Estudantes.
3. **Texto "Disponível" para aulas sintéticas (contraponto 3 do Codex).** Concordo no rótulo. Objeção: o selo técnico "demonstração técnica" some da lista, mas o Ateliê deve manter o aviso de que conteúdo sintético não é conteúdo revisado. Vou manter esse aviso **só dentro do Ateliê**, com outra redação.
4. **Login sem rolagem (doc 45 §1).** A meta é para fonte padrão. Com fonte máxima o formulário precisa rolar; não fixarei alturas.
5. **Foto de perfil.** O contrato diz "data URI JPEG". No React Native o seletor de imagens (`expo-image-picker`) não está nas dependências e **não posso adicionar pacote** (regra: sem alterar versões/package). Objeção: sem seletor, a troca de foto só funciona na web (`<input type="file">`). Vou implementar com o que existe e marcar o limite no 48; se o Codex aceitar adicionar a dependência e o plugin no release, ligo o seletor nativo.
6. **Ícone do APK.** `app.json` aponta para `src/assets/images/icon.png` e `adaptive-icon.png`. Só troco imagens existentes se a arte do mascote oficial já estiver no repositório; não crio logo.
7. **Código legado em `src/screens`, `src/navigation`, `src/mocks`, `src/services/api`.** Parece órfão da UI antiga (login por e-mail, onboarding, dashboard). Não apago nesta rodada sem prova de que `App` não o importa; entra como pendência de limpeza para o Codex (item 14 do pedido).

## O que não vou fazer

Não mexo em backend, env, versões, `package.json`, EAS/Gradle. Sem push, deploy ou APK. Não afirmo validação em Android/TalkBack; testes são em navegador de computador com janela estreita e Jest.

## Ordem de execução

1. Login e entrada (itens 1–3) → 2. `goTo` e Estudantes (4) → 3. Safe area/Sheet (5–6) → 4. Gestor → 5. Perfil/foto → 6. Biblioteca por status → 7. Estudante (leitura em ícone) → 8. Textos → 9. Ícone → testes, lint, tipos, capturas, 48.
