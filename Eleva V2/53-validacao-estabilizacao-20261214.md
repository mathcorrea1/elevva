# Estabilização 1.0.6 — integração e validação

Data: 14/12/2026. **Atualização de publicação:** a revisão 1.0.6 foi publicada em API/web/Libras no Railway, com migration aditiva preservando as contagens existentes e 44 verificações HTTP remotas aprovadas. O APK 1.0.6 (7) terminou e foi obtido pelo usuário, que relatou novos problemas de UX. [Publicação](54-publicacao-106.md), [recibo do APK](evidencias/apk-expo-2026-12-14-106.json) e [nova rodada de UX](56-ux-percursos-apresentacao.md). As descrições de fila/pendência abaixo são o checkpoint histórico anterior à publicação; não são o estado atual. Testes web não comprovam comportamento no Xiaomi físico.

## Participação efetiva

- **Codex:** coordenação, preservação do Git, perfis por vínculo no servidor, área segura e cabeçalho Android compartilhado, integração, execução do app e provas HTTP/browser independentes. Branch `feat/estabilizacao-tcc-20261214`; checkpoint anterior `2e37c26`, derivado de `bf02622`.
- **Claude Code CLI:** relatórios e consultas em lote, orçamento da IA, distribuição/uso/exclusão, análise coletiva, cache, regressões e revisão cruzada dos contratos. Duas sessões reais em terminais visíveis. [Relatório 51](51-engenharia-estabilizacao.md).
- **Antigravity CLI:** UI/acessibilidade, componentes, biblioteca, trilhas, distribuição, gestor, configurações, ajuda, onboarding, Libras e revisão independente dos cabeçalhos. Uso efetivo da skill local `ux-ui-expert.skill`. Sessões reais em terminais visíveis, com auditoria e correções posteriores à revisão cruzada. [Relatório 52](52-ux-acessibilidade-estabilizacao.md).

Antigravity não tinha Playwright instalado: sua revisão visual usou as imagens reais capturadas pelo Codex e testes de componentes. Codex percorreu o aplicativo no navegador. Nenhum agente executou o novo APK em aparelho Android ou VoiceOver; não se declara conformidade WCAG/TalkBack por compilação.

## Problemas, causas e alterações

| Problema constatado | Causa / alteração verificável |
|---|---|
| Relatórios demorados e PDFs detalhados intermitentes | N+1 em aluno → tarefas → tentativas. `records.py` carrega em lote; agregações e relatórios continuam usando os mesmos registros e permissões. Não foi aumentado o timeout do produto. |
| Recorte de evidências excedido | Catálogo inteiro e instruções completas no contexto. `ai_budget.py` seleciona evidências/atividades, registra contagens e omissões; não corta JSON ou inventa evidências. Rubrica revisada e sua referência são preservadas. |
| Carregamento ao voltar de telas | Dados eram limpos no blur e recarregados em todo foco/AppState. Cache em memória, 30 s fresco, deduplicação de buscas, revalidação sem apagar conteúdo e invalidação de escrita/sessão/escola/turma/perfil. |
| Seta de voltar sob o relógio em vários Xiaomi | Responsabilidade de área segura estava dividida entre janela, cabeçalhos nativos e conteúdo. Raiz Android passa a reservar o topo e `AndroidHeader` usa toolbar dentro dele; cabeçalhos customizados de pausa são respeitados. Inset inferior tratado nos executores. Aceite físico separado. |
| Perfis sem vínculo no seletor | `/me` oferecia responsável/professor a todo adulto. Agora deriva espaços dos vínculos efetivos. Conta familiar independente sem vínculo conserva sua entrada vazia, necessária ao cadastro original; isso não concede escola/aluno. |
| Biblioteca e filtros espremidos | Abas de origem separadas de filtros de disponibilidade sob demanda; busca/filtro com alturas coerentes; ações principais visíveis e secundárias organizadas em menu. |
| Distribuição pouco clara e repetida | Escola → turmas → alunos opcionais; contagens de destinatários e pendências de avaliação. Reenvio reconhece tarefa pendente existente. Conteúdo/revisão não é copiado por destinatário. |
| Dúvida sobre uso e exclusão | Consultas de utilização, arquivo/restauração e exclusão somente de rascunho sem histórico/referências. Servidor verifica versão e dependências. |
| Mão e IA flutuantes sem contexto | Dock e espaço reservado removidos. IA em autoria/acompanhamento/relatórios; acessibilidade em Configurações e na pausa da aula; Libras em Configurações/Ajuda. |
| “Do seu jeito” e sugestões confusas | Configurações com Aparência, Leitura e Libras; sugestões em Ajuda; guia opcional por perfil. Login e solicitação institucional preservados. |

## Performance medida

Medição do Claude sobre cópia local: turma de dez alunos, resultados antes/depois comparados em **775 respostas idênticas**. São consultas SQL, não latências de produção.

| Rota | Antes | Depois |
|---|---:|---:|
| Panorama da escola | 504 | 30 |
| Panorama da turma | 505 | 31 |
| Investigação individual | 483 | 17 |
| Contexto docente | 430 | 32 |
| Relatório da turma | 416 | 27 |
| PDF detalhado da turma | 385 | 25 |
| PDF individual | 48 | 11 |

Codex mediu três chamadas HTTP por rota na API local com autenticação real: panorama **115–129 ms**, investigação **35–42 ms**, relatório coletivo **84–123 ms**, PDFs detalhados **91–130 ms** na rodada de 60 verificações. São amostras em loopback, **não p95 Railway/Neon**. A origem de centenas de viagens ao banco foi corrigida, mas a latência de produção só poderá ser aferida depois de publicar com autorização.

Na web, Aulas carregada → Perfil → Aulas em menos de 30 s resultou em **zero novas requisições da biblioteca**. A revisão cruzada também corrigiu o descarte de resposta terminada durante blur, preservando proteção por geração de sessão/escopo. Revogação remota não é uma notificação instantânea: o servidor nega todo novo acesso; dados previamente lidos são revalidados conforme a janela do cache. Não há cache protegido persistido em disco.

## Percursos efetivamente executados pelo Codex

- **60 verificações HTTP locais:** seis identidades distintas A/B/P/Q/G/H no Better Auth; `/me`, escolas/turmas, isolamento, relatórios e PDFs; criação/versionamento/distribuição de aula e trilha; repetição sem duplicar; compartilhamento por revisão sem conceder acesso a aluno; arquivo preservando compartilhamento; logout invalidando sessão.
- **14 verificações do aluno:** novo cadastro inteiramente sintético local, credencial gerenciada real, bloqueio antes da avaliação, execução liberada após registro inicial, gabarito ausente da resposta, rascunho salvo → logout → novo login → recuperação, confirmação/finalização com retry e exatamente +1 conclusão no relatório. Nenhuma credencial existente foi redefinida.
- **Navegador:** professor → biblioteca → escola/turma → disponibilizar (servidor reconheceu envio anterior sem duplicar); gestor → Relatórios; aluno → trilha → mapa → aula → acessibilidade na pausa → retorno → questão → conclusão. A lista atualizou para **1 de 1 aulas concluídas**, conferida também na API canônica.
- **Libras pela UI nova:** adulto digita instrução pública, consente, abre frame isolado e solicita tradução; resposta real HTTP 200 do serviço oficial, avatar/canvas carregado. Um diálogo, Escape devolvendo foco. Não foi apenas um botão decorativo.
- **Aparência web:** 390 px, claro/escuro, alto contraste e fonte adicional 1.5, sem overflow horizontal nos percursos observados; seleção e contexto mantidos. Verificações em 320/360/390 px dos componentes também executadas pelo Antigravity.
- **Falha de IA injetada somente no navegador:** GET/POST da análise retornaram um registro `timeout` HTTP 200, sem acessar o provedor ou gravar no servidor. A UI exibiu o estado em português, ofereceu nova tentativa, manteve o último resultado válido e não mostrou “Salvo.”. Interceptação removida e app recarregado ao fim. Essa prova é simulação de falha, distinta das duas chamadas reais descritas abaixo.
- **Construtor pela interface:** preenchidos título/objetivo/habilidade, criadas telas de texto, atividade de escolha única configurada pelo formulário e conclusão; Salvar rascunho retornou 200 em `/lesson-drafts`. Leitura canônica posterior confirmou três telas e mecânica `single`. Não foi apresentado como publicação aprovada.
- **Responsável pela interface:** login real da conta A em contexto separado, somente espaço `guardian`, sem controle de troca para professor/gestor; lista de estudantes dentro dos vínculos. Sem overflow horizontal em 390 px.

Os verificadores privados e cartões de teste ficam em `.eleva-local/`, ignorada pelo Git. Não publicar seus conteúdos. As capturas públicas estão em `evidencias/estabilizacao-20261214-*`.

[Galeria selecionada](evidencias/estabilizacao-20261214-galeria.html); cópias para o documento em `TCC Imagens/2026-12-14-estabilizacao/`, preservando as pastas anteriores.

## IA e fundamentação

Modelo mantido: **Groq `openai/gpt-oss-120b`**, somente pelo backend. Instruções Markdown versionadas, contexto BNCC recuperado pelo serviço `knowledge.py`, saída estruturada e validação de IDs/atividades/fontes, sem diagnóstico ou confirmação automática de nível. Markdown orienta o modelo; não o treina.

A análise individual existente foi preservada e ganhou seleção de contexto. A análise coletiva é um acréscimo do pedido atual: agrega resultados comparáveis de uma turma, sem nomes, diagnósticos, textos livres ou IDs de alunos no payload do provedor. Registro interno da audiência permite ocultar/rejeitar consulta e revisão de análise histórica quando seus vínculos forem revogados. Compartilhar conteúdo não compartilha análises ou alunos.

Codex fez uma chamada real antes da revisão de ACL e outra após ela, com dados exclusivamente sintéticos: **2188 ms e 1965 ms**, ambas `completed/live/suggestion`, com leitura persistida e revisão humana em operação separada. Foram rejeitadas explicitamente como testes técnicos, não aprovadas pedagogicamente. `requestId` não veio no DTO dessas respostas e não foi inventado. Turma sem item comparável comum retornou insuficiência legível antes de chamar o provedor.

O teste técnico não comprova qualidade pedagógica, tradução linguística ou diagnóstico. A validação geral do app informada pelo usuário está registrada como relato; não se fabricaram nomes de revisores, rubricas ou limiares. O recorte BNCC disponível não é a BNCC inteira. Sem instrumento/critério registrado e aprovado, a confirmação de nível continua humana e a IA pode retornar insuficiência.

## Organização institucional e permissões

Cada escola é uma unidade de gestão. A conta autorizada pode reunir várias escolas na sua visão de rede; não foi criada uma nova entidade jurídica “Secretaria” nem um sistema empresarial de tenant/billing nesta estabilização. O percurso operacional é escola → turmas → alunos, sempre dentro dos vínculos.

| Operação | Regra no servidor |
|---|---|
| Listar escolas | Propriedade ou `SchoolAccess` ativo |
| Criar escola | Contexto docente ou gestão institucional já autorizada; cria unidade própria, não acesso a unidades alheias |
| Criar turma / gerir equipe | Gestão da escola autorizada |
| Acessar turma | Gestão da escola ou vínculo docente ativo com a turma, respeitando remoções |
| Matricular | Acesso à turma e vínculo com o aluno; retry não duplica matrícula |
| Ler histórico/relatório/IA/mídia do aluno | Vínculo ativo específico; profissão, matrícula ou cargo isolados não dão acesso geral |
| Distribuir aula/trilha | Permissão do conteúdo/revisão e acesso aos destinatários |
| Compartilhar aula | Licença de cópia/redistribuição por snapshot; sem concessão de aluno |

## Acessibilidade: funcionamento e demonstração

1. Perfil/Meu espaço → **Configurações**: Aparência (claro/escuro/sistema, alto contraste independente, fonte adicional e movimento), Leitura (TTS), Libras. Efeito imediato no dispositivo; Salvar conserva as preferências na conta conforme o fluxo indicado.
2. Durante a aula: **Pausar → Acessibilidade** abre Configurações mantendo a tentativa e a seleção montadas. Voltar retoma a aula. Ouvir instrução é TTS, não um leitor de tela próprio.
3. Libras: adulto pode digitar até 500 caracteres ou usar guias; estudante usa guias públicos. Consentimento explícito antes de enviar o trecho. Filtro de contato/documentos/links não equivale a detectar todos os dados sensíveis; o adulto deve revisar o texto. Nenhuma tela privada é traduzida automaticamente.
4. O player oficial é web/WebGL em origem separada. Web validada; Android usa WebView configurada, cuja execução no Xiaomi ainda precisa ser conferida. Não se afirma tradução universal de views React Native. Tradução automática pode errar e depende de rede; vídeos essenciais continuam sem arquivos revisados fornecidos.
5. TalkBack: Android → Configurações → Acessibilidade → TalkBack (o caminho pode variar no Xiaomi). Conferir anúncio de abas/estado selecionado, campos, botões de ícone, entrada/saída de modais, mensagens de erro, fonte do sistema ampliada e controles acima das barras do aparelho. Deslizar um dedo move foco; duplo toque ativa; dois dedos rolam. VoiceOver requer teste iOS separado.

## Requisitos preservados e origem

| Referência original | Relação desta rodada |
|---|---|
| RF001/RF002, obrigatórios, p.37 | Cadastro/login existentes preservados; sessão e isolamento revalidados. Envio geral de e-mail continua dependendo de domínio remetente verificado. |
| RF003/RF004, obrigatórios, p.37 | Alunos/vínculos e registros persistidos; execução diferenciada de observação adulta. |
| RF005/RF006, obrigatórios, pp.37–38 | Análise individual, evidências, recomendação e revisão preservadas; não se inventou rubrica nem confirmação automática. |
| RF007, obrigatório, p.38 | Relatórios/histórico/PDF acelerados sem alterar resultados; IA coletiva é pedido novo, não prioridade original do RF. |
| RF008/RF010, desejáveis, p.38 | Perfil e feedback continuam disponíveis; sugestão foi movida para Ajuda. |
| RF009, obrigatório, p.38 | Orientações mantidas no acompanhamento, relatório e biblioteca; contexto reorganizado, não removido. |
| UC011, prioridade não informada, p.45 | Aceite de vínculo adulto-aluno preservado como Vincular estudante por código, separado de recebimento de aulas. |
| RNF001/002/003/005/006/008, obrigatórios; RNF004/007, desejáveis | UX, segurança, privacidade, persistência, portabilidade e acessibilidade receberam correções/testes; performance e manutenção preservam prioridade acadêmica original. Não se declara conformidade integral por existir código. |

## Validação final e publicação

- Identidade: **8 testes aprovados** pelo Codex nesta rodada.
- Backend: **170 testes aprovados**, execução independente do Codex em 42,63 s; apenas aviso de depreciação Starlette/httpx, sem atualizar a stack automaticamente.
- Cadeia Alembic: **aprovada em SQLite novo, sem diferença de modelo**; aplicada também ao banco local protegido com backup. Produção permanece sem a migration nova.
- Frontend congelado: **118 testes / 44 suítes aprovados**, `--runInBand --silent`, prazo padrão dos testes, em 93,446 s. Nenhum teste removido para ficar verde.
- **Total: 296 testes aprovados** (170 backend + 118 frontend + 8 identidade).
- TypeScript e lint completos: aprovados. Exports atuais web e Android JS/Hermes: aprovados com as URLs HTTPS reais do perfil EAS; configuração pública verificada. Export Android JS não equivale a APK instalado/testado.
- Não houve push, deploy, seed remoto ou modificação de Neon nesta rodada. A entrega anterior publicada permanece intacta.
- Publicação futura exige API com migration **`c9d4e1f7a230` antes do código novo**, depois web/Libras, mantendo identidade e autodeploy desligado. Não é necessário reaplicar o seed inteiro: dados sintéticos já existem. Revalidar após publicar e só então distribuir o APK candidato 1.0.6 (7).

## Checkpoint do APK e próxima autorização

- Código mobile/backend congelado em **`969f32f6b9a15a93fd1a232a0da015c8185241fd`**, commit local; não foi feito push nesta rodada.
- APK **1.0.6 (7)** solicitado uma única vez ao Expo: [build `97b77e07-4fb8-4282-bdb7-8275b11fab7d`](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/97b77e07-4fb8-4282-bdb7-8275b11fab7d). Última consulta: `IN_QUEUE`, sem estimativa do serviço. Não foi contratado plano nem acionado upgrade.
- Arquivo enviado à build inspecionado: 380 arquivos, sem `.env`, banco, backend ou arquivos privados; 25 valores conhecidos de segredos/senhas ausentes. Diretórios vazios preservados pelo empacotador não contêm dados.
- Monitor local temporário acompanha somente esse build e, se concluir com o computador ligado, baixa `APK/Elevva-1.0.6-apresentacao.apk` e confere assinatura, pacote, versão, permissões, endpoints e segredos conhecidos. Não publica nem pede outra build. Estado/URL completos ficam em `.eleva-local/APK-1.0.6-status.md`; recibo final, quando existir, em `evidencias/apk-expo-2026-12-14-106.json`.
- Esta rodada requer nova autorização para atualizar produção, conforme a restrição expressa do pedido anexado. A ação concreta será publicar o código revisado e aplicar a migration aditiva da IA coletiva, depois atualizar API/web/Libras e executar o smoke remoto; identidade e dados existentes preservados, sem seed destrutivo nem plano pago.

## Último aceite do usuário

- [ ] Novo APK: voltar em todas as telas sem alcançar o relógio/status bar; repetir em outro Xiaomi.
- [ ] Teclado aberto, fonte do sistema grande, alto contraste, pausa → configurações → retorno sem perder seleção.
- [ ] Professor distribui a turma; aluno recebe/conclui; gestor enxerga o mesmo resultado.
- [ ] Falha de rede e IA indisponível exibem recuperação, sem impedir salvar atividades.
- [ ] VLibras abre e traduz a instrução pública no aparelho; não apresentar WebView como validada antes disso.
- [ ] TalkBack no Xiaomi; iOS/VoiceOver separado.

Roteiro de apresentação: 20 min = 10 min slides, 7 min produto, 3 min conclusão/perguntas. Produto: gestor (relatórios e filtro) → professor (aula, trilha e distribuição) → estudante (retomar/responder) → acessibilidade e Libras → IA com evidências e revisão. Credenciais apenas nas folhas locais de apresentação; não exibir senha, token ou console de serviço nos slides.
