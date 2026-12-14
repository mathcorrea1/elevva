# Base pedagógica do Eleva

O responsável informou que a avaliação pedagógica global do aplicativo já foi realizada. Este diretório registra a versão técnica do contexto utilizado pela IA; a avaliação global não é um parecer específico, automaticamente versionado, de cada regra, seleção curricular ou proposta nova. A geração permanece sujeita à revisão do professor antes de disponibilizar conteúdo.

| Documento | O backend usa em |
|---|---|
| [BNCC — recorte](bncc-competencias-e-habilidades.md) | criação (códigos do foco) e análise (contexto curricular) |
| [Regras e limitações da IA](regras-e-limitacoes-da-ia.md) | criação e análise |
| [Criação de aulas](criacao-de-aulas-e-atividades.md) | criação |
| [Alfabetização e progressão](alfabetizacao-e-progressao.md) | criação |
| [Inclusão e acessibilidade](inclusao-e-acessibilidade.md) | criação e análise |
| [Avaliação](avaliacao-e-analise-de-desempenho.md) | análise |
| [Intervenções](intervencoes-pedagogicas.md) | análise |
| [Fundamentos](fundamentos-pedagogicos.md), [Referências](referencias.md) | leitura humana |

Somente a seção **Regras para a IA** de cada documento e os itens selecionados do catálogo vão ao provedor.
Alterar um desses arquivos muda o hash do prompt, o que invalida o cache de respostas.
Implementação: `backend/app/features/knowledge.py`.

## Fluxo efetivamente implementado

1. Na criação de aula, o professor define objetivo, foco de escrita, mecânicas e quantidade. `select_skills` escolhe até cinco habilidades do recorte oficial, pela tabela explícita do catálogo. Essa correspondência é uma decisão do Eleva; a BNCC não classifica estudantes nesses níveis.
2. O backend combina `ia/instrucoes-criacao.md` com as seções **Regras para a IA** dos quatro documentos de criação. O corpo enviado contém o objetivo minimizado e as habilidades selecionadas. O JSON Schema restringe códigos e mecânicas às opções fornecidas.
3. A resposta passa pelo modelo Pydantic, referências permitidas, cobertura das mecânicas, quantidade de itens, respostas e verificações de conteúdo. A segunda leitura assistida verifica respostas; nenhuma dessas verificações comprova correção pedagógica por si só. A proposta fica salva para revisão, sem publicação automática.
4. Na análise individual, `snapshot_for` seleciona até vinte evidências persistidas e somente resultados estruturados relevantes. Nomes, e-mails, nascimento, escola, diagnóstico, áudio e observações livres não são enviados. Até três habilidades do nível já confirmado entram como contexto curricular separado da rubrica e das fontes do instrumento.
5. Sugestão da IA, revisão humana e confirmação do nível permanecem operações distintas. Sem instrumento revisado aplicável, a saída deve indicar insuficiência para classificação. O instrumento sintético é identificado como teste técnico, sem se transformar em critério pedagógico publicado.
6. Versão/hash do catálogo, hash das instruções, modelo, data, request ID quando disponível e origem live/cache são guardados. Alterar o contexto muda a chave de cache; uma indisponibilidade do provedor não bloqueia atividades e salvamento.

## Limites e verificação

- Recorte de vinte habilidades/objetivos da BNCC, com fonte, página e hash do PDF no catálogo; não é cobertura integral da BNCC nem treinamento de modelo.
- Modelo textual via Groq, exclusivamente no backend. Não executa diagnóstico, reconhecimento de áudio, escrita manuscrita ou tradução para Libras.
- Testes em `backend/tests/test_pedagogy_base.py` demonstram seleção limitada, leitura das regras, restrição de códigos e separação entre contexto curricular e fontes de avaliação. `test_authoring_ai_pdf.py` e testes de análise verificam contratos/falhas com provedor controlado. Chamadas reais são registradas separadamente em evidências de execução, sem confundi-las com avaliação pedagógica.
