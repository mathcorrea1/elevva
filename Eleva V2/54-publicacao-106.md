# Publicação 1.0.6 — backup e migration

Data: 14/12/2026. Este registro cobre somente o backup e a migration do Neon. **Push, `main`, deploy de API/web/Libras, smoke remoto e APK não estão confirmados aqui**; são conduzidos e registrados pelo Codex.

## Autorização

Em 14/12/2026 o usuário autorizou publicar a 1.0.6: `main`, migration e API/web/Libras, **sem apagar dados e sem contratar plano**. Esta autorização atende à ressalva do [documento 53](53-validacao-estabilizacao-20261214.md). Código congelado em `969f32f`; os commits posteriores são de documentação.

Divisão: Codex cuida de Git, Railway e navegador; Claude cuida de backup, migration e dos documentos 54 e 55.

## Alvo conferido

Lido de `.eleva-local/railway/api.env` e exigido pelos scripts antes de qualquer escrita:

- host `ep-falling-butterfly-b6i3ixr5-pooler.c-2.sa-east-1.aws.neon.tech`
- banco `neondb`, schema `eleva`, ambiente `demo`, identidades de teste desligadas

## Backup antes da migration

| Item | Valor |
|---|---|
| Arquivo (local, ignorado pelo Git) | `.eleva-local/backups/pre-institutional-20261214T192710Z.dump` |
| Formato | `pg_dump` 18, formato custom; servidor PostgreSQL 18 |
| Schemas | `eleva`, `eleva_identity` |
| Tamanho | 365.943 bytes |
| SHA-256 | `e8cabc2976fa66c37d66dab83a8b9dd972fa6516bad8cf5b04ce1bc14d0adf5c` |
| Revisão no momento do backup | `b3c8d2e6a914` |
| Verificação | `pg_restore --list` leu o arquivo e encontrou os dois schemas |

A verificação confirma que o arquivo é legível. **Não foi feito ensaio de restauração** deste dump.

## Migration

`b3c8d2e6a914` → **`c9d4e1f7a230`**, aplicada por `.eleva-local/apply-release-migration-106.py`, que exige o alvo acima, um backup com hash conferido e menos de 30 minutos, e a revisão de origem esperada.

Resultado (`passed`):

- única tabela nova: `eleva.classroom_analyses`, vazia, com seus dois índices;
- 45 tabelas preexistentes, 2.451 linhas: contagens idênticas antes e depois, e também entre o backup e a migration;
- colunas preexistentes sem remoção, inclusão ou mudança de tipo/nulidade;
- sem seed, sem reset, sem migration de identidade, sem operação destrutiva.

Recibo sem segredos: `.eleva-local/migration-106-ready.local.json`.

## Conclusão da parte do Claude

Backup, migration e marcador para o deploy da API concluídos em 14/12/2026 (migration às 19:27:39 UTC). O [prompt dos slides](55-prompt-slides-20min.md) foi preparado; os slides não foram gerados. Não houve edição de código do produto, comando Git de escrita, push, ação no Railway ou pedido de APK. Os documentos 54 e 55 ficam sem commit, para o Codex integrar.

## Limites e próximos passos (não executados aqui)

- A conferência compara contagens e colunas; não compara o conteúdo linha a linha.
- O `preDeployCommand` do Railway encontrará o banco já em `c9d4e1f7a230`.
- Se for preciso voltar o código, a tabela nova pode permanecer: ela é aditiva. Não executar `downgrade` sem nova decisão.
- O checkpoint de deploy pendente acima foi superado pela conferência do Codex abaixo.

## Integração e publicação verificadas pelo Codex

- `main` enviada ao GitHub em `818ba548c8fd4f981a7b890b9f5fa6446e1c2da5`; implementação congelada `969f32f6b9a15a93fd1a232a0da015c8185241fd` (os commits seguintes naquele corte eram documentais).
- Railway: API `e4ce1847-aa13-4de9-a9cc-65bbc329ef1d`, web `ff3447ba-51e9-427a-a59f-ee172a9286b6` e Libras `b4ea9109-72f3-402e-9989-985740616fc4`, todos `SUCCESS` e apontando para `818ba54`. Identidade preservada. Deploy automático mantido desligado.
- 44 verificações HTTP remotas aprovadas: seis sessões Better Auth, isolamento, negativas 404 para aluno não autorizado, relatórios e PDFs reais, distribuição/uso e logout seguido de 401. Sem seed remoto nem chamadas ao modelo. [Recibo](evidencias/publicacao-106-smoke.json).
- APK 1.0.6 (7), build `97b77e07-4fb8-4282-bdb7-8275b11fab7d`, `FINISHED`. [Inspeção estática e URL completa](evidencias/apk-expo-2026-12-14-106.json). O usuário informou que baixou e testou, encontrando novas dificuldades de UX; isto não equivale a aceite nativo integral.
- Próxima revisão de UX: [documento 56](56-ux-percursos-apresentacao.md). Não confundir suas novas alterações locais com o APK 1.0.6 já distribuído.
