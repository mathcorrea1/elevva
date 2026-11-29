# Retomada e fechamento — 29/11/2026

**Continuação Android:** o [registro28](28-apk-expo.md) acompanha o vínculo Expo, a primeira build interna e o resultado do artefato. As referências abaixo a “nenhuma build solicitada” descrevem o corte anterior à autenticação Expo, não o estado posterior.

Este é o estado vigente, posterior ao registro26. Diferencia código, integração real, teste executado e validação pendente. Os IDs e prioridades acadêmicas permanecem inalterados.

## Onde paramos e o que foi concluído

O trabalho foi interrompido após configurar o Railway e solicitar a confirmação da conta adulta. Na retomada, quatro serviços estavam online: **web**, **api**, **identity** e **libras**. A conta ainda constava como não confirmada no servidor. Um novo link foi enviado, o proprietário confirmou, e o login real passou pela interface e pela API.

Aplicativo: **https://web-production-56933b0d.up.railway.app**. Entrar com o e-mail da conta adulta e a senha definida pelo próprio proprietário na recuperação. A nova senha não foi solicitada no chat nem guardada no projeto. O arquivo local `identity/ACESSO-RAILWAY.local.md` informa o acesso, sem armazenar essa senha.

| Área | Resultado atual e evidência | Limite |
|---|---|---|
| Hospedagem / arquitetura | Web/Caddy, FastAPI e Better Auth no Railway; PostgreSQL Neon; tradução pública em origem própria. Healthchecks HTTP200. Nenhum plano pago ativado. | Uso sujeito aos créditos/limites do Trial. Não se promete gratuidade permanente. |
| F01 / RF001–RF002 | Confirmação e login reais; logout rejeita sessão anterior. Alteração autenticada de senha testada. Recuperação: requisição aceita, proprietário confirmou troca e novo login, servidor rejeitou senha provisória anterior. | E-mails gerais para usuários diferentes ainda dependem de domínio/remetente verificado. O remetente atual é restrito ao dono da conta Resend. |
| UX do acesso | Erro de e-mail não confirmado em português; ação para reenviar confirmação. Links de confirmação expirados/inválidos têm mensagem própria, diferenciada dos links de senha. | Novo fluxo testado por unidade e build; não se declara cobertura de todos os erros possíveis do fornecedor. |
| F02 / RF003 | Cadastro de **Lia (demonstracao ficticia)** pela interface hospedada; vínculo do criador; recuperação após recarregar. Sem nascimento, diagnóstico ou dados sensíveis adicionados. | Um registro remoto de teste, não a carga completa A/B/P/Q/G. |
| F03/F07 / RF004/RF007 | Observação adulta fictícia salva pela interface. Relatório recuperou **1 observação, 0 avaliações, 0 tarefas concluídas e nível não confirmado**. | Não foi apresentada como execução do estudante ou resultado pedagógico real. O ciclo remoto com aulas atribuídas ainda precisa de conteúdo de demonstração. |
| F06/F08 / IA | Chamada real ao Groq no Railway, `openai/gpt-oss-120b`, com objetivo fictício, resposta validada e requestId/uso/versão registrados. | Rascunho não publicado; não valida qualidade pedagógica ou liberação infantil. |
| F10 / Libras web | Origem pública ligada ao app. Trecho consentido **“Bom dia”**, POST de tradução HTTP200, dicionário de sinais carregado e avatar visível. O widget não está no documento privado; iframe não acessa DOM do pai. Escape fechou o painel e devolveu foco. | Tradução automática não substitui revisão. Vídeos essenciais revisados ausentes; apoio nativo Android continua sem validação. |
| F10 / aparência | Escuro + alto contraste + fonte150% aplicados pela interface e persistidos no Neon; largura390px sem rolagem horizontal nas telas verificadas. Preferências anteriores restauradas. | Não é auditoria WCAG completa nem teste com TalkBack. |
| Android | Exportação JavaScript/Hermes atual aprovada com URLs HTTPS reais. Perfil `preview` APK preparado em `alfabeta/eas.json`, com exclusão de arquivos privados no upload. | **Nenhum APK gerado ou instalado.** Java/SDK/adb ausentes neste ambiente. Build EAS requer autenticação/vínculo de projeto e verificação da assinatura. |

## Correção encontrada no teste real de IA

A primeira chamada remota de autoria retornou uma sequência sem os limites exigidos e foi corretamente rejeitada com `missing boundaries`. Não foi contada como criação concluída.

O contrato da instrução de autoria passou à **versão2**: `introduction`, `activities` e `conclusion` são seções obrigatórias separadas. O servidor organiza as telas deterministicamente; não inventa textos pedagógicos nem corrige gabaritos silenciosamente. A mecânica no JSON Schema fica restrita às opções pedidas; quantidade/cobertura, referências e respostas continuam validadas. A revisão humana continua obrigatória. Os resultados já salvos mantêm o formato de aula e não foram reescritos.

A nova chamada remota passou: **introdução → seleção → ordenação → conclusão**, origem `live`, modelo e hash da instrução conferidos. O perfil adulto foi temporariamente mudado para docente só durante a prova, restaurado depois. Nada foi publicado.

## O que falta para finalizar

| Entrega | Próxima ação e critério de conclusão |
|---|---|
| Carga remota de apresentação | Preparar atores A/B/P/Q/G, escolas/turmas e aulas/trilhas em ambiente de demonstração identificado, com sessões Better Auth e vínculos reais. Usar conteúdo explicitamente sintético, sem marcá-lo como revisão pedagógica aprovada. O seed local continua rejeitando banco remoto por segurança. |
| Conteúdo e avaliação pedagógica — D03 | Professor/revisor validar instrumento, rubrica, referências, questões/gabaritos e orientações. Depois designar o revisor no backend e publicar versões aprovadas. Sem isso, não há base para declarar classificação pedagógica validada. As duas análises sintéticas de novembro24 continuam sendo prova técnica, não validação com estudantes. |
| APK | Autenticar/vincular Expo Build e executar o perfil `preview`, ou instalar SDK/JDK para build local. Conferir assinatura e instalar no celular. A configuração atual do Gradle ainda contém assinatura debug; o uso da credencial gerenciada e o certificado do APK precisam ser verificados na build. Não há submissão de loja prevista. |
| Aceitação Android/web | Executar contas separadas, concessão/revogação, retomada de aula, executor, autoria/compartilhamento, relatórios e falhas de rede/IA no ambiente final. Android: TalkBack, toque, fonte do aparelho, links de senha e leitura PT-BR. Repetir testes após correções efetivas, sem deduzir iOS da web/Android. |
| Libras revisada | Produzir, revisar e licenciar os vídeos essenciais, registrar responsáveis/alternativas textuais no manifesto e testar player no Android/web. O lote documental de oito vídeos continua uma meta proposta, não material já existente. |
| E-mail multiusuário | Verificar domínio/remetente no Resend e testar confirmação/recuperação para adultos distintos. O domínio gratuito do Railway não é, por si só, um domínio de e-mail controlado para verificar DNS. |
| Segurança e público real — D15 | Rotacionar credenciais externas de Neon/Groq/Resend expostas anteriormente, atualizar arquivos privados/serviços e repetir verificações. O segredo de sessão já foi substituído; a senha provisória do proprietário foi invalidada. Revisar termos infantis, privacidade/consentimentos e liberação antes de dados reais de estudantes. |

Cobrança, fórum, push e reconhecimento automático de fala continuam fora do caminho crítico conforme autorização anterior. Não foram reintroduzidos como condições para finalizar o protótipo.

## Como abrir e preparar o APK

Para revisar agora, abrir o endereço público acima. Em **Estudantes**, a conta do proprietário tem a estudante fictícia de teste e sua observação. Trilhas/aulas remotas ainda não têm o conjunto completo de apresentação. Os acessos A/B/P/Q/G já existentes nos arquivos locais referem-se ao ambiente local; não devem ser apresentados como contas remotas prontas.

O fluxo local continua `iniciar-eleva.ps1`, com SQLite e seeds protegidos. Não foi transformado em hospedagem final nem redirecionado silenciosamente para o Neon.

Para APK, o perfil preparado usa distribuição interna, `developmentClient=false` e `android.buildType=apk`; não depende de Metro no computador na apresentação. Com a conta Expo autorizada, a partir de `alfabeta/`:

```powershell
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

Verificar a cota disponível e não aceitar upgrade/cobrança automaticamente. Nenhuma build cloud foi solicitada nesta retomada. A assinatura, compatibilidade do projeto nativo e instalação continuam pendentes de uma build efetiva. [.apk e perfis oficiais](https://docs.expo.dev/build-reference/apk/), [credenciais gerenciadas](https://docs.expo.dev/app-signing/managed-credentials/).

## Verificações e checkpoint

- **88 testes backend**, **38 testes frontend / 20 suítes**, type-check e lint aprovados. Os três testes de transporte de e-mail já registrados em novembro24 permanecem históricos; a entrega/recuperação agora também foi exercitada com o proprietário.
- Exports web e Android/Hermes atuais aprovados com URLs públicas; dois bundles verificados não continham as credenciais de servidor configuradas. Isso não substitui auditoria de segurança ou inspeção do APK final.
- Configuração `eas.json` e padrões `.easignore` verificados para excluir `.env`, banco, dados locais e serviços backend/identity, preservando fontes nativas necessárias. A chave debug padrão continua apenas como insumo nativo de desenvolvimento; assinatura de distribuição deve ser verificada.
- A imagem/código original e os arquivos `TCC Imagens/` e `TCC Imagens.zip` foram preservados. Não houve reset ou troca de stack.
- Ajuste pendente do gerador de ambiente concluído: regenerar configuração preserva o remetente cloud quando o `.env` local ainda não tem e-mail configurado. Incluído teste de regressão.

Evidências: [recibo consolidado](evidencias/railway-retomada-2026-11-29.json), [tentativa inicialmente rejeitada](evidencias/railway-owner-live.json), [autoria v2 real](evidencias/railway-authoring-v2.json), [recuperação de senha](evidencias/railway-password-recovery.json), [captura técnica do VLibras](evidencias/railway-libras-web.png). A captura contém o diálogo opcional de telemetria do widget; a opção foi recusada durante a verificação.

Retomada técnica recomendada: **carga remota de demonstração → APK assinado → aceitação no celular e web**, em paralelo às revisões humanas D03/D15/Libras. O registro não declara conclusão integral do produto.
