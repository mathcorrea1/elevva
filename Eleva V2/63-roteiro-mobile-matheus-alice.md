# Roteiro de bolso — Matheus e Alice

**Atualização de 15/12:** para destacar criação de aulas com IA, análise e código, use o [guia65 — professor e IA](65-guia-professor-ia-codigo.md): sete slides, professor primeiro, dez minutos de app e contingência com propostas reais. O roteiro abaixo permanece como alternativa mais curta. O acesso da Alice foi simplificado a pedido do titular; a folha privada foi atualizada e as sessões anteriores encerradas, sem apagar progresso.

Use os slides por cerca de 8 minutos, o app por 9 minutos e deixe 3 minutos para fechamento/perguntas. Os dados são fictícios. Use somente o celular ou a web em largura de celular; não tente mostrar o aplicativo inteiro.

## Preparação

- Conta adulta: seu Matheus já existente, entrada **Escola**, mesma senha. **Perfil → Trocar espaço de trabalho** alterna Gestor e Professor, sem conta master que ignore permissões.
- Aluna principal: **Alice Martins**, **Escola Horizonte → Turma Descobertas**. Credenciais de estudante na folha local ignorada [APRESENTACAO-MATHEUS.local.md](../identity/APRESENTACAO-MATHEUS.local.md). Não projete a folha nem a envie ao repositório. No app, entre pela aba **Estudante**.
- O mapa da Alice pode aparecer como lista pela preferência de acessibilidade já configurada; é uma adaptação preservada, não perda de progresso.
- Faça um ensaio de navegação sem concluir a aula principal. Cada resposta confirmada e conclusão muda os registros reais. Não há reset para fabricar os mesmos números.
- Prefira **Railway**: o APK aponta para a mesma API remota. Localhost é desenvolvimento e seus dados podem diferir dos preparados na nuvem. Tenha as capturas como contingência.

## Percurso de nove minutos

| Tempo | Perfil e caminho | O que demonstrar |
|---|---|---|
| 0:00–1:00 | Matheus/Gestor → Início | Resumo das três escolas, sem somar pessoas repetidas. Escolas é outra área: estrutura, equipe e matrículas. Não crie instituições ao vivo. |
| 1:00–3:00 | Professor → Aulas → Palavras do quintal | Mostrar a versão, a ação principal **Disponibilizar**, escolher escola/turma e conferir destinatários. Não reenviar ou editar a versão durante a fala; os alunos já receberam. **Ver uso e destinatários** abre acompanhamento separado. |
| 3:00–3:40 | Professor → Trilhas → Caminho das palavras | Três aulas ordenadas; mostrar reutilização e sequência. Dados preparados pelo script protegido do documento62. |
| 3:40–5:40 | Sair → Estudante/Alice → Trilhas → Caminho das palavras → Palavras do quintal | Retomar a associação já em andamento. Relacionar GATO → G e PATO → P; confirmar e concluir se quiser mostrar uma entrega real. A aula seguinte será liberada pela sequência. Evite abrir Aprender para este passo: ele pode sugerir uma aula anterior que também está em andamento. |
| 5:40–6:40 | Sair → Matheus/Professor → Alunos → filtro Horizonte/Descobertas → Alice → Registros → Relatório | Mostrar o registro persistido. Consultar um dia do gráfico: ponto, setas ou **Escolher dia**, sem lista extensa. Se concluiu uma aula, o contador muda; não recite números antigos como fixos. |
| 6:40–8:00 | Perfil → Configurações e acessibilidade; depois Perfil → Apoio em Libras | Alternar tema/contraste/texto e usar **Ouvir instrução / Parar / Repetir**. Em Libras: guia Aulas → consentir → Abrir tradução → aguardar avatar → Traduzir trecho. No estudante, o acesso fica em **Meu espaço → Libras**. |
| 8:00–9:00 | Professor → Alice → Registros → Análise assistida por IA | Mostrar evidências, uma análise salva e os controles para revisão humana. As quatro análises existentes da Alice são live/Groq, mas ainda não têm revisão registrada; não dizer que já foram aprovadas. Se fizer uma chamada ao vivo, faça só uma; não dependa dela para fechar a apresentação. Falha de rede/cota: mostrar resultado salvo e sua data/origem. |

Para cinco minutos: gestor 30 s, aula/trilha 1 min, Alice retomando 1 min, relatório 1 min, acessibilidade/Libras 1 min e conclusão 30 s. IA pode ser mostrada como resultado salvo, sem geração demorada.

## O que falar de acessibilidade

> Implementamos texto que acompanha a configuração do aparelho, ampliação adicional no app, tema claro/escuro/do sistema, alto contraste independente, redução de movimento e leitura de instruções em português. Há rótulos e estados para tecnologias assistivas e alternativas por toque aos gestos complexos. O apoio em Libras usa tradução automática de trechos autorizados; não é interpretação humana de todo o aplicativo. Não afirmamos acessibilidade completa ou certificação WCAG.

- **Fonte do celular:** os textos React Native mantêm a ampliação nativa; layout extremo deve ser conferido no seu aparelho. Os números do gráfico têm consulta textual ampliável.
- **Tema do celular:** no app, selecione **Sistema** para acompanhar claro/escuro do aparelho. Alto contraste é uma opção separada do app. Reduzir movimento acompanha a preferência do sistema e pode ser reforçado no app.
- **Áudio:** síntese de voz do aparelho, não reconhecimento de fala. Precisa de voz PT-BR disponível e volume audível. O texto permanece visível e o apoio pode ser desligado.
- **TalkBack:** os rótulos foram implementados, mas a aceitação completa no Xiaomi exige conferir navegação, foco e operação reais. TTS não substitui leitor de tela.
- **Libras:** rede e serviço externo; apenas o trecho consentido é enviado. Guias públicos disponíveis ao estudante; texto livre só ao adulto. O widget está num frame web isolado (WebView no Android), não traduz a tela nativa inteira. Vídeos com interpretação humana ainda não foram fornecidos.

## Antes de entrar na sala

Instale o APK novo, teste login de Matheus e Alice, abra a trilha principal, ajuste áudio PT-BR e valide o avatar em Wi-Fi/dados. Mantenha bateria e internet. Abra o link publicado como alternativa ao APK. A prova técnica é de um cenário funcional controlado; não declare uso em produção com crianças reais ou ganhos de alfabetização medidos.

As bases técnicas destas afirmações são [React Native Text](https://reactnative.dev/docs/0.79/text), [AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo), [Expo Speech](https://docs.expo.dev/versions/latest/sdk/speech/) e [integração oficial do VLibras](https://www.vlibras.gov.br/doc/widget/installation/webpageintegration.html). A validação da aplicação desta rodada está registrada no documento64.
