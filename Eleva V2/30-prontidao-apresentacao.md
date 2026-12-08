# Prontidão para apresentação — 07/12/2026

> **Atualização de 08/12:** a consolidação foi integrada/publicada na `main`; migrations com backup e deploy de identidade/API/web concluídos. Login estudantil por senha, importações, revogação institucional, atividades/relatórios e IA foram verificados online. Entrada adulta agora é **Escola**; professores e gestores usam a mesma aba. Credenciais fictícias adultas em `identity/ACESSOS-RAILWAY.local.md` e estudantis em `identity/ACESSOS-RAILWAY-ESTUDANTES.local.md`. [Registro 36](36-publicacao-e-testes-online.md) e respectivos recibos prevalecem sobre informações históricas de publicação/código temporário abaixo. Não houve novo APK, teste em aparelho ou aprovação pedagógica/Libras nesta rodada.

## Parecer

**O núcleo está apto a uma demonstração técnica guiada com contas e estudantes fictícios. Isso não equivale ao encerramento integral do TCC ou à liberação para alunos reais.** O aceite Android depende de instalar e ensaiar o APK desta revisão. E-mail geral, instrumentos/corpus revisados e cobertura essencial em Libras continuam dependências explícitas.

Base: `alfabeta/Eleva-para-Codex/Eleva-TCC.md`, conversão do PDF original por página física; `ModeloEntregaFinal-1.pdf`/`Eleva-TCC-original.pdf`; requisitos e decisões das FRDs F01–F11; código ativo em `alfabeta/`, `backend/` e `identity/`. Não foi encontrado no workspace um documento final posterior produzido pelo colega. Este parecer compara o documento disponível, sem afirmar que conferiu uma versão externa não recebida. As figuras 21–29 e os textos da modelagem foram reconferidos; modelos antigos não são a arquitetura executada.

Os estados abaixo distinguem implementação, testes automatizados, verificação remota e validação humana. Um teste com seed não é observação de aprendizagem nem aprovação pedagógica. O = Obrigatório; D = Desejável; UC e capacidades da modelagem não receberam prioridade própria no original.

## Entrada aplicada

- Duas abas visíveis: **Estudante**, selecionada numa entrada nova, e **Professor**, também usada por gestores. Sem botão para abrir um modal de escolha.
- Professor usa e-mail/senha. A identidade e as concessões do servidor definem a visão de professor ou gestor; a aba não concede permissões.
- Estudante usa o código temporário preparado por adulto autorizado. Não é uma conta infantil com senha adulta. “Ainda não tenho um código” explica o próximo passo na própria tela.
- Responsável e visita demonstrativa permanecem como acessos secundários diretos. Essa preservação é necessária para RF001/RF003 e para o uso em família previsto no TCC.
- A apresentação inicial pode ser pulada; ao terminar, vai diretamente à entrada. Não há mais uma etapa extra de seleção de papel. Uma sessão já autenticada continua sendo restaurada.
- Abas têm estado selecionado, foco visível, área de toque ampliada, setas/Home/End na web e associação com o painel. Troca fica desabilitada durante autenticação/resgate. Senha é apagada ao trocar o tipo de acesso; nome/e-mail não autorizam novo papel.

[Entrada de estudante](evidencias/login-abas-estudante-2026-12-07.png) · [entrada de professor](evidencias/login-abas-professor-2026-12-07.png). Capturas do aplicativo publicado, sem credenciais preenchidas.

## Levantamento dos módulos

| Módulo | O que funciona | Limite para apresentar / finalizar |
|---|---|---|
| Identidade/F01 | Better Auth real, sessão adulta, logout, confirmação e recuperação integradas; gestor pela mesma entrada docente. | Confirmação/reset do proprietário foram verificados anteriormente. Resend de teste não envia a terceiros; cadastro público está fechado. Não anunciar cadastro geral como liberado. |
| Estudantes e vínculos/F02 | Cadastro, edição de dados básicos, necessidades e comunicação separadas, N:M, convites, aceite e revogação. Escopos clínicos separados dos apoios de apresentação. | Uma escola/matrícula não concede acesso individual. Carga atual é sintética. Operação comercial de importar/provisionar uma escola real ainda precisa ser preparada. |
| Avaliação/F03 | Registro inicial e reavaliações com evidências; rascunho privado/versionado; instrumento e parecer por versão; confirmação docente do nível separada da IA. | Não há instrumento/rubrica real aprovado. Demonstração técnica não deve ser apresentada como diagnóstico ou classificação validada. |
| Atividades/F04 | Executor com seleção simples, múltipla, ordenação, associação e resposta textual; dicas, feedback, tentativas, salvamento, retomada e revisão humana de resposta não reconhecida. | Modelos textuais não reconhecem fala, manuscrito ou imagem. Atividade oral é acompanhada e registrada pelo adulto. Conteúdos/gabaritos precisam de revisão. |
| Trilhas/F05 | Catálogo, matrícula/atribuição, sequência, mapas, bloqueio e conquistas operacionais. Aula avulsa não é contada como trilha. | Conclusão e medalhas não aumentam nível de alfabetização. Não há fórmula pedagógica inventada nem trilha atribuída automaticamente por um nível não validado. |
| IA/F06 | Backend Groq `openai/gpt-oss-120b`, snapshot minimizado, esquema validado, registros de modelo/origem/data/evidências, cache/cotas, revisão e estado degradado. | Provas live anteriores e teste atual técnico usam instrumento artificial. D03/D15 continuam abertos. Uma sugestão não confirma nível nem publica conteúdo. |
| Autoria e orientações/F07 | Editor por telas, cinco mecânicas, prévia, rascunho, revisão/publicação versionada, biblioteca, compartilhamento/cópia e atribuição; orientações gerais e individuais. | Conteúdo sintético é identificado. Compartilhar aula não compartilha alunos. Conteúdo real e variantes de correção aguardam parecer. |
| Relatórios/F08 | Histórico, contagens persistidas, itens comparáveis, período/bimestre, coletivo autorizado, respostas e PDF. Mesmas tentativas alimentam a execução e os relatórios. | Não há média/percentual de alfabetização ou limiar automático de atenção. PDF gerado/decodificado não comprova que seja um PDF acessível para leitores de tela. |
| Escolas e turmas/F09 | Gestão por instituição, equipe, turmas/matrículas, contexto docente e consulta de estudantes autorizados. | Gestão não é acesso irrestrito; grants continuam necessários. O cenário institucional provisionado é demonstrativo. |
| Acessibilidade/F10 | Claro/escuro/sistema, alto contraste independente, fonte, teclado/foco web, leitores/estados implementados, leitura PT-BR, redução de movimento e alternativas a arrastar. | Conformidade WCAG não declarada. TalkBack, fonte do sistema, leitura e WebView precisam de aceite no APK atual. iOS não foi validado neste ambiente. |
| Libras/F10 | Atalho global, instruções públicas isoladas com autorização; WebView Android preparada; player/manifesto para vídeos revisados. | Zero vídeos revisados. Em 07/12 o widget abriu, mas `traducao2.vlibras.gov.br/translate` retornou 500; houve ainda entradas do dicionário com 404. Não depender dele como cobertura única nem apresentar o avatar como comprovação de tradução. |
| Feedback/F11 | Sugestão persistida e adesão/revogação de acompanhamento futuro separadas, com isolamento por conta. | Não é estudo com alunos, pesquisa clínica, CRM, fórum ou serviço de suporte atendido. |

## Verificações desta revisão

- Código `05a30f5`, após `6ffefd4`: entrada por abas, autoria de orientação também para professor proprietário do cadastro e revisão das contagens no singular. Versão 1.0.1/versionCode 2; stack e assinatura remota existentes preservadas.
- **174 testes aprovados:** 60 frontend/26 suítes, 107 backend e 7 identidade; TypeScript, lint e exportação web aprovados. Não é percentual de cobertura. Os cinco testes acrescentados exercitam visibilidade e envio da autoria conforme vínculo/profissão, autorização do professor proprietário, recusa do responsável/terceiro e retry sem duplicação.
- Auditoria remota: 57 chamadas verificadas, seis identidades Better Auth distintas, listagens paginadas, escopos escolares, recursos do estudante e PDF. Criado um estudante fictício de ensaio, com avaliação artificial e observação oral adulta persistidas; repetir o comando não duplicou observação nem concluiu tarefa.
- Nova análise **live**, `openai/gpt-oss-120b`, requestId `req_01m99b0sgge4erz7z0gt25n4bc`, em 07/12/2026. Dados inteiramente sintéticos; não é teste pedagógico.
- Falha503 foi injetada apenas no navegador para testar o estado degradado da IA. A mensagem foi exibida e o último resultado live continuou disponível. Não foi falha real do provedor e não foi contabilizada como chamada real.
- Interface publicada: estudante padrão, duas abas/teclado sem modal, professor e gestor pela mesma entrada; biblioteca e construtor, acompanhamento/análise/relatório por estudante e configurações. Entrada sem overflow documental em 320/393/768/1280px; escuro/contraste/fonte 150% conferidos em 320px. Não são testes nativos.
- Acesso estudantil por código ensaiado: ausência de destinos adultos, `/api/me` recusado, mapa com próxima aula disponível e seguinte bloqueada, início/pausa/retomada da mesma aula após recarregar a página. Este teste de interface preservou o progresso parcial; a conclusão de aula e as cinco mecânicas completas têm o ensaio remoto anterior registrado no documento 29.
- Depois do deploy `05a30f5`, professor cadastrou pela interface o aluno sintético “Autoria docente · ensaio fictício”, escreveu uma orientação, recarregou o aplicativo e recuperou o mesmo registro em estado pendente de revisão, sem duplicação. O formulário apareceu com vínculo proprietário, sem exigir um segundo vínculo docente.
- Amostra de latência:171–7172 ms nas 57 solicitações misturadas, incluindo análise. Amostra pequena e não controlada; não comprova p95≤2s, capacidade de carga ou desempenho em rede móvel. Preparar a sessão antes da banca.
- Arquivo de upload EAS inspecionado após a correção: 349 arquivos somente do projeto mobile/política de upload, nenhuma correspondência com os 15 valores privados conhecidos verificados; builds, `.env`, bancos e backend/identidade excluídos. Não foi instalada stack Android local.
- Exportação Android/Hermes da árvore atual aprovada com as URLs HTTPS do perfil `preview`. Isso valida o empacotamento JavaScript, sem substituir a compilação do APK e o teste no aparelho. YouTube permanece desativado nesse perfil (`EXPO_PUBLIC_ENABLE_YOUTUBE=false`); não apresentar reprodução incorporada como validada na build atual.
- Expo Doctor remoto: **15/17 verificações aprovadas**, duas falhas preservadas no registro: campos de `app.json` não sincronizados automaticamente porque há projeto nativo versionado; `react-native-chart-kit` sem validação declarada para New Architecture e `expo-av` sem manutenção. Não foram suprimidos avisos nem apagado o projeto nativo. Ícone/splash/scheme, gráficos e áudio precisam ser conferidos no aparelho; uma build Gradle bem-sucedida não torna o Doctor totalmente aprovado.

Capturas complementares do ensaio: [configurações em escuro/alto contraste/fonte ampliada](evidencias/ensaio-fonte-contraste-2026-12-07.png) · [relatório filtrado por período](evidencias/ensaio-relatorio-periodo-2026-12-07.png). Dados fictícios; capturas web não substituem testes Android.

[Recibo público desta revisão](evidencias/prontidao-2026-12-07.json). **APK 1.0.1 (2) gerado e inspecionado:** [baixar Android](https://expo.dev/artifacts/eas/AVHOsCB6II068wkNlQRTHpS8zHkZfDFhhFdopupzTqI.apk) · [build Expo](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/1ac60ff2-c770-4b58-9969-663072dcc618) · [recibo do artefato](evidencias/apk-expo-2026-12-07.json). Assinatura coincide com o APK anterior, pacote `com.elevva`, release sem debug, URLs públicas conferidas e nenhum dos valores privados pesquisados encontrado. A inspeção v2 foi feita por diagnóstico Python/AOSP, sem `apksigner`/SDK ou instalação neste ambiente. Cópia local: `APK/Elevva-1.0.1-preview.apk`, ignorada pelo Git. Instalação, atualização e aceite no aparelho permanecem pendentes.

## Conferência dos dez RF

| RF | Fonte / prioridade | Estado e evidência | Critério que falta para encerrar |
|---|---|---|---|
| RF001 Cadastro | p.37, §6.2.1 / O | **Parcial em produção**. `identity/server.mjs`, política de e-mail e testes Better Auth; contas sintéticas provisionadas pelo operador são reais. | Remetente verificado e cadastro/confirmação de uma segunda pessoa autorizado e ensaiado; não remover cadastro de responsável do TCC por adotar contrato escolar. |
| RF002 Login | p.37 / O | **Implementado e integrado**. Abas novas; `features/auth/session.ts`, `core/auth.py`; contas distintas, identidade inválida e logout testados. | Aceite no novo APK, incluindo reabertura e troca de conta. |
| RF003 Cadastro do estudante | p.37 / O | **Implementado com persistência/autorização**. `students/router.py`, `management.py`, `care.py`; cadastro e isolamento reais, sem `child-1`. | Revisão de linguagem/dados e aceite com equipe autorizada. |
| RF004 Registro de atividades | p.37 / O | **Implementado**. `activities`, `lessons/player.py`, `assessments/router.py`; respostas e observação adulta têm origens distintas. Retry não duplica. | Validar pedagogicamente catálogo e condições de aplicação; demonstrar no celular. |
| RF005 Identificação de nível | pp.37–38 / O | **Parcial: mecanismo real, validade pendente**. `features/ai.py`, instrução versionada e confirmação docente. Teste artificial produz sugestão estruturada real. | Rubrica/instrumento, suficiência e revisão pedagógica D03; D15 antes de menores/dados reais. O app não diagnostica transtornos. |
| RF006 Recomendações | p.38 / O | **Parcial: personalização técnica real**. Snapshot/evidências, IDs permitidos, fontes e revisão. Não é resposta fixa nem apenas mudança de nome. | Corpus/atividades aprovados e verificação da adequação das recomendações com profissional. |
| RF007 Progresso | p.38 / O | **Implementado no escopo de evidências**. `learning.report`, `reports/overview.py`, PDF e filtros. Aula/trilha/entrega separadas. | Validar interpretação dos indicadores com público-alvo; não prometer percentual de alfabetização. |
| RF008 Perfil | p.38 / D | **Parcial**. Nome, preferências e contexto são editáveis e persistidos. | Foto e troca de e-mail não foram entregues como edição geral; não demonstrar controles inexistentes. |
| RF009 Orientações | p.38 / O | **Implementado tecnicamente; conteúdo pendente de revisão**. Biblioteca geral e orientações individuais persistidas por docente vinculado, inclusive professor proprietário do cadastro. Favoritos não estão implementados no fluxo ativo. | Revisar fontes, linguagem, conteúdo e aplicabilidade antes de uso pedagógico real. Favoritar, exibido no protótipo da fig.28, é uma capacidade adicional pendente, sem prioridade própria. |
| RF010 Testes/acompanhamento | p.38 / D | **Implementado no escopo simples**. `feedback/router.py`, histórico de adesão/revogação, feedback privado, testes de isolamento. | Executar pesquisa/validação real separadamente se for alegada no trabalho. |

## Oito RNF e limites da evidência

| RNF | Fonte / prioridade | Resultado verificável e limite |
|---|---|---|
| RNF001 Usabilidade | p.38 / O | Navegação por perfil, ação principal e detalhes sob demanda; revisão via navegador. Falta teste observado de tarefa com professores/responsáveis. Não confundir navegação automatizada com pesquisa de usabilidade. |
| RNF002 Segurança | p.38 / O | Autorização no servidor, grants, revogação, identidade separada, testes negativos e inspeção de segredos. Não equivale a pentest ou certificação. |
| RNF003 Privacidade | p.38 / O | IA minimizada, sem nome/e-mail/escola/nascimento/diagnóstico/áudio; Libras só recebe instrução pública; dados sensíveis com concessão separada. D15 e consentimentos reais pendentes. |
| RNF004 Desempenho | p.38 / D | Paginação, cache/invalidação, loaders, limites e timeout. Amostras remotas são diagnóstico técnico; não há benchmark representativo/p95 de produção ou teste com grande carga. |
| RNF005 Confiabilidade | p.39 / O | Neon real, migrations, transações, retry sem duplicação, retomada e registros mantidos após novas sessões. Ensaio de rede instável e reabertura no aparelho ainda necessário. |
| RNF006 Portabilidade | p.39 / O | Web exportada/publicada e Android compilável. APK interno não equivale a instalação/aceite. iOS mantém base portável, sem build ou teste físico neste ambiente. |
| RNF007 Manutenibilidade | p.39 / D | Features, contratos/repositórios, monólito modular, migrations e testes verdes. Não foi medida cobertura percentual ou complexidade ciclomática para declarar uma taxa. |
| RNF008 Acessibilidade | p.39 / O | Recursos técnicos implementados e amostras web exercitadas; não há conformidade WCAG integral comprovada, aceite TalkBack ou cobertura completa em Libras. |

## Quatorze UC originais

Todos têm prioridade própria **NI**. Relação com RF não altera essa informação.

| UC | Página física / fluxo | Situação consolidada |
|---|---|---|
| UC001 |40–41 / cadastro | Parcial remoto pelo remetente; local/identidade testados. |
| UC002 |41 / login | Real; aluno por código é fluxo adicional. Professor/gestor usam a mesma aba. |
| UC003 |41 / cadastrar estudante | Real, vinculado ao adulto, sem seleção silenciosa de primeiro estudante. |
| UC004 |42 / registrar atividade observada | Real; observação oral/externa não finge execução da criança. |
| UC005 |42 / executar atividade | Real, cinco mecânicas, parcial salvo e conclusão persistida; aceite Android pendente. |
| UC006 |42–43 / identificar nível | IA real com sugestão, revisão e confirmação separadas; validade pedagógica pendente. |
| UC007 |43 / recomendar | Prova técnica personalizada; catálogo/rubrica reais pendentes. |
| UC008 |43–44 / progresso | Histórico e evolução operacional reais; sem percentual fictício de alfabetização. |
| UC009 |44 / orientações | Gerais e individuais persistidas; conteúdo requer revisão. |
| UC010 |44–45 / perfil | Nome/preferências reais; edição cadastral ampla parcial. |
| UC011 |45 / vínculos | Convite vinculado ao destinatário, aceite, duplicação e revogação; N:M autorizado. |
| UC012 |45–46 / relatório | Individual/período/coletivo/PDF reais sobre os mesmos eventos, respeitando grants. |
| UC013 |46 / recuperar senha | Proprietário testou em etapa anterior; envio geral bloqueado pelo remetente atual. |
| UC014 |46–47 / sair | Confirmação/cancelamento, limpeza e revogação; tests de sessão real e acesso indevido. |

## Modelagem, proposta e documento final

As pp.48–55 acrescentam escola/turma, necessidades específicas, avaliação inicial, trilhas/tarefas, relatórios bimestrais/coletivos, autoria de atividades e orientações e atenção pedagógica. As features citadas atendem tecnicamente esses percursos; atenção é manual justificada, e bimestre é intervalo de datas/ano sobre eventos, sem média arbitrária. A comparação específica entre nível inicial e final de um bimestre, representada na modelagem, ainda não tem uma apresentação própria; o histórico preserva as confirmações, mas isso não equivale à comparação implementada. Favoritos da fig.28 também não foram entregues. Média e percentual pedagógicos da modelagem/protótipos não foram copiados sem definição aprovada: foram substituídos explicitamente por contagens e resultados de itens comparáveis, com D03 ainda necessária.

Atualizações necessárias no documento final:

1. Fig.21: estudante executa atividade; adultos acessam orientações, dados e relatórios conforme vínculo. IA é ator externo de apoio; execução não depende de uma chamada de IA. Gestor e código estudantil são evoluções de produto identificadas.
2. Fig.22/23: substituir usuário→estudante1:N por adulto↔estudante via grants; representar escola/equipe/turma/matrícula separadamente, revisões de aula, atribuição, tentativas/respostas, análises/revisão e confirmação de nível. Um booleano `completed` ou um `score` no estudante não é a fonte de verdade.
3. Fig.24: substituir ChildStore/PUT integral por comandos específicos no backend, validação de identidade/vínculo, transação, idempotência e resposta canônica. Avaliação registrada permite iniciar; sugestão de nível não é conclusão de atividade nem confirmação automática.
4. Remover o capítulo antigo de prototipagem conforme orientação do professor; usar capturas atuais em Resultados e discussão, descrevendo o que realmente foi testado.
5. Atualizar a stack: Expo53/RN0.79/TypeScript, FastAPI/SQLAlchemy/Alembic, PostgreSQL Neon, Better Auth, Railway, Groq e Resend. Clerk foi substituído. Banco não relacional complementar não foi necessário. Treino próprio citado no modelo de negócios (p.19) foi substituído por integração de modelo pronto e instruções versionadas.
6. UC006: explicar a decisão atual de sugestão assistida → revisão → confirmação docente; o PDF antigo descreve definição automática do nível. Não apresentar a divergência como requisito originalmente validado, nem retirar RF005/RF006 para esconder a pendência.
7. Planos, cobrança, suporte atendido, push, fórum e site institucional das pp.18–19 são proposta comercial/evolução futura; não foram implementados. IA é módulo opcional no pitch, sem cobrança automática e sem bloquear adaptações.
8. Métricas do §9.4, pp.59–60: informar contagem de testes e verificações realmente executadas; não inventar cobertura, taxa de abandono, desempenho com público real, eficácia pedagógica ou conformidade LGPD/WCAG.

## Ordem curta para preparar seu roteiro

A revisão corrigiu o plural com valor 1 nas contagens encontradas e o formulário oculto do professor proprietário. Listas de análises anteriores podem ficar longas; históricos extensos precisam de mais paginação para uso em escala. Esses últimos pontos não foram declarados resolvidos no APK 1.0.1. Não confundir o porte do protótipo com uma plataforma comercial já validada em muitas escolas.

1. **Entrada:** Estudante padrão; aba Professor; gestor pela mesma entrada.
2. **Gestor:** instituição → equipe/turmas → estudantes autorizados. Voltar/sair sem mostrar credenciais.
3. **Professor:** biblioteca/construtor → aula já preparada → atribuição/versionamento; apresentar compartilhamento sem expor dados de outra escola.
4. **Acompanhamento do mesmo estudante:** cadastro/apoios, avaliação e observação; preparar código imediatamente antes do uso.
5. **Estudante:** trilha → aula → resposta → pausa/retomada → entrega. Não tentar cadastrar conta infantil no palco.
6. **Professor:** relatório e histórico do mesmo estudante/evidência; contagens, período e PDF. Não trocar para outro aluno como se fosse a mesma entrega.
7. **IA:** análise real sobre dados fictícios, origem/data e limitações; sugestão, revisão e confirmação são passos distintos. Ter último resultado válido como contingência identificado.
8. **Acessibilidade:** Perfil → Configurações, temas/contraste/fonte/leitura; mostrar Libras somente com o resultado e os limites efetivamente observados. Fechar e voltar à aula.

Antes da banca: instalar o APK atualizado, testar com o aparelho/rede/projetor, gerar códigos no momento certo, ensaiar troca de conta e retomada, preparar backup/contingência identificado e confirmar remetente para e-mails caso se pretenda demonstrar cadastro/reset de outra pessoa. Não improvisar migrations, carga ou produção de conteúdo durante a apresentação.

O aplicativo ativo está em PT-BR; não há tradução integral para inglês nem seletor de bandeiras. O painel Railway observado em 07/12 mostrou trial com 17 dias ou US$4,02 restantes: acompanhar a continuidade da hospedagem, sem presumir gratuidade permanente. Não foi ativado plano pago.

## Abrir e repetir as verificações

- Web publicada: https://web-production-56933b0d.up.railway.app/ . As credenciais das contas fictícias ficam somente em `identity/ACESSOS-RAILWAY.local.md`, ignorado pelo Git. Estudantes recebem um código temporário emitido a partir de seu cadastro pelo adulto autorizado.
- Demonstração local: na raiz, `powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1 -Demo`. Acessos locais são distintos dos remotos; consulte `identity/ACESSOS-PITCH.local.md`. Este computador não é a hospedagem do APK.
- Frontend, em `alfabeta/`: `npm run type-check`, `npm run lint`, `npm test -- --runInBand`, `npm run build:web`.
- Backend, em `backend/`: `.venv\Scripts\python.exe -m pytest -q`. Os testes usam banco descartável e identidade isolada, sem alterar o Neon.
- Identidade, em `identity/`: `npm test`. Testa Better Auth em banco descartável; não envia e-mails reais.
- No Android: abrir o APK novo, conferir Estudante/Professor, entrar com professor e gestor, gerar código, executar/pausar/reabrir aula e verificar o relatório; testar TalkBack, fonte do sistema, teclado, áudio, temas e WebView. Falhas e resultados devem ser registrados; este roteiro ainda não é um aceite executado.
