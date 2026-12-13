# Fechamento visual e funcional — 09/12/2026

O usuário quer finalizar/publicar o app e gerar APK ao final desta rodada. Autorizou ajuda do Claude. Codex cuida dos testes de backend, publicação Railway, provas online e APK; você é o único editor do frontend enquanto esta tarefa roda.

## Informação nova do usuário

O grupo confirmou avaliação do aplicativo como um todo pelo pedagogo e participantes; os dados foram excluídos depois. O usuário considera essa validação concluída, quer enviar a versão nova depois e pediu foco no produto. Não trate ausência de registros no banco como prova de que não aconteceu. Não reabra uma rodada de perguntas documentais, não edite o TCC para inventar resultados e não use essa declaração para marcar automaticamente uma rubrica/conteúdo específico como aprovado ou liberar dados reais. A base BNCC existe no backend; mantenha revisão humana da IA e limites atuais. Documentação acadêmica será revista após a apresentação.

## Sua entrega nesta rodada

Leia 37 (incluindo resolução), 39 e o código vigente. As correções A1/A2/B1–B4 foram commitadas em `cd1b0ad`; não refaça. Confira Git e preserve o material TCC e imagens do usuário.

Faça uma última revisão **focada** na usabilidade que possa impedir a apresentação: login Estudante/Escola/responsável; navegação por perfil; Aulas/Estudantes em 320/360/390 px com fonte grande, claro/escuro/alto contraste; construtor/atribuição; jornada/executor e retorno depois da conclusão. O 37 já percorreu a maior parte: reaproveite evidências, teste novamente os pontos corrigidos e só amplie se houver problema concreto. A tela Trilhas continua referência visual.

Pode corrigir bugs e acabamento no **frontend**, com foco em cabeçalhos, ações alcançáveis, menus e diálogos, erros claros, loading/vazio e hierarquia. Evite redesign amplo, funcionalidades novas e mudanças pedagógicas. Investigue a barra adulta que exige rolagem horizontal com fonte máxima em tela estreita: mantenha destinos alcançáveis por toque/teclado e preserve texto ampliado e rótulos. Se a solução existente for aceitável e não houver correção segura pequena, registre a condição em vez de criar nova navegação. Não remova nem reduza fonte do sistema para caber.

Se encontrar falha de backend, registre reprodutor para Codex; **não altere backend, migrations, env, identidade, Docker ou configurações de release** nesta execução. Não edite app.json, eas.json, Gradle ou package versions: Codex fará a versão final depois. Não configure serviços ou envs, não gere APK nem faça deploy.

Use ambiente local (inicie pelo script existente se necessário, sem banco remoto). Capturas com dados fictícios e sem credenciais em `Eleva V2/evidencias/fechamento-2026-12-09-*`. Não apague dados locais do usuário nem os arquivos fornecidos. Não use screenshots com senha visível. Teste as correções com testes significativos, tipos/lint e suites frontend; registre comandos/resultados. Não declare Android/TalkBack/iOS validados por screenshots web.

Grave **`42-fechamento-ux-2026-12-09.md`**, curto, com o que foi verificado/corrigido, testes, capturas e riscos concretos. Faça commit **somente** de seus arquivos de frontend, testes, evidências e relatório, se a ferramenta permitir; não inclua arquivos staged de Codex. Não faça push, pois Codex publicará o conjunto após a revisão. Não contorne rejeição de ferramenta. Ao terminar, mantenha o terminal visível e diga claramente que terminou para Codex poder fechar a release. Não encerre só com plano e não prolongue em auditoria indefinida: conclua o escopo delimitado.
