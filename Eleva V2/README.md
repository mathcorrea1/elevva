# Eleva V2 — documentação e implementação

**Entrega vigente — 1.0.8 (9):** [aplicativo online](https://web-production-56933b0d.up.railway.app/) · [APK completo](https://expo.dev/artifacts/eas/Ys1S2ueECbYtvVCXC2DVBPeCxpDgxOuON9ezvAaPN9g.apk) · [fechamento e limites](64-entrega-mobile-banca.md) · [roteiro Matheus/Alice](63-roteiro-mobile-matheus-alice.md). **341 testes automatizados aprovados e 44 verificações HTTP remotas**; APK gerado/inspecionado, aceite físico pendente. O link atende à apresentação controlada, sem declaração de prontidão irrestrita de produção. Autodeploy desligado. Registros anteriores abaixo são históricos.

**Revisão de UX 1.0.7 (8):** [coordenação 56](56-ux-percursos-apresentacao.md), [Claude 57](57-ux-docente-acompanhamento.md), [Antigravity 58](58-ux-gestor-estudante.md) e [galeria dos percursos](evidencias/ux-percursos-galeria.html). Base 1.0.6 já publicada e APK obtido pelo usuário: [publicação 54](54-publicacao-106.md). Os parágrafos antigos abaixo preservam checkpoints históricos. [Prompt de seis slides / 20 min](55-prompt-slides-20min.md).

**Integração concluída e web publicada:** [relatório 59](59-integracao-ux-percursos.md), 148 testes/53 suítes, tipos/lint/exports aprovados e conferência online do docente. APK 1.0.7 não solicitado; o instalado 1.0.6 não muda com a publicação web.

**Estabilização pós-teste do APK 1.0.5:** [coordenação 50](50-estabilizacao-pos-apk-20261214.md), [engenharia Claude 51](51-engenharia-estabilizacao.md), [UX/acessibilidade Antigravity 52](52-ux-acessibilidade-estabilizacao.md), [integração e evidências Codex 53](53-validacao-estabilizacao-20261214.md). Candidato 1.0.6 local; publicação desta rodada depende de nova autorização. Registros anteriores continuam históricos.

**Estado atual — 14/12/2026:** [fechamento integrado](49-fechamento-integrado-20261214.md), [auditoria Claude](46-auditoria-claude-20261214.md) e [entrega frontend](48-entrega-claude-20261214.md). Web/API publicadas na Railway após autorização; APK **1.0.5 (6) concluído e inspecionado**, [recibo](evidencias/apk-expo-2026-12-14.json) e [download](https://expo.dev/artifacts/eas/vdvAsvpWkv73CUuRArqaxqdHNopDlqIR_fVIJv6tSDA.apk). **241 testes aprovados** e percurso real na nuvem. Novo aceite no Xiaomi ainda necessário; teste anterior do usuário foi na 1.0.4. Entrada Estudante/Escola por senha, gestão com autorização institucional, seis aulas por autor e dados sintéticos coerentes. [Guia atualizado](../DESENVOLVIMENTO.md).

Os estados datados abaixo são históricos; não substituem o fechamento acima.

**Estado vigente — 07/12/2026:** [prontidão para apresentação](30-prontidao-apresentacao.md), [recibo](evidencias/prontidao-2026-12-07.json). Abas Estudante/Professor, gestão pela entrada docente, 174 testes e nova prova Groq live. Matriz dos 10 RF, 8 RNF e 14 UC; pendências explícitas de e-mail/pedagogia/Libras/aceite nativo. APK 1.0.1 gerado e inspecionado: [baixar](https://expo.dev/artifacts/eas/AVHOsCB6II068wkNlQRTHpS8zHkZfDFhhFdopupzTqI.apk); instalação/aceite no aparelho ainda pendentes. Atualiza os estados históricos abaixo.

**Revisão local de jornadas:** [consolidação do produto](29-consolidacao-produto.md), com roteiro, imagens, seed, verificações e limites. Acrescenta acesso restrito do estudante, gestão própria e visita pública; preserva requisitos e prioridades. Novo deploy/APK e aceites externos ainda pendentes. Este registro supera os estados históricos abaixo onde houver divergência.

**APK interno — 29/11/2026:** [resultado, instalação e limites](28-apk-expo.md), [recibo técnico](evidencias/apk-expo-2026-11-29.json). Primeira build EAS concluída, APK baixado e inspecionado; assinatura v2, pacote e URLs conferidos. Ainda sem aceite em aparelho, Libras nativa ou liberação pedagógica/infantil. Complementa o registro27 abaixo e supera sua indicação de APK não gerado.

**Estado vigente — 29/11/2026:** [retomada e fechamento](27-retomada-e-fechamento.md). Serviços Railway online, confirmação/recuperação reais, autoria Groq v2 validada no servidor hospedado, tradução VLibras web real e novo registro fictício persistido pela interface. APK/carga remota completa e revisões humanas ainda pendentes. Esta atualização prevalece sobre os estados históricos abaixo.

**Atualização vigente — 24/11/2026:** [Railway, provas reais Groq/Neon e configuração](26-railway-integracoes-reais.md). Railway substitui a direção Oracle conforme pedido atual. Duas análises e duas autorias reais verificadas tecnicamente; PostgreSQL/Better Auth testados em schemas descartáveis. Deploy, e-mail, APK e revisões pedagógica/infantil/Libras continuam pendentes. As indicações históricas de IA live não testada abaixo foram superadas por esses recibos.

**Adendo mais recente — atalhos de IA e Libras:** [registro25](25-atalhos-flutuantes.md), [capturas](evidencias/atalhos-galeria.html) e [recibo](evidencias/atalhos-verificacao.json). Atalhos fixos na área autenticada, IA fora do executor infantil; prova técnica positiva de um trecho curto no VLibras web, sem aprovação linguística/nativa. Frontend atual:33 testes/19 suítes. Cortes anteriores preservam seus resultados históricos.

**Corte vigente da implementação — 19/11/2026:** [experiência integrada, rascunhos, perfis e relatório coletivo corrigido](24-implementacao-ux-integrada.md) · [galeria da aplicação atual](evidencias/ux-final-galeria.html) · [recibo de verificações](evidencias/ux-final-verificacao.json). Este corte supera descrições anteriores de navegação, início centrado em IA e schema legado de quatro níveis. Mantém fontes/prioridades originais e dependências externas explícitas. O TCC que o colega está revisando ainda precisa ser recebido e conferido.

**Passagem para atualizar o TCC — 19/11/2026:** [o que revisar em cada capítulo, escopo previsto e situação real](18-atualizacao-tcc.md) · [prompt pronto para encaminhar](19-prompt-atualizacao-tcc.md) · [diagnóstico atual](ELEVVA-DIAGNOSTICO.md) · [Libras: decisão, cobertura e limites](ELEVVA-ACESSIBILIDADE-LIBRAS.md). Adendos atuais prevalecem sobre descrições históricas da implementação, preservando prioridades acadêmicas. IA live, rubrica/revisão, Libras concluída e APK continuam pendentes. [Verificações atuais](evidencias/evolucao-v5-verificacao.json).

**Orientações do professor incorporadas:** retirar prototipagem, renomear Desenvolvimento, incluir Resultado e discussão e Conclusão; Trabalhos Futuros opcional. [O que conferir depois do Claude e complemento para a conversa já aberta](20-checklist-finalizacao-tcc.md). Alinhar verbos não transforma pendência em funcionalidade concluída; correções da banca1 exigem lista/ata efetivamente fornecida.

**Prompt3 — escopo até meados de dezembro:** [decisões fechadas, compromissos técnicos, dependências externas e instruções de consolidação para o Claude](21-prompt-3-fechamento-escopo.md). Complementa os dois prompts anteriores; não comprova execução futura. Referência de trabalho15/12/2026, sem data de banca presumida.

**Prompt4 — consolidar o documento integral:** [instrução final para o Claude produzir redação completa e providências separadas](22-prompt-4-finalizacao-documento.md). Mantém as decisões de escopo e os resultados comprovados; não converte teste/revisão ainda não realizados em conclusão. [Ações concretas de desenvolvimento e da equipe](23-providencias-execucao-final.md).

[Pacote para encaminhar ao colega](evidencias/entrega-tcc-2026-11-19.zip): prompt, mapa de alterações, diagnóstico, limites de Libras, recibo e TCC original com figuras. Sem app, bancos, acessos ou segredos; ZIP gerado localmente e ignorado pelo git, documentação-fonte preservada nesta pasta.

**Entrega atual de aulas:** [construtor, cinco mecânicas, compartilhamento, estudantes e verificações](17-construtor-aulas-e-compartilhamento.md). [Galeria atual da interface real](evidencias/aulas-v4-galeria.html). O fluxo anterior de catálogo/mapa/relatórios está no [registro 16](16-trilhas-aulas-investigacao.md). Esses adendos descrevem a implementação incremental; não encerram D03/D15 ou comprovam APK/IA live.

**Revisão de jornadas de 29/10:** [implementação, provas e limites atuais](15-revisao-ux-jornadas.md), [capturas dos dois painéis/trilha/relatórios/perfil](evidencias/ux-jornadas-galeria.html). Esta revisão substitui a navegação antiga dos documentos 06/13; mantém prioridades acadêmicas e pendências pedagógicas/contratuais.

**Estado em29/10/2026:** [carga completa de revisão e pendências](14-revisao-com-seeds.md). Para rodar, execute `iniciar-eleva.ps1` na raiz e abra http://localhost:8081. Os [acessos atuais](../identity/ACESSOS-TESTE.local.md) usam contas sintéticas novas; contas anteriores foram preservadas.

**Implementação iniciada na raiz existente `alfabeta/`.** Consulte o [checkpoint do código](11-implementacao-e-checkpoint.md), a [rastreabilidade atual](12-rastreabilidade-implementacao.md) e o [guia para abrir/testar](../DESENVOLVIMENTO.md). A direção de identidade agora é Better Auth por pedido posterior do usuário; Clerk da revisão0.2 foi superado. Documentos de especificação abaixo não são declaração de implementação integral.

**Revisão visual mobile:** [mudanças e limites](13-revisao-ux-mobile.md), [capturas da aplicação](evidencias/premium-galeria.html) e [dois acessos locais](../identity/ACESSOS-TESTE.local.md). O arquivo de acessos contém apenas contas sintéticas locais e é ignorado pelo git.

Referência: **22/10/2026**, America/Sao_Paulo. Revisão documental **0.2**. **Especificação elaborada; decisões pedagógicas, contratuais e operacionais ainda abertas. Não é uma declaração de implementação ou conformidade.**

**Mudança de direção confirmada:** API pronta, sem treinar modelo e sem servidor no computador da empresa. Proposta atual: VM Oracle elegível para FastAPI, Neon para dados e Groq Free `openai/gpt-oss-120b` para prova adulta com perfis fictícios. Liberação infantil/qualidade/contas ainda pendentes. Leia [revisão0.2](10-revisao-api-e-acompanhamento.md), [decisão de IA](07-ia.md) e [rascunho de instruções Markdown](ia/instrucoes-analise.md). A proposta anterior Qwen/Ollama foi substituída e preservada no ZIP histórico.

Recomendação: reconstruir gradualmente **telas, tema e navegação**, aproveitando React Native/Expo/TypeScript, componentes úteis, fachadas de serviços e conceitos de domínio. Corrigir regras e contratos antes de reutilizá-los. Não há justificativa comprovada para reescrever tudo.

## Ordem de leitura

1. [Visão e escopo](01-visao-escopo.md).
2. [Auditoria e comparação de caminhos](02-auditoria.md).
3. [Rastreabilidade: 10 RF, 8 RNF, 14 UC e capacidades adicionais](03-rastreabilidade.md).
4. [Decisões, conflitos e pendências](04-decisoes.md).
5. [Arquitetura e organização por features](05-arquitetura.md).
6. [UX, catálogo, estados, temas e acessibilidade](06-ux-acessibilidade.md).
7. [IA: decisão, contratos e validação](07-ia.md).
8. [Dados, API, segurança e ambiente](08-dados-api-ambiente.md).
9. [Plano, testes e roteiro da banca](09-plano-testes-banca.md).
10. [FRDs e regras comuns](frds/00-regras-comuns.md); [wireframes navegáveis locais](wireframes/index.html) e [versão textual](wireframes/catalogo.md).
11. [Revisão: API pronta e acompanhamento por evidências](10-revisao-api-e-acompanhamento.md).

## FRDs

| Documento | Responsabilidade |
|---|---|
| [F01](frds/F01-contas.md) | Cadastro, login, recuperação, sessão, saída e perfil |
| [F02](frds/F02-criancas-vinculos.md) | Crianças, necessidades, convite, concessão e revogação de acesso |
| [F03](frds/F03-avaliacao.md) | Avaliação inicial e reavaliação, evidências e nível |
| [F04](frds/F04-atividades-observacoes.md) | Atividade no app e registro pelo adulto |
| [F05](frds/F05-trilhas.md) | Trilhas, tarefas, conclusão e desbloqueio |
| [F06](frds/F06-analise-ia.md) | Análise, recomendações e revisão humana |
| [F07](frds/F07-conteudo-docente.md) | Orientações gerais, individuais e autoria docente |
| [F08](frds/F08-relatorios.md) | Histórico, progresso, relatórios individuais/bimestrais/coletivos |
| [F09](frds/F09-contexto-docente.md) | Escola, turma e acompanhamento docente |
| [F10](frds/F10-preferencias-acessibilidade.md) | Preferências, temas, leitura e Libras |
| [F11](frds/F11-feedback.md) | Feedback e participação futura, desejáveis |

## Registro histórico da análise inicial — não representa a execução atual

Leitura integral do texto das 63 páginas via `Eleva-TCC.md`; abertura das figuras 21–29 individualmente e das demais em pranchas de contexto; conferência visual do PDF original nas tabelas das páginas físicas 28 e 38. As outras páginas de tabelas renderizadas ficam como evidência de apoio, sem alegação de revisão visual integral do PDF. As referências neste pacote usam **página física**, seguidas da impressa quando útil (da física 13 em diante: impressa = física − 6).

`ModeloEntregaFinal (1)(2).pdf` **não foi encontrado com esse nome**. A cópia `alfabeta/Eleva-para-Codex/Eleva-TCC-original.pdf` está acessível e tem 63 páginas; não foi possível comparar os hashes com o arquivo de nome original ausente. Não foi localizado `AGENTS.md` no workspace ou nos diretórios ancestrais pesquisados.

Inspeção estática do código atual; TypeScript e lint aprovados. Jest: uma suíte aprovada e duas falhas antes da execução dos testes de Button. Abertura do **dist preexistente**, datado de 04/05/2026: travou no splash por SecureStore; não equivale a executar o código atual. Não foram feitos build nativo, teste com crianças, avaliação assistiva completa, chamada de IA, conexão a banco ou verificação de uma conta de nuvem.

O aplicativo e as sete alterações prévias foram preservados. Não houve instalação de serviços/modelos, refatoração, commit, publicação ou provisionamento. [Evidências](evidencias/LEITURA-E-VERIFICACOES.md), [contraste dos tokens](evidencias/contraste-tokens.md) e [manifesto de hashes](evidencias/manifesto-leitura.json) permitem conferir a origem desta análise.

O usuário confirmou demonstração em APK Android e web neste computador, em aproximadamente um mês, sem data fechada. Não existe VM nem revisão pedagógica/Libras disponível no momento. O plano registra essas dependências e não exige contratar nuvem para começar.

## Convenção de evidência e conclusão

**PDF** = requisito original; **CÓD** = comportamento observado no código; **USU** = pedido atual; **PROP** = solução recomendada, ainda não aprovada pelo usuário; **PEND** = decisão/validação necessária. Uma FRD descrita não torna um requisito implementado. Status funcionais constam na matriz e só deverão mudar com evidência de implementação e teste integrado.
