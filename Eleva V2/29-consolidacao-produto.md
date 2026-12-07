# Consolidação do produto — jornadas e demonstração

**Atualização posterior — 07/12/2026:** a entrada agora usa abas Estudante/Professor, com estudante padrão e gestor na entrada Professor. O [levantamento 30](30-prontidao-apresentacao.md) compara o TCC inteiro por capacidades e registra 174 testes, 57 chamadas verificadas, nova análise live e limites antes da banca. Os parágrafos seguintes preservam o registro da revisão de 02/12.

**Atualizado em 02/12/2026.** A revisão foi publicada no Railway e integrada ao Neon/Better Auth, com demonstração remota e provas reais de IA. Código: `b0df128`, precedido por `64d32dc`, `f74cc43` e `db713a2`. **O APK1.0.0 continua anterior a esta revisão; nenhum novo APK foi gerado nesta etapa.** Os registros abaixo distinguem testes locais, remotos e aceites ainda não executados.

**Abrir agora:** https://web-production-56933b0d.up.railway.app/ . As seis contas fictícias estão no arquivo privado `identity/ACESSOS-RAILWAY.local.md`, ignorado pelo Git. Não enviar esse arquivo ao repositório ou ao TCC. Para executar no computador, use a seção 3. Recibo público desta atualização: [verificação Railway](evidencias/railway-revisao-verificacao.json).

## 1. Continuidade e decisões

Baseline preservada: `51e01f7`; checkpoint `1afa38e`; implementação `7ccc4ca`; branch `feat/consolidacao-mobile-jornadas`. `TCC Imagens/` e `TCC Imagens.zip` foram preservados. Sem reescrita da stack: React Native/Expo53/TypeScript em `alfabeta/`, monólito FastAPI/SQLAlchemy/Alembic em `backend/`, Better Auth em `identity/`. Nenhum AGENTS.md encontrado na raiz/ancestrais. Skill local `ux-ui-expert.skill` aplicada.

As telas, reposições de sessão, executor, catálogo, versões, compartilhamento, avaliações, observações e relatórios existentes foram aproveitados. SQLite é desenvolvimento persistido, separado do Neon/Railway; não é mock. O iniciador local só prepara SQLite. A carga remota foi executada separadamente por operador autorizado, com backup, guardas de host/banco/schema e preservação de registros existentes. Nenhum seed envia e-mails ou chama IA. Não foram criados serviços de nuvem, treinamento de modelo, cobrança, CRM ou integração comercial adicional.

RF005/UC006 permanecem identificação assistida do nível; RF006/UC007, recomendações a partir de evidências. Fonte acadêmica conferida: `alfabeta/Eleva-para-Codex/Eleva-TCC.md`, pp.37–38/42–43. Mantêm-se requisitos/prioridades originais, responsável, atividades orais acompanhadas, sugestão, revisão e confirmação separadas. Novas jornadas, código do estudante, visita pública e importação CSV são decisões de produto, não exigências acadêmicas retroativas. Não foi recebido nesta revisão o documento final atualizado pelo colega.

## 2. O que mudou no aplicativo

| Área | Resultado implementado | Limite do aceite |
|---|---|---|
| Entrada | Escolhas “Entrar como professor ou gestor”, “Entrar como estudante”, responsável e visitante. A escola fornece o acesso institucional; o login não exibe ajustes de aparência. | Intenção não concede autorização nem cria escola. Pedido de demo institucional continua uma proposta comercial, sem site ou contratação implementados. |
| Conta adulta | A entrada escolar direciona ao contexto definido pelo operador: P/Q docentes, G/H gestão. Reabrir restaura a escolha por conta ou o contexto inicial. Perfil permite trocar os contextos disponíveis. | `entry_context` organiza o destino inicial; gestão exige titularidade ou concessão ativa no servidor. O campo não pode ser atribuído pelo PATCH público de perfil. |
| Responsável | Início traz os estudantes primeiro; hero de boas-vindas aparece apenas sem vínculos. Cadastro, apoios, avaliações, observações, aulas, trilhas e relatórios continuam disponíveis. | Uso independente demonstrado com Valentina, sem matrícula escolar. |
| Professor | Contexto no topo, criação manual e por IA visíveis, biblioteca, estudantes e grupos. Reutiliza construtor por telas e cinco mecânicas. | Conteúdo sintético não recebe aprovação pedagógica por ter sido disponibilizado. |
| Gestão | Início próprio, escolha explícita de instituição, turmas/equipe, contagens e acompanhamento manual. | Gestão/matrícula não ampliam acesso individual. Relatórios exigem grants dos estudantes. Não há ranking ou alerta por idade. |
| Estudante | Código temporário de uso único abre somente sua aprendizagem: Aprender, Trilhas e Meu espaço. Sem perfil adulto, relatórios, cadastro ou IA. | Código15min, sessão até8h, ambos configuráveis. Adulto prepara acesso; não é cadastro independente de menor. |
| Navegação | Até quatro destinos adultos e três do estudante; barra sem segunda linha de abas. Fonte ampliada em tela estreita usa rolagem horizontal. Teclado desloca o destino focado para a área visível. | Safe area, teclado físico e escala nativos ainda exigem o novo APK no Xiaomi. |
| Formulários | Retornar de outra aba restaura sua tela; reselecionar a aba ativa volta ao início daquele destino. Trocar aparência preservou rascunho e foco nos testes descritos. | Recarregar um rascunho docente não salvo continua sujeito ao aviso de saída; não equivale a salvamento no servidor. |
| Temas | Primeira instalação clara; opções claro/escuro/sistema e contraste independente mantidas nas Configurações. Preferência explícita antiga é preservada. | Testes de contraste dos tokens não equivalem a conformidade WCAG integral. |
| Visita pública | Exemplos de aprender, ensinar e gerir, sem dados privados. Uma atividade ilustrativa guarda conclusão apenas no aparelho. | Não gera avaliação, relatório ou chamada de IA. Pedido de demonstração prepara texto para copiar/compartilhar; não envia contato automaticamente. |

Segurança do acesso estudantil: backend guarda hashes do código/token; sessão web usa cookie HttpOnly e a nativa usa SecureStore. A troca para estudante encerra a sessão adulta primeiro e falha se esse encerramento não for confirmado. Todas as rotas estudantis verificam sessão, expiração, estudante e vínculo do emissor. Revogar o vínculo invalida os acessos emitidos; reativar o vínculo não ressuscita tokens antigos. APIs adultas recusam credenciais do estudante e não aproveitam uma sessão adulta residual. Respostas atrasadas são descartadas após troca de sessão.

As rotas restritas reaproveitam as mesmas regras de correção, bloqueio, versões, idempotência e conclusão. Confirmar resposta, concluir aula, observar e confirmar nível continuam operações distintas. Gravações estudantis deixam eventos de auditoria; os relatórios usam as mesmas tentativas e respostas. Nenhum novo percentual de alfabetização foi criado.

Correções encontradas no uso: leitura pública deixou de exigir contexto de navegação; relatório deixou de renderizar strings vazias diretamente em View; cabeçalho privado do PDF deixou de ser sobrescrito pelo middleware; botões da biblioteca e das aulas receberam nomes assistivos específicos; retorno às abas passou a conservar a tela; fonte150% em320px deixou de sobrepor rótulos na navegação.

## 3. Abrir e popular a demonstração local

Na raiz do projeto, com as dependências já preparadas:

```powershell
.\parar-eleva.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1 -Demo
```

Abra **http://localhost:8081**. A inicialização confere os bancos SQLite conhecidos, faz backup, aplica migrations locais e prepara o seed. Se serviços estiverem rodando em outro modo, o iniciador pede reinício para não reutilizar uma configuração incompatível. O computador executa somente desenvolvimento; hospedagem final permanece Railway/Neon.

**Acessos privados:** `identity/ACESSOS-PITCH.local.md`, gerado no computador e ignorado pelo Git. Seis contas: A/Ana e B/Bruno responsáveis; P/Marina e Q/Paula professores; G/Gustavo e H/Helena gestores. Senhas aleatórias não são embutidas no app. G acompanha Horizonte/Nuvens; H, Jardim, mediante concessões explícitas. P/Q têm estudantes separados. A mudança de contexto não permite ver estudantes de outra conta.

A carga do roteiro contém **3 escolas e22 estudantes fictícios**:5 anteriores +17 novos, incluindo Valentina independente. Registros anteriores do operador são conservados e podem elevar os totais do banco. Aulas e revisões são compartilhadas por referência, com encontros, tentativas corretas/incorretas, retomada, ausência de avaliação, observações e sinalizações manuais. Sem níveis confirmados ou estatísticas paralelas. Exemplo pré-gerado de IA continua identificado como tal.

Repetição efetiva de `scripts.seed_pitch`: **zero novos registros**. Testes verificaram repetição, edição preservada, revogação preservada, comparabilidade por condição, cronologia e relatórios calculados dos eventos. Não há reset destrutivo da demonstração: restaurar um banco exige escolher explicitamente um backup local ou um ambiente descartável, sem apagar edições por conveniência.

Importação institucional simples, executada por operador, não endpoint público:

```powershell
cd backend
.\.venv\Scripts\python.exe -m scripts.institution_import .\demo\estudantes-pitch.csv --local-development
```

Esse comando só valida e mostra a prévia. `--apply` permite aplicar um CSV revisado em banco local, com namespace explícito e adultos existentes. Não reaplique o CSV do pitch com outro namespace para tentar atualizar o seed: para o roteiro use `iniciar-eleva.ps1 -Demo`. O CSV valida até5000 linhas antes de gravar, confere chaves/relacionamentos e preserva concessões revogadas. Escrita requer transação. Importação remota, planilha XLSX e importação pelo gestor na interface não foram entregues.

## 4. IA e Libras: integrado versus pendente

**GroqCloud, `openai/gpt-oss-120b`, exclusivamente no backend.** Duas chamadas reais novas analisaram casos fictícios com snapshots, resumos e sugestões diferentes; cada resultado registrou modelo, origem `live`, requestId, uso e versões. Os testes exercitaram uma rubrica **artificial técnica**: as sugestões não têm validade pedagógica. A opção está identificada na análise e só é habilitada em desenvolvimento/teste ou no ambiente remoto `demo` explicitamente autorizado, com `DEMO_SYNTHETIC_CONTENT=true` e `AI_ALLOW_SYNTHETIC=true`. Desativada, a ausência de instrumento revisado gera insuficiência conforme D03.

Também foi criada pela interface uma proposta real com introdução, uma questão e conclusão. “Revisar e editar aula” gerou um rascunho persistido; não publicou automaticamente. Testes existentes cobrem quota, timeout, recusa, truncamento, resposta inválida, reinício, cache, isolamento e continuidade do núcleo. O seed não depende de IA. Não houve treinamento, STT, reconhecimento de manuscrito ou inferência diagnóstica.

**Libras:** botão flutuante preservado. O VLibras web carrega em origem pública isolada, após autorização. Nesta revisão passou a aceitar somente instruções públicas fixas de navegação, aula, configurações e relatório; não captura aulas privadas, perfis, avaliações, respostas ou texto livre. O percurso web carregou o widget e solicitou tradução. Foram observados avisos externos de accelerometer e ausência da marca ELEVVA no dicionário; a marca foi retirada das instruções traduzidas. Isso não atesta cobertura linguística ou qualidade da tradução.

Android usa WebView isolada com URL pública HTTPS, sem cookies compartilhados e sem acesso a arquivos/conteúdo misto. O perfil da **próxima** preview habilita essa integração para teste; o APK anterior não a habilita. Não é script executado diretamente em componentes React Native. Player de vídeos revisados permanece preparado com manifesto vazio: **zero vídeos recebidos**, portanto apoio por vídeos ainda não concluído. Mínimo de produção proposto: boas-vindas/escolha do caminho, responder atividade e confirmação de salvamento; ampliar para navegação/configurações conforme revisão. Cada arquivo exige vídeo, transcrição, licença, intérprete/revisor e data reais. A meta anterior de oito vídeos não foi convertida em aprovação inventada.

Referências técnicas: [VLibras Widget — integração web](https://vlibras.gov.br/doc/widget/installation/webpageintegration.html) e [React Native WebView — referência oficial](https://github.com/react-native-webview/react-native-webview/blob/master/docs/Reference.md). A documentação web não comprova suporte nativo; WebView, áudio, foco, sobreposição e retorno à aula precisam de avaliação no aparelho.

## 5. Verificações e imagens

[Recibo sem credenciais](evidencias/consolidacao-verificacao.json).

| Verificação executada | Resultado |
|---|---|
| Backend completo |106 testes aprovados; aviso de depreciação Starlette/httpx registrado, sem alteração indiscriminada de versões. |
| Frontend completo |52 testes,23 suítes aprovadas. |
| Identidade |7 testes aprovados, incluindo sessão Bearer nativa, provisionamento sintético e bloqueio de cadastro antes da criação quando o remetente não pode entregar. |
| TypeScript e lint |Aprovados. |
| Alembic em SQLite novo |Cadeia completa e conferência de diferenças do modelo aprovadas. `learner_access` e novo contexto inicial de adulto aplicados no Neon pelo predeploy autorizado. Cadeia e diferença do modelo conferidas também em SQLite novo. |
| Exportações atuais |Web e Android/Hermes aprovadas. Exportação não é geração/instalação de APK. |
| Interface, contas fictícias reais locais |Professor criou, salvou, disponibilizou sinteticamente e atribuiu aula; estudante abriu por código, respondeu, pausou, recarregou, retomou e concluiu. Adulto consultou o mesmo resultado:1 resposta,1 acerto. |
| Outros contextos |Gestão selecionou suas escolas e consultou indicadores autorizados; responsável abriu jornada independente. A conta responsável não recebeu opção de se promover a gestor. Visita pública executou exemplo e conservou conclusão local. |
| Responsividade e acesso web |Larguras320/360/393/430/768/1280 sem overflow documental nas amostras;4 abas móveis na mesma linha. Fonte150%, escuro/contraste, foco por teclado, diálogo e Escape; rascunho preservado entre abas/temas e foco preservado na mudança de esquema do sistema. |

Imagens da aplicação, sem senhas/códigos válidos:

- [Início do professor](evidencias/consolidacao-professor.png).
- [Início do responsável](evidencias/consolidacao-responsavel.png).
- [Fonte150% e alto contraste em320px, navegação deslocada por teclado](evidencias/consolidacao-fonte-contraste.png).

As imagens do primeiro APK e galerias anteriores são históricas. Não se inferem TalkBack, VoiceOver, fonte do sistema Android, zoom completo ou conformidade WCAG de testes web. As demais telas úteis anteriores continuam no sistema; não foram todas redesenhadas ou integralmente revalidadas nesta revisão.

## 6. Roteiro integrado para revisar

1. Abrir o modo Demo. Entrar como P e escolher Professor. Selecionar Horizonte/turma; criar aula manual ou com IA; conferir enunciados, gabarito, ordem/prévia e salvar rascunho.
2. Para teste fictício, usar “Disponibilizar demonstração sintética”. Publicação revisada exige parecer real da versão. Na biblioteca: usar/organizar → disponibilizar → escolher estudante/turma/escola autorizados → concluir. Compartilhar conteúdo com Q não compartilha estudantes; Q aceita o convite, reutiliza versão autorizada ou cria cópia independente.
3. Na jornada de um estudante, preparar acesso e gerar código. Sair da conta adulta, escolher Sou estudante e resgatar o código uma vez. Abrir aula, selecionar resposta, pausar, reabrir app e continuar; conferir salvamento antes de sair.
4. Entrar novamente como adulto, abrir Acompanhar → Relatório/Respostas/Histórico. Conferir a mesma entrega e seus apoios. Observação oral adulta não conclui tarefa. Não transformar contagem de tarefas em nível.
5. Abrir análise com IA no mesmo estudante. Em teste técnico fictício habilitado, comparar casos Alice/Heloísa e revisar as limitações; sugestão não confirma nível. Em uso normal sem rubrica revisada, apresentar insuficiência e o próximo passo necessário.
6. Entrar como B/Q/H e conferir isolamento. G escolhe instituição explicitamente. A abre Valentina e acompanha fora de escola. Testar revogação de acesso num cenário preparado, sem editar dados de pessoas reais.
7. Perfil → Configurações: claro/escuro/sistema, contraste, fonte, leitura Ouvir/Parar/Repetir. Abrir botão Libras, autorizar somente instrução pública; fechar e continuar a aula. Apresentar limites da rede e dos vídeos ainda ausentes.

## 7. O que falta para publicação e aceite final

**Publicação realizada:** API/web/identidade/frame no Railway; migrations aditivas no Neon; chave estudantil exclusiva do backend; seis contas Better Auth fictícias e cenários remotos. A autorização posterior do usuário para publicar substituiu a restrição da etapa local. Backup do schema da aplicação foi guardado em pasta privada; nenhuma tabela de autenticação externa foi redefinida.

**Técnico ainda necessário para aceite:** nova build APK conectada à revisão publicada; instalação/validação Xiaomi; Libras WebView/TalkBack/safe areas, fonte do sistema e teclado no aparelho. A exportação Android/Hermes passou, mas não comprova instalação. O app segue em PT-BR; não houve internacionalização completa para inglês, portanto não há seletor com bandeira que prometa uma tradução ausente. Site institucional, contratação, importação remota de uma escola real e provisionamento operacional além das contas sintéticas não foram entregues como produto comercial. O fluxo institucional da demonstração é real em autenticação/persistência, com dados fictícios.

**E-mail:** cadastro público fechado; acesso escolar fornecido pela equipe. O remetente `onboarding@resend.dev` está limitado ao proprietário autorizado. Recuperação/reenvio para os demais retornam indisponibilidade compreensível antes de um envio, sem confirmar entrega fictícia. A URL gratuita de hospedagem não concede controle do DNS do domínio do provedor. Usar domínio próprio ou subdomínio delegado com DNS e verificar no Resend; Vercel não resolve essa restrição por hospedar o site. Railway Free/Trial/Hobby não permite SMTP, segundo a documentação consultada em 02/12/2026; manter API HTTPS Resend. Não foi contratado domínio, aumentado plano ou instalado servidor de e-mail. Referências oficiais: [Resend — domínio próprio](https://resend.com/docs/dashboard/domains/introduction) e [Railway — saída/SMTP](https://docs.railway.com/networking/outbound-networking).

**Continuidade da hospedagem:** o painel observado em 02/12/2026 mostrou trial com 23 dias ou US$4,43 restantes. Isso não é promessa de hospedagem gratuita permanente; acompanhar consumo e definir continuidade antes do término. Não foi ativada cobrança nova.

**Dependências da equipe:** D03 — profissional designado revisar instrumentos, critérios, corpus, gabaritos, variantes e conteúdos; registrar parecer real por versão e conduzir validação pedagógica/usabilidade, com consentimentos aplicáveis. D15 — termos do provedor, público infantil, privacidade, concessões e liberação para dados reais. Libras — produzir/licenciar/revisar vídeos e tradução com profissional competente. E-mail — verificar domínio remetente antes de abrir cadastro a destinatários diferentes do proprietário. Credenciais expostas anteriormente devem ser rotacionadas pelos provedores, sem recolocá-las no chat. iOS permanece portável, sem ambiente de aceite disponível.

Para o TCC: relatar precisamente o que foi implementado e testado, distinguir seed de aplicação com estudantes e prova técnica de eficácia pedagógica. Não declarar que todas as telas foram testadas, que o APK novo existe, que RF005/RF006 estão integralmente validados ou que Libras está concluída. O escopo técnico está decidido; esses aceites exigem execução e evidência.

## 8. Verificação remota — 30/11 a 02/12/2026

| Percurso executado no ambiente publicado | Evidência / resultado |
|---|---|
| A/B/P/Q/G/H | Seis logins reais Better Auth com sujeitos distintos no Neon. P/Q iniciam em Professor; G/H em Gestão. Professor titular de escola não é redirecionado indevidamente à gestão. Entrada e reload de P/G conferidos também pela interface. |
| Gestão | G consultou duas instituições e H uma; contagens de estudantes coincidiram com a listagem filtrada por escola. A não acessou esses contextos. Matrícula e conteúdo compartilhado não substituem grants. |
| Aula e estudante | Responsável cadastrou estudante fictício, concedeu vínculo a P, registrou avaliação técnica. P criou aula de sete telas/cinco atividades, disponibilizou como sintética, compartilhou a revisão com Q e atribuiu. Publicação como conteúdo pedagogicamente revisado foi recusada. Q reutilizou com turma própria e continuou sem acesso ao estudante de A. |
| Execução persistida | Código estudantil de uso único; API adulta recusada e outro estudante inacessível. Resposta parcial foi salva e recuperada. Seleção simples, múltipla, ordenação, associação e texto foram respondidas e a aula concluída. Retry da mesma entrega não duplicou. Após novas sessões HTTP, a tentativa permaneceu concluída: 1 tarefa, 1 entrega, 5 acertos no relatório. Separadamente, pela interface de Alice, percorri oito telas, pausei/recarreguei/retomei a resposta confirmada e entreguei os cinco formatos; o total passou de 2 para 3 tarefas. Na sessão seguinte de P, o acompanhamento mostrou essas mesmas 3 tarefas. |
| Relatório/PDF | Mesma tentativa alimentou o relatório. PDF retornado no contrato JSON/base64 foi decodificado e sua assinatura `%PDF` conferida; resposta `private, no-store`. B não acessou. Não é teste de leitor PDF nem certificação de acessibilidade do PDF. |
| Correção encontrada na revisão | Aulas avulsas tinham um escopo de jornada tratado indevidamente como matrícula em trilha. O relatório passou a contar apenas matrículas reais em trilhas. Testes confirmaram aula avulsa =0 trilhas; uma trilha com primeira aula entregue =0 concluídas e, com todas entregues, =1. O resumo passou a usar o rótulo “Tarefas concluídas” com a contagem correspondente; singular/plural corrigidos. |
| Revogação e logout | Revogar o vínculo retirou o acesso de P. Sessão estudantil emitida por A permaneceu válida até revogação explícita do código; depois retornou401. Logout adulto invalidou o token no servidor. |
| IA | Alice e Heloísa produziram análises live com snapshots, textos e sugestões diferentes. Autoria live gerou quatro telas e foi convertida em rascunho persistido, sem publicar. Instrumento artificial: nenhuma comprovação de qualidade pedagógica. |
| Erros e aparência | Resposta de login200 vazia foi interceptada para verificar mensagem amigável; a indisponibilidade não confirmou acesso/gravação. Testes cobrem corpo vazio/truncado/HTML,429 e sessão expirada. Na web publicada, fonte150%, escuro e contraste foram exercitados em393 e320px sem overflow documental na tela de ajustes. Aparência segue em Perfil → Configurações. |
| VLibras nesta verificação | O diálogo carregou o widget na origem pública separada; apenas a instrução pública de relatórios foi enviada, sem o nome do estudante. Escape fechou e devolveu foco ao botão de origem. Ao solicitar tradução, o serviço oficial retornou HTTP500, sem tradução concluída comprovada. O relatório e seu texto permaneceram utilizáveis após fechar. Não confundir carregamento do avatar com tradução funcionando. Manter vídeos revisados como cobertura essencial e repetir o teste externo antes da banca. |

O teste remoto foi concluído em etapas. Duas expectativas do roteiro auxiliar foram corrigidas para respeitar os contratos existentes: PDF é JSON/base64, e reutilizar código estudantil retorna401. Um código expirado entre execuções exigiu novo pedido. Um rótulo do dado sintético de verificação foi corrigido; a aula de prova foi arquivada após o teste, conservando revisões/tentativa. Esses ajustes não constituem defeitos comprovados das rotas. Não houve remoção de registros anteriores nem manipulação de notas de alunos reais.

Capturas atuais: [entrada](evidencias/railway-entrada-atual.png), [professor](evidencias/railway-professor-atual.png), [gestão](evidencias/railway-gestor-atual.png), [estudantes](evidencias/railway-estudantes-atual.png), [espaço do estudante](evidencias/railway-estudante-atual.png), [resposta retomada](evidencias/railway-atividade-retomada.png), [aula concluída](evidencias/railway-aula-concluida.png) e [relatório atualizado](evidencias/railway-relatorio-atual.png). A pasta `TCC Imagens` enviada pelo usuário foi preservada. Usar capturas novas como resultado do protótipo; não descrevê-las como teste com público real.
