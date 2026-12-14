# Engenharia — estabilização pós-APK (Claude Code) — 14/12/2026

Estado: **CONCLUÍDO LOCALMENTE (aguarda integração e revisão do Codex)**. Os contratos abaixo já valem para a UI planejar. Só considere um endpoint utilizável quando ele aparecer como `PRONTO` em "Estado".

## Reprodução antes da correção (cópia descartável do SQLite local)

Turma com 10 estudantes autorizados (mesmo resultado para professor e gestor):

| Rota | Consultas SQL |
| --- | ---: |
| `GET /reports/overview` (escola ou turma) | 504–505 |
| `GET /students/{sid}/investigation` | 483 |
| `GET /teaching/context` (com turma) | 430 |
| `GET /classrooms/{cid}/report` | 416 |
| `GET /classrooms/{cid}/report-pdf?detail=detailed` | 385 |
| `GET /students/{sid}/report-pdf?detail=detailed` | 48 |

Causa: N+1 (`report()` por estudante, `journey()` e `db.get(Assignment)` por tarefa/tentativa). Cada consulta é uma ida ao PostgreSQL, então a latência multiplica por centenas e estoura os 15 s do app.

IA: snapshot real de 6.305 caracteres contra orçamento de 6.000 → 422 `Recorte de evidências excede limite` (1 de 43 estudantes locais; cresce com o número de atividades disponíveis, porque **todas** entravam no snapshot).

App: `useResource`/`usePaged` apagavam os dados ao sair da tela e refaziam tudo a cada foco; cada recurso montado também recarregava ao voltar do segundo plano.

## Contratos para a UI

Todos usam a sessão adulta. Escritas usam `useCommand()` (que já envia `Idempotency-Key`).

### Cache (`shared/data`) — PRONTO (local)
- Assinaturas inalteradas. `useResource` e `usePaged` ganham `refreshing: boolean`.
- `loading` só é `true` quando não há dado para mostrar. Renderize o conteúdo sempre que houver `data`/`items`; `error` pode coexistir com dado antigo (falha de rede na revalidação).
- Voltar para uma tela em menos de 30 s não faz requisição. Qualquer escrita, troca de conta, logout ou expiração limpa o cache.
- Não é preciso chamar `reload()` no foco. `reload()` continua forçando nova busca.

### Seleção de destinatários (só professor) — PRONTO (backend, local)
- `GET /distribution/classrooms` → `{items:[{id,name,school_id,school_name,students,pending_assessment}]}`. `students` = estudantes da turma que receberiam (vínculo ativo).
- `GET /distribution/classrooms/{cid}/students` → `{items:[{id,name,pending_assessment}]}`.
- Fluxo: Escola → uma ou mais turmas → (opcional) estudantes específicos. **A API une as listas**: se o professor escolher alunos específicos de uma turma, envie só `student_ids` e não envie o id dessa turma.

### Disponibilizar — PRONTO (backend, local)
`POST /lessons/{lid}/assign` `{revision_id, student_ids, classroom_ids, school_ids}` e `POST /trails/{tid}/assign` `{version, student_ids, classroom_ids, school_ids}` (corpos inalterados). Resposta ganha:
- `assigned`: destinatários que agora têm o conteúdo;
- `created`: novos envios; `already_assigned`: já tinham e não foram duplicados;
- `pending_assessment`: receberam, mas a atividade fica **bloqueada até a avaliação inicial**. Mostre isso ao professor.

"Disponibilizar aos estudantes" (assign) é diferente de "Compartilhar com professores" (`/lessons/{lid}/shares`).

### Onde está sendo usado — PRONTO (backend, local)
- `GET /lessons/{lid}/usage?offset=0&limit=20` → `{recipients:{total,completed,in_progress,not_started,pending_assessment}, classrooms:[{id,name,school_name,students,completed}], students:[{id,name,state:'completed'|'in_progress'|'not_started',pending_assessment,assigned_at,version}], next_offset, trails:[{id,title,status,archived}], shares, delete:{allowed,reason}}`
- `GET /trails/{tid}/usage?offset=0&limit=20` → `{recipients:{...}, classrooms:[...], students:[{id,name,state,pending_assessment,assigned_at,version,completed_lessons,total_lessons}], next_offset, delete:{allowed,reason}}`
- Nomes listados: só estudantes com vínculo ativo de quem consulta.

### Excluir / restaurar (só autor) — PRONTO (backend, local)
- `POST /lessons/{lid}/delete` `{version}` e `POST /trails/{tid}/delete` `{version}` → `{id,deleted:true}`. Só rascunho nunca publicado e sem referência; senão `409` com `detail` legível (ofereça Arquivar). Peça confirmação.
- `POST /trails/{tid}/restore` `{version}` (não existia).
- `GET /trails-page?status=draft|available|archived` → apenas trilhas do próprio autor naquele estado. Sem `status`, comportamento atual.

### IA coletiva da turma — PRONTO (backend, local)
Não existia (registrado como "não entregue" no doc 39). Não é RF005/RF006 (individuais); entra porque o pedido vigente a solicita.
- `POST /classrooms/{cid}/analyses` `{}` → registro `{id,status,origin,created_at,result,evidence:{students,students_with_evidence,groups:[{id,title,skill,prompt,students,responses,correct,pending_review}]},selection,review,...}`.
  `result`: `{state:'insufficient'|'suggestion', summary, attention_points:[{group_ids,note}], recommendations:[{activity_id,activity_title,reason,group_ids}], limitations:[]}`.
- `GET /classrooms/{cid}/analyses` → lista das análises de quem consulta.
- `POST /classrooms/{cid}/analyses/{aid}/review` `{decision:'accepted'|'edited'|'rejected', note, revised_result}`.
- Somente dados agregados; sem nomes, texto livre ou nível. Menos de 2 estudantes com respostas → `422`. Sem chave de IA → `503`. Rótulo na UI: "Sugestão da IA — revisar". Requer migration nova (roda no `preDeployCommand` já existente, quando houver autorização de deploy).

### IA individual — PRONTO (backend, local)
Mesmas rotas. O 422 de tamanho deixa de ocorrer no uso normal: o servidor seleciona um recorte e registra `snapshot.selection = {evidence_total,evidence_included,activities_total,activities_included,...}`. Quando houver omissão, `result.limitations` informa.

## Estado

- [x] Reprodução e medição de base (backend: 153 testes passando antes das mudanças).
- [x] Relatórios sem N+1 (27–32 consultas; 775 respostas idênticas às do código anterior)
- [x] Snapshot IA dentro do orçamento
- [x] Distribuição, uso, exclusão
- [x] IA coletiva (provedor substituído nos testes; **sem chamada real**)
- [x] Cache no app

## Fechamento da engenharia (Claude Code) — 14/12/2026

### Causas e correções
| Problema | Causa | Correção |
|---|---|---|
| Relatórios lentos/timeout | consultas repetidas por estudante, tarefa e evento (N+1) | carga em lote (`records.py`) e vínculos/revisões/sinalizações em lote |
| "Recorte de evidências excede limite" | o servidor enviava todas as atividades publicadas, inteiras, e recusava com 422 | `ai_budget.py`: seleção de registros inteiros, contagem do que ficou fora e ids omitidos guardados no registro da análise |
| Recarregamento constante | dados apagados ao sair da tela e nova busca a cada foco | `shared/data/cache.ts`: memória por conta/sessão, 30 s frescos, até 5 min revalidando, limpeza em escrita, troca de conta e acesso negado |
| Envio repetido duplicava tarefa | sem verificação de pendência | `already_assigned`, envio em lote |

Rubrica revisada e ao menos uma referência nunca são cortadas; nesse caso o envio pode passar dos 6000 caracteres (limitado pelos contratos de entrada). Não há teste contra o limite de tokens real do provedor.

### Medidas (SQLite local, turma com 10 estudantes; consultas SQL antes → depois)
Visão geral escola 504 → 30; turma 505 → 31; investigação 483 → 17; contexto docente 430 → 32; relatório da turma 416 → 27; PDF da turma 385 → 25; PDF do estudante 48 → 11; relatório do estudante 39 → 11; trajetória 31 → 11. Tempo local, referência apenas: investigação ~148 → ~63 ms; relatório da turma ~159 → ~94 ms (variam entre execuções). Snapshot de IA: máximo 6305 → 5968 caracteres; 0 de 44 estudantes acima de 6000. 775 respostas de relatórios comparadas com o código anterior: idênticas. Respostas acima de 1500 bytes agora usam gzip (efeito na rede não medido).

### Testes executados
- `pytest` (backend): 166 aprovados (base: 153).
- `scripts/check_migrations.py`: cadeia completa em SQLite novo, sem diferença de modelo.
- `tsc --noEmit` e `npm run lint`: sem erros.
- `jest` com `--testTimeout=30000`: 93 de 93 testes aprovados; uma suíte (`GlobalLibras`) não carregou nessa rodada porque o arquivo estava sendo gravado em paralelo, e depois passou sozinha (2/2).
- **Instabilidade a tratar:** com o prazo padrão de 5 s, a suíte completa falhou duas vezes em testes diferentes e longos (`PlayerScreen`, depois `ExecuteScreen`) sob carga; `PlayerScreen` isolado passa.

### Para o Codex, antes de integrar/publicar
1. **A migration `c9d4e1f7a230` precisa rodar antes do código novo.** O limite diário de IA consulta `classroom_analyses`, então sem ela análise individual e geração de aula também falham. O `preDeployCommand` existente cobre o deploy; o banco de desenvolvimento local não foi alterado e precisa de `alembic upgrade head`.
2. Publicar o backend antes do app que use as rotas novas. Nada foi publicado, commitado ou migrado.
3. A instrução coletiva (`backend/ia/instrucoes-analise-coletiva.md`) é rascunho sem validação pedagógica.

### Limites
Nenhuma chamada real de IA; limites mantidos (intervalo de 60 s, 5/usuário/dia, 20/projeto/dia). Sem validação em PostgreSQL remoto nem em aparelho físico. Sem índices novos além dos da tabela nova. A introspecção de identidade por requisição não mudou. Uma revogação feita em outro aparelho aparece na próxima revalidação (até 30 s após voltar à tela; antes, imediatamente no foco).

## Revisão cruzada final (Claude Code) — 14/12/2026

### Corrigido
1. **Cache, blur durante a busca (apontado no 50):** `usePaged` descartava a resposta. Agora grava no cache antes da guarda visual, só a requisição mais nova, e `writeCache` segue rejeitando conta/sessão/escopo anterior. A tela desfocada não é atualizada.
2. **Cache, recusa de acesso durante o blur (achado na revisão):** 401/403/404 com a tela fora de foco era ignorado nos dois hooks. Agora esvazia o cache e o dado retido não é reaproveitado no retorno.
3. **IA coletiva, leitura após revogação (provado por teste):** a análise salva continuava devolvendo o agregado depois de revogado o vínculo com um estudante contado. Agora o registro guarda `snapshot.audience` (nunca enviado ao provedor) e lista, repetição da chave, revisão e resposta pós-provedor exigem vínculo ativo com todos.
   - Análises gravadas antes desta correção não têm `audience` e ficam ocultas, inclusive o registro local de teste do Codex (chamada real rejeitada).

Verificados sem defeito: gestor sem vínculo não lê nem revisa análise alheia (e recebe 422 ao pedir a própria); limite diário é único entre análise individual, coletiva e geração; revisão concorrente responde 409 sem sobrescrever; o recorte coletivo respeita o orçamento.

### Contratos backend ↔ telas (somente leitura; para Antigravity/Codex)
Corpos, rotas, métodos e campos de `AssignSheet`, `LibraryScreen`, `CatalogScreen` e `CollectiveScreen` conferem com o backend. Pendências concretas, em ordem:

1. `CollectiveScreen`: análise que falha volta com HTTP 200 e `status` `timeout`/`invalid_response`/`unavailable` (ou `pending`/`interrupted`). A tela mostra "Salvo." e "Situação: <código em inglês>". Traduzir os estados e oferecer nova tentativa.
2. `CollectiveScreen`: ignora `evidence.groups`; `attention_points[].group_ids` e `recommendations[].group_ids` não são exibidos, então o docente revisa sem ver a evidência (título, `correct`/`responses`, `pending_review`). Também não mostra `selection` quando há recorte nem `revised_result`.
3. `LibraryScreen`/`CatalogScreen`, aba de uso: a API devolve 20 estudantes e `next_offset`; a tela ignora e não avisa que a lista é parcial (os totais estão corretos).
4. `AssignSheet`: não limita a seleção; a API aceita até 100 `student_ids` e 20 `classroom_ids` e acima disso responde 422 com mensagem genérica.
5. `LibraryScreen`/`CatalogScreen`: "Confirmar exclusão" aparece antes de `usage.delete` carregar. É seguro (a API recusa com 409), mas convém aguardar a resposta.
6. `LibraryScreen`: restaurar aula que era `published` a devolve como rascunho (regra preexistente); a tela não avisa que precisa publicar de novo.

### Testes desta revisão
- `pytest` completo: 170 aprovados (4 novos em `tests/test_collective_access.py`). A primeira execução desta revisão teve 1 falha (`test_original_prompt_matches_deployed_asset`), causada pela linha que eu havia acrescentado a `backend/ia/instrucoes-analise.md` depois da última execução completa da rodada anterior; o 166/166 registrado acima é anterior a ela. A linha foi retirada e o arquivo voltou a ser idêntico ao original de `Eleva V2/ia/`.
- Jest afetado: `shared/data`, `shared/http`, `shared/contracts`, `PlayerScreen`, `AssignSheet`: 26 aprovados antes do ajuste só de tipos; `shared/data` repetido depois: 16 aprovados. Suíte completa fica com o Codex, com arquivos congelados. Execuções com `--testTimeout=20000` (prazo do teste, não do produto).
- `tsc --noEmit` do projeto e `eslint src/shared`: sem erros.
- Nenhuma chamada real de IA, migration, commit ou escrita remota.
