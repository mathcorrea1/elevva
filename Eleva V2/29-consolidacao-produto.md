# Consolidação do produto — jornadas e demonstração

Esta é a entrega local da revisão iniciada após o teste do primeiro APK no Xiaomi. Há implementação e testes reais descritos abaixo; não é declaração de conclusão integral do produto. **A revisão ainda não foi publicada no Railway, nem gerou um novo APK integrado.** O aplicativo online e o APK1.0.0 continuam na versão anterior.

## 1. Continuidade e decisões

Baseline preservada: `51e01f7`; checkpoint `1afa38e`; implementação `7ccc4ca`; branch `feat/consolidacao-mobile-jornadas`. `TCC Imagens/` e `TCC Imagens.zip` foram preservados. Sem reescrita da stack: React Native/Expo53/TypeScript em `alfabeta/`, monólito FastAPI/SQLAlchemy/Alembic em `backend/`, Better Auth em `identity/`. Nenhum AGENTS.md encontrado na raiz/ancestrais. Skill local `ux-ui-expert.skill` aplicada.

As telas, reposições de sessão, executor, catálogo, versões, compartilhamento, avaliações, observações e relatórios existentes foram aproveitados. SQLite é desenvolvimento persistido, separado do Neon/Railway; não é mock. O seed cria eventos fictícios identificados, sem alterar banco remoto, enviar e-mails ou chamar IA. Não foram criados serviços de nuvem, treinamento de modelo, cobrança, CRM ou integração comercial adicional.

RF005/UC006 permanecem identificação assistida do nível; RF006/UC007, recomendações a partir de evidências. Fonte acadêmica conferida: `alfabeta/Eleva-para-Codex/Eleva-TCC.md`, pp.37–38/42–43. Mantêm-se requisitos/prioridades originais, responsável, atividades orais acompanhadas, sugestão, revisão e confirmação separadas. Novas jornadas, código do estudante, visita pública e importação CSV são decisões de produto, não exigências acadêmicas retroativas. Não foi recebido nesta revisão o documento final atualizado pelo colega.

## 2. O que mudou no aplicativo

| Área | Resultado implementado | Limite do aceite |
|---|---|---|
| Entrada | Boas-vindas com escolha de estudante, professor, gestor, responsável ou visitante. Escolha fica no aparelho e pode ser trocada. Login continua sem controles de aparência. | Intenção não concede autorização nem cria escola. |
| Conta adulta | Após entrar, escolha explícita de espaço; seleção lembrada por conta. Perfil informa o contexto e permite trocá-lo. Edição do nome não troca a profissão silenciosamente. | Gestão só aparece quando o servidor reconhece titularidade ou concessão institucional ativa. |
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

**GroqCloud, `openai/gpt-oss-120b`, exclusivamente no backend.** Duas chamadas reais novas analisaram casos fictícios com snapshots, resumos e sugestões diferentes; cada resultado registrou modelo, origem `live`, requestId, uso e versões. Os testes exercitaram uma rubrica **artificial técnica**: as sugestões não têm validade pedagógica. A opção está identificada na análise e só é habilitada pelo servidor em desenvolvimento/teste com `AI_ALLOW_SYNTHETIC=true`. Desativada, a ausência de instrumento revisado gera insuficiência conforme D03.

Também foi criada pela interface uma proposta real com introdução, uma questão e conclusão. “Revisar e editar aula” gerou um rascunho persistido; não publicou automaticamente. Testes existentes cobrem quota, timeout, recusa, truncamento, resposta inválida, reinício, cache, isolamento e continuidade do núcleo. O seed não depende de IA. Não houve treinamento, STT, reconhecimento de manuscrito ou inferência diagnóstica.

**Libras:** botão flutuante preservado. O VLibras web carrega em origem pública isolada, após autorização. Nesta revisão passou a aceitar somente instruções públicas fixas de navegação, aula, configurações e relatório; não captura aulas privadas, perfis, avaliações, respostas ou texto livre. O percurso web carregou o widget e solicitou tradução. Foram observados avisos externos de accelerometer e ausência da marca ELEVVA no dicionário; a marca foi retirada das instruções traduzidas. Isso não atesta cobertura linguística ou qualidade da tradução.

Android usa WebView isolada com URL pública HTTPS, sem cookies compartilhados e sem acesso a arquivos/conteúdo misto. O perfil da **próxima** preview habilita essa integração para teste; o APK anterior não a habilita. Não é script executado diretamente em componentes React Native. Player de vídeos revisados permanece preparado com manifesto vazio: **zero vídeos recebidos**, portanto apoio por vídeos ainda não concluído. Mínimo de produção proposto: boas-vindas/escolha do caminho, responder atividade e confirmação de salvamento; ampliar para navegação/configurações conforme revisão. Cada arquivo exige vídeo, transcrição, licença, intérprete/revisor e data reais. A meta anterior de oito vídeos não foi convertida em aprovação inventada.

Referências técnicas: [VLibras Widget — integração web](https://vlibras.gov.br/doc/widget/installation/webpageintegration.html) e [React Native WebView — referência oficial](https://github.com/react-native-webview/react-native-webview/blob/master/docs/Reference.md). A documentação web não comprova suporte nativo; WebView, áudio, foco, sobreposição e retorno à aula precisam de avaliação no aparelho.

## 5. Verificações e imagens

[Recibo sem credenciais](evidencias/consolidacao-verificacao.json).

| Verificação executada | Resultado |
|---|---|
| Backend completo |103 testes aprovados; aviso de depreciação Starlette/httpx registrado, sem alteração indiscriminada de versões. |
| Frontend completo |43 testes,22 suítes aprovadas. |
| Identidade |5 testes aprovados, incluindo sessão Bearer nativa e bloqueio de envio fictício em produção. |
| TypeScript e lint |Aprovados. |
| Alembic em SQLite novo |Cadeia completa e conferência de diferenças do modelo aprovadas. Nova tabela `learner_access`; ainda não aplicada no Neon. |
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

**Técnico ainda não entregue nesta revisão:** publicação coordenada de API/web/frame e migration no ambiente autorizado; `LEARNER_ACCESS_SECRET` exclusivo do backend; carga remota de demonstração e contas correspondentes; nova build APK conectada à API atualizada; instalação/validação Xiaomi; validação nativa de Libras/TalkBack/safe areas e teclado. Não iniciar build apontando para a API antiga e anunciar o acesso estudantil novo como integrado. `prepare_railway` foi atualizado para gerar/preservar a nova chave nos arquivos privados; não a imprime nem a embute no APK. Não houve push/deploy desta revisão.

A restrição vem do pedido vigente: “Não realize deploy em produção, alterações destrutivas em bancos compartilhados ou exposição de credenciais sem autorização.” A próxima autorização deve identificar o Railway/Neon atual e o escopo da publicação. A migration é aditiva; não se deve redefinir o banco nem rodar seed local no Neon. Nenhuma contratação ou aumento de cota é necessário para revisar o incremento local.

**Dependências da equipe:** D03 — profissional designado revisar instrumentos, critérios, corpus, gabaritos, variantes e conteúdos; registrar parecer real por versão e conduzir validação pedagógica/usabilidade, com consentimentos aplicáveis. D15 — termos do provedor, público infantil, privacidade, concessões e liberação para dados reais. Libras — produzir/licenciar/revisar vídeos e tradução com profissional competente. E-mail — verificar domínio remetente antes de abrir cadastro a destinatários diferentes do proprietário. Credenciais expostas anteriormente devem ser rotacionadas pelos provedores, sem recolocá-las no chat. iOS permanece portável, sem ambiente de aceite disponível.

Para o TCC: relatar precisamente o que foi implementado e testado, distinguir seed de aplicação com estudantes e prova técnica de eficácia pedagógica. Não declarar que todas as telas foram testadas, que o APK novo existe, que RF005/RF006 estão integralmente validados ou que Libras está concluída. O escopo técnico está decidido; esses aceites exigem execução e evidência.
