# Continuidade com Claude — alinhamento final do TCC e correções

## Pedido vigente do usuário (08/12/2026)

O usuário pediu economia de tokens do Codex e execução pelo Claude. A apresentação será **quarta-feira da semana seguinte (16/12/2026, confirmar no calendário do grupo)**. Ele adicionou `TCC-Eleva-md.zip` por receio de divergência entre documentação e produto. Quer que texto, imagens, regras e explicação na banca façam sentido juntos. Priorize resultado verificável; não invente implementação, validação pedagógica, clientes, testes com estudantes ou conformidade.

## Estado real de partida

- Sua auditoria está em `37-auditoria-final-fluxos.md`; **nenhum dos achados foi corrigido ainda**.
- Codex concluiu a publicação autorizada: `main` integrada, backup PostgreSQL, migrations até `a27c4e91b5d0`, identidade/API/web implantados no Railway. Leia **36-publicacao-e-testes-online.md** e os recibos `deploy-2026-12-08-*.json` antes de afirmar o que está online. Autodeploy dos quatro serviços continua desligado. Não reative.
- Codex repetiu 134 testes backend, 68 frontend, 8 identidade, tipos e lint; provas reais PostgreSQL/limites com três processos, fluxos remotos de importação/senha/revogação, cinco mecânicas/retomada/PDF e duas análises Groq diferentes + autoria live em rascunho passaram. Não confunda provas sintéticas com qualidade pedagógica.
- UI online: entrada Estudante/Escola, login por senha e navegação de gestor e estudante percorridos; sessão estudantil recuperada após reload. Cartões privados para Alice/Heloísa em `identity/ACESSOS-RAILWAY-ESTUDANTES.local.md`; adultos em `identity/ACESSOS-RAILWAY.local.md`. Não imprima credenciais nem inclua esses arquivos no Git.
- Últimas mudanças **não foram apenas visuais**: duas migrations adicionaram login/referência institucional/contatos, origem dos grants e limites de tentativa. Relações institucionais e revogação mudaram. Explique honestamente se exigem ajuste do DER/classes/regras; não reproduza a suposição do usuário como fato.
- O usuário pediu **não gerar APK agora; somente no final**. Build anterior 1.0.3 existe, mas novos ajustes mobile exigirão versão final posterior. Não peça build nem instale novos serviços.

## 1. Leia a base atualizada inteira

O ZIP foi extraído com verificação de caminhos para `TCC-Eleva-md/`, preservando os arquivos originais. Leia **`TCC-Eleva-md/LEIA-ME-AGENTES.md`** e **`TCC-Eleva-md/TCC-Eleva.md` integralmente**, por trechos sem truncamento. Esse pacote possui 49 figuras, 10 RF, 8 RNF, **RC01–RC08 e UC001–UC020**; não continue tratando todos os casos como se só existissem os 14 do TCC 1.

Abra as imagens, especialmente casos de uso, classes, DER, sequências e arquitetura (21–26) e todas as telas 27–49. Consulte os gráficos/figuras anteriores onde interferirem em afirmações de resultados. Registre com precisão o que foi lido/aberto e o que não foi possível inspecionar. Compare também com a base histórica `alfabeta/Eleva-para-Codex/Eleva-TCC.md` e as FRDs quando necessário, distinguindo escopo original, complementos e decisões posteriores.

O guia do pacote indica as fontes: restrições Quadro 5; RF/RNF/RC Quadros 6–8; UC Quadros 9–28; modelos seção 7; desenvolvimento 8.1–8.3; telas 9.2; estados Quadros 34–35; testes Quadro 36; trabalhos futuros seção 11. As contagens históricas de 67/25 testes não representam a rodada atual 134/68/8.

## 2. Entregue comparação concreta

Crie **`39-alinhamento-tcc-app.md`** com:

- Matriz RF001–010, RNF001–008, RC01–08 e UC001–020 → seção/página/prioridade exata → código/rota/tela → implementado/parcial/ausente → prova local/online → correção documental ou técnica necessária. Não transforme RNF testado em uma amostra em conformidade integral.
- Comparação dos diagramas 21–26 com o modelo real; liste entidades, vínculos, cardinalidades e políticas alterados, explicando quais detalhes podem ficar em recorte conceitual e quais tornariam o desenho enganoso. Preserve N:M e distinção conteúdo/publicação/atribuição/tentativa.
- Figura 27–49 → tela atual → manter/substituir/ajustar legenda. Identifique login, novas abas/perfis, importações e diferenças visuais. Não gere prints com senhas/dados reais.
- Afirmações dos Quadros 34–36 verificadas contra o código/provas atuais; atenção a IA pelo backend, PDF, autenticação, persistência, Libras/áudio e testes.
- Extensões naturais versus contradições com o Quadro 5 versus escopo comercial futuro. Cadastro público/e-mail geral indisponíveis não devem ser vendidos como teste bem-sucedido; importação de professores **associa contas existentes**, não provisiona automaticamente identidades novas.
- Separação do que exige corrigir o app antes da banca, do que precisa só corrigir texto/figura e do que pode ser explicado como evolução técnica com justificativa. Não propor reconstrução ampla na véspera nem retirar silenciosamente requisito obrigatório.
- Lista curta e priorizada de pendências externas reais: revisão pedagógica D03, termos/dados reais D15, Libras revisada, domínio/e-mail, validação Android/iOS. Não alegue que a banca não perceberá pendências.

Depois produza **`40-ajustes-documentais-e-roteiro-banca.md`** com instruções pontuais para o colega atualizar o TCC: trechos/seções, texto substituto tecnicamente verdadeiro, diagramas/figuras e números a atualizar; um prompt completo pronto para usar no Claude com esses arquivos. Inclua roteiro de apresentação que demonstre o que funciona e explique limites sem falsificar resultados. Não reescreva o TCC original ou final silenciosamente.

## 3. Corrija os achados técnicos da sua auditoria

Depois de compreender os compromissos do TCC, implemente e teste **A1 e A2**, além de B1/B2/B3/B4 quando independentes e viáveis. Os erros já foram reproduzidos no 37: não basta escrever outra recomendação.

- A1: cabeçalhos de listas devem rolar com a lista em telas pequenas/fonte máxima; preservar foco da busca (`ListHeaderComponent` como elemento estável), filtros e paginação.
- A2: preservar origem real de atividades próprias versus biblioteca ao editar trilha. Não inferir só por existir `items`, nem converter atividades compartilhadas em cópias. Use dado de origem persistido/contrato confiável, com compatibilidade das trilhas existentes. Se uma alteração de modelo for indispensável, documente/teste migration e impacto; **não aplique no remoto nesta sessão**.
- B1: seleção identificável sem depender só de cor.
- B2: seta após conclusão volta sem diálogo de salvamento pendente.
- B3/B4: reflow, título/filtros, mensagens 4xx sem instrução enganosa de retry, plurais e cortes de texto. Não desative fonte ampliada para resolver.

Preserve alterações preexistentes e o arquivo do TCC. Mantenha padrões atuais e limites por feature. Não mude regras pedagógicas, stack ou arquitetura para parecer alinhado; qualquer divergência substancial deve ser explicada e submetida como decisão documentada.

## 4. Validação e entrega

Use testes pertinentes e navegação renderizada para cada correção, comparando as mesmas larguras/temas/fontes. Rode tipos/lint e suítes necessárias após alterações. Registre capturas após a correção sem sobrescrever as evidências anteriores. Atualize o 37 com resolução/evidência, mantendo achados históricos, e o checkpoint 31 com estado real.

Pode fazer commits temáticos do seu trabalho na `main` e push conforme autorização vigente **se o controle da ferramenta permitir**. Não contorne rejeições nem inclua segredos, os ZIPs do usuário, credenciais ou imagens sem conferência. Não use force push/reset destrutivo. O pacote `TCC-Eleva-md/` é material fornecido pelo usuário e ainda não revisado para publicação: preserve-o; antes de incluí-lo no Git, confira pertinência e ausência de segredos. Arquivos de imagens/ZIPs preexistentes do usuário não são descartáveis.

**Não faça deploy, migration remota ou build APK nesta execução delegada.** Codex já publicou a base; suas novas correções ficarão aguardando publicação explícita. Marque claramente local versus online e qual commit está implantado. Não dependa de extensão de navegador conectada para poder continuar análise/correção local.

Ao terminar, deixe relatório curto com o que corrigiu, testes executados, itens a publicar e conclusão sobre aderência ao TCC. Deixe progresso visível no terminal. Codex ficará sem executar código em paralelo para economizar os tokens do usuário.
