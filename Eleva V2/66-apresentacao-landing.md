# Landing e modo apresentação — 16/12/2026

**Adendo vigente:** [últimos ajustes pontuais67](67-ajustes-pontuais-apresentacao.md), web publicada na fonte `a432e60`. Landing preservada; entrada, início docente e Libras receberam somente os retoques solicitados. O registro abaixo documenta a publicação inicial da landing.

Módulo em [`landing/`](../landing/README.md). O código do aplicativo, a API, a identidade, o banco e o
APK 1.0.8 não mudaram. Só o serviço web ganha os arquivos estáticos (`Dockerfile` e `web.Caddyfile`).

## Publicação concluída — Codex, 16/12/2026

**Web publicada e verificada no Railway**, exclusivamente no serviço `web`, projeto
`384d6963-1b59-476f-92a3-07ef31b53b11`, ambiente `production`.

| Item | Resultado |
|---|---|
| Commit publicado | `7ce64fec5b9f32d91a1079fc4439391eeecc7c9b` |
| Novo deployment web | `ae25d373-b10d-4be5-82c4-27e1e1a26db8` — **SUCCESS** |
| Anterior/rollback confirmado antes da publicação | `52d38427-50e1-4b2b-9f43-151518b4633c` — SUCCESS, fonte `6c3f667` |
| Operação | Publicação explícita do commit novo, sem redeploy da imagem antiga |
| Deploy automático | Encontrado desligado e reconferido desligado ao final |
| Falha bloqueante / rollback executado | Nenhuma / não foi necessário |

O build da imagem ocorreu no Railway, sem instalar ou iniciar Docker localmente. API, identidade e
Libras conservaram exatamente os deployments anteriores: `a6b7498d-b3ff-46ae-90b8-9d316f699470`,
`c079e6de-4259-4356-910e-4ba0730b8c06` e `b4ea9109-72f3-402e-9989-985740616fc4`, respectivamente.
Não houve edição de variáveis, migrations, seed/reset, troca de senha, geração de IA ou execução de aula.
Somente sessões normais das contas sintéticas foram abertas pelos testes de login.

### Verificações reais após publicar

- **21 verificações HTTP aprovadas**: todos os arquivos de `landing/site` publicados com bytes/hash
  iguais aos arquivos do commit; `/` abre o app, `/apresentacao` redireciona para `/apresentacao/`,
  `demo.html` e seus assets carregam, health do web e da API retornam 200. Caminho inexistente da
  apresentação retorna 404, e o isolamento da origem de Libras permanece preservado.
- **Landing no navegador:** título correto, as duas ações Abrir aplicativo e o rodapé; larguras
  1280, 1366, 1920, 390 e 320 px sem rolagem horizontal. Desktop abre `demo.html`; celular abre o app direto.
- **Modo apresentação:** iframe da mesma origem, largura lógica de 390 px, app funcional. Entrar e
  sair da tela cheia e A+/A− testados por cliques. O recarregamento do iframe e o da página inteira
  preservaram a sessão. A mesma sessão também funcionou ao abrir `/` e voltar ao modo apresentação.
- **Professor (conta sintética P/Marina), gestor (G) e estudante (Alice):** login pelo modo apresentação
  e sessão após recarregar aprovados. A trilha Caminho das palavras apareceu para Alice; nenhuma aula
  foi aberta no executor, respondida ou concluída. No estudante, modo apresentação e app sem rolagem
  horizontal nas larguras externas 1280, 390 e 320 px.
- **VLibras publicado:** Perfil → Apoio em Libras → guia Aulas → consentir → abrir. Avatar visível
  no player e tradução real HTTP **200** em `traducao2.vlibras.gov.br/translate`, com texto público.
  A solicitação de coleta anônima do próprio VLibras foi recusada; a tradução funcionou. Não houve
  envio automático de registros privados nem validação linguística. O serviço externo conserva
  avisos de permissões/sensores no console; não foram ampliadas permissões para contorná-los.
- As credenciais vieram dos arquivos privados locais por canal temporário de uso único; não foram
  incluídas em código versionado, URL, log, recibo ou captura. O acesso pessoal do Matheus não foi
  usado nesta publicação; o teste feito foi com as contas sintéticas acima.

Evidências: [recibo HTTP](evidencias/apresentacao/publicacao-http-20261216.json),
[recibo dos percursos](evidencias/apresentacao/publicacao-browser-20261216.json),
[professor publicado](evidencias/apresentacao/09-professor-publicado.png) e
[VLibras publicado](evidencias/apresentacao/10-vlibras-publicado.png). São capturas da web real,
não de uma nova build Android. O APK continua na versão 1.0.8.

### O que falta para a apresentação de hoje

1. Entrar com o Matheus no modo apresentação e conferir os contextos Professor e Gestor.
2. Ensaiar no computador/projetor reais, F12 fechado e zoom 100%, incluindo tela cheia, som e
   leitura de Ouvir instrução. A audibilidade no local não é demonstrada por uma execução automatizada.
3. Manter o APK1.0.8 instalado/logado como reserva e as capturas disponíveis. Nenhum APK novo é
   necessário para a landing.
4. Preservar a aula principal da Alice durante o ensaio. Se a rede/IA falhar, usar propostas e
   resultados já salvos; não repetir gerações para testar a infraestrutura no horário da apresentação.

Os registros de testes locais do Claude abaixo continuam como evidência anterior, distintos da
publicação e dos testes remotos desta seção.

## Endereços depois do deploy

- Landing: https://web-production-56933b0d.up.railway.app/apresentacao/
- Modo apresentação: https://web-production-56933b0d.up.railway.app/apresentacao/demo.html
- Aplicação direta: https://web-production-56933b0d.up.railway.app/
- Sem deploy ou como reserva: `node landing/serve.mjs` e http://localhost:4173/apresentacao/

## Para começar a apresentação

1. Antes dos slides: Chrome com o F12 **fechado** e zoom em 100% (Ctrl+0). Abrir a landing numa aba.
2. Abrir o modo apresentação em outra aba e entrar com a conta de professor. A sessão fica guardada.
3. Depois do slide 7: Alt+Tab para a landing, **Abrir aplicativo**, **Tela cheia**.
4. Professor → Perfil → Trocar espaço de trabalho → Gestor → Sair → Estudante (Alice).
5. `A+` / `A−` ajustam o tamanho na projeção; `Recarregar` recupera a tela sem sair da conta.
6. Esc sai da tela cheia (com um painel do app aberto, use o X do painel).

## VLibras

O defeito visto no F12 é do emulador de dispositivos do Chrome: o player do VLibras roda num quadro
de outra origem e, na emulação, sua janela é dividida pelo fator de pixel do aparelho (Pixel 7:
138×175 px em vez de 362×459 px, fator 2,625). Com fator 1 o tamanho volta ao normal.
No modo apresentação (340×385 px em 1280×720) e com escala real de 150% (341×463 px) o avatar
apareceu e traduziu o guia "Aulas". Nenhuma alteração na integração nem no Android.
Não houve validação linguística da tradução.

## Verificado (web publicada, pelo servidor local de mesma origem)

- Landing em 1280×720, 1366×768, 1920×1080, 390×844 e 320×640, sem rolagem horizontal.
- Login e sessão após recarregar; professor, gestor, troca gestor ↔ professor e estudante.
- Trilhas, alunos, relatório, painel "Consultar por dia" → "Escolher dia", tela cheia e saída.
- Uma geração de aula com IA (conta sintética Marina, proposta não publicada) e lista de propostas.
- Rotas do `web.Caddyfile` com Caddy 2.10.2 local.
- Contas sintéticas P e G e a estudante Alice; a conta pessoal do Matheus não foi usada.
  Nenhuma aula foi respondida ou concluída.

## Contingência

| Problema | O que fazer |
|---|---|
| Landing ou modo apresentação falham | Aplicação direta; ou `node landing/serve.mjs`. |
| Deploy com defeito | Railway → web → Deployments → redeploy do anterior (`52d38427`). |
| IA lenta ou sem cota | Criar com IA → Propostas anteriores. |
| VLibras não carrega | APK no celular, espelhado no computador (abaixo), ou a captura 05. |
| Sem internet no local | Capturas em `evidencias/apresentacao/`. |

Espelhar o celular sem instalar nada no telefone: app **Vincular ao Celular** do Windows (se o
aparelho for compatível) ou `scrcpy` por cabo USB com depuração ativada. Teste antes; o áudio e o
avatar não foram validados por espelhamento nesta rodada.
