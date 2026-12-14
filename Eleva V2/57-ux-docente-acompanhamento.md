# UX do percurso docente e do acompanhamento (rodada complementar ao documento 56)

Data: 14/12/2026. Escopo exclusivo: `TeacherHome`, `ContextPicker`, `students/ManagementScreen`, `students/screens` e seus testes. Sem commit, push, deploy, build, migration, seed remoto ou chamada de IA.

## O que causava confusão

| Sintoma | Causa |
| --- | --- |
| "Adicionar estudante" no início | Sem turma escolhida, `/teaching/context` devolve zero estudantes, e a tela tratava isso como turma vazia. |
| Atalhos repetidos | Aulas e Trilhas apareciam em cartões, lista e botões no rodapé. |
| "Continue criando" pouco útil | `/lessons` é ordenado por título, não por data. |
| Seleção de turma ambígua | Era obrigatório escolher a escola antes da turma, sem indicar que o filtro é opcional. |

## O que mudou

### Início do professor
- Um cartão **Próximo passo**: continuar um rascunho, quando houver, e sempre "Criar aula" e "Criar com IA", com botões de mesma largura.
- **Sua turma**: filtro declarado opcional. Sem turma, não há consulta de estudantes nem sugestão de cadastro. Com turma, mostra o nome dela, três indicadores, até três alunos e "Ver os N alunos da turma". Só a turma selecionada e vazia oferece "Adicionar aluno". Nenhum aluno é selecionado automaticamente.
- **Organizar e acompanhar**: "Escolas e turmas" e "Relatórios", que o professor não tem na barra inferior.
- Saíram os atalhos de Aulas e Trilhas e os botões de trilha. Os acessos passam a ser as abas; "Criar trilha" continua na aba Trilhas.

### Filtro de escola e turma (também usado em Relatórios e Alunos)
- A turma pode ser escolhida direto, com o nome da escola ao lado; a escola é preenchida a partir dela.
- Rótulos: "Filtrar por turma", "Trocar turma", "Filtrar por turma e período", "Trocar turma ou período", "Todas as escolas".

### Alunos
- Título "Alunos" e o termo "aluno" para o professor; família e gestor continuam com "estudante".
- "Escolas e turmas" passou de ícone sem texto a botão com texto. "Vincular por código" foi mantido.
- Lista vazia com filtro ativo explica que é o filtro. Contagem com singular correto.
- Cadastro, apoios, avaliação inicial, atribuição de aula, edição e vínculos preservados.

### Acompanhamento do estudante
- Abas **Registros** (inicial), **Atividades** e **Cadastro**.
- Registros: indicadores, Relatório, Histórico, Registrar observação, Avaliação, Orientações do professor, Análise assistida por IA e pontos de atenção.
- Atividades: Trilhas, Aulas e Acesso do estudante, com supervisão de um adulto.
- Cadastro: Comunicação e apoios, Editar cadastro e Adultos autorizados.
- Avaliação inicial pendente aparece uma única vez, como próximo passo acima das abas.
- O relatório só é consultado com a aba Registros aberta.

## Verificação

- `jest` em `features/students`, `TeacherHome` e `ContextPicker`: 5 suítes, 14 testes aprovados. O Jest avisou que um processo de teste não encerrou sozinho.
- `eslint` nos oito arquivos do escopo: sem erros.
- `tsc --noEmit` do projeto: sem erros, com o estado da árvore naquele momento (incluía alterações em andamento dos outros agentes).
- Depois houve um único ajuste em `TeacherHome` (erro na busca de rascunhos aparece com "Tentar novamente"); teste da tela (4 de 4), lint e typecheck foram repetidos e passaram.

## Não verificado

- Aparência: não abri navegador. Só conferi a captura do Codex `evidencias/ux-percursos-acompanhamento-390.png` (aba Registros, web a 390 px): as três abas cabem sem quebrar palavras. O início do professor e a lista de alunos não foram vistos com as mudanças.
- Nos três indicadores, o componente comum `Metrics` usa duas colunas em tela estreita e deixa o terceiro sozinho na segunda linha.
- Android físico, fonte ampliada e largura de 320 px.
- Suíte Jest completa e testes integrados, que ficam com o Codex.

## Pendências para a integração

- `AttentionCard` ainda consulta os pontos de atenção ao abrir Registros, mesmo fechado. O arquivo está fora do escopo desta frente.
- Roteiros ou capturas que usem os rótulos antigos ("Aprender", "Acompanhar", "Perfil" do estudante, "Selecionar escola e turma") precisam ser atualizados.
