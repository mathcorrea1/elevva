# Revisão dos percursos — 1.0.7 (8)

## Resultado

Trabalho real de Codex, Claude Code CLI e Antigravity CLI, integrado pelo Codex. [Coordenação 56](56-ux-percursos-apresentacao.md), [docente/acompanhamento 57](57-ux-docente-acompanhamento.md), [demais perfis 58](58-ux-gestor-estudante.md), [galeria](evidencias/ux-percursos-galeria.html). O APK 1.0.6 já baixado não incorpora esta revisão.

- **Professor:** Início / Alunos / Aulas / Trilhas / Perfil. Início com próximo passo, filtro opcional e acesso a relatórios/escolas. Sem atalhos repetidos de explorar/criar trilha ou cadastro induzido pela falta de filtro. Botões principais de mesma largura.
- **Alunos:** busca/cadastro no cabeçalho, lista compacta e ações secundárias. Escolher uma turma diretamente também informa sua escola; não seleciona aluno automaticamente.
- **Acompanhamento:** Registros / Atividades / Cadastro. Registros abrem primeiro para o adulto. Avaliação, observação, orientações, IA, histórico, credenciais, apoios e vínculos preservados. Relatório/pontos de atenção carregam quando necessários.
- **Gestor:** escola → indicadores → próximo passo → gestão. Ações de organização/relatórios conforme os dados e as permissões existentes.
- **Estudante:** uma ação principal de começar/retomar, conquistas agrupadas e acesso a todas as aulas. Trilhas vazias oferecem saída. Revisão independente corrigiu a falsa conclusão quando `next_task=null` com atividades bloqueadas por avaliação inicial; há teste específico.
- **Perfil:** configurações em seção própria, troca de espaço só com perfis disponíveis, ajuda e saída organizadas. RF009 e UC011 preservados.
- **Layout:** abas proporcionais sem dividir palavras; rolagem com fonte ampliada/contêiner estreito. Três indicadores em uma linha na fonte padrão; fonte grande reflui.

## Validação

- **148 testes frontend aprovados, 53 suítes**, execução completa `--runInBand`, 110,804 s, nenhum ignorado. Recibo privado `.eleva-local/ux-percursos-jest-final.json`, resumo público em `evidencias/ux-percursos-verificacoes.json`.
- Primeira execução: 146 passaram, cenário de 101 seleções RN excedeu 5 s. Mantidas todas as interações/asserções; busca pelo texto visível e orçamento de 20 s somente para esse cenário de volume. Nova suíte completa aprovada. Nenhum timeout de API alterado. Permanecem avisos de `act` da VirtualizedList no teste de biblioteca.
- Type-check e lint completos aprovados. Exportações web e Android JS/Hermes com endpoints HTTPS do EAS aprovadas; isso não é execução de APK.
- Navegador com três contextos e contas sintéticas separadas no Better Auth/SQLite **locais**: início docente, escolha direta de turma/filtro, Alunos/Aulas/Trilhas, acompanhamento/cadastro, construtor existente, relatórios escolares e caminho do estudante.
- 390 px: três perfis sem overflow horizontal nas telas verificadas. 320 px: escuro, contraste e fonte 1,5; aba Cadastro acessível por rolagem, sem overflow horizontal. 1366 px: gestão com navegação lateral. Preferências restauradas após o ensaio, sem salvar configuração remota.
- Outra aba restaura sua pilha/formulário; tocar novamente na aba ativa retorna ao destino principal. Retomar acompanhamento aberto não é escolher outro aluno automaticamente.

## Preservação e limites

Sem alteração de contratos, banco, migrations, grants, rubricas, fornecedor de IA ou publicação de conteúdo. Sem seed remoto ou nova chamada ao modelo. Dados e alterações anteriores preservados. Backend/identidade conservam a evidência da publicação 1.0.6; não foram novamente testados por completo nesta rodada de apresentação.

Sete capturas em `TCC Imagens/2026-12-14-percursos/` e galeria no repositório: web responsiva, dados fictícios. Teste físico Xiaomi/TalkBack/VLibras nativo depende do próximo APK; não há declaração de conformidade WCAG ou revisão linguística.

## Entrega

**Web 1.0.7 publicada e verificada**, fonte `7109f52cf6a0ecece79179a35d4f5aa3f6628dce`, deployment Railway `0b4d63cc-e021-45cf-a7ba-f289a4e4804a` em `SUCCESS`. Main enviada ao GitHub, autodeploy desligado. API e identidade preservadas, sem migration. [Recibo](evidencias/ux-percursos-publicacao.json).

Prova posterior à publicação: saúde da API, HTML e novo bundle HTTP 200; login web real com conta docente sintética, início com próximo passo, cinco destinos, lista de alunos e acompanhamento da Heloísa com as três seções inteiras em 390 px. [Captura online](evidencias/ux-percursos-online-professor-390.png). As provas dos três perfis/contraste/fonte descritas acima foram locais, não nativas.

Android preparado para próximo build: versão 1.0.7/code 8, mesmo pacote/processo de assinatura. Nenhum novo APK solicitado nesta rodada de revisão visual; o APK 1.0.6 (7) continua inalterado. Publicar web não atualiza um APK já instalado.
