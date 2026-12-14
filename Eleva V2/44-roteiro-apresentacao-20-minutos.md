# Roteiro de apresentação — 20 minutos

> Nova estabilização: [versão 1.0.6 e roteiro resumido](53-validacao-estabilizacao-20261214.md). O usuário encontrou falhas na 1.0.5; não usar a indicação histórica abaixo como aceite final. Após nova publicação, conferir o número do APK e testar os percursos no aparelho. As ações atuais são **Trocar espaço** e **Configurações e acessibilidade**; o dock global foi retirado.

Atualização de 14/12: [revisão publicada, capturas e aceite Android](49-fechamento-integrado-20261214.md). Usar o APK **1.0.5 (6)** após conferir o recibo da build; 1.0.4 é anterior aos ajustes do Xiaomi. Na interface atual, o comando chama-se **Trocar de espaço**. Estudante usa as abas **Aprender / Trilhas / Meu espaço**; o cabeçalho da última é Perfil. Para abrir a aula reservada, use **Aprender → Minhas aulas → Pequenas descobertas**, pois outras aulas em andamento podem aparecer no botão Continuar. Propostas de IA da própria conta estão em **Aulas → Com IA → Propostas anteriores**, como alternativa à geração ao vivo.

Plano: **10 minutos de slides, 7 minutos de aplicativo e 3 minutos de resultados/fechamento**. Se a banca reservar perguntas dentro dos 20 minutos, corte os slides para 8 e reserve 2 para perguntas.

## Antes de começar

- Instalar o APK 1.0.5 e abrir com internet; usar o serviço já publicado. Não iniciar servidor local para o APK.
- Entrar com sua conta pessoal pela aba **Escola**. O perfil Matheus Correa abre como **Gestor escolar**; se existir preferência antiga, Perfil → Trocar de espaço → Gestor escolar.
- Suas permissões cobrem **3 escolas e 22 estudantes fictícios**. Isso é uma configuração explícita para a apresentação, não um acesso universal a qualquer escola.
- Separar o acesso da Alice, já atribuído à aula **Pequenas descobertas**, ainda não concluída. As credenciais estão em `identity/APRESENTACAO-MATHEUS.local.md`, arquivo privado; não projetar senhas.
- Melhor preparação: conta Matheus em uma janela normal da web e Alice em janela anônima ou no celular. Isso evita gastar tempo saindo e digitando senhas. Se for mostrar o APK espelhado, preparar o espelhamento antes; ele não faz parte da instalação do Eleva.
- Abrir previamente um relatório e a análise de IA da Alice. Ter PDF e imagens como contingência. Não depender de gerar IA ou carregar VLibras pela primeira vez no meio da fala.
- Usar dados fictícios. Não recriar os dados pessoais dos participantes que o grupo removeu após a avaliação.

## 1. Slides — 0:00 a 10:00

| Tempo | Assunto | Mensagem principal |
|---|---|---|
| 0:00–2:00 | Problema e público | Professores e responsáveis precisam acompanhar evidências de aprendizagem em um lugar organizado. |
| 2:00–4:00 | Proposta do Eleva | Um fluxo integrado: avaliação, aulas/trilhas, execução, observações e acompanhamento. |
| 4:00–6:00 | Requisitos e modelagem | Adultos e estudantes têm acessos distintos; vínculos limitam os dados. Conteúdo, versão, atribuição e tentativa são separados. |
| 6:00–8:00 | Desenvolvimento | React Native/Expo, FastAPI, Better Auth, PostgreSQL/Neon e Railway. Web e Android usam os mesmos registros. |
| 8:00–10:00 | Diferenciais | Acessibilidade e apoio por IA com contexto da BNCC; IA propõe e o adulto revisa. O código do modelo roda no fornecedor, a chave fica no backend. |

Não transformar cada requisito em um slide. Mostrar o fluxo e usar a demonstração para comprovar os principais pontos.

## 2. Aplicativo — 10:00 a 17:00

| Tempo do app | Perfil e caminho | O que fazer / dizer |
|---|---|---|
| 0:00–0:45 | **Matheus / Gestor → Início → Escola Horizonte** | Mostrar turmas, equipe e estudantes. “A gestão acompanha a instituição; o acesso aos registros depende de vínculos autorizados.” |
| 0:45–1:15 | **Perfil → Trocar de espaço → Professor** | Mostrar que a mesma conta pode usar espaços diferentes quando autorizada. Não confundir a troca visual com ganho de permissão. |
| 1:15–2:15 | **Aulas → buscar Pequenas descobertas → Usar e organizar aula → Visualizar telas desta versão** | Mostrar a sequência de telas e dois formatos de questão. “O professor monta a aula sem programar e pode reutilizá-la.” A opção **Editar em nova versão** abre o construtor; apenas abrir a edição/prévia, sem salvar outra versão durante a banca. |
| 2:15–2:45 | **Estudantes → Alice → aulas atribuídas** | Mostrar a aula preparada. Explicar atribuição individual/turma e compartilhamento de conteúdo entre professores. Não abrir planilha ou cadastrar uma turma inteira ao vivo. |
| 2:45–4:15 | **Alice / Estudante → Minhas aulas → Pequenas descobertas** | Passar pela introdução, escolher **CASA**, ordenar **CA → SA** e concluir. Se houver tempo, pausar e retomar antes da conclusão. Mostrar “entrega salva”. |
| 4:15–5:15 | **Matheus / Professor → Alice → Relatório ou histórico** | Atualizar e localizar a nova entrega. “O relatório usa as respostas e tentativas persistidas, não estatísticas paralelas.” Abrir o PDF já preparado apenas se couber no tempo. |
| 5:15–6:00 | **Apoio de IA → análise da Alice** | Mostrar resultado real previamente gerado, origem/data e revisão. “A IA sugere orientações a partir das evidências e do contexto curricular; não diagnostica e não publica nada sozinha.” Gerar ao vivo é opcional e depende da rede/cota. |
| 6:00–6:40 | **Perfil → Configurações** | Alternar escuro/alto contraste, ampliar texto e mostrar leitura com Ouvir/Parar. Mostrar o botão Libras e seu conteúdo público de apoio se já estiver carregado. Não prometer tradução humana revisada universal. |
| 6:40–7:00 | **Perfil → Trocar de espaço → Responsável** | Mostrar rapidamente a jornada simplificada. Encerrar: “Cada pessoa vê um espaço adequado ao que pode acompanhar.” |

### Se o tempo apertar: percurso essencial em 5 minutos

Gestor (30 s) → professor/aula pronta (60 s) → Alice/atividade (90 s) → relatório (60 s) → IA e acessibilidade (60 s). Não criar conta, importar planilha, editar conteúdo ou gerar mídia ao vivo.

## 3. Resultados e fechamento — 17:00 a 20:00

- **17:00–18:00:** verificações técnicas: testes automatizados e percurso integrado no ambiente publicado; persistência, isolamento e retomada demonstrados. Use os números e a data do relatório da release, sem dizer que a quantidade de testes mede cobertura.
- **18:00–19:00:** avaliação pelo pedagogo e pelo grupo: apresentar somente o que vocês realmente observaram. O grupo confirmou essa avaliação; os dados foram removidos depois. Não inventar amostra, ganho de alfabetização ou percentual de satisfação. A pesquisa de interesse e a avaliação do app são coisas distintas.
- **19:00–20:00:** conclusão: organização do acompanhamento, autonomia do professor e adaptações acessíveis. Evolução comercial, conteúdo e avaliação continuada podem ser comentados sem transformar o protótipo em produto já implantado em escolas clientes.

## Contingências rápidas

- **IA sem cota/rede:** abrir o último resultado real salvo, identificando a data. Continuar atividade e relatório normalmente.
- **VLibras indisponível:** manter instrução escrita e leitura; explicar a dependência externa. Não gastar a demonstração tentando reiniciar o serviço.
- **Celular/espelhamento falha:** usar a web publicada, com as mesmas contas e dados. Deixar capturas reais como última reserva.
- **Alice já concluiu no ensaio:** não apagar respostas para simular novidade. Preparar previamente outra atribuição/versão com o professor, ou mostrar a tentativa salva e usar a Heloísa para uma execução.

## O que fica fora dos sete minutos

Cadastro de conta, recuperação de senha, importação CSV, edição de equipe, autorização detalhada, todos os cinco tipos de atividade e configuração de fornecedor. São funcionalidades para mencionar ou abrir se a banca pedir, não um tour por todas as telas.
