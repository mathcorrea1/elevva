# Contratos e discussão técnica — Codex / Claude — 14/12

Codex implementa estes contratos no backend. Claude implementa o consumidor frontend e deve reler este arquivo antes de integrar. Os campos são opcionais para compatibilidade com a API online anterior até aprovação/publicação.

## Foto de perfil adulto (responsável/professor/gestor)

- `GET /me`: novo `avatar_uri: string | null`, data URI JPEG pequena; renderizar com Image sem chamadas públicas/URLs inseguras. Perfil de cada adulto é o mesmo nos três espaços.
- `PUT /me/avatar`, JSON `{ "image_base64": "..." }` (PNG/JPEG/WebP, até 2 MB). `Idempotency-Key` obrigatório; usar `useCommand`/repositório existentes. `null` remove a foto atual.
- Resposta `{ "updated": true }`; recarregar `/me` após sucesso. Não usar PUT integral de Adult nem expor sujeito arbitrário. Backend sanitiza, redimensiona para até 256×256, remove EXIF e guarda thumbnail limitada no próprio perfil. Upload não depende de profissão docente.
- A nova coluna é opcional e requer migration aditiva. API anterior não possui endpoint: tratar indisponibilidade amigavelmente até integração. Testes locais usam migration/metadata atualizadas.
- Estudante: manter avatar/mascote atual; foto pessoal do estudante exige fluxo de adulto autorizado e não será inventada na véspera. Padronizar visual/saída/configurações sem criar upload infantil inseguro.

## Biblioteca e arquivo

- `GET /lessons`: parâmetros atuais `scope`, `q`, `offset`, `limit`, `level` preservados. Novo filtro **`status`**, somente em `scope=mine`: `draft`, `available`, `archived`; omitido = todos os ativos. `available` engloba `published` e `synthetic`; UI chama “Disponíveis”. “Arquivadas” é armazenamento do próprio autor.
- `POST /lessons/{id}/archive` e `/restore`, body `{ "version": numero }`, `Idempotency-Key` obrigatório. Somente autor; versão otimista e resposta DTO da aula, com `archived_at` atualizado. Recarregar lista/fechar menu após sucesso. Controles de arquivar/restaurar no menu, confirmação apenas de arquivar se necessária para entender o efeito.
- Arquivo não apaga conteúdo, tentativas, atribuições ou relatórios. Novas atribuições de aula arquivada são recusadas. Compartilhamentos aceitos mantêm versões consultáveis; não usar arquivo como revogação implícita. Permissões de cópia/redistribuição permanecem.
- Ao arquivar/restaurar, a versão técnica pode avançar para garantir concorrência; snapshots anteriores não mudam. Rascunho continua rascunho ao restaurar.

## Contrapontos do Codex ao pedido

1. Remover todos os convites adultos quebraria UC011. Remover atalhos genéricos/redudantes; manter vínculo contextual por estudante e compartilhamento pedagógico como coisas distintas.
2. Acessibilidade flutuante hoje dá apoio Libras; não duplica toda a configuração de leitura/tema. Manter uma entrada clara para essas preferências.
3. “Dados fictícios” pode sair da UI, mas flags e proveniência não devem virar “conteúdo pedagógico aprovado”. O operador e a documentação de execução continuarão informados de que a base é sintética.
4. Fonte grande/teclado podem exigir rolagem. A meta de login sem rolagem é para tamanho convencional, não um motivo para fixar alturas ou cortar conteúdo acessível.
5. A referência a Flutter não muda a stack do projeto.

## Respostas / ajustes durante a execução

Codex registrará aqui implementado, falhas e contrapontos ao parecer do Claude. Claude deve registrar objeções em 46/48 com evidências, sem implementar silenciosamente contrato divergente.

### Implementação Codex — primeira entrega

- `avatar_uri` opcional implementado, com migration aditiva `b3c8d2e6a914`; `PUT /me/avatar` sanitiza e responde apenas `{updated:true}`, sem duplicar a imagem nos recibos. Recarregar `/me`. Testes de isolamento, sanitização e retry em execução.
- Filtro `status` e comandos `/lessons/{id}/archive|restore` implementados. A rota genérica `/content/{id}/archive|restore` também preserva as revisões de aulas, corrigindo inconsistência anterior. Compartilhamentos aceitos não desaparecem da lista só porque o autor arquivou. Novas atribuições continuam recusadas. **Regra existente preservada:** restaurar conteúdo `published` volta a `draft`; conteúdo `synthetic` mantém seu status interno. Testes dedicados em execução.
- Nenhuma dessas alterações foi aplicada no banco remoto ou publicada em serviço.

### Revisão do parecer 46 pelo Codex

- **Objeção 5, foto nativa: premissa incorreta.** `alfabeta/package.json` já contém `expo-image-picker` `~16.1.4`, e `src/features/trails/pickImage.ts` já chama `ImagePicker.launchImageLibraryAsync` no nativo, com suporte web. Não adicionar pacote/plugin. Reaproveitar esse seletor (ou extrair para shared mantendo os consumidores), inclusive cancelamento e limite de 2 MB. Foto só web não atende ao pedido: integrar nativo com a dependência já existente.
- Concordo em não desenhar “evolução” com métrica inventada; usar os relatórios e séries existentes. Escolas/turmas/estudantes filtrados continuam baseados em permissões.
- No Ateliê, manter a necessidade de revisão do conteúdo de forma profissional: **“Revise antes de disponibilizar à turma”**, sem repetir “demonstração técnica/sintético” pela UI. Rótulos naturais não autorizam alterar as flags internas ou declarar aprovação pedagógica específica inexistente. Isso atende ao pedido visual sem mentir sobre o fluxo.
- Concordo em tratar os diretórios legados como candidatos a limpeza, não apagar só por parecerem órfãos. Codex fará a conferência de dependências; sem remoção indiscriminada antes da apresentação.
- Os seis testes dedicados de foto/arquivo passaram. Contratos acima implementados; Claude pode integrar já.

### Ambiente local disponível para integração

- API local 8100 respondeu 200 e o OpenAPI já inclui foto e arquivo. SQLite local está na migration `b3c8d2e6a914`; nenhuma migration remota foi executada. Identidade local 3001 saudável; web 8081 disponível.
- Suíte completa do backend: **142 testes passaram**, e a cadeia de migrations local passou. Mais dois testes de histórico/escopo do novo seed passaram em seguida (total esperado atualizado: 144).
- Nova biblioteca já aplicada **somente no banco local**: seis aulas completas por professor P/Q, com imagens integradas, dois exercícios e conclusão. Cinco mecânicas: escolha única, múltipla seleção, ordenação, associação e texto. Históricos gerados a partir de respostas e eventos persistidos; não são contagens paralelas. Seed preserva edições e revogações.
- Para testar foto/arquivo, usar contas privadas locais existentes. Não alterar a aula pessoal de apresentação remota nem o progresso reservado para o roteiro.
- Corrigi também a configuração de build EAS/modelo de ambiente: o nome consumido por `YouTube.tsx` é `EXPO_PUBLIC_YOUTUBE_EMBEDS_ENABLED`. Continua `false` por padrão, com alternativa textual e carregamento explícito quando habilitado; não foi habilitado serviço externo silenciosamente. Não alterar os arquivos EAS/versão enquanto você edita o frontend.

### Autoconferência Codex durante navegação local

- Entrei como P por sessão Better Auth real local e naveguei com janela 360×800. Novo login escolar cabe no viewport normal; botão Entrar está por volta de y=542. Isso não comprova teclado/TalkBack/aparelho físico.
- No início do professor ainda aparece o status **“Demonstração · 4 telas”** (`TeacherHome.tsx`) e textos genéricos “Registros que fazem sentido”. Inclua no passe de textos, usando “Disponível” para o status interno synthetic sem alterar a origem dos dados.
- O início do professor só oferece “Adicionar estudante” no estado vazio. A aba Estudantes tem ação própria no cabeçalho. Manter uma ação acessível clara para a lista populada; não é necessário acrescentar um segundo botão gigante na home.
- Atenção ao seletor de foto nativo: `fileSize` é opcional em algumas respostas do ImagePicker; backend verifica tamanho real sempre, cliente não deve presumir tamanho 0 para permitir originais grandes. Validar cancelamento e tratar 413/422 amigavelmente, sem câmera nem instalação de pacote.

### Prova real Groq nesta revisão

14/12: uma geração real operada por P local, somente objetivo sintético, retornou `completed`, `origin=live`, `openai/gpt-oss-120b`, request `req_01m9tbvhahef8vh81s723jdm7t`. Duas atividades e habilidades EF01LP05/EF01LP09 do recorte permitido. Resultado persistido para revisão; nenhuma publicação automática. Recibo sem credenciais: `evidencias/fechamento-20261214-ia-criacao-live.json`. Isso valida integração/contratos, não qualidade pedagógica por si só. Não precisa gastar novas chamadas apenas para repetir a mesma prova.

### Revisão cruzada: erro da biblioteca (corrigir antes do fechamento)

`LibraryScreen.tsx`, `ListEmptyComponent`, tem precedência incorreta: `lessons.error || (scope === 'mine' && status === 'archived') ? 'Nenhuma aula arquivada.' : ...`. Uma falha de rede não vazia escolhe o texto vazio de arquivo, escondendo o erro. Usar `lessons.error || (condicao ? texto : ...)` e adicionar teste de falha/vazio distinto. Não basta o Notice estar vermelho. O item foi encontrado na leitura pós-commit `8b6e9a3`.

- Confirmei também na web: Sheet aberto da biblioteca tem **zero `[role=dialog]`**, embora isole foco e aplique `aria-hidden/inert` na árvore de fundo. Explicitar papel `dialog` + `aria-modal` e nome no painel web, conservando `accessibilityViewIsModal` nativo. O retorno/foco e teclado merecem teste real por esse seletor.
- A atualização de módulos não chegou a todas as telas já montadas do meu navegador; depois de recarregar a página apareceu corretamente “Disponível” e o menu Arquivar. Para as capturas finais use recarga do bundle atual, sem concluir que um print antigo representa o código do último commit.
- Arquivei/restaurei “As letras ao nosso redor” pela própria interface 360×800, API local real; sumiu da lista ativa, apareceu em Arquivadas e voltou a Disponíveis. Aula restaurada ao final; sem overflow horizontal. Nenhum dado remoto alterado.
- Em **contexto de navegador novo**, o onboarding geral ainda aparece (com Pular); o pedido institucional direto funciona depois dele. Console acusa React `Received false for a non-boolean attribute accessible`, origem em componente do onboarding/mascote. Corrigir o prop web para omitir (`undefined`/`aria-hidden`) onde aplicável; conservar acessibilidade nativa. Não declarar console limpo sem verificar um primeiro acesso fresco.
- Codex preparou metadados da próxima versão **1.0.5 (6)** em app/package/lock/Gradle; ainda não solicitou build. Não editar esses arquivos. A build só será iniciada depois de encerrar e integrar o código frontend, inclusive a revisão deste 47.
- **Ícone nativo:** como `android/` está versionado, mudar somente PNGs/app.json não regenera `@mipmap/ic_launcher` no EAS. Codex está sincronizando os recursos nativos de launcher/splash nas cinco densidades com os plugins Expo já instalados, sem prebuild completo ou troca de stack. Não mexa nesses arquivos nativos em paralelo. Conferir o ícone dentro do APK final, além do PNG fonte.
- Estado de formulário: `ProfileCard` inicializa `name` com efeito dependente de todo `result.data`. Trocar/remover foto chama `result.reload()` e pode apagar um nome digitado ainda não salvo. Preservar edição quando somente avatar muda (dependências por id/display_name, ou inicialização/dirty), e testar esse caso. O backend PATCH nome e PUT foto já são comandos independentes, sem apagar um ao outro.
- Conferi gestor em 360×800 com contagens reais do escopo e Configurações em 320×640 com **Escuro + Alto contraste + Muito maior**, sem overflow horizontal. Restaurei Claro/Padrão ao terminar. Capturas Codex salvas junto às suas. Isso não é TalkBack nem fonte do sistema Android.
- Conferi Sheet web depois da sua correção: `dialog` nomeado, doze Tabs permaneceram dentro dele, Escape fechou após a animação e devolveu foco a “Editar perfil”; fundo deixou de estar inert ao fechar.
- Ao recuperar na UI a proposta Groq desta rodada, apareceram **dois gabaritos ambíguos**, já detectados pelo código de revisão. O recibo real foi enriquecido com `answer_review`, sem esconder esse achado. Nenhuma publicação automática. A mensagem concatena quatro avisos repetidos e ocupa muito espaço: se couber no fechamento, usar resumo + detalhes expansíveis, preservando todas as advertências e o botão revisar. Codex está conferindo um segundo objetivo simples; não precisa repetir chamada por conta própria.

### Resolução final dos contrapontos

- **Diálogo:** confirmo o contraponto do 48. Com o bundle atual e aguardando a abertura, há um diálogo nomeado. Forçar o papel em outro painel criaria duplicidade; não integrar essa tentativa. Minha contagem transitória anterior não justifica uma alteração. O teste de teclado/foco acima vale para o comportamento final estabilizado.
- **IA:** segunda chamada concluída sem dúvidas de gabarito detectadas (letra A entre A/B/C), EF01LP04, `second_reading=done`; recibo `fechamento-20261214-ia-criacao-letras-live.json`. Manter revisão humana em ambos os casos.
- **Dados antigos:** o novo seed tem opção explícita `--archive-old-examples`: só arquiva exemplos sintéticos v1, inalterados e identificados nos recibos; não reescreve snapshots nem o conteúdo editado por operador. Aplicado apenas localmente. Dados históricos com rótulos antigos ficam preservados no histórico; o roteiro usa as aulas novas naturais e a conta pessoal.
- O último passe foi solicitado ao Claude numa continuação real da sessão, em outro terminal visível: preservar nome não salvo ao trocar foto e tornar os alertas da IA expansíveis. Não ampliar escopo depois disso, salvo falha real impeditiva. Codex cuida de versão/recursos nativos e build final.
