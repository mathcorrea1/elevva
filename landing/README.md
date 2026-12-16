# Landing e modo apresentação

Módulo estático, sem build e sem dependências. Não altera o código do aplicativo.

| Caminho publicado | O que é |
|---|---|
| `/apresentacao/` | Landing institucional (duas telas). |
| `/apresentacao/demo.html` | Aplicação real em formato de celular, com tela cheia. |
| `/` | Aplicação, como antes. |

## Executar na máquina

```powershell
node landing/serve.mjs
```

Abra http://localhost:4173/apresentacao/. Usa a aplicação e os dados publicados, sem backend local.
O servidor só escuta em `127.0.0.1`; ele repassa as chamadas ao Railway para manter a mesma origem
(sem isso o navegador bloquearia a sessão). Exige internet e Node 18 ou superior.

A URL do aplicativo fica em `site/config.js`. Para o servidor local também existem as variáveis
`ELEVVA_APP_URL` e `PORT`.

## Publicar

O `Dockerfile` da raiz copia `landing/site` para `/srv/apresentacao`. Basta um novo deploy do serviço
**web** no Railway; API, identidade, Libras e banco não mudam.

Para voltar atrás: no serviço web do Railway, **Deployments**, escolha o deployment anterior e use
**Redeploy** (ou **Rollback**).

## Como funciona

O modo apresentação é um `iframe` da mesma origem, com 390 px lógicos de largura e altura igual à do
projetor. O aplicativo usa as dimensões da janela para montar layouts e painéis; dentro do `iframe`
essas dimensões são as de um celular. Nenhuma proteção do navegador foi desativada, e login, sessão
e VLibras continuam os mesmos.

## Origem dos materiais

- `assets/lumi.webp` e `assets/icon.png`: mascote e ícone oficiais do app (`alfabeta/src/assets`).
- `assets/sala.webp`: fotografia do slide 7 da defesa (exportado do Gamma).
- `assets/fonts`: Space Grotesk e Manrope (licença OFL), as fontes dos slides.
