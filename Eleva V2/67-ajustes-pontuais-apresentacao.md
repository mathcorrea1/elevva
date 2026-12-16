# Últimos ajustes de apresentação — 16/12/2026

Escopo solicitado: preservar a interface e a landing aprovadas e corrigir somente entrada do estudante, atalhos redundantes e o tradutor em Libras. Não houve alteração de banco, autenticação, regras pedagógicas, gabaritos, progresso, conteúdo ou serviços de IA.

## O que mudou

| Ponto | Ajuste final |
|---|---|
| Entrada do estudante | “Seu espaço”, com título e ícone de áudio em uma linha e instrução em largura inteira abaixo. O título tem uma linha em 320/390 px com fonte padrão. |
| Áudio da entrada | Ícone com alvo mínimo de 52×52 px e nome acessível Ouvir instrução/Parar leitura/Repetir instrução. O modo compacto é específico desta chamada; outros controles de leitura mantêm o texto. |
| Início do professor | Retirados Sua turma, Filtrar por turma e a prévia dependente desse filtro, inclusive a consulta dispensável de contexto. Rascunho, criação manual/IA, relatórios e escolas/turmas continuam acessíveis. Alunos e seus filtros permanecem na aba própria. |
| VLibras adulto | Abre em Digitar instrução. Guias prontos continua como alternativa, agora com botões distribuídos em linhas, sem faixa horizontal na seleção de guias. Consentimento e bloqueio de contatos permanecem. |
| VLibras estudante | Continua restrito aos guias públicos. Não ganhou campo de texto livre. |
| Vincular por código | Removido o atalho da listagem principal. Perfil → Meu identificador → Vincular estudante por código conserva o aceite de convites; no cadastro individual, gestão de vínculos e permissões permanece. |

A operação de vínculo continua necessária à colaboração N:M e ao UC011/F02; removê-la integralmente retiraria o aceite explícito de um adulto convidado. A mudança foi só de localização e de mensagem do estado vazio, sem alterar grants, permissões ou endpoints.

## Validação

- **163 testes frontend / 55 suítes aprovados**, incluindo fluxo de login sem envio duplicado, áudio compacto com ouvir/parar/repetir, permissão de leitura, abertura padrão adulta em digitação, consentimento, bloqueio de contatos, restrição do estudante e aceite de convite por navegação do Perfil. O caso de Libras foi reexecutado após ajuste exclusivamente de tipagem no teste.
- Type-check e lint aprovados. Exportações web e Android JS/Hermes aprovadas com endpoints HTTPS. Cache local do Metro foi limpo para evitar reutilizar transformações de uma configuração de desenvolvimento anterior; nenhum pacote/versão/serviço foi instalado.
- Revisão independente de código por outro agente Codex: nenhum bloqueador nos nove arquivos, confirmando a permanência de aceite de convites e estados do áudio. Não houve execução do Antigravity nesta rodada.
- Prévia temporária local do build com API publicada, seguida de conferência real no Railway. Sem mocks apresentados como persistência.
- **21 verificações HTTP remotas aprovadas**: landing/arquivos idênticos aos aprovados, redirect, app, health, arquivos inexistentes e isolamento do frame de Libras.
- Entrada publicada: 320 e 390 px sem overflow horizontal; título com altura de uma linha e botão de áudio de 52×52 px, sem texto visível mas com nome acessível.
- Professor: sessão preservada, início simplificado, Aulas e criação com IA acessíveis sem gerar uma proposta, lista de alunos mantém filtro e perde o atalho de convite. Perfil abre o modal de aceite, sem enviar código ou criar vínculo.
- Gestor: sessão e Visão geral preservadas; relatórios continuam com Filtrar por turma e período.
- Alice: sessão preservada ao recarregar e Caminho das palavras visível; Meu espaço → Libras mantém guias sem digitação. Nenhuma aula foi iniciada, respondida ou concluída.
- Libras adulto: Digitar instrução inicialmente selecionado; teste real com “Leia a palavra com atenção e marque a letra inicial.”, consentimento, avatar e HTTP **200** em `/translate` no serviço oficial. Sem chamada ao Groq.
- Guias publicados: os quatro botões ficam dentro do painel em 320 px com fonte adicional 1,5×; documento com scrollWidth de 320 px. Fonte do navegador de teste restaurada para padrão sem salvar preferências da conta.

Os testes do leitor de voz comprovam o contrato com o adaptador. O ambiente de navegador automatizado não disponibilizou vozes para confirmar som audível; ouvir no computador/projetor e no aparelho continua sendo conferência do grupo. Esta rodada não acrescenta certificação de acessibilidade ou revisão linguística da tradução.

## Publicação

- Commit de produto: `a432e603bd0544855c72297da219e88709d3281d`.
- Railway, somente serviço **web**: `32410689-b8a4-4346-a40c-d668f834fd07`, **SUCCESS**.
- Rollback disponível e confirmado antes de publicar: `ae25d373-b10d-4be5-82c4-27e1e1a26db8`, fonte `7ce64fe` (landing aprovada).
- API, identidade e Libras preservaram seus deployments anteriores; variáveis e deploy automático não foram alterados. Não houve migrations, seed/reset, troca de senha ou geração de IA. As sessões usadas são as sintéticas já autorizadas.
- Landing e modo apresentação sem alterações de código. APK1.0.8 continua sendo o arquivo anteriormente gerado: os retoques desta rodada estão no código e na web publicada, não nesse APK já instalado. Nenhum novo APK foi solicitado.

### Abrir hoje

- [Landing](https://web-production-56933b0d.up.railway.app/apresentacao/)
- [Modo apresentação](https://web-production-56933b0d.up.railway.app/apresentacao/demo.html)
- [App direto](https://web-production-56933b0d.up.railway.app/)

Se a aba estava aberta antes do deploy, aguarde o app aparecer e use **Recarregar** no modo apresentação; no acesso direto, Ctrl+F5. Uma aba de teste manteve o HTML/bundle anterior em cache até esse recarregamento, que preservou a sessão. Não é necessário sair, trocar senha ou limpar dados.

Não ampliar o escopo antes da defesa. Conferir apenas a conta pessoal de Matheus, áudio/projetor e APK de reserva, conforme o [roteiro65](65-guia-professor-ia-codigo.md). Os dados de demonstração continuam compartilhados: ensaiar sem concluir a aula principal de Alice.

## Evidências

- [Verificações HTTP](evidencias/apresentacao/ajustes-finais-http-20261216.json)
- [Recibo de testes/publicação](evidencias/apresentacao/ajustes-finais-20261216.json)
- [Entrada publicada](evidencias/apresentacao/11-entrada-ajustada-online.png)
- [Tradução digitada publicada](evidencias/apresentacao/12-libras-digitado-online.png)
- [Guias em 320 px/fonte ampliada](evidencias/apresentacao/13-guias-320-fonte-ampliada-online.png)

Capturas da web real e dados sintéticos; não são evidência de um APK novo.
