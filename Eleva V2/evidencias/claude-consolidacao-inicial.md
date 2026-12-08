# Revisão independente do Elevva

Base: apenas o código e o TCC enviados. Não vi o app, screenshots, `grant()`, o router de relatórios, as telas de autenticação, o prompt de IA nem testes. Os comportamentos abaixo vêm de leitura estática; nenhum é defeito visual comprovado.

**Resumo:** há bons cuidados com privacidade e revisão humana. Antes de um piloto institucional, é preciso resolver a titularidade e a revogação de acesso, o login simultâneo de turmas, a trava da IA e a segurança da reimportação.

## Achados

### 1. Alta: sair da escola não encerra o acesso aos estudantes
**Local:** `staff.py:45-46`; `students/management.py:21,43`; `learners/access.py:82-85`
- **Evidência:** desativar a equipe desliga `ClassroomStaff`, mas não os `Grant`. Quem cadastra um estudante vira `owner`, mesmo sendo docente.
- **Impacto:** um ex-docente continua listando o estudante em `/students-page` sem filtro, e códigos emitidos por essa conta continuam válidos. Se `grant()` aceitar o vínculo ativo, como parece, os registros também continuam acessíveis.
- **Correção:** registrar a origem do vínculo (familiar ou institucional, com a escola) e revogar os institucionais e as sessões ao desligar. Definir quem herda a titularidade. Não apagar vínculos familiares.

### 2. Alta: estudante salvo pode sumir da lista e dos relatórios
**Local:** `ManagementScreen.tsx:91-100,253-259,126-132`; `cohort.py:21-23`
- **Evidência:** com escola selecionada e sem turma, o cadastro envia `classroom_id: null`, mas a lista exige matrícula numa turma da escola.
- **Impacto:** o cadastro dá certo e o nome não aparece, o que convida à duplicação. Em relatórios, um professor não vê estudantes sem escola.
- Além disso, o botão “Mostrar estudantes de todos os meus vínculos” limpa só a turma, não a escola.
- **Correção:** exigir turma quando houver escola selecionada, ou avisar onde o cadastro ficará. O botão deve limpar os dois filtros.

### 3. Alta: o limite de tentativas pode bloquear uma turma inteira
**Local:** `learners/access.py:48-57,143`
- **Evidência:** são 20 tentativas por minuto por IP, contando também as bem-sucedidas.
- **Impacto:** com a escola atrás de um único NAT ou proxy, o 21º estudante recebe 429. O contador em memória também não é compartilhado entre processos.
- **Correção:** limitar principalmente as falhas, com teto por IP compatível com uma turma, armazenamento compartilhado e IP real vindo de proxy confiável.

### 4. Alta: a trava global da IA pode ficar presa
**Local:** `ai.py:172-205`; `generation.py:189-216`
- **Evidência:** `busy=True` é persistido sem expiração. Em `analyze`, não há `finally`. Em ambos os caminhos, a queda do processo deixa a trava ligada.
- **Impacto:** análise e criação podem parar para todas as instituições até correção manual. Mesmo sem falha, só uma chamada roda por vez.
- **Correção:** trava com prazo de validade e dono, liberação em `finally` e recuperação de registros `pending`.

### 5. Alta: a reimportação ignora divergências
**Local:** `institution_import.py:66-68,71-97,113`
- **Evidência:**
  - `put` devolve o registro existente sem comparar nome, titular ou professor.
  - Mudar de turma cria outra matrícula e mantém a antiga.
  - Trocar o professor não atualiza a turma, mas pode conceder vínculo com os estudantes ao novo.
  - O papel em `SchoolAccess` depende da ordem das linhas.
  - A linha de comando não passa `bindings`.
- **Impacto:** a importação parece bem-sucedida, mas o banco diverge do arquivo. Escolas criadas pelo app podem ser duplicadas.
- **Correção:** o dry-run deve classificar cada linha como criar, inalterada ou conflito, com número da linha. Conflitos devem bloquear a aplicação. Somar um registro do lote com o operador (hoje o evento é atribuído ao responsável, como `demo.provisioned`).

### 6. Alta: o catálogo enviado à IA não tem escopo nem limite
**Local:** `ai.py:91,186-187`
- **Evidência:** entram todas as atividades `published`, sem filtro de autor ou instituição. Aulas (`kind='lesson'`) ficam de fora.
- **Impacto:** com o catálogo crescendo, a análise passa a retornar 422 pedindo para reduzir evidências, algo que o usuário não resolve. Se “publicado” não significar global, há mistura entre instituições. Aulas criadas pelo professor nunca são recomendadas.
- **Correção:** selecionar um conjunto pequeno e autorizado antes de montar o recorte, e definir se aulas são recomendáveis.

### 7. Média/alta: sem instrumento aprovado, não há recomendação possível
**Local:** `ai.py:29-30,52-62,92-100`
- **Evidência:** cada recomendação exige uma fonte, e sem instrumento a lista de fontes é vazia.
- **Impacto:** RF006 fica indisponível. Se o modelo recomendar algo, o resultado inteiro vira `invalid_response`. O fluxo alternativo da UC007 (sugerir atividades diagnósticas) não é coberto por este caminho.
- **Correção:** manter o bloqueio de nível e, no estado insuficiente, oferecer próximos passos determinísticos e revisados, identificados como não personalizados.

### 8. Média: preferências de acessibilidade se perdem a cada novo código
**Local:** `models.py:75`; `learners/access.py:98-99,169`
- **Evidência:** as preferências ficam em `LearnerAccess`, e cada emissão cria uma linha vazia. `supports` também vai sempre vazio.
- **Impacto:** salvo cópia feita em código não enviado, o estudante reconfigura texto, cores e Libras a cada entrada (RNF008).
- **Correção:** persistir preferências de apresentação por estudante, sem expor informações de cuidado.

### 9. Média: busca oculta altera o resumo
**Local:** `OverviewScreen.tsx:29,47,53,192-197`
- **Evidência:** a busca da aba Estudantes continua na consulta ao voltar ao Resumo, e não entra no contador de filtros.
- **Impacto:** se o backend aplicar `search` aos totais, como `filtered_query` sugere, os indicadores parecem ser da turma toda e não são.
- **Correção:** restringir a busca à aba ou mostrar um marcador removível.

### 10. Média: o papel de gestor não garante visão da escola
**Local:** `classrooms/access.py:1`; `cohort.py:13`; `management.py:43`
- **Evidência:** relatórios exigem `Grant` individual, e o cadastro docente não concede nenhum à gestão.
- **Impacto:** totais parciais podem ser lidos como totais da escola. A restrição em si é prudente.
- **Correção:** rotular como “estudantes vinculados a você”. Um agregado institucional exige política explícita, não acesso automático a prontuários.

### 11. Média: filtros pouco práticos
**Local:** `ContextPicker.tsx:52-82`; `PeriodFilter.tsx:37-38`; `OverviewScreen.tsx:312-318`; `management.py:30`
- **Evidência:** datas digitadas em AAAA-MM-DD, escolas e estudantes em pills e busca com `ILIKE`, que no PostgreSQL não ignora acentos.
- **Impacto (inferido):** listas longas ficam difíceis de usar e “Joao” não encontra “João”.
- **Correção:** DD/MM/AAAA ou seletor de data, lista pesquisável e busca sem acento. Períodos bimestrais devem ser configuráveis pela escola.

### 12. Baixa/média: textos públicos
**Local:** `PublicEntry.tsx:43,136,141`
- “Demonstração · dados fictícios” é fixo. Em um ambiente com dados reais, seria falso, então deve depender da configuração.
- A marca aparece como “eleva” e “Elevva”.

## O que preservar
- Código do estudante de uso único, com expiração, hash, resgate atômico, cookie `HttpOnly` e projeção só do primeiro nome.
- Área do estudante sem assistente de IA.
- Metadados institucionais sem acesso automático a registros.
- Texto livre fora da análise, e criação de aulas sem dados de estudantes.
- Validação de referências, rubrica obrigatória, geração apenas como rascunho e revisão humana.
- Versões de conteúdo preservadas nas atribuições.
- Avisos de que contagem de tarefas não mede alfabetização.
- Importador local, transacional, aditivo e com dry-run.

## Sobre as sugestões do operador
- **Foco B2G/B2B:** concordo como prioridade de entrada, não como remoção do responsável. O TCC é centrado nele (RF003, orientações para pais com 78,2%). O importador exige um responsável já provisionado, o que pode travar uma implantação escolar. Permita vínculo pendente, depois de definir a titularidade.
- **Login “convencional” do estudante:** discordo de usuário e senha tradicionais para crianças a partir de 5 anos. O TCC não exige login infantil (UC002 lista só adultos). Avalie QR code ou cartão, ou código da turma com PIN, com redefinição pelo professor e bloqueio por conta. Mantenha o código atual até testar com usuários.
- **Demo comercial:** separar “Explorar demonstração” de “Falar sobre implantação” é bom. Um canal de contato simples basta agora; um formulário próprio traz retenção, antispam e dados pessoais para cuidar. Não vi persistência de solicitação nos modelos.
- **BNCC:** use como referência curricular versionada, consultada por código e com citação validada pelo servidor. Ela não é rubrica, e os níveis silábicos não devem ser mapeados automaticamente a ela. **Atenção:** colocar a BNCC em `sources` satisfaz a exigência de fonte e libera recomendações sem instrumento aprovado. Separe fontes curriculares das fontes do instrumento. O recorte entre Educação Infantil e anos iniciais precisa de avaliação pedagógica.

## Aderência ao TCC
- RF005 e RF006 são condicionais ao instrumento. Apresente-os assim, sem usar o modo sintético como prova pedagógica.
- Não vi planos Gratuito, Premium ou Institucional nos modelos. Registre se ficaram fora do escopo.
- RF001, RF002, UC013 e UC014 do adulto não puderam ser avaliados.
- Documente a diferença entre o modelo de dados do TCC e o implementado.

## Prioridades
1. Titularidade e revogação (1 e 10).
2. Login em turma e trava da IA (3 e 4).
3. Cadastro invisível e busca oculta (2 e 9).
4. Reimportação (5), antes de qualquer dado real.
5. Catálogo e recomendações (6 e 7), antes de adicionar a BNCC.
6. Acessibilidade e filtros (8 e 11).
7. Demo comercial e textos.

## Testes a garantir
- Docente desligado perde lista, detalhe, análise e sessões emitidas; o vínculo familiar permanece.
- Isolamento entre duas escolas, inclusive no catálogo enviado à IA.
- 30 resgates simultâneos pelo mesmo IP e bloqueio de tentativas inválidas.
- Interrupção durante chamada de IA seguida de recuperação.
- Cadastro com escola e sem turma.
- Reimportação com troca de turma ou professor, linhas reordenadas e acesso revogado.
- Preferências mantidas após um novo código.
- Totais ao alternar abas com busca ativa.
- Manual, em aparelho: teclado, fonte ampliada, leitor de tela e uso por crianças com mediação.

Esta revisão não aprova qualidade pedagógica, segurança em produção nem conformidade com a LGPD.