# Fechamento de UX e frontend — 09/12/2026

Escopo: documento 41. Somente frontend, testes e evidências. Sem alteração de backend, env, identidade, versões, `app.json`/`eas.json`/Gradle; sem push, deploy ou APK. As correções A1/A2/B1–B4 (`cd1b0ad`) foram preservadas. Ambiente local (`iniciar-eleva.ps1 -Demo`), dados fictícios, navegador de computador.

## Verificado e sem problema
- Entrada Estudante/Escola/responsável em 320; abas e início dos três perfis do adulto (responsável, professor, gestor) e do estudante em 320, 360 e 390 px com tema escuro, alto contraste e "Muito maior".
- Aulas e Estudantes continuam com lista rolável (405 px em 320×640; 609 px em 390×844) e a busca mantém o foco.
- Jornada do estudante: trilhas, mapa, aula, "✓" na alternativa marcada; seta após a entrega (regressão da rodada anterior).
- Construtor e janela de atribuição abrem, selecionam e liberam o botão "Atribuir".

## Corrigido
| Problema | Correção |
|---|---|
| Barra do adulto com texto máximo escondia o último destino (Perfil) e exigia rolagem horizontal em 320, 360 e 390 | Até 4 destinos que não cabem em uma linha passam a duas linhas (2×2). Fonte e rótulos inalterados. Telas largas mantêm uma linha |
| Título do cabeçalho do estudante ("Vamos aprender") invadia o enunciado | Uma linha com reticências; o botão Voltar permanece completo |
| Título do construtor "Ateliê" quebrava letra a letra | O título ganha largura mínima proporcional à fonte e desce de linha |
| Títulos de janelas ("Disponibilizar aula") quebravam no meio da palavra | Com texto ampliado em tela estreita, o botão Fechar vai para cima do título, à direita |

Arquivos: `app/TabNavigation.tsx`, `features/learners/Workspace.tsx`, `features/lessons/BuilderScreen.tsx`, `shared/ui/Sheet.tsx`, com testes `TabNavigation.test.tsx` e `Sheet.test.tsx`.

## Testes (local, 09/12/2026)
- `npx jest`: **73 testes, 32 suítes** aprovados (antes: 69 e 30).
- `npm run type-check` e `npm run lint` sem erros.
- Backend e identidade **não** foram executados aqui (Codex).
- Capturas: `evidencias/fechamento-2026-12-09-*.png`.

## Riscos concretos e limites
- Com texto máximo, a barra em duas linhas ocupa ~68 px a mais: em 320×640 a lista fica com ~405 px.
- O título do cabeçalho do estudante aparece truncado ("Vamos apr…") em 320 com texto máximo; é a troca escolhida para não sobrepor o conteúdo.
- Verificação em navegador de computador com janela estreita. **Não** valida Android, TalkBack, teclado virtual ou iOS. O botão físico de voltar não foi exercitado.
- Dados de teste fictícios permanecem no banco local (trilha "Origem sintética B", aulas de auditoria). Preferências de aparência das contas de teste foram restauradas para Claro/Padrão.
- Nenhum defeito de backend encontrado nesta rodada.
