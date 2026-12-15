# Eleva

**Entrega vigente — 1.0.8 (9):** [aplicativo online](https://web-production-56933b0d.up.railway.app/) · [APK completo](https://expo.dev/artifacts/eas/Ys1S2ueECbYtvVCXC2DVBPeCxpDgxOuON9ezvAaPN9g.apk) · [fechamento e limites](Eleva%20V2/64-entrega-mobile-banca.md) · [roteiro Matheus/Alice](Eleva%20V2/63-roteiro-mobile-matheus-alice.md). **341 testes automatizados aprovados e 44 verificações HTTP remotas**; APK gerado/inspecionado, aceite físico pendente. O link atende à apresentação controlada, sem declaração de prontidão irrestrita de produção. Autodeploy desligado. Registros anteriores abaixo são históricos.

## Estado atual — 14/12/2026

**Web 1.0.7 publicada:** [revisão de UX dos perfis](Eleva%20V2/59-integracao-ux-percursos.md) · [galeria das telas](Eleva%20V2/evidencias/ux-percursos-galeria.html). **148 testes frontend em 53 suítes**, tipos/lint e exports web/Android JS aprovados. Fonte `7109f52`, Railway web `SUCCESS`, login docente e acompanhamento conferidos online. API/banco preservados. O APK baixado continua sendo 1.0.6; próximo build preparado como 1.0.7 (8), ainda não solicitado.

**Publicado: 1.0.6 (7), API/web/Libras no Railway e APK obtido pelo usuário.** Migration aditiva e 44 verificações remotas aprovadas, com deploy automático desligado. [Publicação](Eleva%20V2/54-publicacao-106.md) · [APK 1.0.6](https://expo.dev/artifacts/eas/_lyFGKksEbIJ2QLifu7KZ1YD28RN5ShDVM7Lx9darSk.apk). A rodada complementar de [UX dos perfis](Eleva%20V2/56-ux-percursos-apresentacao.md) responde aos problemas relatados após esse APK; suas novas telas não devem ser confundidas com o pacote 1.0.6. [Validação da base: 296 testes](Eleva%20V2/53-validacao-estabilizacao-20261214.md) · [Prompt dos slides](Eleva%20V2/55-prompt-slides-20min.md).

App mobile/web React Native/Expo/TypeScript, API FastAPI, identidade Better Auth, PostgreSQL Neon e IA Groq no backend. [Abrir online](https://web-production-56933b0d.up.railway.app/). O computador local serve apenas ao desenvolvimento.

- APK publicado anterior: **1.0.5 (6)**, em `APK/Elevva-1.0.5-apresentacao.apk`, fora do Git. [Download completo anterior](https://expo.dev/artifacts/eas/vdvAsvpWkv73CUuRArqaxqdHNopDlqIR_fVIJv6tSDA.apk). O usuário testou esta versão e relatou falhas; não é o candidato corrigido desta rodada.
- Revisão publicada na `main` e no Railway: login compacto somente por senha, navegação por aba, gestor, foto de perfil persistente, arquivo de aulas e ampliação dos dados sintéticos. Web/mobile têm fonte `17f925b`; API final `bf02622`, com os mesmos contratos. [Recibo do APK](Eleva%20V2/evidencias/apk-expo-2026-12-14.json).
- [Coordenação](Eleva%20V2/45-coordenacao-fechamento-20261214.md), [auditoria Claude](Eleva%20V2/46-auditoria-claude-20261214.md), [fechamento integrado](Eleva%20V2/49-fechamento-integrado-20261214.md). Publicação e migration autorizadas e concluídas; deploy automático mantido desligado. **241 testes aprovados**, além do percurso real Railway/Neon/Groq. [Capturas](Eleva%20V2/evidencias/fechamento-20261214-galeria.html).
- Nova entrada: estudante com usuário/senha; professor e gestor pela aba **Escola**; responsável preservado. A autorização é do servidor, por vínculo explícito. A conta pessoal de Matheus mantém gestão dos cenários autorizados, sem bypass universal.
- IA usa a [base pedagógica real](backend/ia/pedagogia/README.md), com recorte da BNCC, sem treinamento próprio nem rubrica automática. Chamada real de criação comprovada em 14/12; propostas não são publicadas automaticamente.

Para abrir localmente:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1 -Demo
```

Abra **http://localhost:8081**. Acessos locais em `identity/ACESSOS-PITCH.local.md`, privado. Para parar: `parar-eleva.ps1`. Instruções atualizadas no início de [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md).

O responsável informou avaliação pedagógica global realizada. Resultados técnicos, dados sintéticos e propostas novas conservam sua origem; não são pareceres específicos fabricados. Recursos novos precisam de novo teste físico no Xiaomi; navegador estreito não comprova Android/TalkBack e iOS exige validação separada.

## Histórico de entregas

Os registros datados abaixo descrevem cada versão naquela data; seus números, pendências e entradas antigas não substituem o estado atual acima.

**07/12/2026 — entrada atualizada:** Estudante por padrão e Professor em abas no topo; gestor usa Professor. [Levantamento de prontidão e conferência dos 10 RF/8 RNF/14 UC](Eleva%20V2/30-prontidao-apresentacao.md), com ressalvas e telas para seu roteiro. 174 testes aprovados. Web publicada; APK 1.0.1 gerado: [baixar Android](https://expo.dev/artifacts/eas/AVHOsCB6II068wkNlQRTHpS8zHkZfDFhhFdopupzTqI.apk) · [build Expo](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/1ac60ff2-c770-4b58-9969-663072dcc618). O APK1.0.0 abaixo é histórico.

**Publicado — 02/12/2026:** [abrir o Elevva](https://web-production-56933b0d.up.railway.app/) · [resultado, testes, imagens e pendências](Eleva%20V2/29-consolidacao-produto.md). Entrada institucional compartilhada por professor/gestor, acesso estudantil por código, seis contas fictícias reais e cenários persistidos no Neon. Acessos em `identity/ACESSOS-RAILWAY.local.md`, privado e ignorado pelo Git. Cadastro público por e-mail fechado até habilitar remetente próprio. Testes atuais: 106 backend, 52 frontend e 7 identidade; TypeScript/lint, migrations locais e exportações web/Android aprovados. **O APK abaixo é anterior a esta revisão.** Para revisar localmente: `powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1 -Demo`, acessos em `identity/ACESSOS-PITCH.local.md`.

**APK — 29/11/2026:** [baixar APK Android interno](https://expo.dev/artifacts/eas/JuSGJQAZPmW6StOUNNZNXbJvWNm6kG-0nMifhHAYVq8.apk), [build Expo](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/192e1f0d-0001-432e-9b90-fc2fce6a170d) e [resultado/roteiro de instalação](Eleva%20V2/28-apk-expo.md). Artefato release gerado com assinatura gerenciada, URLs Railway e inspeção técnica concluída. Instalação e aceite em aparelho ainda pendentes. A cópia local está em `APK/`, ignorada pelo Git.

**29/11/2026:** [estado e pendências de fechamento](Eleva%20V2/27-retomada-e-fechamento.md), complementado pelo APK acima. [Aplicativo online](https://web-production-56933b0d.up.railway.app), login/recuperação reais, Groq testado no Railway e VLibras web em origem isolada. Carga remota completa, aceite no celular e revisões humanas permanecem pendentes.

**24/11/2026:** [Railway, configuração privada e testes reais de Groq/Neon](Eleva%20V2/26-railway-integracoes-reais.md). Duas análises e duas criações de aulas por IA verificadas com dados sintéticos. Persistência/isolamento testados no PostgreSQL real em schemas descartáveis. Deploy Railway, entrega de e-mail e APK ainda aguardam configuração/validação. Este registro atualiza os estados históricos abaixo.

Aplicativo educacional de alfabetização e acompanhamento. React Native/Expo/TypeScript em `alfabeta/`, API FastAPI em `backend/` e identidade Better Auth em `identity/`.

## Executar no Windows

Com as dependências preparadas conforme [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md), execute na raiz:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1
```

Abra **http://localhost:8081**. O iniciador prepara somente os bancos SQLite conhecidos de desenvolvimento, com backup e seed reproduzível. Não provisiona nuvem nem altera banco remoto. Para parar, execute `./parar-eleva.ps1`.

Os acessos fictícios ficam em `identity/ACESSOS-TESTE.local.md`, gerado localmente e ignorado pelo git: A/B responsáveis, P/Q professores e G gestor escolar com concessões explícitas. Não há senhas ou chaves de acesso embutidas no aplicativo.

## Estado e revisão

Atalhos fixos de IA e Libras: [implementação e prova técnica web](Eleva%20V2/25-atalhos-flutuantes.md), [capturas atuais](Eleva%20V2/evidencias/atalhos-galeria.html). Na web, um trecho público curto teve resposta real e reprodução no VLibras; isso não encerra revisão linguística ou validação Android.

- [Mudanças implementadas e percursos testados](Eleva%20V2/24-implementacao-ux-integrada.md).
- [Galeria de telas reais](Eleva%20V2/evidencias/ux-final-galeria.html).
- [Verificações e limites](Eleva%20V2/evidencias/ux-final-verificacao.json).
- [Documentação, FRDs e rastreabilidade do TCC](Eleva%20V2/README.md).

Há persistência e identidade reais locais e remotas. A carga sintética e os fluxos de autoria, compartilhamento, execução por código, retomada, relatório e revogação foram conferidos também no Railway/Neon. IA usa chamadas reais Groq no backend, com instrumento artificial de teste e revisão humana separada. Permanecem pendentes envio de e-mail a outros destinatários e aceite físico do APK final, além dos limites pedagógicos/Libras/infantis detalhados no documento64. Não se declara conformidade integral ou validação com estudantes reais.
