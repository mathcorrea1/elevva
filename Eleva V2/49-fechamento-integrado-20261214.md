# Fechamento integrado para o Xiaomi e apresentação — 14/12/2026

> **Rodada reaberta após teste físico do usuário:** o APK 1.0.5 apresentou falhas de relatórios, carregamento, Safe Area e organização dos fluxos. Este registro descreve a entrega anterior, não um aceite final. Correções e coordenação da nova rodada em [50](50-estabilizacao-pos-apk-20261214.md).

**Web/API publicadas após autorização expressa; APK gerado e inspecionado, sem novo aceite físico.** Pedido integral do responsável: auditoria, simplificação e finalização; apresentação em 16/12. A stack permanece React Native/Expo/TypeScript, FastAPI, Better Auth, Neon e Groq. “Flutter release” no pedido foi interpretado como APK release do projeto existente, sem mudança de framework.

## Trabalho efetivamente realizado

Claude Code foi executado no terminal visível, em sessão própria, sobre a mesma branch `feat/fechamento-tcc-20261214`. Cuidou do frontend e registrou parecer em [46](46-auditoria-claude-20261214.md); Codex implementou backend, seed e integração e respondeu em [47](47-contratos-fechamento-20261214.md). Os contrapontos tiveram efeitos reais: seletor de foto Android já existente reaproveitado, vínculos UC011 mantidos, erro de mensagem vazia corrigido e papel de diálogo web explicitado. O relatório frontend final é o [48](48-entrega-claude-20261214.md), quando concluído. Não houve simulação de delegação nem uso de modelo diferente apresentado como Claude.

### Produto e contratos

| Área | Alteração | Preservação / evidência |
|---|---|---|
| Entrada | Formulário compacto, Estudante/Escola inline, usuário/senha sem fallback de código | `EntryScreen` e testes; recuperação e perfil responsável preservados |
| Institucional | Solicitação abre diretamente o formulário existente | `DemoTour` removido depois de retirar sua rota/consumidor; boas-vindas continuam nas Configurações, sem obrigar tour antes do login |
| Navegação | Destinos abrem a aba proprietária, evitando outra cópia sob Início | `app/go.ts`; Codex percorreu Início → Estudantes com aba correta |
| Gestor | Instituição selecionada, seções, quatro contagens e acesso aos relatórios | Mesmo endpoint `/institutional/overview`, com grants e eventos; nenhuma nova fórmula |
| Professor | Biblioteca por disponibilidade, rascunho e arquivo; restauração | Novos filtros/comandos com versão e Idempotency-Key; compartilhamento permanece por snapshot |
| Estudante | Aulas/trilhas e continuidade primeiro; leitura em ícone com rótulo | Cinco mecânicas existentes, tentativas, rascunhos e alternativas de toque/teclado preservadas |
| Perfil | Nome, foto adulta, configurações, identificador, troca de espaço e saída consistentes | Thumbnail JPEG sanitizada de até 256×256, entrada até 2 MB, EXIF/original descartados; `/me` autenticado |
| Estados e acesso | Loading visual, contraste/fonte/temas preservados, diálogos nomeados | Falha de rede da biblioteca não vira estado vazio; modal isola foco; aceite nativo separado |
| Android | Recursos nativos de launcher/splash sincronizados com o Lumi | Plugins Expo instalados, cinco densidades, sem prebuild completo; candidato 1.0.5 (6) |

O arquivo não apaga aulas nem resultados. Atribuições e compartilhamentos aceitos conservam sua revisão. Novas atribuições de aula arquivada são recusadas; restauração conserva a regra anterior de voltar conteúdo publicado a rascunho. Um bug na rota genérica antiga foi corrigido: avançar versão de uma aula agora captura a revisão correspondente, sem deixar a aula inacessível.

### Dados de apresentação

`scripts.seed_final_library` usa somente estudantes dos recibos sintéticos conhecidos e as concessões ativas. Prepara seis aulas completas por autor, sem replicar conteúdo para cada estudante:

1. As letras ao nosso redor — escolha única e múltipla.
2. Uma palavra de cada vez — ordenação de sílabas.
3. Palavras que se encontram — associação e escolha.
4. Descobertas na escrita — texto e escolha.
5. Um passeio pelo jardim — escolha e múltipla seleção.
6. Novas combinações — ordenação e escolha.

Cada aula tem ilustração integrada, introdução, duas atividades e conclusão. Os históricos usam respostas, interações e tentativas persistidas, com situações de início, apoio, continuidade e conclusão. Não são novos critérios pedagógicos nem perfis que rotulam estudantes: são cenários técnicos sintéticos para demonstrar relatórios calculados dos registros. Não se inventa percentual de alfabetização ou nível confirmado. Reexecução preserva edições, tentativas humanas e revogações. Nomes naturais removem apenas sufixos antigos nos fixtures identificados; não percorrem dados de outras pessoas indiscriminadamente.

Aplicado primeiro no SQLite local e, depois da autorização expressa, no Neon demonstrativo identificado por host/database/schema: **18 novas aulas e 128 tentativas sintéticas**, sem duplicação por retry. Os 22 estudantes elegíveis continuam restritos aos recibos/concessões existentes. A conta pessoal de Matheus, seus registros anteriores e a aula “Pequenas descobertas” não foram redefinidos. A conta estava no contexto binário de responsável; para preparar sua autoria docente solicitada, o contexto foi colocado em professor, conservando nome, senha, vínculos e entrada padrão de gestor. Isso é selecionável pela própria conta na interface, sem novo acesso global. Credenciais ficam em `identity/*.local.md`, fora do Git/APK/prints.

O CLI também oferece `--archive-old-examples`: somente exemplos sintéticos originais v1, sem edições, conhecidos nos recibos. Preserva snapshots, atribuições e relatórios e não confunde arquivo com exclusão. Exemplos alterados pelo operador ficam intocados; o histórico pode conservar seus rótulos técnicos antigos. Isso evita "limpar" evidências reescrevendo o passado.

### IA e BNCC

O código já lia os Markdown da [base pedagógica](../backend/ia/pedagogia/README.md); o guia foi atualizado para explicar o percurso efetivo. Recorte de vinte habilidades/objetivos, com fontes e páginas; seleção de até cinco na criação e até três na análise, conforme contexto. A BNCC não é uma rubrica de nível. O servidor valida o schema, códigos, mecânicas, referências e estados; geração, revisão e confirmação permanecem separadas.

**Duas chamadas reais nesta rodada:** criação Groq `openai/gpt-oss-120b`, ambas `completed/live`, salvas sem publicar. A primeira gerou duas questões de palavras com EF01LP05/EF01LP09; a checagem apontou ambiguidade nos dois gabaritos, visível para revisão na interface. [Recibo com o achado](evidencias/fechamento-20261214-ia-criacao-live.json). A segunda usou o objetivo de reconhecer a letra A entre A/B/C, com EF01LP04: duas atividades e segunda leitura concluída sem dúvidas detectadas. [Segundo recibo](evidencias/fechamento-20261214-ia-criacao-letras-live.json). Entradas inteiramente sintéticas, operadas por adulto. Isso comprova integração/contratos, não qualidade pedagógica pelo simples sucesso da API. A avaliação global do aplicativo foi informada pelo responsável; não foi convertida em parecer específico fabricado para cada proposta nova.

## Relação com o TCC

Os IDs/prioridades originais permanecem nos [quadros originais](03-rastreabilidade.md), [adendo de implementação](12-rastreabilidade-implementacao.md) e [conferência do documento atualizado](39-alinhamento-tcc-app.md). A simplificação visual não retirou avaliação, observação acompanhada, trilhas, orientações, autoria, compartilhamento, turmas, relatórios ou feedback.

| Requisito afetado nesta revisão | Resultado e limite |
|---|---|
| RF001/RF002, F01 | Login real mantido; senha do aluno estabilizada. Cadastro/e-mail geral continua sujeito ao remetente verificado, sem anunciar entrega para qualquer endereço com o remetente de teste. |
| RF003/RF004, F02/F04 | Cadastro e vínculos não foram substituídos por matrícula/profissão; executor e observação continuam registros distintos. |
| RF005/RF006, F03/F06 | Coleta, contexto, sugestão e revisão preservados. Nenhuma rubrica ou corte de classificação criado pela repaginação. |
| RF007, F08 | Relatórios dos eventos preservados; gestor mostra contagens autorizadas. |
| RF008 **Desejável**, F01 | Foto adulta deixou de ser temporária: contrato, persistência, sanitização e testes. Mantida prioridade original desejável. |
| RF009/RF010, F07/F11 | Orientações e acompanhamento opcional preservados; não viraram cobrança/fórum/push. |
| RNF001/006/008, F10 | Simplificação, fontes, temas, foco, modal e ícone; testes no navegador e exportações não equivalem a conformidade WCAG ou aceite Android/iOS. |
| RNF002/003/005/007 | Isolamento, autoria, snapshot e idempotência mantidos e testados. Nova migration é apenas thumbnail opcional em `adults`; relacionamentos N:M e DER principal não foram reconstruídos. |

## Repositório e segurança

Não se apagaram os anexos do TCC, prints anteriores, testes ou histórico. Código legado sem importação pela composição atual foi identificado como candidato a limpeza posterior, sem remoção arriscada na véspera. `App.tsx` importa `ElevaRoot`; a apresentação antiga continua fora da composição integrada. Arquivos temporários, bancos, credenciais e APKs seguem ignorados. `.easignore` permite apenas o projeto mobile e exclui backend, envs e arquivos privados. A varredura de 1.062 arquivos então rastreados não encontrou os 21 valores privados conhecidos; é um teste limitado, não uma auditoria universal de segurança.

`README.md` e o início de `DESENVOLVIMENTO.md` agora distinguem estado atual de registros históricos. A flag YouTube no Docker/EAS/exemplos passou a usar o nome realmente consumido pelo componente: `EXPO_PUBLIC_YOUTUBE_EMBEDS_ENABLED`. Permanece desabilitada por padrão, com alternativa textual.

## Publicação e aceite

Depois de apresentar o commit `17f925b`, as capturas e os testes, o responsável **autorizou migration, seed protegido e publicação de API/web**. Backup dos dois schemas realizado; migration `a27c4e91b5d0` → `b3c8d2e6a914` aplicada, sem mudança nas contagens existentes. API foi atualizada antes da web. As quatro configurações de autodeploy foram conferidas desligadas antes do push; permanecem assim. Sem contratação, plano pago, novo serviço ou reset.

Web `ad6dd4ea-d9cd-4fd6-994c-c1148b0877e2`: **SUCCESS**, fonte `17f925b`. API final `588ae895-de93-4b16-8ee5-64308fb6924f`: **SUCCESS**, fonte `bf02622`, com os mesmos contratos do APK. Inclui a autorização do gestor após contexto familiar e a projeção dos rótulos antigos; não exigiu nova build mobile. Identidade e Libras conservam os deploys existentes, pois não tiveram código alterado. [Recibo final da publicação e saúde](evidencias/fechamento-20261214-publicacao-final.json): os quatro serviços responderam 200. A API inicial desta rodada foi `5495c6f7-b153-43f2-b6ed-aa8b539d5067`; os registros anteriores foram preservados.

Na prova online apareceu um **exemplo técnico antigo** arquivado com versão 2, mas sem snapshot dessa versão, resíduo do bug corrigido nas rotas novas. Foi recuperado via restauração (nova versão 3) e novamente arquivado (versão 4). A versão antiga ausente não foi inventada; snapshot 1 e tentativas anteriores foram preservados. A listagem de arquivadas voltou a responder 200. Teste de regressão reproduz esse estado histórico e sua recuperação.

APK **1.0.5 (6)**, fonte mobile `17f925b`: build `c32c78f6-0f7a-4985-8809-799e06a5d2a4` **FINISHED** em 14/12. [Download direto](https://expo.dev/artifacts/eas/vdvAsvpWkv73CUuRArqaxqdHNopDlqIR_fVIJv6tSDA.apk), cópia `APK/Elevva-1.0.5-apresentacao.apk` (99.037.422 bytes), SHA-256 `b8576e6195e752cfb0130a2696577cca556cc25a33852f5a264e60ea47044f6d`. [Recibo da inspeção](evidencias/apk-expo-2026-12-14.json): pacote `com.elevva`, não depurável, assinatura v2/content digest conferidos, certificado igual ao APK anterior, ZIP íntegro, URLs HTTPS corretas e permissões bloqueadas ausentes. Os pixels do launcher extraído do APK correspondem ao Lumi gerado nos recursos nativos; os nomes foram abreviados pelo compilador Android. Nenhuma ocorrência dos 24 valores privados conhecidos nas entradas descompactadas. Inspeção estática própria, não `apksigner` nem execução no aparelho. O usuário precisa instalar e repetir o checklist abaixo antes de distribuir como versão aceita.

[Arquivo exato de upload verificado](evidencias/fechamento-20261214-eas-archive.json): 369 arquivos, sem env/backend/documentos privados ou ocorrência dos 22 valores privados conhecidos naquela etapa. Backup do Neon em 14/12: dois schemas, 252.018 bytes, SHA-256 `635f23ba43597cc9b892744205e73b3556e6d394404dfe8de081dc4cfdf363ae`, índice verificado. Não foi restaurado como teste; foi preservado antes da migration autorizada. A [saúde anterior](evidencias/fechamento-20261214-saude-online-anterior.json) é histórica; o percurso pós-publicação está abaixo.

## Verificações concluídas antes do pacote final

- Backend final: **153 testes aprovados**, inclusive sanitização/isolamento/retry da foto, arquivo/restauração das duas rotas, recuperação do estado legado, gestor após contexto familiar, preservação de versões compartilhadas e seed aditivo/históricos/escopo. Seed repetido não distribui automaticamente uma versão nova editada pelo operador. Um aviso de deprecação FastAPI/Starlette no adaptador de teste; sem atualização de stack para silenciá-lo.
- Cadeia Alembic completa e detecção de diferenças: aprovadas em novo SQLite local. Banco local de desenvolvimento atualizado para `b3c8d2e6a914`. Não é prova de aplicação PostgreSQL remota desta migration.
- Identidade: **8 testes aprovados**, incluindo sessão bearer nativa, isolamento de logout, senha estudantil e falhas do transporte de e-mail.
- Frontend final Claude, commit `69dc7be`: **80 testes / 35 suítes**, TypeScript, ESLint e export web aprovados. O nome digitado agora sobrevive à troca de foto; alertas da IA ficam resumidos por questão, com todos os detalhes expansíveis. O papel de diálogo não foi duplicado, conforme a revisão cruzada.
- Codex percorreu a navegação professor → aba Estudantes, arquivo/restauração na biblioteca pela API local real, gestor por escola e Configurações 320×640 escuro/alto contraste/texto máximo, sem overflow horizontal nesses casos. Dialog final estabilizado: nome, foco inicial, doze Tabs contidos, Escape e devolução ao botão de origem; não houve necessidade de aninhar outro `role=dialog`.
- Duas chamadas reais Groq e seus limites de qualidade estão registradas acima, separadamente dos testes com provedor controlado.

As capturas estão em [galeria navegável](evidencias/fechamento-20261214-galeria.html). Dezesseis selecionadas foram copiadas para `TCC Imagens/2026-12-14/` sem substituir os arquivos anteriores. Capturas preservadas de antes/depois têm finalidade de auditoria; o rótulo de cada imagem identifica seu contexto, não uma validação Android.

**Percurso real Railway/Neon após publicação:** [recibo](evidencias/fechamento-20261214-percurso-railway.json), nove verificações aprovadas: seis sessões adultas distintas; isolamento dos recursos da estudante; contagens do gestor; upload/persistência/isolamento/remoção de foto; arquivo/restauração/retry e compartilhamento fixo; login por senha, logout/reentrada e rascunho conservado; entrega idempotente com relatório vindo dos mesmos eventos; Groq real no servidor; invalidação após saída. A estudante de teste foi Heloísa, sem executar a atividade reservada da Alice. Novas sessões, não autenticação paralela simulada. A geração cloud foi `completed/live`, duas atividades, segunda leitura sem dúvidas detectadas, sem publicação automática. Isso não é teste físico Android nem revisão pedagógica automática.

Na navegação adicional online, o contexto de aluno ainda usava títulos técnicos presentes em snapshots antigos. Foi criada uma **projeção de apresentação** no backend: remove somente sufixos conhecidos de títulos `synthetic` e troca apenas textos exatos de metadados antigos por instruções naturais. Abrange catálogo, jornada, player, relatório e mapa da trilha. Não reescreve snapshots/enrollments, não altera resposta, normalização, regra de desbloqueio ou status de publicação. Conteúdo publicado e textos não reconhecidos ficam intactos. Testes conferem tanto a apresentação quanto a conservação da origem. Isso evita apagar evidências para fazer a interface parecer pronta.

Também foram executados login de professor e estudante pela interface **online**, com senha real das contas sintéticas, e falha de rede controlada só naquele navegador: biblioteca mostrou “Sem conexão…” e Tentar novamente, sem JSON bruto; após retirar a falha, recuperou os dados. A navegação estudantil efetiva conserva as abas **Aprender / Trilhas / Meu espaço**, com **Perfil** como cabeçalho da última. O 48 descrevia a troca do cabeçalho; não houve renomeação dessas três legendas no APK congelado.

**Limites externos que continuam explícitos:** novo aceite no Xiaomi/TalkBack/galeria/teclado e iOS separado; remetente de e-mail geral depende de domínio verificado; vídeos essenciais em Libras dependem dos arquivos e revisões que não foram fornecidos; apoio VLibras público depende de serviço/rede e não traduz universalmente dados privados. A liberação para estudantes reais/dados reais continua sujeita às condições D15. A avaliação global do aplicativo informada pelo responsável foi preservada como fato informado, sem inventar amostra ou aprovações específicas de conteúdo novo. Nenhum desses itens foi escondido por remover o rótulo visual dos fixtures.

### Checklist objetivo no Xiaomi

- Abrir pela primeira vez diretamente no login; boas-vindas continuam em Configurações. Alternar Estudante/Escola rapidamente sem campo de código aparecer.
- Ver Entrar e Solicitar uma apresentação em tamanho de fonte padrão; com teclado/fonte maior, rolar sem cortes.
- Entrar como Matheus na aba Escola; Perfil → Trocar de espaço → Professor. Criar/abrir aula, consultar BNCC e disponibilizar somente após revisar.
- Testar arquivo/restauração e compartilhamento com outro professor; conferir que não libera os dados do estudante.
- Abrir um estudante, aula, responder, sair/reabrir e continuar. Relatório deve mostrar os mesmos registros.
- Testar foto com cancelamento/arquivo grande; nome e foto devem continuar depois de reabrir.
- Alternar claro/escuro/sistema, alto contraste e fonte; Ouvir/Parar/Repetir; TalkBack; diálogos sobre a navbar e controles longe da barra de status.
- Desligar internet e tentar carregar/salvar: mensagem compreensível, sem sucesso inventado ou JSON bruto. IA indisponível não bloqueia o núcleo.
- Libras: verificar carregamento e cobertura efetiva; não afirmar tradução universal nativa ou existência de vídeos revisados ausentes.

### Sequência breve para a banca

Em aproximadamente sete minutos de app dentro dos vinte totais: login/institucional (30 s) → gestor/contagens e relatório (60 s) → trocar para professor e abrir biblioteca/criar aula (90 s) → IA e referência BNCC, usando proposta salva se a rede falhar (60 s) → compartilhamento por identificador (30 s) → aluno/retomada de uma atividade (90 s) → configuração de fonte/contraste e apoio de leitura/Libras com cobertura real (60 s). Preservar a senha fora da projeção. O [roteiro de vinte minutos](44-roteiro-apresentacao-20-minutos.md) continua base dos slides, com os rótulos novos acima.
