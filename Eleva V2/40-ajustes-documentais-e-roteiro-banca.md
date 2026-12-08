# Ajustes no TCC e roteiro para a banca

Apoio: [matriz de alinhamento](39-alinhamento-tcc-app.md). Edite uma **cópia** do TCC. Apresentação prevista para quarta, 16/12/2026 (confirmar no calendário do grupo).

## 1. Decidir antes de editar

1. **Validação pela pedagoga.** Existe registro (autorização dos responsáveis, período, versão usada, relato assinado)? Sem isso, use o texto A abaixo.
2. **Total da pesquisa.** Abrir a planilha original e conferir 202 e o número de respostas por pergunta.

## 2. Textos de substituição

Use só o que continuar verdadeiro no dia da entrega.

**A — validação (resumo, 9.4, 9.6, 10, quando não houver comprovação)**
> A solução foi verificada por testes automatizados e por conferências manuais da equipe com dados fictícios. A validação com professores, responsáveis e crianças, bem como a revisão pedagógica dos conteúdos e critérios, não foi realizada até a data deste trabalho e constitui trabalho futuro.

Também: no abstract, a versão em inglês do mesmo texto; remover o agradecimento que cite validação; em 4.2 e 8.3.7, trocar "foi realizada/avaliados em uso real" por "está pendente"; nos Quadros 34, 35 e 36/37, trocar "validada em uso real" por "validação pedagógica pendente".

**B — Quadro 5, substitui a restrição de contas**
> Adultos acessam com e-mail e senha. O estudante pode acessar apenas o que lhe foi atribuído, com usuário e senha ou código temporário criados por um adulto vinculado, que também pode redefinir e revogar o acesso. O estudante não precisa de e-mail.

**C — Quadro 5, 7, 8.3.3 e UC019, substitui "não concedem acesso"**
> Profissão, entrada na equipe ou matrícula manual não concedem acesso aos dados de um estudante. Na importação feita pela própria instituição, o sistema cria vínculos para o gestor responsável e para o professor titular ativo, somente sobre os estudantes cadastrados por ela, e os revoga quando o papel termina. Vínculos familiares e por convite não são alterados.

**D — UC007**
> O docente registra a revisão da análise como aceita, rejeitada ou ajustada, com justificativa no ajuste. As recomendações não geram atribuições automaticamente.

**E — UC011 e 9.2.2**
> O gestor do cadastro informa o identificador da conta do adulto convidado; o convite vale 24 horas, é de uso único e só essa conta pode aceitá-lo.

**F — UC018 e 8.3.3**
> A seleção individual de um estudante sem vínculo recusa toda a operação. Ao escolher turma ou escola, apenas estudantes com vínculo ativo recebem, e o sistema informa quantos.

**G — UC001, UC013, 8.3.1**
> No ambiente publicado, os acessos de demonstração são provisionados pela equipe. O cadastro público e o envio geral de e-mail permanecem indisponíveis até a configuração de domínio próprio.

**H — 9.3/9.4, testes**
> Em 08/12/2026: 135 testes da API, 69 do aplicativo (30 suítes) e 8 do serviço de identidade aprovados, com verificação de tipos e análise estática sem erros. O número de testes não mede cobertura.

Mantenha os valores de 19/11 apenas se forem apresentados como histórico.

**I — 8.1.1, 8.10, Quadro 35 e 36**
> O ambiente de demonstração publicado usa PostgreSQL (Neon) e Railway; as migrations foram aplicadas e verificadas nesse banco. Não houve teste de carga.

**J — 9.5, substitui a limitação das quatro categorias**
> A sugestão da IA usa cinco níveis; registros antigos com a categoria genérica são preservados. Sem instrumento pedagógico aprovado, a sugestão de nível ocorre somente em teste técnico com dados fictícios.

**K — Quadro 34**
> RF001: parcial (cadastro público indisponível no ambiente publicado). RF006: parcial (revisão da análise como um todo). RF005: fluxo técnico atendido; critério pedagógico pendente.

**L — nova subseção "Evoluções após o recorte" (fim de 8.3)**
> Depois do recorte documentado foram incluídos: acesso do estudante com credencial própria; importação de estudantes por planilha e associação de professores já cadastrados a turmas; vínculo institucional com revogação; contexto da BNCC e conferência de gabarito na autoria assistida; e formulário público para escolas solicitarem apresentação, com retenção limitada.

## 3. Figuras e numeração

- Atualizar Figuras 21–24 e 26 conforme a seção 3 do documento 39.
- Substituir 27–31, 35, 39 e 40; recapturar em ambiente fictício limpo, sem senhas, códigos ou cartões legíveis.
- Datar as figuras mantidas (23/11/2026).
- Conferir 11↔12, 13↔14, 17↔18.
- Atualizar listas de figuras/quadros e referências cruzadas se acrescentar itens.

## 4. Prompt pronto para o Claude do colega

Anexe: uma cópia do TCC (Word ou Markdown), os documentos 36, 39 e 40.

```text
Você vai me ajudar a atualizar o TCC do aplicativo Eleva. Anexei o TCC, o relatório de
publicação (36), a matriz de alinhamento com o app (39) e os textos de substituição (40).

Regras:
- Trabalhe em uma cópia e mostre cada alteração como "seção / texto atual / texto novo / motivo".
- Não invente validação com usuários, números, clientes, testes ou conformidade (LGPD, WCAG,
  Libras). O que não tiver evidência nos anexos vira "pendente" ou uma pergunta para mim.
- Antes de editar, pergunte: (1) há comprovação da validação pela pedagoga? (2) qual o total
  real da pesquisa e o número de respostas por pergunta?
- Mantenha o estilo acadêmico, a numeração ABNT e a distinção entre escopo original,
  requisitos complementares e evoluções posteriores. Não remova requisito obrigatório.
- Para os diagramas, descreva exatamente o que acrescentar ou mudar (entidades, relações,
  cardinalidades); não redesenhe regras que os anexos não citam.
- Ao final, liste o que ainda depende de pessoas do grupo e confira se resumo, abstract,
  quadros, resultados e conclusão dizem a mesma coisa.

Comece pelas perguntas e pela seção 1 do documento 39.
```

## 5. Roteiro de demonstração (cerca de 10 minutos)

**Antes:** publicar as correções (ou assumir a versão `720ec4e`); testar as contas fictícias e a rede; ter um PDF já gerado e capturas como reserva; não mostrar cartões de acesso nem e-mails; preparar o acesso do estudante fora da projeção.

| Min | Mostrar | Dizer |
|---|---|---|
| 1 | Problema e pesquisa | "A pesquisa mediu interesse, não avaliou o aplicativo." |
| 2 | Professor: aulas, construtor, prévia | "A IA propõe rascunho; nada é publicado sozinho." |
| 1 | Atribuir a um estudante | "Só quem tem vínculo recebe." |
| 2 | Estudante: aula, pausa, retomada, entrega | "O progresso fica no servidor e a tentativa é preservada." |
| 2 | Relatório e PDF; análise da IA | "É uma sugestão sobre dados fictícios; a decisão é do professor." |
| 1 | Acessibilidade: tema, texto, voz, VLibras | "VLibras é apoio externo; a tradução não foi revisada por nós." |
| 1 | Limites e próximos passos | Ver abaixo |

Se a IA ou o VLibras falharem, diga que dependem de serviço externo e mostre o núcleo funcionando.

## 6. Perguntas prováveis

- **Está pronto para escolas usarem?** Não. É demonstração com dados fictícios; faltam revisão pedagógica, termos de dados e validação em aparelhos.
- **A IA classifica a criança?** Não. Pode sugerir; o docente confirma com justificativa e evidências. Sem rubrica aprovada não há sugestão para dados reais.
- **Por que a criança tem login se o documento original não previa?** Para fazer a atividade sem usar a conta do adulto nem exigir e-mail; o acesso é criado e revogado por adulto vinculado.
- **A escola vê tudo?** Não. Acesso individual exige vínculo; a importação institucional cria vínculos limitados e revogáveis.
- **É acessível/atende à LGPD?** Há recursos e medidas implementados; não fizemos auditoria de conformidade.
- **Professores podem se cadastrar ou ser importados?** O cadastro público está fechado; a importação só associa contas já existentes.
