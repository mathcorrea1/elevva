# Defesa — professor, IA e código

Conferência em 15/12/2026 sobre a versão publicada 1.0.8. Complementa o [roteiro63](63-roteiro-mobile-matheus-alice.md), sem alterar os slides ou o produto. O conteúdo textual dos sete slides de `Elevva_Apresentacao_Defesa.pptx` foi lido; não houve revisão visual de cada slide nem edição do arquivo.

## Acesso e preparação

- Matheus: entrada **Escola**, seu e-mail e senha atuais. **Perfil → Trocar espaço de trabalho → Professor**. Gestor usa a mesma conta e essa mesma troca de contexto; não há bypass das permissões.
- Alice Martins: entrada **Estudante**, usuário `alice.1109`. A senha simplificada solicitada está na folha privada `identity/APRESENTACAO-MATHEUS.local.md` e foi informada diretamente ao titular. Não é senha de uma conta adulta. A troca foi exclusiva desta estudante fictícia, com hash Better Auth, encerramento das sessões antigas e evento de auditoria.
- Login novo, negativa de acesso à API adulta, logout e invalidação da sessão anterior foram testados no servidor publicado. Contagens de atividades, tentativas, avaliações, observações, trilhas e análises preservadas. [Recibo sem senha/hash](evidencias/alice-demo-access-2026-12-15.json).
- APK já compartilhado e web consultam o mesmo servidor: não é necessário gerar APK novamente por causa da senha. Quem estava conectado à Alice deve entrar novamente.
- Os amigos compartilham o progresso dessa conta. Combine para não concluir a aula principal antes do ensaio. Em 15/12, a consulta remota ainda mostrou Caminho das palavras com Palavras da casa concluída, Palavras do quintal em andamento e Palavras das brincadeiras bloqueada. Não executar seed/reset para fabricar os números antigos.

## Os sete slides e o tempo

O slide3 já anuncia aula → trilha → atividade → registro → relatório; a demonstração deve provar esse percurso. O slide4 trata das duas aplicações da IA; reservar tempo para ambas. O slide7 anuncia professor, gestor e estudante: mostrar os três, dando mais tempo ao professor. O modelo comercial do slide6 é estratégia de negócio, não demonstração de contratação, faturamento ou licitação implementados.

Os indicadores do slide2 têm fontes oficiais: 34% é o complemento dos 66% de estudantes da rede pública alfabetizados ao fim do 2º ano em 2025 ([Inep — avaliação](https://www.gov.br/inep/pt-br/acesso-a-informacao/perguntas-frequentes/avaliacao-da-alfabetizacao/)); 2,5 milhões de matrículas na educação especial e aumento de 82% em relação a 2021 constam do [Inep — Censo Escolar2025](https://www.gov.br/inep/pt-br/centrais-de-conteudo/noticias/censo-escolar/brasil-atingiu-maior-percentual-de-estudantes-em-tempo-integral). São contexto nacional, não resultados do Elevva.

Sugestão: **8 minutos de slides, 10 de aplicativo e 2 de fechamento/perguntas**. Se os 20 minutos incluírem arguição mais longa, encurtar os slides ou combinar o tempo com o orientador.

| Minutos do app | Percurso | Fala e operação |
|---|---|---|
| 0:00–2:15 | Matheus/Professor → Aulas → **Com IA** | Mostrar objetivo, nível-alvo e formatos. Uma geração pequena, revisão da proposta e **Revisar e editar aula**. Não publicar sem conferir enunciados/gabaritos. Se a rede atrasar, abrir **Propostas anteriores**. |
| 2:15–3:30 | Aulas → Palavras do quintal → ações; Trilhas → Caminho das palavras | Mostrar telas sequenciais no editor/prévia; **Disponibilizar** como ação principal, escola/turma e uso separado. Os destinatários já estão preparados: não precisa reenviar a mesma aula. |
| 3:30–5:30 | Sair → Alice → Trilhas → Caminho das palavras → Palavras do quintal | Retomar a associação e concluir ao vivo se desejado: GATO → G, PATO → P. Mostrar gravação e liberação da próxima aula. Se alguém já concluiu no ensaio, demonstrar o estado real, sem prometer o mesmo checkpoint. |
| 5:30–7:30 | Sair → Matheus/Professor → Alunos → Alice → Registros | Abrir relatório, selecionar um dia do gráfico e mostrar análise assistida com evidências, data e origem. Distinguir uma sugestão salva da IA de uma decisão/revisão do professor. |
| 7:30–8:15 | Perfil → Trocar espaço de trabalho → Gestor | Mostrar o resumo; abrir Escolas só para evidenciar estrutura/equipe/turmas. Não gastar tempo cadastrando uma escola. |
| 8:15–10:00 | Perfil → Configurações; Perfil → Apoio em Libras | Contraste, texto e leitura PT-BR; guia público Aulas com consentimento no VLibras. Se carregar devagar, usar a captura e explicar a dependência de rede. |

O professor é a parte central da demonstração. As capturas não limitam o que pode ser mostrado: o conjunto final já contém distribuição e uso de aulas, mas não todas as telas do editor/IA. Não é necessário abrir cada funcionalidade para comprovar o fluxo integrado.

## Criação de aula com IA

No perfil Professor, **Aulas → Com IA**. Exemplo para colar no objetivo:

> Identificar a letra inicial de palavras familiares e organizar sílabas para formar palavras simples, com instruções curtas, feedback acolhedor e possibilidade de tentar novamente.

Em **Personalizar nível e formatos**, usar **2 atividades** e apenas **escolha única + ordenar**; desmarcar outros formatos para respeitar a quantidade. O foco selecionado descreve o público-alvo da aula, não muda o nível confirmado da Alice. Confirmar que o pedido só contém objetivo pedagógico, depois **Gerar proposta de aula**.

Mostrar a estrutura gerada, habilidades curriculares selecionadas e avisos de conferência. **Experimentar a prévia** e **Revisar e editar aula** permitem inspecionar e ajustar; o resultado vira rascunho, não é publicado automaticamente. Não prometer imagem, áudio ou vídeo gerados pelo modelo textual.

**Contingência real:** Matheus já possui propostas anteriores. Em leitura somente do banco, foram encontradas gerações live com segunda leitura concluída e rascunhos existentes, além de repetições cached. Por exemplo, “Explorando o Alfabeto” aparece em seu histórico; navegar pelas propostas anteriores se necessário. As propostas mais recentes incluem testes com “paralelepípedo”; não escolher esse pedido complexo como a primeira demonstração de alfabetização. Não apresentar cache como nova chamada live.

## Análise dos dados da Alice

Alice tem quatro análises concluídas, origem live, modelo `openai/gpt-oss-120b`, cada uma com sugestão e três recomendações. A mais recente conferida é de 13/12/2026. São resultados já persistidos e podem ser mostrados mesmo sem nova chamada. Os quatro registros estavam sem revisão registrada: não afirmar aprovação humana já feita dessas sugestões específicas.

O backend monta uma entrada reduzida a partir de avaliações estruturadas e tentativas concluídas, com IDs de evidências e resultados objetivos. Não envia nome, e-mail, nascimento, escola, diagnóstico, áudio ou observações livres nesse snapshot. Uma nova entrega pode mudar a entrada; uma análise antiga continua datada, não passa a representar automaticamente o evento novo.

Sugestão do modelo, revisão humana e confirmação do nível são operações distintas. Sem instrumento revisado aplicável, a análise deve informar insuficiência para classificar, sem inventar um nível. O modo de instrumento sintético é explícito e não deve ser apresentado como classificação pedagógica validada.

Na conferência de 15/12, havia **0 operações live registradas no dia UTC** para o projeto e Matheus. Configuração local de proteção no servidor: 20 operações/projeto/dia, 5/adulto/dia e intervalo de 60 segundos. Isso não verifica o saldo/quota real do Groq, que possui limites próprios. Uma criação também pode chamar o modelo novamente para conferir respostas. Não gastar as chamadas em ensaios repetidos: fazer uma criação ao vivo e usar análise salva é suficiente.

## Se pedirem o código

Abra somente os arquivos abaixo, mantendo `.env`, terminais com variáveis e folhas de acesso fora da projeção. Reserve no máximo 60–90 segundos, preferencialmente na arguição.

| O que explicar | Onde está | O que mostrar |
|---|---|---|
| Instruções para criar aulas | [instrucoes-criacao.md](../backend/ia/instrucoes-criacao.md) | Objetivo, limites e formato; são instruções do modelo, não treinamento. |
| Instruções de análise | [instrucoes-analise.md](../backend/ia/instrucoes-analise.md) | Evidências, insuficiência, justificativas e proibição de diagnóstico/invenção de IDs. |
| Contexto curricular selecionado | [knowledge.py](../backend/app/features/knowledge.py), funções `select_skills` e `instructions`; [recorte BNCC](../backend/ia/pedagogia/bncc-competencias-e-habilidades.md) | Seleção limitada por foco, leitura das seções de regras e versão/hash. A BNCC não é rubrica de classificação. |
| **Heurísticas de conferência** | **[answer_checks.py](../backend/app/features/lessons/answer_checks.py)**, `rules`, `first_sound`, `blind_request`, `compare`, `review` | Alternativas repetidas, ordem alfabética, partes que não formam a palavra, referência a mídia ausente e conflitos entre opções de letra/som inicial. |
| Segunda leitura das respostas | Mesmo `answer_checks.py`, `blind_request` e `compare` | Retira o gabarito e pede uma segunda resolução ao modelo. Compara resultados e avisa ambiguidades/divergências. Mesmo modelo; não equivale a revisor humano independente. |
| Validação e rascunho de aula | [generation.py](../backend/app/features/lessons/generation.py), `validated_proposal`, `provider`, `generate`, `use_proposal` | Pydantic/JSON Schema, IDs curriculares permitidos, mecânicas/quantidades, chamada ao Groq, proposta persistida e criação do rascunho. |
| Evidências e validação da análise | [ai.py](../backend/app/features/ai.py), `snapshot_for`, `validate_result`, `_provider_request` | Snapshot sem identificação, IDs e fontes permitidos, schema estrito e chamada somente no backend. |
| Correção objetiva da atividade | [grading.py](../backend/app/features/lessons/grading.py), `grade`, `comparison_result` | Comparação com gabarito, normalização configurável e resposta escrita não reconhecida encaminhada à revisão. Primeira resposta para comparação; retries não viram média artificial. |
| Confirmação do nível pelo adulto | [assessments/router.py](../backend/app/features/assessments/router.py), `confirm_level` | Operação distinta de receber a resposta da IA. |

Fala sugerida:

> Usamos um modelo pronto servido pelo Groq. O backend combina instruções versionadas com um recorte curricular e dados minimizados. Na criação, aplicamos validações estruturais e heurísticas para apontar possíveis problemas do gabarito; uma segunda leitura resolve as questões sem conhecer a resposta original. O professor revisa o conteúdo antes de disponibilizar. Na análise, exigimos referências às evidências existentes, e o modelo não confirma sozinho o nível do estudante.

`first_sound` é aproximação ortográfica limitada: trata, por exemplo, H inicial, CH, QU e C/G antes de E/I. Não é reconhecimento de fala nem análise fonológica completa. As heurísticas levantam dúvidas; não certificam a correção pedagógica. O modelo pode errar mesmo passando por todas as validações.

## O que não prometer na defesa

- Percentual de tarefas concluídas não mede “percentual de alfabetização”; comparar acertos apenas em itens compatíveis.
- Não houve treinamento próprio de IA; Markdown orienta a chamada, não altera pesos do modelo.
- O recorte curricular contém vinte habilidades/objetivos, não a BNCC inteira. Um código curricular permitido não comprova que uma questão está pedagogicamente correta.
- A leitura usa síntese de voz; não há correção automática de pronúncia, escrita manuscrita ou diagnóstico.
- VLibras traduz trechos consentidos pela integração web/WebView, não todas as telas nativas nem interpretação humana integral. Aceite em aparelho do APK1.0.8 deve ser feito pelo grupo.
- Licenciamento e cobrança por escola/IA são proposta comercial. Cadastro público/e-mail geral ainda dependem de domínio remetente verificado; a demonstração usa contas já provisionadas.
- O banco é persistente e compartilhado: respostas, revisões, publicação e disponibilização realizadas no ensaio têm efeito real nos dados sintéticos. Não apagar evidências para restaurar uma apresentação anterior.

## Material de apoio

[Capturas finais](evidencias/banca-mobile-galeria.html), [fechamento técnico64](64-entrega-mobile-banca.md), [base pedagógica e execução](../backend/ia/pedagogia/README.md). Ações desta conferência: senha exclusiva da Alice + testes de autenticação; leituras do banco para propostas/contadores; leitura dos slides e código. Nenhuma nova geração de IA, alteração de aula, publicação ou APK nesta etapa.
