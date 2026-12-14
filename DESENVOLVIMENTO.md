# Abrir e testar o Eleva

## Guia atual — 14/12/2026

Web/API finais publicadas; APK **1.0.5 (6)** concluído e inspecionado, cópia em `APK/Elevva-1.0.5-apresentacao.apk`. [Download](https://expo.dev/artifacts/eas/vdvAsvpWkv73CUuRArqaxqdHNopDlqIR_fVIJv6tSDA.apk), [recibo](Eleva%20V2/evidencias/apk-expo-2026-12-14.json) e [roteiro/checklist](Eleva%20V2/49-fechamento-integrado-20261214.md). Ainda requer novo teste físico no Xiaomi. Migração remota está em `b3c8d2e6a914`; seed remoto aditivo aplicado/repetido sem duplicação, após autorização. Auto deploy permanece desligado.

**Usar este bloco para o estado atual.** As entregas e instruções datadas abaixo são referências históricas; seus APKs, contagens e pendências não representam a revisão de fechamento.

Na raiz do projeto, iniciar ambiente de desenvolvimento e dados sintéticos:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1 -Demo
```

Abra **http://localhost:8081**. Identidade Better Auth 3001, API 8100 e Expo web 8081. Acessos privados: `identity/ACESSOS-PITCH.local.md`; logs/PIDs em `.eleva-local/`. `-SemSeed` pula a carga. Para parar: `parar-eleva.ps1`. Não encerrar processo de outro projeto para liberar porta. O script faz backup e migrations somente do SQLite local protegido; `backend/.env.neon` e os arquivos Railway separados evitam aplicar carga acidental no banco online.

Em máquina nova: criar `backend/.venv`, instalar `backend/requirements-lock.txt`, executar `npm ci` em `identity/` e em `alfabeta/`. Usar arquivos `.env.example` somente para configurações ainda inexistentes; preservar os arquivos privados atuais. Não atualizar toda a stack para resolver erro pontual. Um `KeyboardInterrupt` indica interrupção, não prova de instalação quebrada.

### Biblioteca de apresentação

Depois do seed local `-Demo`, a partir de `backend/`:

```powershell
.venv/Scripts/python.exe -m scripts.seed_final_library --local-development
.venv/Scripts/python.exe -m scripts.seed_final_library --local-development --apply --reference-date 2026-12-14
```

O primeiro comando apenas confere o alvo e o escopo. O segundo acrescenta seis aulas completas por professor P/Q, com ilustração, dois exercícios e conclusão, nas cinco mecânicas suportadas. Atividades e relatórios usam respostas/tentativas persistidas. Não cria nota global nem nível confirmado. Repetição preserva edições e revogações; cada execução gera recibo privado. Os 22 estudantes elegíveis vêm dos recibos sintéticos existentes, nunca de uma seleção indiscriminada do banco.

Opcional: `--archive-old-examples` arquiva somente exemplos sintéticos v1 inalterados, identificados nos recibos antigos. Não apaga snapshots ou atribuições nem arquiva conteúdo editado pelo professor. O relatório de execução registra quais IDs foram afetados; não presumir que arquivos históricos perderam seus rótulos originais.

Modo remoto é opt-in: `--remote-demo --expected-host <host> --expected-database <database>`; `--apply` grava. Exige ambiente `demo`, flag sintética, schema `eleva` e recibos privados. `--include-presentation-owner` usa o autor da aula pessoal já autorizada, sem alterar identidade/senha. **Backup e autorização antes de aplicar online.** Nunca colocar seed no startup/deploy.

### Verificar

- Backend: `.venv/Scripts/python.exe -m pytest -q` e `-m scripts.check_migrations`, dentro de `backend/`. A cadeia de migrations usa um SQLite novo e descartável, não o Neon do operador.
- Identidade: `npm test`, em `identity/`.
- Frontend: `npm run type-check`, `npm run lint`, `npm test -- --runInBand --watch=false`, `npm run build:web` e `npm run build:android:export`, em `alfabeta/`.
- Fluxos: isolamento A/B/P/Q, grants/revogação, retomada e conclusão, compartilhamento por versão, arquivo/restauração e relatórios pelos mesmos eventos. Foto é uma thumbnail sanitizada da própria conta, até 2 MB de entrada, sem guardar o original.
- Browser estreito não substitui Android/TalkBack; exportar JavaScript Android não gera APK. Verificar fonte do sistema, teclado, retorno, leitura PT-BR e Safe Area no aparelho.

### Serviços e release

Railway hospeda web/Caddy, API, Better Auth e origem pública Libras; banco Neon e IA Groq. Configuração em `deployment/railway-services.json`. Deploy automático desligado. Schemas `eleva` e `eleva_identity` têm migrações próprias. A migration aditiva da foto é **`b3c8d2e6a914`**, sucessora de `a27c4e91b5d0`: aplicar com backup/autorização antes de iniciar a API nova sobre o banco remoto. Não há reset ou seed destrutivo no procedimento.

Entrada nova usa senha; código estudantil fica apenas no backend por compatibilidade dos APKs antigos. Resend de teste continua restrito ao destinatário autorizado; domínio Railway não é domínio remetente verificado. Não prometer cadastro público geral sem remetente próprio.

Groq: `openai/gpt-oss-120b`, somente backend, com timeout/cotas e revisão humana. [Contexto realmente utilizado e testes](backend/ia/pedagogia/README.md). `scripts.prove_authoring --check-config` não chama o modelo; sem a opção executa duas chamadas sintéticas reais, respeitando intervalo. Não repetir em ciclo nem sobrescrever evidências históricas.

VLibras web é conteúdo público isolado. O perfil EAS atual habilita apoio WebView Android, sujeito ao teste físico e à cobertura real; não envia relatórios/nome ao widget. Vídeos revisados só contam como entregues quando os arquivos/revisões existirem. `EXPO_PUBLIC_YOUTUBE_EMBEDS_ENABLED=false` é o padrão efetivo de release, com alternativa textual; habilitar reprodução externa apenas explicitamente.

APK interno: depois da integração final e versão incrementada, executar `npx eas-cli@27.11.0 build --platform android --profile preview` em `alfabeta/`, com conta Expo autenticada. Preservar assinatura, pacote `com.elevva` e esquema `alfabeta://`. URLs do APK são HTTPS, nunca localhost. `.easignore` fica na raiz Git e permite somente fontes móveis; não enviar `.env`, bancos, chaves ou documentos privados. Não aceitar upgrade pago automaticamente. Última versão entregue anterior a esta revisão: **1.0.4 (5)** em `APK/`; instalação no Xiaomi já ocorreu, mas as alterações novas precisam de novo aceite. iOS exige ambiente próprio.

## Referências históricas

Os blocos seguintes preservam a evolução do projeto. Onde houver divergência de jornada, conta, flag ou estado, prevalece o guia atual acima e o registro específico da release.

**APK gerado — 29/11/2026:** [download e aceite Android](Eleva%20V2/28-apk-expo.md). Primeira build Expo concluída e inspecionada, ligada ao Railway; cópia em `APK/Elevva-1.0.0-preview.apk`, fora do Git. Não precisa de Expo Go ou Metro. Instalação e aceite em aparelho continuam pendentes.

**Retomada de29/11/2026, anterior à build:** [registro27](Eleva%20V2/27-retomada-e-fechamento.md). Web/API/identidade/Libras online; confirmação e recuperação do proprietário testadas. Acesso público com a senha definida pelo usuário. Os acessos fictícios locais abaixo continuam locais. O resultado do APK está no registro28 acima.

**24/11/2026:** [Railway e integrações reais](Eleva%20V2/26-railway-integracoes-reais.md). Arquivos privados para Variables → RAW Editor em `.eleva-local/railway/`. Groq e PostgreSQL reais testados com dados sintéticos; deploy/e-mail/APK pendentes. Os comandos locais abaixo continuam usando SQLite protegido, com os dados de revisão preservados.

**Atalhos fixos atualizados:** Libras e IA estão no canto inferior direito da área autenticada; IA abre a área existente. No executor infantil permanece só Libras. [Capturas atuais](Eleva%20V2/evidencias/atalhos-galeria.html) · [prova e limites do VLibras web](Eleva%20V2/25-atalhos-flutuantes.md). Login continua sem esses atalhos.

**Experiência integrada — 19/11/2026:** [mudanças e percursos executados](Eleva%20V2/24-implementacao-ux-integrada.md), [telas reais](Eleva%20V2/evidencias/ux-final-galeria.html) e [verificações atuais](Eleva%20V2/evidencias/ux-final-verificacao.json). Início docente prioriza criação manual; IA é módulo opcional da escola. Há rascunho de avaliação persistido por adulto, navegação uniforme e relatório coletivo corrigido. Serviços remotos, Groq live, revisão pedagógica/Libras e APK instalado continuam pendentes.

## Aulas, compartilhamento e estudantes — entrega atual

Execute **`.\iniciar-eleva.ps1`** no PowerShell, na raiz do projeto. Abra **http://localhost:8081** e use os [acessos locais de revisão](identity/ACESSOS-TESTE.local.md). A = responsável Ana; P = professora Marina; B/Q são o outro grupo. Os percursos abaixo funcionam no ambiente local de desenvolvimento.

Professor: **Início → Minhas aulas → Nova aula**. Preencha Sobre; em Telas adicione conteúdo/atividade, escolha o formato e configure o editor específico. Salve pelo cabeçalho, confira Prévia e disponibilize demonstração sintética. Publicação real continua exigindo revisão designada. Biblioteca permite usar, copiar, compartilhar e atribuir a estudantes/turmas/escolas autorizadas; destinatário docente aceita em Convites. No ateliê de trilhas, escolha “Aula com telas da biblioteca” para reutilizar uma revisão.

Responsável: **Estudantes → nome do estudante → Aulas para explorar**. Há escolha única/múltipla, ordenação, associação e escrita curta, com pausa/posição/rascunho persistidos. Theo conserva uma aula pausada; Lia tem entrega e revisão escrita fictícias feitas nos testes. Para começar novamente, o professor faz nova atribuição, preservando o histórico anterior.

Adicionar estudante fica no cabeçalho; três pontos reúne ações secundárias. Necessidades são opcionais e separadas por categoria restrita. Cadastro em contexto de turma pode criar a matrícula autorizada junto. Configurações continuam em Perfil → Configurações, incluindo aparência e tamanho do texto.

O seed v3 acrescenta três aulas reutilizáveis, trilhas por telas, convites de conteúdo e atribuições, sem apagar os cinco estudantes-base ou edições posteriores. Cadastros/versões criados pela revisão manual são preservados. São dados **fictícios persistidos**, não catálogo aprovado. [Capturas atuais](Eleva%20V2/evidencias/aulas-v4-galeria.html) · [implementação, contratos, testes e pendências](Eleva%20V2/17-construtor-aulas-e-compartilhamento.md).

Vídeo usa iframe web/WebView Android com alternativa textual, sem autoplay. Em release, `EXPO_PUBLIC_YOUTUBE_EMBEDS_ENABLED=false` mantém reprodução externa desabilitada até revisar direitos/legendas e obrigações do serviço infantil (D15). Preview técnico em desenvolvimento é operado por adulto. Não há vídeo Libras revisado ou chamada live Groq declarados como concluídos.

Estado da implementação: [checkpoint](Eleva%20V2/11-implementacao-e-checkpoint.md). O produto continua em `alfabeta/`. Os comandos abaixo são de **desenvolvimento local com dados fictícios**, não hospedagem final no computador da empresa.

## Rodar agora com a carga de revisão — 29/10/2026

Na raiz `Elevva`, execute no PowerShell:

```powershell
.\iniciar-eleva.ps1
```

Se a política do PowerShell impedir executar o arquivo, use esta alternativa restrita ao processo, sem mudar a política global:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1
```

Abra **http://localhost:8081**. O iniciador sobe Better Auth, FastAPI e Expo web, guarda logs em `.eleva-local`, faz backup dos bancos locais antes das migrations e prepara os seeds. As dependências deste workspace já estão instaladas. Em outra máquina, faça a preparação manual abaixo primeiro.

**Use os novos [acessos de revisão](identity/ACESSOS-TESTE.local.md)**. Ana/Marina acompanham Lia, Theo e Nina; Bruno/Paula acompanham Caio e Bia. Se estiver conectado a uma conta antiga, saia em **Perfil** e entre com o novo e-mail da tabela. As contas antigas e seus registros foram preservados.

**Jornadas atuais:** todos os contextos adultos têm Início, Estudantes, Trilhas, Relatórios e Perfil. Professores e gestores abrem Escolas e turmas pelo Início/Perfil. Em P selecione Escola Horizonte → Turma Descobertas para ver os dados populados; Escola das Nuvens demonstra uma turma vazia. Perfil → Configurações contém aparência, leitura e acessibilidade. G é o gestor sintético com concessões explícitas. A carga-base inclui 3 escolas e 4 turmas; cadastros adicionais de revisão são preservados. [Entrega atual](Eleva%20V2/24-implementacao-ux-integrada.md).

Repetir o iniciador não duplica a carga nem desfaz edições. Para iniciar sem executar o seed outra vez, use `.\iniciar-eleva.ps1 -SemSeed`. Para parar somente os processos registrados do Eleva:

```powershell
.\parar-eleva.ps1
```

Os seeds incluem 7 atividades legadas, 3 aulas reutilizáveis, orientações, rascunhos, 5 estudantes-base, 3 escolas e 4 turmas, avaliações, percursos, observações, histórico, relatórios e convites. IA tem exemplos **pré-gerados identificados**, sem chamada ao Groq. Não há rubrica/conteúdo aprovado inventado nem vídeo Libras falso. Detalhes atuais: [registro 17](Eleva%20V2/17-construtor-aulas-e-compartilhamento.md).

## Abrir agora

Web local: `http://localhost:8081`. Pode cadastrar um adulto fictício pela interface. Os cinco acessos atuais (A/B/P/Q/G) ficam em `identity/review-accounts.local.json` e na tabela legível `identity/ACESSOS-TESTE.local.md`. O arquivo `identity/demo-accounts.local.json` conserva as contas do teste anterior. Todos são arquivos locais ignorados pelo git, fora do APK; não publique seu conteúdo.

Para testar sem navegar pelo JSON: [acessos de responsáveis e professores](identity/ACESSOS-TESTE.local.md), com e-mails e senhas. A versão atual abre o onboarding no primeiro acesso; depois ele pode ser revisto em Configurações. Aparência e tamanho de texto ficam na aba Configurações. [Galeria da revisão visual anterior](Eleva%20V2/evidencias/premium-galeria.html); a prévia na8092 é opcional e não é iniciada pelo comando principal.

Se os processos tiverem encerrado, inicie os três terminais descritos abaixo. Better Auth é software hospedado pelo projeto: não exige criar uma conta SaaS como no Clerk. Neon/Groq/VM ainda não foram configurados.

## Preparação local reproduzível

Ambiente verificado: Windows, Node22 e Python3.12. Backend usa Python3.11+; identidade usa Node22.13+. Dependências JavaScript estão nos respectivos package-lock; Python está em `backend/requirements-lock.txt`.

Na pasta `identity`:

```powershell
npm ci
```

Crie `identity/.env` a partir de `.env.example`, sem sobrescrever arquivo existente. Defina `BETTER_AUTH_SECRET` aleatório com pelo menos32 caracteres **nesse arquivo local**, nunca no frontend. Use `NODE_ENV=development`, `BETTER_AUTH_URL=http://localhost:3001`, `TRUSTED_ORIGINS=http://localhost:8081,alfabeta://` e `DATABASE_URL` vazia para o banco SQLite local. O segredo local já foi gerado nesta execução; não precisa gerar outro para continuar.

```powershell
npm run migrate:local
npm run dev
```

`migrate:local` recusa banco remoto. Identidade local usa SQLite nativo do Node, que emite aviso de recurso experimental; a topologia final usa PostgreSQL. Não há senhas de exemplo embutidas no APK. Cadastro/validação de senha são do Better Auth.

Em outro terminal, na pasta `backend`:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements-lock.txt
```

Crie `backend/.env` a partir de `.env.example`, preservando qualquer configuração existente. Para este desenvolvimento, confirme `ELEVA_ENV=development`, `DATABASE_URL=sqlite:///./eleva-development.db`, `AUTH_BASE_URL=http://127.0.0.1:3001` e `ENABLE_TEST_IDENTITIES=false`. **Os próximos comandos devem apontar ao arquivo local, não a um Neon compartilhado.**

```powershell
.venv\Scripts\python -m alembic upgrade head
.venv\Scripts\python -m scripts.seed --local-development
.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8100 --reload --reload-dir app
```

O seed cria conteúdo/identidades técnicas sintéticas, sem senha ou login integrado fictício. Para preparar **contas Better Auth de verdade no ambiente local** e crianças/turmas pelo mesmo caminho da API, mantenha os dois processos abertos e rode, em outro terminal `backend`:

```powershell
.venv\Scripts\python -m scripts.full_stack_smoke
```

Esse roteiro de regressão é restrito a endpoints de loopback e cria outro grupo A/B/P/Q, preservado no arquivo histórico `demo-accounts.local.json`. Não é necessário executá-lo para a carga visual atual; o iniciador usa `scripts.seed_review --local-development`, repetível, com contas separadas em `review-accounts.local.json`. Nenhum deles instala servidor permanente ou altera banco remoto.

Em outro terminal, na pasta `alfabeta`:

```powershell
npm ci
npm run web -- --port 8081
```

Use `.env.local` com `EXPO_PUBLIC_API_URL=http://localhost:8100` e `EXPO_PUBLIC_AUTH_URL=http://localhost:3001`. São endereços públicos de desenvolvimento, sem segredos. A porta8100 evita um serviço já presente em localhost IPv6 na porta8000; não encerre processos de outros projetos. Para testar o build exportado, encerre o Metro dessa porta, rode `npm run build:web` e depois:

```powershell
python -m http.server 8081 --bind 127.0.0.1 --directory dist
```

O CORS e as origens de identidade locais usam a porta8081. O site estático continua precisando dos processos API e identidade.

## Testar

Em `alfabeta`:

```powershell
npm run type-check
npm run lint
npm test -- --runInBand --watch=false
npm run build:web
npm run build:android:export
```

Em `backend`:

```powershell
.venv\Scripts\python -m pytest -q
.venv\Scripts\python -m scripts.check_migrations
```

`check_migrations` ignora a URL do operador e cria somente um arquivo novo em `.runtime`, testando a cadeia inteira local. `migrations/postgresql-initial.sql` é SQL gerado offline, não uma prova de execução em PostgreSQL.

Roteiro de interface: entrar como A, criar criança ou abrir a fictícia → registrar avaliação/evidências → escolher e executar atividade item a item → concluir → reabrir e conferir histórico/relatório. Entrar como B não revela crianças de A. P só vê a criança concedida; Q não herda acesso por ser professor ou ter turma. Revogar o grant retira acesso por ID e do relatório coletivo. Na área adulta, experimentar claro/escuro/sistema, contraste, fonte e teclado. Executor não mostra biblioteca, relatórios ou métricas adultas.

Não apresentar os exemplos sintéticos como instrumento pedagógico aprovado. Contagens de tarefas e respostas corretas de um mesmo conteúdo/versão não são um percentual de alfabetização.

Para testar autoria, entre como P ou Q, abra Biblioteca e crie uma atividade. Adicione itens (até20), alternativas distintas (2–6) e gabarito por item; leitura começa desabilitada. Salve, edite o rascunho e confira o histórico de versões. Nova versão exige novo parecer; nenhuma conta está designada como revisora pedagógica real. Sem revisão, publicar permanece bloqueado. Conteúdo publicado não pode ser editado pelo comando de rascunho.

## Configurar Neon depois

1. Criar conta/projeto próprio e uma **branch exclusivamente de teste**, conferindo plano/cotas no painel, sem contratar upgrade.
2. Obter a string PostgreSQL com TLS em “Connect”. Guardá-la em `backend/.env` e `identity/.env`, **nunca** em `EXPO_PUBLIC_*`. Backend normaliza `postgresql://` para o driver psycopg; Better Auth usa `pg`.
3. Antes de aplicar migrations, identificar projeto/branch/host/database/usuário de forma inequívoca e confirmar que não contém dados de terceiros. Os scripts de migração local foram intencionalmente impedidos de operar remotamente.
4. Aplicar migrations de domínio e preparar schema Better Auth somente nesse ambiente autorizado; depois repetir a suíte integrada em PostgreSQL, incluindo concorrência e reinício. Alembic não cria as tabelas internas da identidade.

Orientações oficiais: [conectar aplicação ao Neon](https://neon.com/docs/connect/connect-from-any-app), [Better Auth PostgreSQL e migrações](https://better-auth.com/docs/adapters/postgresql). Não foi criada conta nem verificada disponibilidade/cota da conta do usuário.

## Configurar Groq e provar uma chamada real

Criar conta/projeto no [console Groq](https://console.groq.com/docs/quickstart), verificar o plano Free e a disponibilidade de `openai/gpt-oss-120b`, sem ativar cobrança. Guardar a chave como **`GROQ_API_KEY` em `backend/.env`**. Não colar a chave no chat nem no aplicativo. Reiniciar apenas a API; não é necessário instalar modelo, Ollama ou GPU.

Para a prova técnica, usar somente os adultos/perfis inteiramente fictícios do smoke local e habilitar `AI_ALLOW_SYNTHETIC=true` no backend de desenvolvimento. Ainda em `backend`:

```powershell
.venv\Scripts\python -m scripts.prove_groq --profile A
```

Depois de respeitar pelo menos o intervalo configurado de60 segundos:

```powershell
.venv\Scripts\python -m scripts.prove_groq --profile B
```

O script autentica o adulto local, usa evidências persistidas diferentes e guarda recibo em `Eleva V2/evidencias/groq-live-A.json`/B. Só `status=completed`, `origin=live` e resposta validada contam como prova; cache ou transporte substituído em teste não contam. Comparar justificativas/referências e pedir revisão pedagógica: duas saídas técnicas diferentes não comprovam qualidade educacional. Não existe recibo live nesta entrega porque a chave não foi fornecida.

Parâmetros efetivos e limites estão em [11](Eleva%20V2/11-implementacao-e-checkpoint.md). A aplicação não migra para plano pago ou outro fornecedor automaticamente. Verificação contratual infantil D15 continua necessária; backend/anonimização/conta adulta não a substituem.

## Conteúdo e revisão pedagógica

Professor cria rascunho na Biblioteca. Instrumento contém itens, alternativas e critérios textuais explícitos. Um adulto só consegue revisar catálogo se seu identificador tiver sido colocado pelo operador em `PEDAGOGICAL_REVIEWER_SUBJECTS`, após designação de um revisor real. A lista começa vazia; escolher “Professor” no perfil não habilita aprovação. Parecer, referência/trecho permitido e data ficam persistidos; publicação pelo autor é outra operação. A avaliação guarda snapshot da versão revisada.

Ainda precisamos de instrumento/rubrica/corpus/conteúdo e profissional reais. Não preencha uma aprovação apenas para retirar o estado de insuficiência. Confirmação humana do nível, revisão de uma análise de IA e revisão/publicação de catálogo são três operações diferentes.

## Áudio e Libras

Para ouvir, o navegador/Android precisa ter voz **PT-BR** disponível; não há instalação automática. Sem voz, a interface informa a indisponibilidade e mantém texto. Não há pausa/retomada simulada nem STT.

Ajuda pública: `/ajuda-libras.html`. VLibras fica isolado de dados privados, depende de rede e permanece com verificação assistiva/tradução incompleta. Vídeos essenciais entram pelo manifesto em `src/features/accessibility/libras-manifest.ts`, com arquivos reais, texto, licença, revisor e data. Manifesto vazio significa que Libras por vídeo ainda não foi entregue.

## Android e hospedagem final

A hospedagem vigente é **Railway**, com web/Caddy, FastAPI, Better Auth e serviço público de Libras separados, usando PostgreSQL **Neon** e IA **Groq**. O aplicativo público é https://web-production-56933b0d.up.railway.app. O computador atual é somente desenvolvimento; não hospeda a solução. Ver configuração reproduzível em `deployment/railway-services.json` e estado de aceite em [registro27](Eleva%20V2/27-retomada-e-fechamento.md).

O projeto Expo existente `@eleva-student/eleva-student` foi vinculado em `alfabeta/app.json`. A raiz do código permanece `alfabeta/`; slug/owner Expo não renomeiam o pacote Android `com.elevva` nem o esquema `alfabeta://`.

Para gerar **APK interno**, a partir de `alfabeta/`, com sua conta Expo autenticada:

```powershell
npx eas-cli@27.11.0 login
npx eas-cli@27.11.0 build --platform android --profile preview
```

O perfil `preview` usa URLs HTTPS reais em `eas.json`, sem depender de Metro, com assinatura gerenciada remota e `android.buildType=apk`. A configuração `.env.local` de desenvolvimento continua local; não precisa redirecioná-la para produção. Não aceitar upgrade pago automaticamente. A política de upload é **`.easignore` na raiz Git do monorepo**, pois o EAS arquiva essa raiz. O arquivo permite apenas os fontes móveis e exclui credenciais, bancos, documentação e serviços de servidor. Nunca incluir `.eleva-local/` no Git/upload.

A primeira build terminou em29/11/2026: [build Expo](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/192e1f0d-0001-432e-9b90-fc2fce6a170d), [inspeção e instalação](Eleva%20V2/28-apk-expo.md). APK gerado não é evidência de instalação. Nenhuma publicação em loja foi solicitada. Manter a mesma credencial de assinatura para atualizações; o Gradle local herdado usa chave debug e não deve ser usado para distribuição como se tivesse a assinatura EAS.

Não foram instalados Android Studio/JDK/SDK neste computador. Exportar JavaScript Android não gera APK. Build local exige JDK17/SDK compatíveis, configuração própria de assinatura e URLs acessíveis ao celular; ver [React Native0.79](https://reactnative.dev/docs/0.79/set-up-your-environment).

Depois da montagem, instalar no Android e validar login, reabertura, logout/troca de conta, autorização, retomada de aula, TalkBack, fonte do sistema, rotação, leitura PT-BR, rede e falhas. VLibras nativo/WebView e vídeos revisados não estão concluídos; a flag nativa segue desabilitada. iOS exige validação própria em ambiente adequado.
