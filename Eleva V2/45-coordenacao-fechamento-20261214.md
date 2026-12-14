# Fechamento solicitado no Xiaomi — 14/12/2026

Pedido integral vigente: `C:/Users/math_/.codex/attachments/fba8ece4-5c54-4416-8cde-c8856992fc1d/Pasted text.txt`. Leia inteiro, não apenas este resumo. Prazo: apresentação 16/12. Stack executada é React Native/Expo/TypeScript; a referência a Flutter é um lapso, não autorização para trocar a stack.

## Execução real em dupla

Branch compartilhada `feat/fechamento-tcc-20261214`, criada de `main` `89fd082`. Codex: coordenação, **backend**, avatar, arquivamento/contratos, seeds, validação e integração. Claude CLI: **todo frontend**, auditoria visual, navegação, textos, ícone e testes frontend. Nenhum dos dois deve alterar os arquivos do outro sem registrar necessidade. Não há outra sessão implementando.

Claude: leia o pedido integral, documentos 37/39/42/43 e contratos no **47-contratos-fechamento-20261214.md**. Leia a skill do ZIP `ux-ui-expert.skill`, entrada `ux-ui-expert/SKILL.md`. Escreva rapidamente **46-auditoria-claude-20261214.md**, com prioridades e contrapontos às escolhas abaixo, depois implemente sem esperar confirmação de rotina. Codex lerá seu parecer e escreverá respostas no 47; **releia o 47 antes de integrar foto/arquivo**. Ao terminar, use **48-entrega-claude-20261214.md** para mudanças, testes, capturas e dependências. Progresso visível no terminal; não parar só em recomendações.

## Prioridades de implementação frontend

1. Login: usuário/senha exclusivamente na versão nova; retirar uso de código e seu fallback transitório. Corrigir a causa da piscada (capabilities pendente não significa escolher fluxo legado). Manter “Precisa de ajuda para entrar?”. Reduzir rolagem normal sem cortar quando teclado/fonte grande; olho da senha sem caixa/borda extra, alvo confortável. “Solicitar uma apresentação” abre **diretamente** o formulário existente; sem etapa institucional intermediária. Manter responsável e retorno claro. Remover linguagem visível de demonstração/fictício/protótipo; sem transformar estados internos em aprovação pedagógica.
2. Navegação: ações “Adicionar estudante” devem abrir a aba Estudantes corretamente e acionar o formulário, não empilhar cópia sob Início. Respeitar Safe Area Android e status bar; Sheet/Modal sobre navbar. Retorno em escolhas e formulários. Loading visual padronizado e estados estáveis sem piscar dados anteriores.
3. Gestor: cabeçalho institucional objetivo; escolas/turmas com identificação, busca/filtros apropriados e indicadores com nomes claros. Não inventar métricas/percentuais. Manter escopo de autorização e contagens vindas dos eventos persistidos. Reaproveitar ContextPicker/relatórios, evitando novos dashboards genéricos. Agrupar ações, dar uma próxima ação clara.
4. Professor: preservar a estrutura boa; organizar a biblioteca por disponibilidade/rascunho/arquivo, usando os contratos novos do 47. Compartilhar conteúdo por identificador, copiar e redistribuir preservados. Refinar IA/BNCC e estados, sem substituir chamada real por mock.
5. Estudante: continuidade, aulas e trilhas primeiro; ícone compacto de leitura com label acessível e alvo >=44px, parar/repetir funcionando. Não ler gabarito ou alterar habilidade. Linguagem clara para outras idades. Texto ampliado, alto contraste, claro/escuro/sistema, teclado e redução de movimento preservados.
6. Perfil: nome/foto (contrato 47), identificador útil para compartilhamento, configurações e sair consistentes. Tirar “Minha conta adulta” e explicações técnicas. **O botão flutuante atual é Libras, não configurações gerais:** não remover leitura/tema do perfil por suposta duplicação. Vínculos por estudante permanecem para UC011; reavaliar os atalhos genéricos “Convites” no perfil.
7. Ícone APK: verificar os assets existentes e usar identidade/mascote oficial disponível; atualizar apenas imagens/paths necessários. Não inventar logo de parceiro nem trocar branding. **Não editar versões/package/eas/Gradle**: Codex fechará a release após integrar.

Revisar textos por finalidade/perfil, sem substituição cega de strings que mude o sentido. Cores/tokens existentes; não refazer app. Preserve requisitos originais e responsável, sem investir nele desproporcionalmente. Recursos ausentes devem ser explícitos para o operador, mas não poluir cada tela com jargão acadêmico.

## Decisões e limites

- Rotas de código existentes podem ficar temporariamente no backend para compatibilidade dos APKs anteriores. **Não fazem parte do novo fluxo e não devem aparecer na UI nova.** Não destruir tabelas/sessões ou testes legados só para fazer a suíte passar.
- Dados continuam sintéticos e identificados internamente. UI pode usar nomes naturais e rótulos “Disponível”, sem mudar flags técnicas `synthetic`, origem live/cache, confirmação humana ou inventar validação de conteúdo.
- Sem novos serviços, frameworks, animações pesadas ou pastas vazias. Não alterar credenciais/configuração de nuvem, não enviar mensagens a terceiros.
- Sem deploy/migration remota nesta execução delegada. O pedido vigente exige autorização antes de alterações online; Codex preparará o pacote concreto. Não gerar APK antes de encerrar o código. Git: commits temáticos apenas dos seus arquivos; sem push/main/reset/force ou inclusão de dados privados/ZIPs do usuário.
- Se houver dependência de backend não coberta pelo 47, escreva no 46 e continue os pontos independentes. Codex responderá no 47. Nenhum ator recebe acesso por aparência/profissão.

## Verificação

Navegar localmente (dados de teste) em 360×800/390×844 e 320×640 com texto máximo. Testar alternância rápida de login, formulários/teclado, perfis, navegação, gestor, construtor/arquivo, estudante e modais. Capturas `evidencias/fechamento-20261214-*`, sem senhas. Testes frontend, tipos/lint, build/export web quando estável. Se houver falha causada por regras, não remover o teste para obter verde. Só afirmar Android/TalkBack/aparelho quando efetivamente executado. Documentar limitações concretas, não prometer “100% conformidade”.
