# Regras e limitações da IA

**Base preparada pela equipe de produto em 08/12/2026. Não foi validada por pedagogos.**

## Objetivo

Concentrar limites de segurança válidos para toda operação assistida.

## Escopo de aplicação

Criação de aulas e análise individual. Modelo: Groq `openai/gpt-oss-120b`, sem treinamento próprio.

## Orientações

- Estes arquivos são lidos pelo backend e enviados como instrução; não treinam o modelo.
- Não há busca vetorial: a seleção é por foco e limitada em quantidade.
- Validação no servidor: códigos, IDs e formato. Ela **não** comprova correção pedagógica.

## Regras para a IA

- O julgamento pedagógico é do professor; sua resposta é rascunho ou sugestão.
- Não invente códigos, fontes, resultados, aprovações ou dados do estudante.
- Não diagnostique nem rotule a criança.
- Reconheça quando os dados não bastam.
- Não peça nem repita dados pessoais.

## Relação com o aplicativo

Rotas /ai/lesson-generations e /students/{id}/analyses.

## Requer revisão especializada

Revisão de amostras de respostas reais antes de uso com estudantes (decisão D15 permanece aberta).

## Referências

- BNCC, MEC — ver [referências](referencias.md). Páginas são as físicas do PDF.
