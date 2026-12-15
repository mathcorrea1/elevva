# Prompt para os slides — apresentação de 20 minutos

Data: 14/12/2026. Apresentação: 16/12. Este arquivo traz **um prompt pronto**; os slides ainda não foram gerados.

## Anexe no Claude junto com o prompt

| Anexo | Arquivo | Para quê |
|---|---|---|
| TCC | o PDF final do TCC; sem ele, `TCC-Eleva-md/TCC-Eleva.md` | origem: problema, objetivo, público, requisitos |
| Validação técnica | `Eleva V2/64-entrega-mobile-banca.md` | o que foi de fato feito, testado e o que falta |
| Lumi | `alfabeta/src/assets/mascot/lumi-welcome-v1.png` | mascote (use sobre fundo claro e confira a borda) |
| Logo/ícone | sua logo oficial, se tiver; senão `alfabeta/src/assets/images/icon.png` | identidade. O repositório não tem arquivo de logo oficial |
| Capturas | os PNG selecionados de `TCC Imagens/2026-12-14-banca-final/` | telas reais (web responsiva, dados sintéticos) |
| Exemplo de slides | o seu modelo | **somente estilo** |

Não anexe `.eleva-local/`, `.env`, folhas de acesso ou qualquer arquivo com senha.

## Antes de colar, confira três pontos

1. **Publicação:** complete a linha `SITUAÇÃO DA PUBLICAÇÃO` somente depois da confirmação do Codex e de testar você mesmo.
2. **Validação com pedagoga:** o usuário já relatou avaliação geral do app. Trate-a como relato qualitativo, coerente com a seção 9.4 do TCC, sem inventar participantes, medidas ou validação das respostas futuras da IA.
3. **Nome:** o app usa **Elevva**; o texto do TCC usa **Eleva**. O prompt adota "Elevva"; ajuste se a banca esperar a grafia do documento.

## Prompt

```text
Crie a apresentação de defesa do meu TCC sobre o Elevva, um aplicativo educacional de apoio à alfabetização infantil. Escreva tudo em português do Brasil.

SITUAÇÃO DA PUBLICAÇÃO: API/web 1.0.8 publicadas no Railway; APK 1.0.8 (9) concluído e inspecionado, ainda sem aceite físico desta versão. 341 testes automatizados e 44 verificações HTTP remotas aprovados. Consulte os documentos 63/64 e as capturas móveis finais. Não declarar produção irrestrita, certificação de acessibilidade ou testes Android não executados.

ENTREGÁVEIS
- PPTX 16:9 editável: textos, caixas e diagramas como objetos nativos, nunca o slide inteiro como imagem.
- PDF idêntico ao PPTX.
- Roteiro de fala: nas notas do apresentador de cada slide e também em um documento separado.
Se você não tiver ferramenta para gerar PPTX ou PDF, diga isso claramente e entregue o conteúdo slide a slide, com layout descrito, notas e posição das imagens. Não afirme ter gerado um arquivo que não gerou.
Antes de entregar, renderize os slides, confira cortes, sobreposições, legibilidade à distância e contraste, e corrija.

FONTES, EM ORDEM
1. O TCC anexado é a origem do problema, do objetivo, do público e dos requisitos.
2. Os documentos 53 (base), 59 (revisão anterior) e 64 (fechamento mobile 1.0.8) informam o que foi implementado, testado e o que falta. Use os documentos63/64 para os caminhos atuais e o 54 para a publicação da base. Onde o TCC divergir, não converta promessa em teste executado.
3. O exemplo de slides anexado serve apenas como referência de estilo (composição, ritmo, hierarquia). Não copie textos, números, nomes, logos, imagens nem contexto dele.
Se algo não estiver nas fontes, não inclua. Pergunte ou marque como [confirmar].

IDENTIDADE
- Educacional, limpa, azul e branco, com bom contraste; pouco texto por slide; fonte de no mínimo 20 pt no corpo.
- Use a Lumi (capivara) e o logo/ícone anexados, sem redesenhar nem gerar outros personagens. Lumi com parcimônia (capa e transição para a demonstração).
- Use somente as capturas anexadas como telas do app. Legende: "Web responsiva, dados sintéticos". Não as apresente como telas de um aparelho Android, não as recrie e não altere seu conteúdo.

TEMPO TOTAL: 20 minutos
- 0:00–8:30: 6 slides
- 8:30–17:00: demonstração do aplicativo ao vivo
- 17:00–20:00: fechamento e perguntas (volta ao slide 6; sem slide novo)

EXATAMENTE 6 SLIDES

Slide 1 — Problema e objetivo (1:20)
Capa integrada: título, autores, orientador e universidade conforme o TCC. Problema: dificuldade de responsáveis e educadores acompanharem, de forma eficaz e compartilhada, a alfabetização (TCC, seção 5.1). Objetivo (seção 1.1), resumido em uma frase. A pesquisa de demanda do TCC pode ser citada apenas com o número e a redação que constam nele (capítulo 3), deixando claro que mede interesse declarado, não avaliação do aplicativo.

Slide 2 — Usuários e fluxo (1:30)
Gestor escolar, professor, responsável e estudante, com o que cada um faz. Fluxo visual: escola → turmas → alunos; aula/trilha → distribuição → execução → registros → relatórios. Destaque: o acesso depende de vínculo verificado no servidor; cargo, escola ou matrícula sozinhos não dão acesso aos dados de um aluno.

Slide 3 — Arquitetura (1:40)
Diagrama editável: app e web em React Native, Expo e TypeScript → Better Auth (identidade de adultos, serviço separado) e API FastAPI → PostgreSQL no Neon. Railway hospeda os serviços. A IA (Groq, modelo openai/gpt-oss-120b, modelo pronto) é chamada somente pela API; a chave nunca fica no aplicativo. Não desenhe componentes que não estejam nas fontes.

Slide 4 — Acessibilidade e IA com revisão humana (1:50)
Acessibilidade: tema claro/escuro, alto contraste, texto ampliado, movimento, leitura em voz alta e Libras (VLibras, tradução automática de trechos, com consentimento, dependente de rede).
IA: apoia a criação de aulas e a análise de evidências, com contexto da BNCC recuperado pelo servidor; valida a saída; o adulto revisa. A análise coletiva usa dados agregados, sem nomes. A IA não diagnostica, não define nível sozinha e não publica nada. O recorte da BNCC usado não é a BNCC inteira.

Slide 5 — Resultados e limites (1:20)
Fechamento mobile 1.0.8: "341 testes aprovados: 161 do aplicativo em 55 suítes, 172 backend e 8 identidade", todos reexecutados nesta rodada (documento64). Não some a esse número as medições históricas dos documentos53/59. Tipos, lint e exportações web e Android (JS/Hermes) aprovados. Percursos sintéticos verificados no navegador; 44 verificações remotas da rodada 1.0.8 estão no recibo banca-mobile-smoke-remoto.json (documento64).
Na mesma tela, com o mesmo destaque, os limites: quantidade de testes não é cobertura; sem auditoria WCAG; TalkBack e VoiceOver não verificados; execução no Android da nova versão pendente, salvo confirmação minha; qualidade pedagógica das sugestões da IA e da tradução em Libras não comprovada.
O TCC registra 92 testes em 19/11/2026: é uma medição anterior; não some nem misture os dois números.
Validação com pedagoga (TCC, seção 9.4): o usuário informou que o app foi avaliado de forma geral. Apresente como relato qualitativo, sem nome no slide, percentual, número inventado de participantes ou alegação de ganho de aprendizagem. Não extrapole para qualidade comprovada de toda geração da IA.

Slide 6 — Conclusão e demonstração (0:50)
Síntese: um fluxo único e rastreável entre criação, execução e acompanhamento, com decisão pedagógica humana. Transição: "Vamos ver no aplicativo", com o percurso gestor → professor → estudante → acessibilidade e Libras → IA com evidências e revisão. Este slide permanece na tela durante as perguntas.

PROIBIDO
- Inventar número de participantes, pesquisas, depoimentos, métricas de alunos, ganhos de alfabetização, satisfação ou desempenho em produção.
- Afirmar qualidade pedagógica comprovada, conformidade WCAG, compatibilidade verificada com TalkBack/VoiceOver, nível de escrita atribuído automaticamente pela IA, tradução universal em Libras ou uso por escolas clientes.
- Prometer funcionalidades, lojas, planos comerciais ou prazos novos.
- Mostrar senha, token, endereço de banco, console de serviço ou dado pessoal de aluno.

NOTAS DO APRESENTADOR, PARA CADA SLIDE
- Fala natural em primeira pessoa do plural, cabendo no tempo (cerca de 130 palavras por minuto).
- Tempo inicial e final.
- Qual captura usar e de onde vem a informação (arquivo e seção do TCC ou do documento 53). Não invente número de página.
- Uma frase de transição.

NO DOCUMENTO DE ROTEIRO, INCLUA TAMBÉM
1. Demonstração de 8:30 com tempos:
   - gestor: relatórios e filtro (1:15)
   - professor: aula, trilha e distribuição à turma (2:30)
   - estudante: retomar, responder e concluir (2:15)
   - professor: o mesmo resultado no relatório (0:40)
   - acessibilidade e Libras (1:00)
   - IA: evidências e revisão (0:50)
2. Versão curta de 5 minutos, caso falte tempo.
3. Contingências: sem rede ou cota de IA, mostrar um resultado já salvo com a data; VLibras indisponível, manter texto e leitura; celular falhar, usar a web.
4. Fechamento (cerca de 1 min) e até 8 perguntas prováveis da banca, com respostas curtas apoiadas nas fontes, incluindo as limitações.
```

## Fontes para conferência

- Problema, objetivo, público e conceito: `TCC-Eleva.md`, seções 1.1–1.3 e 5.1 (páginas 19, 22 e 39 do PDF).
- Tecnologias, arquitetura e IA: seções 8.1, 8.2 e 8.4 (páginas 61, 63 e 68).
- Qualidade e relato de uso: seção 9.4 (página 98).
- Feito, testado e limites: [documento 53](53-validacao-estabilizacao-20261214.md).
- Capturas: [galeria 1.0.6](evidencias/estabilizacao-20261214-galeria.html).
- Divisão de tempo anterior e contingências: [documento 44](44-roteiro-apresentacao-20-minutos.md).

Depois de receber os slides, confira os números contra o documento 53, abra o PPTX para ver se continua editável e ensaie com cronômetro.
