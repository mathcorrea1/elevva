# Landing e modo apresentação — 16/12/2026

Módulo em [`landing/`](../landing/README.md). O código do aplicativo, a API, a identidade, o banco e o
APK 1.0.8 não mudaram. Só o serviço web ganha os arquivos estáticos (`Dockerfile` e `web.Caddyfile`).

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
