# Candidato mobile 1.0.8 (9) — fechamento integrado

## Situação

O link publicado serve à apresentação com contas e dados controlados. Isso não é declaração de prontidão irrestrita para produção com crianças reais ou acessibilidade completa. API e APK 1.0.8 na fonte 8404b49; web com correção adicional exclusiva de navegador na fonte 6c3f667. APK 1.0.8 (9) concluído e inspecionado, sem execução em aparelho nesta rodada. [Roteiro de bolso](63-roteiro-mobile-matheus-alice.md), [conteúdo/UX](61-mobile-conteudo.md) e [cenário de dados](62-cenario-principal-banca.md).

## Implementado

- Início do gestor: resumo de todas as escolas autorizadas ou de uma escola filtrada; contagens sem duplicação calculadas no servidor. Escola/turma/equipe/matrícula permanecem em Escolas. Não é mais uma segunda lista de escolas no Início. Contrato aditivo, sem migration ou ampliação de acesso.
- Disponibilizar: ação principal no topo das ações de aula/trilha, com explicação curta e confirmação no rodapé fixo do seletor de destinatários. Uso separado de edição/compartilhamento, com abas Estudantes/Turmas/Vínculos e paginação. Compartilhar com professor não concede aluno; snapshots/histórico preservados.
- Gráficos: toque seleciona uma data e marca o desenho; consulta textual de um dia com números exatos e controles anterior/próximo. Escolher dia tem busca e sete datas por página; não expande toda a série em uma lista. Relatório individual e coletivo compartilham o recurso.
- Perfil → Apoio em Libras; estudante → Meu espaço → Libras. Guias públicos como entrada inicial; texto livre apenas adulto, com consentimento e bloqueio de contatos. Recurso web em frame isolado e WebView Android; nunca injeta o widget nas páginas privadas.
- Leitura com texto visível nos controles Ouvir/Parar/Repetir, mantida a restrição de conteúdo e habilidade. Documento web definido como pt-BR. Temas, fonte do aparelho e do app, contraste e redução de movimento preservados.

## Dados e percurso principal

Matheus mantém sua senha, identidade e perfis reais. Alice Martins, Escola Horizonte/Turma Descobertas, é a aluna sintética principal. Três aulas e a trilha Caminho das palavras de autoria de Matheus, uma aula concluída com tentativa/retry e outra retomável, duas observações novas e todos os registros anteriores preservados. Script aplicado e repetido sem duplicação, após backup PG18 verificado. Nenhuma chamada de IA, aprovação pedagógica nova, nível inventado, reset ou mudança de grants/identidades. Fonte: documento62 e recibo privado `main-scenario.local.json`.

O início da Alice também tem uma aula antiga em andamento; a demonstração principal deve entrar por Trilhas → Caminho das palavras. A associação da segunda aula pode ser concluída ao vivo, seguida da consulta ao relatório da mesma Alice. Não é necessário trocar para outra aluna.

## Verificação executada

- **341 testes:** 161 frontend/55 suítes na árvore final; 172 backend e 8 identidade na fonte congelada 8404b49, preservada nesses serviços. Todos aprovados em execução independente do Codex.
- Type-check, lint e exportações web/Android JS-Hermes aprovados, com endpoints HTTPS do EAS. Não houve atualização de stack.
- Provas visuais na web em largura de celular: gestor/resumo distinto de Escolas; gráfico com uma data e seletor de sete datas/paginação; menu de aula com Disponibilizar em destaque; uso separado com uma única janela e navegação por turma.
- VLibras: caminho Perfil → Apoio em Libras → guia Aulas → consentimento → player → traduzir executado; resposta real HTTP 200 do tradutor e canvas do avatar presentes. Serviço externo registra aviso de accelerometer bloqueado; nenhuma permissão de sensor foi liberada para contornar isso. Não é validação linguística nem execução em WebView físico.
- Os testes das telas feitos pelos agentes com mocks de 320 px/fonte 1,5/contraste são estruturais; não foram convertidos em prova visual nativa. A conferência física deve usar o APK final.
- Avisos remanescentes dos testes: `act` interno de VirtualizedList na biblioteca e depreciação Starlette/httpx no backend; nenhuma falha de teste foi ocultada.

## Acessibilidade e limites para a fala

Use a fala e o checklist do documento63. Fonte nativa acompanha o sistema; tema só acompanha o aparelho quando Sistema está selecionado. Alto contraste é opção separada. Redução de movimento acompanha o sistema e pode ser reforçada. Voz PT-BR depende do aparelho; texto e operação sem som continuam disponíveis. Rótulos/estados foram implementados, mas não declarar auditoria completa TalkBack/VoiceOver/WCAG. O avatar traduz trechos automaticamente; vídeos com interpretação humana não foram fornecidos.

Cadastro público com envio geral de e-mail continua dependente de domínio remetente verificado; as contas provisionadas da apresentação não dependem de criar conta ao vivo. Hospedagem, rede e serviços gratuitos têm limites; preserve resultados salvos e capturas como contingência. Não apresentar ganho pedagógico, diagnóstico ou revisão humana de cada conteúdo gerado que não tenha ocorrido.

## Publicação / APK

API Railway a6b7498d-b3ff-46ae-90b8-9d316f699470 e APK na fonte `8404b49692b84cc36998d42a065976d457b8f6c6`. Web final `6c3f667613beeec33cc8130ba6a486b6bc6c46ab`, deployment `52d38427-50e1-4b2b-9f43-151518b4633c`, SUCCESS. A correção posterior remove um portal fechado que podia bloquear cliques quando a redução de movimento interrompia a animação do painel; é exclusiva da web, mantendo o comportamento nativo do APK. Regressão automatizada e percurso real local/publicado executados: Libras → fechar → Sistema/reduzir movimento → contraste/fonte 1,5, sem janela residual ou bloqueio. Em 320 px, largura do documento 320 px; isso não é auditoria completa de reflow/contraste.

44 verificações HTTP remotas aprovadas com seis contas sintéticas, PDFs e negativas de acesso; resumo global também conferido. [Recibo remoto](evidencias/banca-mobile-smoke-remoto.json). Autodeploy desligado. Sem migration nova; identidade e serviço Libras preservados.

**APK 1.0.8 (9):** [download completo](https://expo.dev/artifacts/eas/Ys1S2ueECbYtvVCXC2DVBPeCxpDgxOuON9ezvAaPN9g.apk) · [build Expo](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/92c132bb-bb12-4e11-8f61-33a590a686bb). Cópia local `APK/Elevva-1.0.8-apresentacao.apk`, fora do Git. 99107290 bytes; SHA-256 `193cc8770150058aac6d3b014030deed67e556b775305710b959e61c0b63d513`. Inspeção somente leitura de ZIP/manifesto, assinatura v2/digest/certificado, mesmo assinante anterior, bundle Hermes/endpoints HTTPS e busca dos 25 valores privados conhecidos sem correspondência. [Recibo](evidencias/apk-expo-2026-12-14-108.json). Isso não substitui `apksigner`, instalação, TalkBack, áudio ou WebView no Xiaomi.

## Material para apresentar

[Roteiro Matheus/Alice, nove minutos de app](63-roteiro-mobile-matheus-alice.md) e [galeria móvel](evidencias/banca-mobile-galeria.html). A folha privada de acessos continua apenas em `identity/APRESENTACAO-MATHEUS.local.md`. Nenhuma senha foi embutida no APK, nas capturas ou neste documento. Capturas são da web responsiva, com cenário sintético, e não fotografias de execução Android.

Conferência adicional da Alice: GET remoto das análises retornou quatro resultados `completed`, origem `live`, modelo `openai/gpt-oss-120b`, sugestão e três recomendações cada. Resultado mais recente: 13/12/2026. Nenhuma revisão registrada; a interface de revisão é demonstrável, a aprovação não foi fabricada. Leitura somente, sem nova chamada ao Groq. Na regressão web final, Escape fechou o painel e devolveu o foco ao acesso de Libras.
