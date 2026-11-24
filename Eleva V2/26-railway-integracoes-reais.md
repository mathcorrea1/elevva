# Railway e integrações reais — 24/11/2026

**Correção após acesso ao painel:** serviços novos não podem adotar o Config as Code legado; os arquivos `railway.toml` deixam de ser lidos em 01/12/2026. A configuração vigente é feita em **Settings de cada serviço**, conforme [valores reproduzíveis](../deployment/railway-services.json). Os quatro TOML criados anteriormente foram removidos, sem Config File Path configurado. As referências a esses arquivos no procedimento inicial abaixo são históricas e não devem ser preenchidas. Fonte: [migração oficial do Railway](https://docs.railway.com/infrastructure-as-code).

No painel: web/raiz `/`, API/raiz `/backend`, identidade/raiz `/identity`, todos com builder Dockerfile, healthchecks e comandos de pré-deploy descritos no JSON. Portas8080/8100/3001. Variáveis separadas por serviço, nunca compartilhadas em um único Raw Editor. O domínio gerado foi `https://web-production-56933b0d.up.railway.app`; disponibilidade será registrada após teste, não é presumida pela existência do domínio.

Este registro atualiza o estado técnico dos registros18–25. Preserva prioridades do TCC, D03 (revisão pedagógica), D15 (termos/liberação para menores) e produção/revisão de vídeos em Libras. Uma chave de API não substitui essas validações.

## Resultados verificados

| Parte | Implementado e testado | Limite atual |
|---|---|---|
| Groq / F06 / RF005–RF006 | Duas análises reais pelo backend, `openai/gpt-oss-120b`, snapshots/respostas diferentes e resultados persistidos. A sugeriu `silabico-sem-valor`; B, `pre-silabico`, seguindo exclusivamente instrumento sintético de teste. | Não é rubrica nem validação pedagógica. Não foram enviados estudantes reais. |
| IA de autoria / F08 | Duas criações reais com objetivos diferentes, resultados distintos, JSON validado, requestId/modelo/uso registrados. | Uma chamada anterior foi rejeitada como `invalid_response`. O editor manual permanece disponível; nenhum material foi publicado automaticamente. Diagnósticos guardam apenas códigos/caminhos de validação. |
| Neon / F01–F05, F07 / persistência e segurança | Cadeia Alembic e migrations Better Auth executadas no PostgreSQL real, em namespaces descartáveis. Quatro contas reais, isolamento, convites, retry sem duplicação, avaliação, atividade, relatório, reabertura de conexões, revogação/logout verificados. | API/identidade temporárias em desenvolvimento local; não é deploy Railway. Schemas de teste removidos; schema preexistente `neon_auth` preservado. |
| Better Auth | PostgreSQL com schema explícito `eleva_identity`; não utiliza Neon Auth gerenciado. Kysely fixado na versão já instalada e testada. | Confirmação/recuperação ainda sem teste de entrega. |
| Resend / F01 | Adaptador HTTPS implementado; 3 testes com transporte simulado. Chave apenas em arquivo ignorado. | GET `/domains`: `401 restricted_api_key` significa chave restrita a envio, não prova chave inválida. Nenhum e-mail enviado; faltam remetente e destinatário autorizado. |
| Railway | Dockerfiles por serviço, migrations antes do start, healthchecks e gateway preparados. Caddy validou configurações e gateway local testou cookies/API/logout. | Docker Desktop não está em execução: nenhuma imagem Docker construída aqui, nenhum deploy remoto validado. |
| Frontend | TypeScript/lint e export web atual aprovados. Cadastro que exige confirmação não tenta abrir uma sessão inexistente; apresenta instrução de verificar e-mail. | Entrega real do e-mail ainda não testada. URLs de prévia não roteáveis; compilação não representa hospedagem ou APK. |

Recibos: [análise A](evidencias/groq-live-A.json), [análise B](evidencias/groq-live-B.json), [autoria](evidencias/ia-criacao-live.json), [PostgreSQL](evidencias/postgres-live.json), [gateway](evidencias/gateway-local.json). Evidências/identificadores inteiramente sintéticos; nenhum teste simulado é apresentado como chamada real.

## Topologia e build

```text
APK ou navegador → HTTPS do serviço web (Caddy)
                    ├─ /           → export Expo web
                    ├─ /api/auth/* → identity:3001, Better Auth
                    └─ /api/*      → api:8100, FastAPI → Groq
                                         ↓
                                Neon, schema eleva
                     identity → Neon, schema eleva_identity
                              → Resend HTTPS
```

Web e sessão compartilham origem pública. Comunicação API/identidade usa rede privada; identidade mantém seu endereço público HTTPS declarado. O monólito modular FastAPI é preservado. Não há Redis, GPU, LLM local ou segundo banco Railway.

O `Dockerfile` raiz fornece a estratégia ausente no log do Railpack. O frontend precisa das URLs públicas no build. Nenhum segredo é build arg do frontend. Apenas refazer o commit antigo não resolve a falha.

## Configurar no Railway

1. Renomear o serviço conectado para **web**. Settings → Root Directory `/` (ou vazio), Config File `/railway.toml`. Remover overrides antigos de build/start, caso existam. Gerar domínio público na porta **8080**; não exige domínio próprio.
2. Criar no mesmo projeto/ambiente dois serviços do mesmo repositório: **api**, raiz `/backend`, Config File `/backend/railway.toml`; **identity**, raiz `/identity`, Config File `/identity/railway.toml`. Portas **8100** e **3001**, sem domínios públicos próprios. Os nomes precisam corresponder aos endereços privados.
3. Abrir os arquivos privados já gerados em `.eleva-local/railway/`: `web.env`, `api.env`, `identity.env`. Copiar cada um para **Variables → RAW Editor do serviço correspondente**. Nunca enviar conteúdo em commit, chat ou screenshot. As referências `${{web.RAILWAY_PUBLIC_DOMAIN}}` são resolvidas pelo Railway depois de gerar o domínio; não funcionam como URL no Expo local.
4. Preencher `MAIL_FROM` somente com remetente permitido pelo Resend. Para usuários distintos, verificar domínio em [Resend Domains](https://resend.com/domains). Sem domínio, `onboarding@resend.dev` só envia para o e-mail proprietário da conta Resend: alternativa restrita de teste, não entrega geral. O proprietário não foi informado, portanto não houve configuração inventada nem envio.
5. Conferir que `DATABASE_URL` aponta ao projeto Eleva e que os schemas são `eleva` / `eleva_identity`. Migrations criam tabelas antes do start, preservando `neon_auth`. Não executam seeds nem copiam SQLite.
6. Aplicar alterações e aguardar. Em produção, identity exige HTTPS, segredo e entrega configurada; falta de `MAIL_FROM` provoca falha explícita. Healthcheck web positivo só comprova gateway vivo. Verificar núcleo em `/api/health/ready`; login e IA separadamente.
7. Informar somente URL pública para validar o endereço final e preparar APK. Não é necessário token/senha no chat.

Regenerar arquivos privados, na raiz:

```powershell
cd backend
.venv\Scripts\python.exe -m scripts.prepare_railway --railway-references
```

Quando houver domínio, substituir `--railway-references` por `--web-url https://DOMINIO-REAL`. Isso também gera `android.env` com URLs concretas. O gerador conserva o segredo cloud já criado, não modifica `.env` locais e não publica/contrata nada.

Não foi ativado plano pago. O crédito Free pode não sustentar três serviços continuamente; conferir Usage/Limits antes de qualquer upgrade. [Planos oficiais](https://docs.railway.com/pricing/plans).

## Arquivos de ambiente e proteção dos dados

`backend/.env` continua usando SQLite conhecido para iniciador/seeds locais. `backend/.env.neon` guarda a credencial remota isolada, sem carregamento automático. `.eleva-local/railway/*.env` contém a configuração de cada serviço remoto. Todos são ignorados pelo git. No Railway, `DATABASE_URL` é o banco real; não há banco fictício intermediário.

Isso impede que `iniciar-eleva.ps1` aplique seeds locais no remoto acidentalmente. A prova PostgreSQL cria schemas aleatórios exclusivos, migra/testa e remove somente os schemas criados por ela. Não deixou carga sintética no ambiente final.

## Libras e Android

`Dockerfile.libras` e `/deployment/libras.railway.toml` preparam origem pública opcional contendo somente `libras-frame.html/js`. Pode ser quarto serviço **libras**, raiz `/`, porta8080, considerando custo, ou host estático independente. A URL entra em `EXPO_PUBLIC_LIBRAS_FRAME_URL` antes do build.

O gateway da aplicação bloqueia os arquivos executores de tradução; a origem pública não contém API/sessão/dados privados. WebView Android continua opt-in experimental. Vídeos revisados ainda ausentes. O teste anterior do VLibras web não comprova tradução revisada nem acessibilidade nativa universal.

Ainda não há APK gerado/instalado: faltam Java/SDK/adb e assinatura de release. Usar URLs HTTPS reais; `localhost` e `${{...}}` não são endereços finais do APK. Validar TalkBack, foco, links de senha e retomada no aparelho. Web não valida iOS.

## Verificação e próximos passos

- Backend: **86 testes aprovados**, incluindo regras novas de ambiente e configuração. Aviso de depreciação Starlette/httpx, sem falha; não houve atualização ampla de stack.
- Identity: **3 testes Node aprovados**, sem envio real.
- Frontend: **35 testes/20 suítes aprovados**, type-check, lint e export web aprovados; endpoints de prévia não roteáveis. Dois testes novos distinguem cadastro com sessão e cadastro que aguarda confirmação.
- Caddy2.10.2 oficial conferido com SHA512: configurações válidas; gateway local passou login-cookie → API → logout/401 e bloqueio da tradução na origem privada. Binário temporário ignorado, sem serviço instalado.
- PostgreSQL hospedado: prova aprovada com reabertura de conexões; schemas temporários removidos, produção sem seed aplicado.
- Groq: duas análises e duas autorias reais completas, com entradas diferentes. Primeiro resultado inválido de autoria rejeitado; nada publicado automaticamente. Sem comprovação de qualidade pedagógica.

Retomada: configurar serviços/variáveis → validar domínio/remetente → testar confirmação/recuperação com e-mail próprio autorizado → preparar seed remoto em ambiente de demonstração explicitamente identificado → gerar/instalar APK → aceitação Android/web e revisões D03/D15/Libras. Os seeds locais continuam rejeitando banco remoto; não contornar essa proteção.

Fontes: [monorepo/Config File absoluto](https://docs.railway.com/deployments/monorepo), [Docker/build args](https://docs.railway.com/builds/dockerfiles), [rede privada](https://docs.railway.com/networking/private-networking), [Resend HTTPS nos planos básicos](https://docs.railway.com/networking/outbound-networking), [Better Auth PostgreSQL/schema](https://better-auth.com/docs/adapters/postgresql), [Resend API](https://resend.com/docs/api-reference/emails/send-email), [restrição resend.dev](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain).
