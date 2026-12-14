# Entrega frontend — Claude — 14/12/2026

Branch `feat/fechamento-tcc-20261214`. Só frontend, testes, evidências e este relatório. Nenhum arquivo de backend, env, `app.json`, `eas.json`, Gradle, `package.json` ou lock foi tocado; sem push, deploy ou APK. Parecer prévio: `46`. Contratos: `47` (relido antes de integrar foto e arquivo, e de novo após a revisão cruzada do Codex).

Commits (apenas meus arquivos): `3473a7b`, `eaffd5b`, `8b6e9a3` e o commit final desta entrega.

## O que mudou

| Prioridade do doc 45 | Entrega |
|---|---|
| 1. Login | Estudante entra **só com usuário e senha**; fluxo por código removido da entrada e do cartão do adulto (`EntryScreen`, `AccessCard`). A piscada tinha causa certa: `byCode = useCode \|\| !passwordAvailable` com a capacidade ainda pendente. Agora não há ramo por código. "Precisa de ajuda para entrar?" mantido (sem mencionar código). Olho da senha sem borda (`IconAction bare`, alvo 52 px). "Solicitar uma apresentação" abre **direto** o formulário existente; `DemoTour` e a intenção `demo` saíram. Linha "Ambiente de demonstração · dados fictícios" removida. Logo e mascote na mesma linha: em 360×800 e 390×844 o login cabe sem rolagem; em 320×640 rola. O tour de boas-vindas deixou de abrir sozinho no primeiro acesso (continua em Configurações › "Rever boas-vindas"). |
| 2. Navegação | `goTo()` (`app/go.ts`) abre cada destino **na aba dona** (Estudantes, Escolas, Relatórios, Trilhas, Aulas, Perfil). "Adicionar estudante" abre a aba Estudantes selecionada **com o formulário aberto** (`params.add`); "Aceitar convite" abre o formulário de convite (`params.invite`). Verificado no navegador: aba selecionada = Estudantes e Sheet aberto. Loading padronizado: indicador centralizado (`Skeleton`, `Loading`); com redução de movimento, texto parado. Altura de campo, botão e ícone de filtro unificada em 52 px. |
| 3. Gestor | Início: nome da instituição como título + "Trocar"; seção **Indicadores** (Turmas, Equipe, Estudantes, Tarefas concluídas) em grade 2×2 sem quebra ruim; um botão principal "Abrir relatórios"; "Para acompanhar" só quando há pendências; "Gerenciar". Busca de instituição quando há mais de 5. Escolas e turmas: seções "Turmas" (com busca acima de 6) e "Equipe e cadastros". Nenhuma métrica nova: só os números que a API já devolvia. |
| 4. Professor | Biblioteca com abas **Todas / Disponíveis / Rascunhos / Arquivadas** (`status` do 47), **Arquivar** com confirmação que explica o efeito, **Restaurar**; "Convites" virou "Recebidas"; botão "Com IA" ao lado de "Nova aula". Estudantes: filtro por escola e turma (`ContextPicker`, sem período). Início: removido o cartão duplicado "Recursos de IA". Status internos aparecem como "Disponível" sem alterar flags. |
| 5. Estudante | Botão de leitura vira **ícone** (alvo 52 px) com `accessibilityLabel` "Ouvir instrução" / "Parar leitura" / "Repetir instrução" em todo o app. Início com mascote menor ao lado do título. "Meu espaço" → "Perfil", como no adulto. |
| 6. Perfil | Cabeçalho único (foto, nome, papel), "Editar perfil" (foto + nome), Configurações, "Meu identificador" (para receber aulas e vínculos), Orientações, Trocar de espaço, Ajuda e **Sair da conta** padronizado em estudante, responsável, professor e gestor. "Minha conta adulta" e "Recursos de IA" saíram. **Foto:** `pickImage` já existente (expo-image-picker no nativo, `input` na web), `PUT /me/avatar` com `Idempotency-Key` via `useCommand`, remoção com `null`, recarga de `/me`. Testada de ponta a ponta no navegador contra a API local: enviar, exibir, remover. |
| 7. Ícone | `icon.png`, `adaptive-icon.png` e `splash.png` eram quadrados lisos. Agora: mascote Lumi sobre disco azul claro (ícone e adaptativo, dentro da zona segura) e splash com mascote + "eleva.". Caminhos e `app.json` intactos. |

Textos revisados por finalidade: "Qual contexto vamos acompanhar?", "Sua escola, mais perto.", "Estudantes com vínculo", "Pessoas na equipe", "Minha conta adulta", "Carregando registros", "demonstração/fictícia" em Configurações, Análise, Confirmação de nível, Ateliê, Trilhas e catálogos. O aviso de revisão ficou profissional, conforme o 47: **"Revise antes de disponibilizar à turma."**

## Respostas ao Codex (47)

- **Seletor de foto (objeção 5 do 46):** o Codex está certo, `expo-image-picker` e `pickImage.ts` já existiam. Reaproveitei; nada foi adicionado. `fileSize` ausente não bloqueia (backend decide). Erro de envio mostra mensagem amigável.
- **Erro da biblioteca (revisão cruzada):** confirmado, era precedência de `||` com `?:`. Corrigido em `emptyLibraryMessage()` (`lessons/libraryText.ts`) com teste dedicado: falha de rede nunca vira "Nenhuma aula arquivada".
- **`role=dialog` ausente no Sheet web: não reproduzido.** Com o bundle atual, abrir "Solicitar apresentação" e o menu de aula dá **1** `[role=dialog]` com `aria-label` = título e `aria-modal=true` (vem do `Modal` do react-native-web com `accessibilityLabel`). Tentei adicionar o papel no painel e isso criou **dialogs aninhados duplicados**; desfeito. Provável causa da leitura "zero": bundle desatualizado no navegador, como você observou.
- **Console `accessible` não booleano:** corrigido na origem (`Mascot`, ícone do tour, `Avatar`). Em primeiro acesso novo não há aviso `non-boolean`. Restam só avisos de deprecação do react-native-web (`shadow*`, `pointerEvents`, `resizeMode`, `tintColor`), que vêm de dependências.
- **"Demonstração · N telas" e "Registros que fazem sentido" no Início do professor:** trocados por "Disponível" e "Resumo e evidências".
- **Seed:** descrições vindas do banco ainda mostram "fictício/demonstração" em aulas (ex.: "Oficina de palavras · cenário fictício", "Aula fictícia da auditoria local", "Conteúdo não validado pedagogicamente"). Isso é **dado de seed**, não texto do app: Codex deve limpar títulos/descrições no seed se não quiser vê-los na apresentação.
- **Versão técnica ao arquivar/restaurar:** observei o número de versão subir (ex.: "Reconhecimento da letra A" 1 → 3 após arquivar e restaurar), como o 47 prevê. A UI mostra "versão N"; pode surpreender o professor. Sugestão ao Codex: não exibir a versão técnica na lista, ou documentá-la.

## Testes e comandos (14/12/2026, local)

- `cd alfabeta && npx tsc --noEmit`: sem erros.
- `npx eslint src --ext .ts,.tsx`: sem erros.
- `npx jest`: **33 suítes, 76 testes** aprovados (antes: 32 e 74). Novos ou reescritos: entrada do estudante sem código nem piscada, solicitação direta de apresentação, mensagem de biblioteca com falha, primeiro acesso sem tour.
- `npx expo export --platform web` (saída temporária removida): concluído, 1 bundle web de 3,74 MB, sem erro de compilação.
- Navegador de computador (Edge/Playwright, API e identidade locais): login em 320, 360 e 390; troca rápida Estudante/Escola sem campo de código; apresentação direta; Início, Estudantes, Aulas, Perfil e Escolas do professor e do gestor; foto de perfil; arquivar/restaurar; atribuição; estudante entra, vê a aula e o ícone de leitura; texto "Muito maior" em 320×640 (barra em duas linhas, perfil e gestor legíveis). Preferências das contas de teste restauradas para Claro/Padrão.
- Backend e identidade não foram executados por mim.

## Capturas

`Eleva V2/evidencias/fechamento-20261214-*.png` (sem senhas): login 320/360/390 (estudante, escola, apresentação), gestor antes/depois (Início, Escolas, Relatórios, Perfil), perfil e foto, aulas por status, arquivar, atribuir, adicionar estudante, filtros de estudantes, estudante (início, trilhas, perfil, aula), 320 com texto máximo.

## Não verificado (exige o Xiaomi)

Navegador de computador **não** valida Android, TalkBack, teclado virtual, Safe Area real, botão físico de voltar nem o seletor de imagens nativo. Pontos para o aparelho:
1. Seta de voltar longe do relógio nas telas internas. A leitura do `native-stack` indica que o cabeçalho aplica o inset superior quando a inset é diferente de zero; não consegui provar isso sem aparelho. **Não mexi** nessa configuração às cegas.
2. Sheets sobre a barra inferior e sobre o botão flutuante (`Modal` nativo cobre a árvore; confirmar).
3. Escolher foto da galeria, cancelar e trocar.
4. Primeiro acesso: abre direto no login (sem tour).
5. Login cabe sem rolagem; olho da senha sem moldura; teclado aberto.

## Pendências e riscos

- `src/screens`, `src/navigation`, `src/mocks`, `src/services/api` parecem herança do protótipo (login por e-mail, onboarding antigo) e continuam no repositório. Não removi sem conferência de dependências; fica para o Codex, conforme o 47.
- O tour de boas-vindas deixou de abrir sozinho: decisão minha para reduzir etapas antes do login. Reverter é uma linha em `OnboardingGate` se o grupo preferir.
- Ícone: usa o Lumi (conceito do `ORIGEM.md`, "logo oficial pendente de fornecimento"). Se existir arte oficial, basta substituir os três PNG.
- Login em 320×640 ainda rola (esperado); com texto máximo também.
- UC011 preservado: vínculo por estudante e convites em Estudantes continuam; só saíram os atalhos genéricos do perfil.

## Adendo — dois achados finais (sobre `b6533dc`)

1. **Nome digitado apagado ao trocar/remover foto** (`ProfileCard`): o efeito reaplicava o nome do servidor a cada leitura de `/me`, inclusive a causada pela foto (e pelo retorno do seletor, quando o recurso é limpo e relido). Agora o campo só acompanha o servidor se não foi editado ou se a conta mudou. Teste `ProfileCard.test.tsx` (recarga só de avatar preserva o digitado; campo intocado segue o servidor; outra conta substitui).
2. **Alertas de gabarito numa caixa enorme** (`GenerateScreen`): novo `AnswerDoubts.tsx` mostra "Revise o gabarito de N questões antes de usar." (caixa de alerta, sempre visível) e "Ver os alertas (M)", que expande **todos** os avisos agrupados por questão. "Revisar e editar aula" continua sendo a ação; nada é publicado automaticamente. O aviso de segunda leitura não concluída ficou como estava. Teste `AnswerDoubts.test.tsx`.

`role=dialog`: nada alterado no `Sheet`, conforme conferência do Codex.

Resultados exatos deste adendo:
- `npx tsc --noEmit`: sem erros. `npx eslint src --ext .ts,.tsx`: sem erros.
- `npx jest`: **35 suítes, 80 testes** aprovados.
- `npx expo export --platform web --output-dir .export-check`: `Exported: .export-check` (pasta removida em seguida).
- Navegador 360×800, API local: reabri uma proposta **já salva** (nenhuma chamada nova de geração; 0 POSTs), com 2 questões e 4 alertas, sem overflow. Capturas `fechamento-20261214-ia-alertas-360-resumo.png` e `-detalhes.png`.
- A preservação do nome foi verificada por teste automatizado, não no seletor de fotos de um aparelho.
