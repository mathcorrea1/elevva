# Entrega da versão para apresentação — 13/12/2026

## Produto publicado

Web: **https://web-production-56933b0d.up.railway.app/**.

Último fechamento visual do Claude: commit `515b433`, com navegação acessível, cabeçalhos e construtor corrigidos, [relatório 42](42-fechamento-ux-2026-12-09.md). A versão Android foi atualizada para **1.0.4, código 5**, fonte `d0646a7`, preservando a stack e a assinatura remota existente.

Deploy web `8c72fef6-e815-49df-933e-5a431b913a90`: **SUCCESS**, fonte `d0646a7`. API permanece em `2c8141c` e identidade em `bd7432c`, já implantadas e saudáveis. Não houve nova migration nesta rodada. Autodeploy continua desativado; não foi contratado plano nem provisionado outro serviço.

Build Android Expo: `a06a3a06-cb8d-4245-81c0-d304a25c1a7d`, **FINISHED** em 13/12/2026. APK baixado em **`APK/Elevva-1.0.4-apresentacao.apk`** (98.653.766 bytes).

Download direto: https://expo.dev/artifacts/eas/jKGR07rdWmqkIjXU3ofSk7C503npVvI3ja1FSr9xACg.apk

Inspeção estática aprovada: pacote `com.elevva`, versão 1.0.4/código 5, não depurável, CRC do ZIP e assinatura v2/content digest conferidos, certificado igual ao APK anterior e permissões câmera/microfone/sobreposição/armazenamento antigo ausentes. Nenhuma ocorrência dos valores privados conhecidos nas entradas descompactadas. SHA-256 `d72be9213ace8e304959649b922618477d5233bc99d886a7ba6d7e93f5a3a6f9`. [Recibo completo](evidencias/apk-expo-2026-12-13.json). Isso não substitui instalar/ensaiar no aparelho.

## Conta pessoal e cenário

- Conta existente e com e-mail verificado: **Matheus Correa**. E-mail e senha atual preservados; não houve redefinição nem criação de login paralelo.
- Concessões explícitas sobre **3 escolas e 22 estudantes fictícios do seed**, para demonstrar gestão e acompanhamento. Cadastros anteriores da própria conta foram preservados; por isso a listagem geral pode conter mais estudantes do que os 22 preparados.
- Entrada pela aba **Escola**; gestor como contexto padrão. Perfil → **Trocar espaço de uso** permite Professor, Responsável e Gestor escolar. Essa troca não amplia permissões.
- O usuário confirmou o login, e o Codex verificou a sessão real no navegador: `/me` respondeu com Matheus Correa e gestão habilitada. Navegação Professor → Responsável → Professor → Gestor foi percorrida; a conta ficou novamente em Gestor e com profissão docente para a demonstração.
- O relatório da Alice respondeu HTTP 200 com quatro atribuições, três já concluídas e a aula nova pendente; a listagem de análises respondeu HTTP 200 e contém resultado real `live`. A conta pessoal vê também um cadastro próprio anterior, preservado, além dos 22 estudantes preparados.
- Sem conta superusuária genérica, endpoint de bypass ou acesso automático a escolas reais. As autorizações foram configuradas apenas no conjunto sintético conhecido.
- Aula **Pequenas descobertas**, de autoria da conta Matheus, com introdução, escolha única de letra inicial, ordenação de sílabas e conclusão. Atribuída à Alice; estado inicial preservado e nenhuma resposta submetida durante a preparação.
- O login real da Alice foi testado pela API e pela interface web, com aula disponível e bloqueio de recursos adultos. A conta Heloísa continua como alternativa para testes livres.
- Acessos em **`identity/APRESENTACAO-MATHEUS.local.md`**, privado e ignorado pelo Git. Não projetar senhas nem incluir essa folha no TCC.

Backup anterior à configuração de apresentação: PostgreSQL custom dos schemas `eleva` e `eleva_identity`, salvo em `.eleva-local/backups/`, SHA-256 `b00387b551342eea57cd10d8efb7903cef1c4c1174e27ad934ed7e836ec472f2`. A configuração de permissões foi transacional; o estado anterior ficou preservado em arquivo privado. Não se trata de mudança no DER.

## Verificações desta rodada

- **135 testes backend, 73 frontend em 32 suítes e 8 identidade: 216 aprovados.** TypeScript e ESLint sem erros. A quantidade não mede cobertura.
- Varredura do arquivo exato de envio ao Expo: **363 arquivos**, sem ocorrência dos valores privados conhecidos; somente a raiz mobile e a política de upload, sem backend, banco ou envs.
- Fluxo remoto com seis contas reais de demonstração: isolamento, avaliação sintética, cinco mecânicas, compartilhamento sem liberar o estudante, atribuição, rascunho/retomada, conclusão idempotente, relatório/PDF privado e revogação. Recibo privado do percurso e resumo da release preservados.
- Nova análise Groq `openai/gpt-oss-120b`, `origin=live`, em 13/12, sobre evidências inteiramente fictícias da Alice. Resultado salvo para a apresentação; nada publicado automaticamente.
- Capturas publicadas em `evidencias/presentation-2026-12-13-*.png`: estudante com a aula pronta e conta pessoal nos espaços de professor, responsável e gestor.

## Apresentação

Usar o [roteiro de 20 minutos](44-roteiro-apresentacao-20-minutos.md): **10 min de slides, 7 min de aplicativo e 3 min de fechamento**. Aula, contas e análise já estão preparados; não criar conteúdo ou configurar serviços ao vivo.

O usuário confirmou avaliação geral pelo pedagogo e testes anteriores com participantes, cujos dados foram apagados. Essa informação é a referência atual do grupo; a ausência de dados no banco não demonstra que a avaliação não ocorreu. Não foram reconstruídos dados pessoais, resultados ou números dos participantes. A documentação acadêmica será atualizada pelo grupo após a apresentação, conforme solicitado.

## Limites técnicos práticos

Instalação, TalkBack, teclado virtual e reprodução nativa devem ser ensaiados no aparelho que será usado. A inspeção estática do APK e a web não substituem esse aceite. iOS não foi validado.

Para os testes do grupo, usar os acessos provisionados. O envio geral de e-mails e o cadastro público dependem de remetente/domínio próprio; o domínio Railway não substitui domínio remetente. Leitura e VLibras existem como recursos de apoio; vídeos próprios revisados em Libras não foram produzidos. YouTube incorporado permanece desabilitado na configuração desta release, com alternativa textual disponível. Não anunciar esses itens como testados/concluídos nesta versão.

Railway continua no trial; monitorar prazo/crédito antes da apresentação. Não foi ativado pagamento automático.
