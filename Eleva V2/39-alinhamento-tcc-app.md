# Alinhamento entre o TCC atualizado e o aplicativo — 08/12/2026

Base: `TCC-Eleva-md/TCC-Eleva.md` (conversão do PDF de 107 páginas) comparado ao código da `main`. Os textos para substituir e o roteiro da banca estão no [documento 40](40-ajustes-documentais-e-roteiro-banca.md). O TCC **não** foi alterado.

## 0. Como foi verificado

- **Lido:** o TCC inteiro e o LEIA-ME do pacote. **Abertas:** Figuras 5–18 (pesquisa), 21–26 (modelos) e 27–49 (telas). As Figuras 1–4, 19 e 20 não foram revisadas. O PDF/Word original não está no pacote: ordem de imagens e paginação precisam ser conferidas nele.
- **Código:** conferidos os pontos em que o texto faz uma afirmação específica. Não é uma releitura linha a linha de todo o sistema.
- **Local:** 135 testes da API, 69 do app (30 suítes), 8 de identidade, verificação de tipos e lint, em 08/12/2026.
- **Online:** só o que está no [documento 36](36-publicacao-e-testes-online.md): API e web no commit `720ec4e`, identidade em `bd7432c`. As correções de hoje (documento 37, seção "Resolução") **não estão publicadas**.
- Legenda: **I** implementado · **P** parcial · **A** ausente.

## 1. Pontos que a banca pode perceber (resolver primeiro)

| # | Problema | Onde | O que fazer |
|---|---|---|---|
| 1 | O texto afirma **validação em uso real** por uma pedagoga com crianças. A seção 3.1 diz que a validação com usuários **não foi realizada**. O repositório não tem registro dessa validação, a revisão pedagógica (D03) consta aberta e o documento 36 diz que o ambiente não está liberado para estudantes reais. | Agradecimentos, resumo/abstract, 4.2, 8.3.7, Quadros 34–37, 9.4–9.6, 10; contra 3.1 (p. 33) | O grupo precisa **comprovar** (autorização dos responsáveis, período, registro assinado) **ou retirar**. Não posso confirmar nem negar o que ocorreu fora do repositório. Se houve uso, descrever o que de fato foi avaliado e corrigir 3.1; senão, trocar pelos textos do documento 40. |
| 2 | O texto informa **202 respostas**, mas os percentuais dos gráficos correspondem a bases menores (ex.: 61 = 78,2% → 78; 16 = 25% → 64). | 3.1, Figuras 7, 11/12, 15; Quadro 36/37 | Conferir a planilha do formulário: total, quantos responderam cada pergunta e se os gráficos são de uma exportação parcial. |
| 3 | No pacote, imagens parecem **trocadas** em relação às legendas: 11↔12, 13↔14 e 17↔18. | 3.1 | Conferir no PDF/Word. Se for só da conversão, ignorar. |
| 4 | "Somente adultos possuem conta; a criança usa a sessão do adulto." O app tem **login do estudante** (usuário e senha, ou código temporário). | Quadro 5 (p. 41), UC005, Figuras 21, 24, 26, 3.1 (p. 33) | Corrigir o texto: evolução posterior justificável (a escola não usa e-mail de criança; a credencial é criada e revogada por adulto vinculado). |
| 5 | UC007: "o professor aprova ou descarta **cada** recomendação". O app aceita, rejeita ou ajusta o **resumo da análise inteira**. | UC007, RF006 | Corrigir o texto (recomendado). Revisão item a item é trabalho futuro. |
| 6 | Capturas mostram **cinco abas** fixas. Hoje cada jornada tem quatro, diferentes por perfil, e a entrada tem abas Estudante/Escola. | Figuras 27–47 | Recapturar as principais (seção 4). |

## 2. Matriz de requisitos

### Funcionais (Quadro 6, p. 42)

| Item | Prior. | Código / tela | Sit. | Prova | Ajuste |
|---|---|---|---|---|---|
| RF001 Cadastro | Obrig. | Better Auth (`identity/`), "Criar uma conta"; jornada escolhida depois | **P** | Local: cadastro e verificação em testes. Online: **cadastro público e e-mail indisponíveis** | Texto: contas são provisionadas; cadastro público depende de domínio de e-mail |
| RF002 Login | Obrig. | Abas Estudante e Escola | I | Local e online (doc. 36) | Incluir login do estudante |
| RF003 Criança com vínculo | Obrig. | `students/router.py`, `learning.grant` | I | Testes de isolamento; online | Importação CSV institucional também cria vínculos |
| RF004 Registrar atividades | Obrig. | Observação; executor com cinco mecânicas | I | Local; online (doc. 36) | Retirar "validada em uso real" sem evidência |
| RF005 Identificar nível | Obrig. | `ai.py`; confirmação em `assessments/router.py` (justificativa ≥ 10 caracteres e evidências) | **I técnico / P pedagógico** | Testes e chamada real à Groq | Sem rubrica aprovada (D03), com dados reais a IA não sugere nível |
| RF006 Recomendações | Obrig. | Análise assistida e orientações | **P** | Testes; online | Ver item 5 da seção 1 |
| RF007 Progresso | Obrig. | Relatórios individual, período, coletivo, PDF | I | Testes; PDF online | Download no aparelho não conferido |
| RF008 Perfil | Desej. | Perfil → editar | I | Local | — |
| RF009 Orientações | Obrig. | `catalog/guidance.py` | I | Testes | Conteúdo geral é de demonstração, pendente de revisão |
| RF010 Feedback e interesse | Desej. | `feedback/router.py` (`/feedback`, `/me/follow-up`) | I | Testes | — |

### Não funcionais e complementares (Quadros 7 e 8, p. 43)

| Item | Sit. | Observação honesta |
|---|---|---|
| RNF001 Usabilidade | **P** | Diretrizes aplicadas e verificadas pela equipe; sem teste com usuários comprovado |
| RNF002 Segurança | I (amostra) | Autorização por vínculo, limites de tentativa, revogação; sem teste de intrusão |
| RNF003 Privacidade | **P** | Minimização e restrição implementadas; LGPD/termos pendentes (D15) |
| RNF004 Desempenho | **P** | Paginação e limites; **não houve teste de carga** |
| RNF005 Confiabilidade | I | Idempotência, versões, retomada; concorrência de login e esquema provados em PostgreSQL (doc. 36). O Quadro 35 ainda diz "pendente" |
| RNF006 Portabilidade | **P** | Web publicada; APK 1.0.3 existe sem aceite em aparelho registrado; iOS não validado |
| RNF007 Manutenibilidade | I | Testes e tipagem; cobertura não medida |
| RNF008 Acessibilidade | **P** | Temas, texto, voz, VLibras; sem auditoria WCAG, TalkBack ou iOS; Libras sem revisão |
| RC01 Construtor visual | I | — |
| RC02 Compartilhar e atribuir | I | Turma/escola enviam só aos vinculados |
| RC03 Autoria com IA | I | Nunca publica sozinha; há conferência de gabarito e contexto BNCC (não descritos no TCC) |
| RC04 Contexto institucional | I (ampliado) | Importação de estudantes e **associação** de professores já existentes |
| RC05 Acessibilidade ampliada | **P** | Vídeos próprios em Libras não produzidos |
| RC06 PDF | I | Gerado no servidor, sem dados restritos |
| RC07 Integridade | I | Versões imutáveis, idempotência |
| RC08 Apoios restritos | I | `StudentCare` |

### Casos de uso (Quadros 9–28, pp. 45–52)

| UC | Sit. | Diferença a registrar |
|---|---|---|
| 001 Cadastro | P | Tipo de perfil é escolhido depois (jornada); fechado no ambiente publicado |
| 002 Login | I | Falta o ator Estudante |
| 003 Cadastrar criança | I | — |
| 004 Observação | I | — |
| 005 Executar atividade | I | Pré-condição mudou: também o estudante autenticado executa o que lhe foi atribuído |
| 006 Nível | I técnico | Cinco níveis no esquema atual (v2) |
| 007 Recomendações | **P** | Revisão da análise inteira |
| 008 Progresso | I | — |
| 009 Orientações | I | — |
| 010 Perfil | I | — |
| 011 Vincular adulto | I | Convite usa o **identificador da conta**, não o e-mail |
| 012 Relatórios | I | — |
| 013 Recuperar senha | **P** | Online só para o destinatário de teste do provedor |
| 014 Sair | I | — |
| 015 Criar e publicar aula | I | Publicação revisada depende de D03; demonstração é separada |
| 016 IA para aula | I | Limites conferem: 45 s, 20/dia, 5/adulto, 60 s |
| 017 Compartilhar | I | Permissões de usar, copiar e redistribuir |
| 018 Atribuir | I com ressalva | Estudante **escolhido individualmente** sem vínculo derruba a operação inteira; em **turma/escola** os sem vínculo ficam de fora e o total é informado |
| 019 Escola e equipe | I | Pós-condição mudou (seção 3) |
| 020 PDF | I | — |
| — | I | **Sem UC no TCC:** acesso do estudante, redefinição pelo adulto, importações CSV, pedido de apresentação para escolas |

## 3. Modelos (Figuras 21–26) frente ao sistema

As últimas mudanças **não foram só de aparência**: duas migrations (`f10a2b7c9d31`, `a27c4e91b5d0`) acrescentaram credencial do estudante, matrícula institucional, pedidos de apresentação, origem institucional do vínculo e limite de tentativas.

| Elemento real | No TCC | Avaliação |
|---|---|---|
| `LearnerAccess`, `StudentLogin` (Student 0..1 credencial; sessões revogáveis) | ausente | **Atualizar**: sem isso o modelo contradiz o login do estudante |
| `StudentReference` (School 1–* ; matrícula institucional) | ausente | Incluir no DER |
| `Grant.institution_id` (0..1 School) | ausente | **Atualizar** a regra, não só o desenho |
| `LoginAttempt`, `AuditEvent`, `Command`, `AIGate` | ausentes | Podem ficar fora do recorte conceitual (infraestrutura); citar em nota |
| `PresentationRequest` | ausente | Fora do domínio pedagógico; citar no texto |
| `AssessmentDraft`, `LessonAssignmentBatch`, `MediaAsset`, `AttentionFlag`, `Feedback`, `FollowupEvent` | ausentes | Aceitável num recorte conceitual |

**Regra que mudou:** o TCC diz que escola, turma ou gestão "não concedem, por si só, acesso" (seções 6.1, 7, 8.3.3, UC019). Continua verdadeiro para cadastro manual, matrícula e entrada na equipe. Mas a **importação institucional** e a **troca de professor titular** criam vínculos para o gestor responsável e o titular ativo, apenas sobre estudantes cadastrados pela própria instituição, e os revogam na saída. Vínculos familiares e por convite não são tocados.

Preservar nos diagramas: N:M entre adulto e estudante (`Grant`) e a separação conteúdo → versão → atribuição → tentativa. Isso continua correto.

| Figura | Ajuste |
|---|---|
| 21 casos de uso | Estudante passa a ator autenticado; acrescentar acesso do estudante e importações; título "Eleva" |
| 22 classes / 23 DER | Três entidades e o atributo institucional acima |
| 24 sequência de execução | Alternativa "estudante entra com a própria credencial" |
| 25 autoria com IA | Opcional: conferência de gabarito |
| 26 arquitetura | PostgreSQL/Neon está **em uso**, não "planejado"; incluir Railway e o login do estudante pela identidade |

## 4. Telas (Figuras 27–49)

Navegação atual: responsável **Início, Estudantes, Trilhas, Perfil**; professor **Início, Aulas, Estudantes, Perfil**; gestor **Início, Escolas, Relatórios, Perfil**; Libras e IA como botões flutuantes.

| Figuras | Decisão |
|---|---|
| 27 login | **Substituir** (abas Estudante/Escola, "Sou responsável", "Para escolas e secretarias") |
| 28, 29, 30 inícios | **Substituir** (abas e atalhos mudaram; gestor agora escolhe a instituição) |
| 31, 35, 40 listas e catálogo | Substituir (abas mudaram) |
| 33, 34 vínculos e equipe | Manter conteúdo; recapturar se possível; legenda: convite por identificador |
| 38 atribuição e compartilhamento | Manter; legenda: só vinculados recebem; permissões escolhidas pelo autor |
| 39 IA | **Substituir ou legendar**: mostra serviço desativado e exemplo pré-gerado; a IA está configurada no publicado |
| 32, 36, 37, 41–45, 47–49 | Manter com data de captura (23/11/2026) se o conteúdo for o mesmo; as com barra de abas mostram a versão anterior |
| 46 relatório coletivo | Manter com data |
| Novas sugeridas | Cartão/login do estudante (sem senha visível) e importação CSV com dados fictícios |

Capturas novas devem sair de ambiente **limpo** e fictício. O banco local desta máquina tem dados de auditoria; as imagens em `evidencias/` são prova de correção, não figuras para o TCC.

## 5. Quadros 34–36 (afirmações de resultado)

| Afirmação | Conferência |
|---|---|
| Todos os RF "Atendido" | RF001 e RF006 são parciais; RF005 parcial no aspecto pedagógico |
| "Validada em uso real pela pedagoga" | Sem evidência no repositório (seção 1, item 1) |
| 67 testes de API e 25 do app | Desatualizado: **135** e **69** (08/12/2026), mais 8 de identidade. Dizer a data |
| PostgreSQL "gerado sem execução remota" | Desatualizado: migrations aplicadas no Neon (doc. 36) |
| IA pelo backend, chave fora do app | Confirmado no código |
| PDF no servidor | Confirmado |
| Persistência e retomada | Confirmado local e online |
| Libras/voz | VLibras e leitura existem; qualidade da tradução **não** revisada |
| Esquema da IA "ainda usa quatro categorias" (9.5) | Desatualizado: o esquema atual usa cinco níveis; quatro/genérico só em revisões antigas |

## 6. Classificação

- **Corrigido no app hoje (local, falta publicar):** achados A1, A2, B1–B4 do documento 37.
- **Só texto/figura:** itens 2–6 da seção 1; contagens; modelos; capturas.
- **Evolução técnica defensável:** login do estudante, importações, vínculo institucional, BNCC, conferência de gabarito, pedido de apresentação. Apresentar como posterior ao escopo do TCC 1.
- **Fora do prometido, não vender:** cadastro público e e-mail geral; criação de contas de professor pela importação (ela só **associa contas existentes**); análise coletiva por IA e sugestão de trilhas por IA (não entregues); uso com estudantes reais.
- Nenhum requisito obrigatório foi removido; não recomendo reconstrução antes da apresentação.

## 7. Pendências externas, por prioridade

1. Evidência (ou retirada) da validação pedagógica e do total da pesquisa.
2. D03: revisão pedagógica de instrumento, rubrica e conteúdos.
3. D15: termos, base legal e responsáveis para dados reais.
4. Aceite em Android real (e iOS, se for citado).
5. Libras revisada por pessoa competente.
6. Domínio e e-mail próprios para cadastro e recuperação.
