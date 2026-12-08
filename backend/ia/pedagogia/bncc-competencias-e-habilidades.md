# BNCC — habilidades e objetivos selecionados

Versão do recorte: `bncc-recorte-1` (08/12/2026). **Recorte pendente de revisão pedagógica.**

## Objetivo e escopo

Catálogo limitado à transição final da Educação Infantil e à alfabetização no 1º e 2º anos. Não é a BNCC completa. É **referência curricular**, nunca rubrica: não define níveis de escrita, limiares, notas nem classificação de estudantes.

## Fonte

Ministério da Educação. *Base Nacional Comum Curricular* (versão final com EI e EF). <https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf>, lido em 08/12/2026, SHA-256 `ad623d7b33986a4e87e1441a4e675064cd30db3650b86a75caefa476e802272b`. “p.” é a página física do arquivo. Enunciados extraídos do texto do PDF.

## Catálogo (orientação oficial)

Formato lido pelo backend: `- **CÓDIGO** (etapa; p. N) — enunciado`.

- **EF01LP02** (1º ano; p. 101) — Escrever, espontaneamente ou por ditado, palavras e frases de forma alfabética – usando letras/grafemas que representem fonemas.
- **EF01LP04** (1º ano; p. 101) — Distinguir as letras do alfabeto de outros sinais gráficos.
- **EF01LP05** (1º ano; p. 101) — Reconhecer o sistema de escrita alfabética como representação dos sons da fala.
- **EF01LP06** (1º ano; p. 101) — Segmentar oralmente palavras em sílabas.
- **EF01LP07** (1º ano; p. 101) — Identificar fonemas e sua representação por letras.
- **EF01LP08** (1º ano; p. 103) — Relacionar elementos sonoros (sílabas, fonemas, partes de palavras) com sua representação escrita.
- **EF01LP09** (1º ano; p. 103) — Comparar palavras, identificando semelhanças e diferenças entre sons de sílabas iniciais.
- **EF01LP10** (1º ano; p. 103) — Nomear as letras do alfabeto e recitá-lo na ordem das letras.
- **EF01LP13** (1º ano; p. 103) — Comparar palavras, identificando semelhanças e diferenças entre sons de sílabas mediais e finais.
- **EF02LP02** (2º ano; p. 101) — Segmentar palavras em sílabas e remover e substituir sílabas iniciais, mediais ou finais para criar novas palavras.
- **EF02LP03** (2º ano; p. 101) — Ler e escrever palavras com correspondências regulares diretas entre letras e fonemas (f, v, t, d, p, b) e correspondências regulares contextuais (c e q; e e o, em posição átona em final de palavra).
- **EF02LP04** (2º ano; p. 103) — Ler e escrever corretamente palavras com sílabas CV, V, CVC, CCV, identificando que existem vogais em todas as sílabas.
- **EF02LP05** (2º ano; p. 103) — Ler e escrever corretamente palavras com marcas de nasalidade (til, m, n).
- **EF02LP07** (2º ano; p. 103) — Escrever palavras, frases, textos curtos nas formas imprensa e cursiva.
- **EF12LP01** (1º e 2º anos; p. 101) — Ler palavras novas com precisão na decodificação, no caso de palavras de uso frequente, ler globalmente, por memorização.
- **EF12LP19** (1º e 2º anos; p. 113) — Reconhecer, em textos versificados, rimas, sonoridades, jogos de palavras, palavras, expressões, comparações, relacionando-as com sensações e associações.
- **EF15LP03** (1º ao 5º ano; p. 97) — Localizar informações explícitas em textos.
- **EI03EF02** (Educação Infantil, crianças pequenas; p. 51) — Inventar brincadeiras cantadas, poemas e canções, criando rimas, aliterações e ritmos.
- **EI03EF07** (Educação Infantil, crianças pequenas; p. 52) — Levantar hipóteses sobre gêneros textuais veiculados em portadores conhecidos, recorrendo a estratégias de observação gráfica e/ou de leitura.
- **EI03EF09** (Educação Infantil, crianças pequenas; p. 52) — Levantar hipóteses em relação à linguagem escrita, realizando registros de palavras e textos, por meio de escrita espontânea.

## Seleção por foco do pedido (decisão de produto, não é da BNCC)

A BNCC não organiza habilidades pelos níveis de escrita usados no Eleva. A correspondência abaixo apenas escolhe poucos itens para o contexto da IA e **precisa de revisão por profissional de alfabetização**.

- foco `pre-silabico`: EI03EF09, EF01LP04, EF01LP05, EF01LP06, EF01LP10
- foco `silabico-sem-valor`: EF01LP05, EF01LP06, EF01LP07, EF01LP09
- foco `silabico-com-valor`: EF01LP07, EF01LP08, EF01LP09, EF01LP13, EF01LP02
- foco `silabico-alfabetico`: EF01LP08, EF01LP02, EF02LP02, EF02LP04
- foco `alfabetico`: EF12LP01, EF02LP03, EF02LP04, EF02LP05, EF15LP03

## Relação com o aplicativo

Criação assistida de aulas: o backend envia somente os itens do foco escolhido, aceita na resposta apenas códigos enviados e guarda versão e hash do catálogo junto à proposta. Análise individual: os itens entram como contexto curricular separado das fontes do instrumento.
