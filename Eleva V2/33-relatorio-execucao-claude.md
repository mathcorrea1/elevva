# Relatório de execução — Claude Code, 08/12/2026

Branch `feat/consolidacao-institucional`. **Nenhum deploy e nenhuma migration remota.** Este relatório não declara o produto homologado.

> **A seção 0 é a continuação pedida na [passagem 35](35-continuacao-claude.md) e prevalece sobre as seções 1–12**, que registram a primeira rodada.

## 0. Continuação

### 0.1 Situação

| Item | Implementado | Testado | Serviço real | Online | Pendente |
|---|---|---|---|---|---|
| P0: professor desligado | Sim | Regressão, reprodutor e tela local | — | Não | Deploy |
| Credenciais: retry e falha parcial | Sim | Falhas injetadas | Biblioteca de identidade em teste | Não | Deploy |
| Limites de login no banco | Sim | SQLite, um processo | — | Não | PostgreSQL e múltiplos processos reais |
| Importação de professores | Sim | API e conferência na tela | — | Não | Planilhas reais |
| Retenção de contatos comerciais | Sim (180 dias) | API | — | Não | Decisão de privacidade |
| Verificação de gabaritos da IA | Sim | Testes e chamadas reais | Groq | Não | Revisão pedagógica |
| Seed com histórico no tempo | Sim | Testes e carga local | — | Só local | — |
| Correções de UX | Sim | Capturas locais | — | Só no APK 1.0.3 | Aparelho |
| APK 1.0.3 (4) | Build pedida | Exportação e varredura do envio | Expo | Na fila | Baixar, inspecionar, instalar |
| `main` | Não integrada | — | — | — | Ver 0.7 |

### 0.2 Autorização (P0)

- Vínculos criados pela instituição passam a registrar a origem (`grants.institution_id`). Convites, família e cadastro próprio não têm essa marca e nunca são revogados por esta regra.
- Desligar da escola, remover da turma ou rebaixar um gestor revoga o que o papel concedia e encerra sessões de estudante emitidas por aquela conta. A propriedade do cadastro passa à gestão principal.
- A importação confere o titular no momento da gravação. Turma sem titular ativo é avisada na conferência; só a gestão recebe acesso.
- Novo `POST /classrooms/{id}/teacher` e botão "Definir como titular". Reativar alguém não devolve acesso sozinho.
- O reprodutor da revisão 34 passou de HTTP 200 para 404 no cadastro e no relatório. Na tela, a professora desligada caiu de 15 para 11 estudantes, mantendo os vínculos próprios.
- A migration `a27c4e91b5d0` marca os vínculos criados pela importação anterior e fecha os de quem já tinha saído (testado em SQLite com dados montados). A origem anterior é inferida do registro de auditoria.

### 0.3 Credenciais

- Criar e redefinir são operações separadas; repetir a criação devolve 409 sem trocar a senha.
- Redefinição e recuperação são idempotentes e o recibo guardado não contém senha. A repetição volta sem senha.
- O lote devolve resultado por estudante. "Gerar senha nova para quem nunca entrou" recupera cartões perdidos sem tocar em quem já usa.
- Limite: 8 falhas por usuário em 10 minutos, gravado no banco. Acima de 300 tentativas pendentes na mesma origem, cada usuário cai para 3, sem bloquear quem acerta. Atrás do gateway a origem é única para todos, então não há bloqueio por IP.
- O resgate por código e o formulário comercial ainda limitam em memória.

### 0.4 IA e BNCC

- Duas barreiras novas: regras determinísticas (som/letra inicial, ordem alfabética, sílabas, repetidas, mídia inexistente) e uma segunda leitura do modelo **sem o gabarito**. Dúvidas aparecem para o professor; nada é aprovado nem publicado automaticamente.
- **O modelo errou gabaritos com frequência.** Nas chamadas reais com dados sintéticos ([1](evidencias/ia-gabaritos-live-2026-12-08.json), [2](evidencias/ia-gabaritos-live-2-2026-12-08.json), [3](evidencias/ia-gabaritos-live-3-2026-12-08.json), [4](evidencias/ia-gabaritos-live-4-2026-12-08.json)): marcou só "cavalo" quando as quatro opções atendiam; montou "lirabo" como se fosse uma palavra; pediu para "escutar" um áudio inexistente. Na prova 3 e 4 as dúvidas foram sinalizadas. Antes disso, a prova 1 passou "borracha" para "apagar o quadro", o que motivou incluir respostas escritas.
- O pedido de ordenar + escrever foi rejeitado pela validação em várias tentativas. A rejeição é segura, mas custa cota.
- As verificações não são completas. Uma questão sem dúvida sinalizada **não** está validada.
- Entradas diferentes geraram aulas, formatos e códigos BNCC diferentes. A análise individual foi chamada ao vivo com instrumento sintético; sem nível confirmado, nenhum item BNCC é anexado a ela.
- Não existem análise de turma nem sugestão de trilha por IA. D03 e D15 seguem abertas.

### 0.5 Telas

Capturas `final-*.png` em [evidencias](evidencias/): professor (início, construtor, trilhas, estudantes, perfil, configurações, relatórios, filtros, IA), estudante (início, executor, pausa, retomada), gestor (escola, equipe, titular, importações), responsável, escuro + alto contraste + fonte máxima, 320 e 1366 px. Sem rolagem horizontal nos percursos.

Corrigido: botão de Libras cobrindo "Confirmar resposta" no executor do estudante; toque perdido nas abas com fonte grande; início docente sem hero grande; ação redundante nos filtros; linha de estudante agora mostra tarefas. A retomada voltou à mesma tela (4 de 8).

Não revisado visualmente: autoria de trilhas, passos 2 e 3 do construtor, compartilhamento e atribuição, relatórios com turma selecionada, tema escuro no estudante, TalkBack, iOS e aparelho. Esses fluxos têm testes automatizados anteriores. Observado e não alterado: conteúdos antigos do banco local ainda exibem "cenário fictício" no título; a faixa dos atalhos flutuantes ocupa altura útil.

### 0.6 Verificações e APK

- Backend 134, identidade 8, frontend 68 testes; TypeScript e ESLint sem erros; exportações web e Android.
- PostgreSQL **não executado** (Docker desligado); apenas o SQL foi gerado para o dialeto.
- APK 1.0.2 (3), pronto e inspecionado estaticamente: `com.elevva`, assinatura v2, nenhum dos 22 valores privados, aponta à API publicada. [Download](https://expo.dev/artifacts/eas/bkh-8Bw-pLteO3GfrMtEGczGvG-OhelpCbwlH0kx20k.apk). **Pede câmera, microfone, armazenamento e sobreposição sem precisar.**
- APK 1.0.3 (4), fonte `4c4bbd8`, remove essas permissões e traz as correções: [acompanhar e baixar](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/66cfefa8-bcc9-4014-896d-e0a942eef6b9). Estava na fila; confira antes de distribuir e teste a escolha de imagem no aparelho.
- Login por senha, importações e pedido de apresentação continuam ocultos no APK até o deploy.
- Durante o pedido da build, sobrescrevi por engano `alfabeta/eas.json`; restaurei do Git antes de enviar (sem alterações pendentes no arquivo).

### 0.7 Publicação

`origin/main` está 17 commits atrás (mais o commit deste relatório), sem divergência. Não tentei o push de novo: ele foi negado antes pelo controle de permissões. Também **não reconferi o autodeploy** (extensão do Chrome desconectada, sem CLI do Railway). Confirme no painel que web, API, identidade e Libras seguem sem gatilho e então:

```bash
git switch main
git merge --ff-only feat/consolidacao-institucional
git -c credential.https://github.com.username=mathcorrea1 push origin main
```

Deploy (exige aprovação própria): backup; `alembic upgrade head` (`f10a2b7c9d31` e `a27c4e91b5d0`); `STUDENT_IDENTITY_SECRET` igual na API e identidade; `AUTH_INTERNAL_URL` privado; identidade e API antes do web. Opcionais: `COMMERCIAL_INBOX`, `PRESENTATION_RETENTION_DAYS`.

### 0.8 Abrir localmente e dependências externas

`.\iniciar-eleva.ps1 -Demo` e http://localhost:8081; contas em `identity/ACESSOS-PITCH.local.md`. Se a janela abortar num aviso do Node, defina `NODE_NO_WARNINGS=1`. Minha validação deixou no banco local estudantes importados de teste, senhas de teste e uma conta docente desligada da Escola Horizonte.

Dependem de você ou de terceiros: revisão pedagógica e de Libras; D03 e D15; privacidade e termos; remetente verificado e canal comercial; teste no aparelho.

## 1. Antes e depois desta sessão

| Origem | Entregue |
|---|---|
| Sessão anterior (Codex) | Filtros pesquisáveis, datas DD/MM/AAAA, seletor de escola/turma, cadastro com turma. Estava sem commit e sem validação visual. |
| Revisão anterior (Claude, sem ferramentas) | [Parecer estático](evidencias/claude-consolidacao-inicial.md). Não usou o app. |
| Esta sessão | Commit e validação do incremento; login estudantil por usuário e senha; importação CSV; solicitação de apresentação; entrada institucional; base BNCC ligada à IA; nomes naturais no seed; correções de UX; APK 1.0.2. |

Não houve revisor independente nesta sessão: fui o único implementador e a segunda auditoria é autorrevisão.

## 2. Situação por recurso

| Recurso | Implementado | Testado | Falta |
|---|---|---|---|
| Usuário e senha do estudante | Sim | Biblioteca Better Auth real em memória; API com provedor simulado; fluxo completo no ambiente local | Uso observado com crianças; deploy; aparelho Android |
| Recuperação assistida (nova senha, desativar, código temporário) | Sim | Testes de API | Ensaio com professores |
| Importação CSV de estudantes | Sim (até 1.000 linhas / 200 KB) | Testes de API; fluxo local com 2 cadastros e 1 linha com erro | Planilhas reais; importação de professores (não feita) |
| Solicitação de apresentação | Sim | API e tela local | Caixa comercial oficial e envio real |
| Entrada institucional | Sim | Testes e capturas | Pesquisa com secretarias |
| Base BNCC na IA | Sim | Testes e **uma** chamada real ao Groq | Revisão pedagógica; análise individual não foi chamada ao vivo |
| APK 1.0.2 (3) | Build solicitada | Exportação Android local; varredura do envio | Ver seção 9 |

## 3. Decisões e justificativas

- **Estudante sem sessão no provedor.** A passagem sugeria o plugin `username` e uma marca `isStudent`. Usei um endereço interno reservado (`@alunos.eleva.invalid`) criado e verificado servidor a servidor. Motivos: o Better Auth continua dono do hash; nenhuma sessão adulta é criada para a criança; não há mudança de schema na identidade. As rotas públicas recusam o domínio, a API adulta recusa essa identidade e o gateway não encaminha `/internal`.
- A API cria a mesma sessão restrita já usada pelo código temporário. Preferências de acessibilidade passam a acompanhar o estudante.
- Senha gerada pelo servidor (duas palavras e dois dígitos), exibida uma única vez. Oito falhas bloqueiam o **nome de usuário** por 10 minutos, não a turma inteira.
- Importação só acrescenta. A referência da matrícula é a única chave de duplicidade. Divergência vira conflito e nada é alterado. O gestor recebe vínculo `owner` e o professor titular da turma, `teacher`.
- Solicitação comercial é gravada antes de qualquer envio. A tela só diz "encaminhada" quando houve envio.
- BNCC é referência curricular, nunca rubrica. Na análise ela vai em campo separado das fontes do instrumento. D03 e D15 continuam abertas.
- CSV, não XLSX.

## 4. Aderência ao TCC

O TCC original não foi alterado. RF001–007/009 e RNF001–003/005–006/008 seguem obrigatórios; as matrizes [03](03-rastreabilidade.md), [12](12-rastreabilidade-implementacao.md) e [30](30-prontidao-apresentacao.md) continuam válidas.

| Mudança | Requisitos | Classificação |
|---|---|---|
| Login convencional do estudante | UC005, RNF001–003 | Complementar |
| Importação por instituição | RF003 | Complementar |
| Apresentação comercial e entrada institucional | Canvas, §§1.2–1.3 | Complementar |
| Responsável mantido como entrada secundária | RF001/007/009, UC001–004 | Preservado |
| BNCC na IA | RF005/006/009 | Compatível |
| Classificação a partir da BNCC | — | Não implementada; requer validação |

Nesta sessão não reli o TCC integralmente; usei o registro de leitura do documento 31. O documento final do colega ainda não foi recebido.

## 5. Auditoria renderizada e inventário

Ambiente local, Edge controlado por Playwright (a extensão do Chrome não estava conectada). Larguras 390, 320 e 1366. Sem rolagem horizontal nem erros de página nos percursos capturados.

| Tela ou fluxo | Evidência |
|---|---|
| Entrada do estudante / escola / 320 px / desktop | `depois-entrada-*.png` |
| Instituições, formulário, erros, confirmação | `depois-instituicoes-390`, `depois-solicitacao-*` |
| Gestor: início, escola, turmas | `depois-gestor-*`, `depois-escolas-turmas-390` |
| Importação: modelo e conferência | `depois-importacao-*` |
| Início do estudante recém-importado | `depois-estudante-inicio-390` |
| Professor: início, relatórios, filtros | `depois-professor-*` |
| Responsável | `depois-responsavel-inicio-390` |

Antes: `institucional-contexto-antes.png`, `institucional-professor-antes.png`, `institucional-relatorio-filtros-antes.png`. Todas em [evidencias](evidencias/).

Problemas encontrados e corrigidos: botão "Filtros" desativado competindo com a única ação possível; página institucional sem espaçamento; "1 tarefas concluídas"; botões que apareceriam quebrados contra a API antiga; limites por IP que travariam uma turma atrás do gateway; trava de IA sem expiração; **login adulto quebrado pela composição dos guardas de identidade** (introduzido por mim, achado ao subir o ambiente, corrigido e coberto por teste).

Não auditados visualmente nesta sessão: construtor de aulas, trilhas, executor, análise assistida, configurações, tema escuro, alto contraste, fonte ampliada, modais secundários, cartão de senha na tela do estudante (visão do adulto) e iOS. A lista de estudantes do professor também não foi capturada.

Observações abertas: a folha de filtros tem ações redundantes ("Limpar", "Cancelar" e fechar) e ocupa quase toda a tela; telas de análise ainda falam em "perfis fictícios" (reflete a trava real D15); conteúdos de revisão antigos mantêm títulos técnicos no banco local.

Não pesquisei novamente referências externas de UX.

## 6. Base pedagógica e IA

- Documentos em [`backend/ia/pedagogia/`](../backend/ia/pedagogia/README.md), dentro da imagem da API. Todos marcados como **não validados**.
- Fonte: PDF oficial da BNCC (CDN do MEC), baixado para a pasta temporária da sessão. SHA-256 no catálogo. 20 itens com enunciado extraído automaticamente e página.
- A correspondência entre níveis de escrita e habilidades é **decisão de produto**, não da BNCC.
- Criação: o backend envia só os itens do foco e as "Regras para a IA"; o schema restringe os códigos; o servidor rejeita código fora da seleção; versão e hash ficam na proposta; a tela lista os códigos.
- Análise: contexto curricular (até 3 itens) mais regras. Sugestão de trilhas e análise de turma por IA não existem no produto.
- [Prova real](evidencias/ia-bncc-live-2026-12-08.json): `openai/gpt-oss-120b`, 1.970 + 974 tokens, resposta validada com EF01LP07/08/09.
- **Falha pedagógica observada nessa resposta:** em "mesmo som inicial de casa", "cavalo" e "copo" atendem ao critério, mas só um era aceito. A validação do servidor não detecta isso. Acrescentei uma regra ao documento, sem nova chamada para confirmar o efeito. **Revisão humana antes de publicar é obrigatória.**

## 7. Seed e acessos

- `.\iniciar-eleva.ps1 -Demo`; contas adultas em `identity/ACESSOS-PITCH.local.md` (privado, ignorado pelo Git).
- Nomes de pessoas, escolas e turmas sem sufixos "fictício/demo". A identificação do ambiente aparece na entrada. Registros editados são preservados; revisões antigas de conteúdo mantêm títulos antigos.
- O seed não cria senhas de estudante: crie pelo cartão do estudante ou pela importação.
- Minha validação deixou no banco **local** dois estudantes importados (Joana Prado, Caetano Reis) e uma solicitação de apresentação de teste.
- Não ampliei o cenário temporal nem os perfis de aprendizagem do seed.

## 8. Testes executados

| Verificação | Resultado |
|---|---|
| Backend (`pytest`) | 119 aprovados |
| Identidade (`node --test`) | 8 aprovados |
| Frontend (`jest`) | 68 aprovados em 30 suítes |
| TypeScript e ESLint | Sem erros |
| Cadeia de migrations em SQLite novo | Aprovada (antes das alterações de IA, que não mudam schema) |
| Exportação web e Android | Concluídas |
| PostgreSQL, instalação em aparelho, iOS, leitor de tela | **Não executados** |

## 9. APK

- Build EAS `1cf72061-dd2a-4eb2-a23f-935868b18eaf`, versão 1.0.2 (3), fonte `b3e4663`, perfil `preview`: [acompanhar e baixar](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/1cf72061-dd2a-4eb2-a23f-935868b18eaf).
- Envio verificado antes: 359 arquivos, 22 valores privados procurados, nenhuma ocorrência.
- Não baixei nem inspecionei o APK final e não há aparelho neste ambiente.
- **Compatibilidade:** o APK usa a API publicada, que é a revisão anterior. Nela, usuário e senha, importação e solicitação de apresentação **ficam ocultos**; o estudante entra por código. Para ver as novidades no celular é preciso o deploy abaixo.

## 10. Para publicar (exige sua aprovação)

1. Backup do PostgreSQL e `alembic upgrade head` (migration `f10a2b7c9d31`, apenas três tabelas novas).
2. `STUDENT_IDENTITY_SECRET` igual na API e na identidade (aleatório, 32+ caracteres).
3. Conferir `AUTH_INTERNAL_URL` privado na API.
4. Opcional: `COMMERCIAL_INBOX` com o endereço comercial oficial; o envio depende de remetente verificado.
5. Implantar identidade e API antes do web.

Solicitações recebidas: `python -m scripts.list_presentation_requests` no backend (exibe dados pessoais de contato).

## 11. Pendências e limites

- Revisão pedagógica da base, dos conteúdos e do mapeamento por foco; vídeos de Libras; D03 e D15.
- Domínio de e-mail e canal comercial.
- Sem política de retenção ou exclusão para as solicitações comerciais; sem avaliação jurídica de LGPD.
- Limites de tentativas ficam em memória de um único processo. O login por senha não tem teto por origem.
- Importação de professores, XLSX, seed temporal mais rico e auditoria visual das telas listadas na seção 5.

## 12. Git

Commits temáticos sobre `7dd7a70` na branch `feat/consolidacao-institucional`. **A integração na `main` e o push não foram realizados:** o controle de permissões da ferramenta bloqueou o comando e não houve contorno. Em 08/12, `origin/main` e `main` local estavam iguais e esta branch à frente, o que permite fast-forward:

```bash
git switch main
git merge --ff-only feat/consolidacao-institucional
git -c credential.https://github.com.username=mathcorrea1 push origin main
```

Sem force push nem reescrita. `TCC Imagens/` e o ZIP permanecem fora do Git. A branch antiga `feat/consolidacao-mobile-jornadas` não foi apagada. O autodeploy não foi tocado nem reconferido nesta sessão; a passagem registra que está desativado.
