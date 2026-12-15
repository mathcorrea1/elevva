# Candidato mobile 1.0.8 (9) — fechamento integrado

## Situação

O link publicado serve à apresentação com contas e dados controlados. Isso não é declaração de prontidão irrestrita para produção com crianças reais ou acessibilidade completa. A versão anterior online é 1.0.7; a publicação e o APK desta revisão serão registrados ao terminar. [Roteiro de bolso](63-roteiro-mobile-matheus-alice.md), [conteúdo/UX](61-mobile-conteudo.md) e [cenário de dados](62-cenario-principal-banca.md).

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

- **340 testes:** 160 frontend/55 suítes; 172 backend; 8 identidade, todos aprovados em execução independente do Codex sobre a árvore congelada.
- Type-check, lint e exportações web/Android JS-Hermes aprovados, com endpoints HTTPS do EAS. Não houve atualização de stack.
- Provas visuais na web em largura de celular: gestor/resumo distinto de Escolas; gráfico com uma data e seletor de sete datas/paginação; menu de aula com Disponibilizar em destaque; uso separado com uma única janela e navegação por turma.
- VLibras: caminho Perfil → Apoio em Libras → guia Aulas → consentimento → player → traduzir executado; resposta real HTTP 200 do tradutor e canvas do avatar presentes. Serviço externo registra aviso de accelerometer bloqueado; nenhuma permissão de sensor foi liberada para contornar isso. Não é validação linguística nem execução em WebView físico.
- Os testes das telas feitos pelos agentes com mocks de 320 px/fonte 1,5/contraste são estruturais; não foram convertidos em prova visual nativa. A conferência física deve usar o APK final.
- Avisos remanescentes dos testes: `act` interno de VirtualizedList na biblioteca e depreciação Starlette/httpx no backend; nenhuma falha de teste foi ocultada.

## Acessibilidade e limites para a fala

Use a fala e o checklist do documento63. Fonte nativa acompanha o sistema; tema só acompanha o aparelho quando Sistema está selecionado. Alto contraste é opção separada. Redução de movimento acompanha o sistema e pode ser reforçada. Voz PT-BR depende do aparelho; texto e operação sem som continuam disponíveis. Rótulos/estados foram implementados, mas não declarar auditoria completa TalkBack/VoiceOver/WCAG. O avatar traduz trechos automaticamente; vídeos com interpretação humana não foram fornecidos.

Cadastro público com envio geral de e-mail continua dependente de domínio remetente verificado; as contas provisionadas da apresentação não dependem de criar conta ao vivo. Hospedagem, rede e serviços gratuitos têm limites; preserve resultados salvos e capturas como contingência. Não apresentar ganho pedagógico, diagnóstico ou revisão humana de cada conteúdo gerado que não tenha ocorrido.

## Publicação / APK

Pendente de registro após publicação e inspeção do artefato. Autorização vigente permite publicar main/API/web e preparar APK, sem plano pago. Autodeploy permanece desligado. Nenhuma migration nova; identidade e serviço Libras não precisam ser reconstruídos.
