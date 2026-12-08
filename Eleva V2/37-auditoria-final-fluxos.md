# Auditoria final dos fluxos pendentes — 08/12/2026

Escopo: itens "não revisado visualmente" da seção 0.5 do [relatório 33](33-relatorio-execucao-claude.md). Auditoria **somente local** (web em `localhost:8081`, Edge/Playwright, contas sintéticas), sobre a árvore de trabalho em uso enquanto o Codex publicava. Nenhum código, Git, configuração, Railway, Expo ou banco remoto foi alterado. Nenhuma correção foi implementada.

## Resultado

| Fluxo | Percorrido | Situação |
|---|---|---|
| Autoria de trilhas: criar, editar, mapa, atribuir | 390; autoria e janela da aula também em 320 acessível; mapa em 390 acessível | Funciona com ressalva (A2) |
| Construtor de aulas, passos 2 e 3 | 390 e 390 acessível | Funciona; em 320 acessível não foi alcançado (A1) |
| Atribuir aula e compartilhar, aceitar, revogar | 390; janelas em 390 acessível | Funciona |
| Relatório filtrado por turma, 30 dias, coletivo | 390, 390 acessível; panorama em 320 | Funciona (B3) |
| Estudante no tema escuro | 390; 320 com fonte máxima e alto contraste | Funciona (B1, B4) |

"Acessível" = tema escuro, texto "Muito maior" e alto contraste. Não houve rolagem horizontal nas capturas. No console: avisos de depreciação do React Native Web (`shadow*`, `pointerEvents`, `resizeMode`, `tintColor`) e os erros de rede dos 409/422 abaixo; nenhuma exceção JavaScript.

Conferido de ponta a ponta: a aula criada no construtor chegou à Alice e foi entregue (1 de 1); o professor Q viu a aula compartilhada após aceitar e deixou de vê-la após a revogação; publicar sem objetivo é recusado com mensagem clara; atribuir trilha em rascunho é recusado pelo servidor.

## Erros reproduzidos

### A1 — Lista de Aulas fica com altura zero em telas pequenas com texto ampliado (grave)

**Passos:** professor → Perfil → Configurações → "Muito maior" → Salvar → janela 320×700 ou 360×640 → aba Aulas.
**Observado:** o cabeçalho fixo ocupa a tela; a lista mede **0 px** e nenhuma aula pode ser aberta, atribuída ou compartilhada. Em Estudantes a lista fica com 59 px (320×700) e 31 px (360×640). Em 390×844 mede 213 px. Mesmo com texto padrão em 320×640 sobram só 98 px.
**Evidência:** [320, após rolar](evidencias/auditoria-final-acessivel-320-biblioteca-rolada.png), [360 Aulas](evidencias/auditoria-final-acessivel-360-aulas.png), [360 Estudantes](evidencias/auditoria-final-acessivel-360-estudantes.png).
**Menor correção:** em `features/lessons/LibraryScreen.tsx` e `features/students/ManagementScreen.tsx`, passar o cabeçalho (título, busca, filtros) para `ListHeaderComponent` do `FlatList`, como **elemento**, não como função, para o campo de busca não perder o foco.

### A2 — Trilha com questões próprias não pode ser promovida ao editar (médio)

**Passos:** Trilhas → Criar trilha → aula com "Criar/copiar questões" → salvar como rascunho → Opções → Editar → "Demonstração sintética" → Salvar nova versão.
**Observado:** HTTP 422 "Demonstração usa somente conteúdo sintético ou publicado." A aula reabre como "Atividades da biblioteca" (cartão "1 atividades selecionadas"), apontando para o conteúdo em rascunho. Trocar manualmente para "Criar/copiar questões" faz salvar (200). A mensagem fica abaixo do botão, fora da área visível.
**Causa:** `features/trails/AuthorScreen.tsx`, carga da versão: `mode: l.lesson_revision_id ? 'lesson' : 'reuse'`.
**Menor correção:** reabrir como `inline` as aulas cujas atividades foram geradas pela própria trilha. Não decida só por haver itens: atividades escolhidas da biblioteca também têm itens e não devem virar cópias. Se o dado não distinguir a origem, o servidor precisa informá-la.
**Evidência:** [captura](evidencias/auditoria-final-trilha-erro-422-390.png).

### B1 — Alternativa marcada na atividade de trilha só se distingue por cor

**Passos:** estudante → Trilhas → abrir aula → tocar numa alternativa, com alto contraste.
**Observado:** muda apenas a borda/fundo; não há marca textual. No executor de aulas aparece "✓".
**Menor correção:** em `features/activities/ExecuteScreen.tsx`, prefixar `✓ ` no título quando `choice === i`.
**Evidência:** [captura](evidencias/auditoria-final-aluno-acessivel-320-atividade-marcada.png).

### B2 — Seta "Voltar às aulas" após a entrega ainda pede para salvar e sair

**Passos:** estudante conclui a aula → na tela "Entrega salva", tocar a seta do topo.
**Observado:** abre "Salvar e sair da aula / Continuar aqui", sem nada a salvar. O botão "Voltar às minhas aulas" está correto. Evidência: botões lidos na tela e `features/lessons/PlayerScreen.tsx:250` (sempre `setPause(true)`); sem captura do diálogo.
**Menor correção:** quando a entrega estiver concluída, a seta deve fazer o mesmo que "Voltar às minhas aulas".

### B3 — Textos e layout

- Título "Relatórios" quebra como "Relatóri / os" em 390 acessível ([captura](evidencias/auditoria-final-acessivel-390-relatorio-turma.png)): permitir que o botão "Filtros" desça de linha.
- Recusa por regra (409 ao atribuir rascunho) aparece com "Salvamento não confirmado… Tente novamente", o que sugere falha temporária ([captura](evidencias/auditoria-final-trilha-atribuir-rascunho-390.png)). Mostrar só o motivo em respostas 4xx; o menu também poderia não oferecer "Atribuir" em rascunho.
- Plurais: "1 aulas", "1 questões em preparação", "1 atividades", "1 análises aguardam revisão", "1 acertos em 1 itens".

### B4 — 320 px com texto máximo

O título "Vamos aprender" e a aba "Meu espaço" ficam cortados na borda. O conteúdo continua rolável e os botões testados responderam.

## Limites

- Web em navegador de computador com janela estreita: **não** é teste em aparelho, TalkBack, teclado virtual ou iOS. Não é auditoria WCAG.
- Não testados: Exportar PDF, envio de imagem própria na trilha ou aula, vídeo, os outros formatos de questão além de escolha única, atribuição efetiva por turma ou escola (só a seleção de turmas foi aberta), redistribuição de aula e publicação revisada (depende de D03).
- O estudante entrou por código temporário, não por usuário e senha.
- O modo acessível não cobriu todas as combinações de largura; ver a tabela.
- A produção publicada pelo Codex não foi acessada.

## Dados sintéticos deixados no banco local

Trilhas "Auditoria sintética de sons" (demonstração, atribuída à Alice) e "Auditoria sintética 422" (rascunho); aula "Auditoria sintética do construtor" (entregue pela Alice); um compartilhamento já revogado; códigos temporários de acesso. Arquive as trilhas antes de uma apresentação local. As preferências da professora voltaram a Claro/Padrão.

Capturas: `evidencias/auditoria-final-*.png`.

## Resolução — 08/12/2026 (código local, **não publicado**)

Os achados acima ficam como registro histórico da auditoria.

| Achado | Correção | Verificação |
|---|---|---|
| A1 | Cabeçalho de Aulas e Estudantes passou a rolar com a lista (`ListHeaderComponent`) | Área rolável de 0 px para 542 px (320×700) e 482 px (360×640), tema escuro, "Muito maior", alto contraste; busca manteve o foco |
| A2 | O servidor grava a origem de cada aula da trilha (`source`, no JSON; sem migration) e a edição reabre questões próprias como tal. Conteúdo já publicado por revisão e atividades da biblioteca continuam vinculados | Teste `test_trail_source.py`; na tela, rascunho → demonstração salvou (200) |
| B1 | "✓" na alternativa marcada; nome acessível inalterado | Teste e captura |
| B2 | Após a entrega, seta e botão voltar do Android saem sem diálogo | Seta verificada na tela; o botão físico não foi testado |
| B3 | Título de Relatórios não quebra a palavra; recusa 4xx sem pedir nova tentativa; "Atribuir" desabilitado em rascunho; plurais | Testes e capturas |
| B4 | Abas do estudante cabem em 320; título do cabeçalho em duas linhas | Capturas |

**Trilhas criadas antes desta correção** não têm o dado de origem. Não foi feita inferência: reabrem como "Atividades da biblioteca" e, ao escolher demonstração com conteúdo em rascunho, aparece um aviso com o caminho ("Criar/copiar questões", que cria cópia).

Ainda: com quatro abas e texto máximo em 320 px a barra do adulto continua rolável horizontalmente (comportamento previsto), mostrando parte do último rótulo; o título em duas linhas fica justo na altura do cabeçalho.

Mudou além da aparência: contrato da trilha (`source`), mensagem de recusa nos comandos, comportamento do voltar após a entrega e bloqueio de atribuição de rascunho no menu. Regras pedagógicas e banco não mudaram.

Testes: 135 API, 69 app (30 suítes), 8 identidade, tipos e lint. Capturas: `evidencias/depois-correcao-*.png` (web em computador; não é teste em aparelho).
