# APK interno — 29/11/2026

**Revisão mais recente — 07/12/2026:** APK 1.0.1 (2) gerado com entrada por abas e jornadas publicadas. [Baixar versão atual](https://expo.dev/artifacts/eas/AVHOsCB6II068wkNlQRTHpS8zHkZfDFhhFdopupzTqI.apk) · [resultado/limites](30-prontidao-apresentacao.md) · [recibo](evidencias/apk-expo-2026-12-07.json). Esta build habilita o frame público em WebView, com aceite nativo ainda pendente. YouTube continua desativado. O registro 1.0.0 abaixo é histórico.

Complementa o [registro27](27-retomada-e-fechamento.md). **APK gerado e inspecionado**, ainda sem instalação/aceite em aparelho neste ambiente. RF/RNF/UC mantêm suas prioridades originais. [Recibo técnico](evidencias/apk-expo-2026-11-29.json).

## Configuração efetivamente usada

- Projeto Expo já existente: `@eleva-student/eleva-student`, ID `ec70d0a6-9655-4af7-9034-f0ba58a8bd1a`. A raiz do aplicativo continua `alfabeta/`, o pacote Android `com.elevva` e o esquema `alfabeta://`.
- EAS CLI27.11.0, perfil `preview`, distribuição interna, `developmentClient=false`, `android.buildType=apk`, credenciais remotas. Não houve submissão à loja, contratação ou upgrade pago.
- Build: [192e1f0d-0001-432e-9b90-fc2fce6a170d](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/192e1f0d-0001-432e-9b90-fc2fce6a170d), fonte `f55a788a56e3b4525f20d00b593b64e51bdb761f`.
- Web/API/autenticação usam `web-production-56933b0d.up.railway.app`; a tradução pública usa origem isolada. Nenhum localhost de desenvolvimento foi configurado como servidor do celular. As URLs públicas vêm de `alfabeta/eas.json`, sem alterar `.env.local`.
- Autorização de automação Expo limitada à organização `eleva-student`, papel Developer. Token privado e ignorado pelo Git, sem inclusão no APK ou nos recibos.
- EAS gerou o keystore remoto. O log `PREPARE_CREDENTIALS` registrou injeção da assinatura no Gradle. O Gradle local original ainda usa chave debug: não presumir que uma build local terá a assinatura gerenciada.

## Upload e verificações

O EAS arquiva a raiz Git do monorepo. Por isso, a política correta é **`.easignore` na raiz**, substituindo a tentativa de exclusão somente dentro de `alfabeta/`. A inspeção anterior ao upload confirmou330 arquivos, raízes apenas `.easignore` e `alfabeta`, com os fontes Android necessários. Backend, identidade, TCC, bancos e arquivos privados ficaram fora. A busca pelas credenciais de servidor configuradas e pelo token Expo não encontrou ocorrências nessa cópia. Upload efetivo13,1MB. Esse teste não é auditoria universal contra todos os tipos de segredo.

`npm test` em `identity/`: **4 testes aprovados**, incluindo novo teste com SQLite exclusivamente em memória e duas identidades descartáveis. Bearer nativo funciona sem Cookie/Origin de navegador; logout de A invalida A e preserva B; requisição com cookie e origem hostil recebe403. Isso valida o transporte na biblioteca instalada, não SecureStore, fetch ou ciclo de vida em aparelho Android.

Healthchecks públicos web, API/readiness e endpoint de sessão responderam HTTP200 novamente durante a build. Nenhuma chamada ao modelo é necessária para essas verificações.

### Avisos reais da build

O Expo Doctor passou **15 de17 verificações**, com dois grupos de avisos:

1. Projeto possui fontes nativos versionados: o EAS não sincroniza automaticamente propriedades nativas de `app.json` como scheme, orientação, ícone/splash, aparência e plugins. Não foram apagados os fontes Android para silenciar o aviso. Alterações futuras precisam atualizar o nativo conscientemente e conferir o artefato.
2. `react-native-chart-kit` sem validação declarada para New Architecture e `expo-av` descontinuado. Há importações existentes nos relatórios e no hook de áudio. Não foram suprimidos avisos nem feita atualização geral. Validar gráficos/áudio no aparelho; substituir/migrar pontualmente se houver incompatibilidade comprovada.

O status “doctor failed” dessas verificações não deve ser omitido do relato, mesmo se a montagem Gradle terminar com sucesso.

## Resultado e instalação

**FINISHED**, concluída em29/11/2026 às14h21 (São Paulo). Gradle terminou em16min02s; a build completa durou cerca de18min. [Baixar APK](https://expo.dev/artifacts/eas/JuSGJQAZPmW6StOUNNZNXbJvWNm6kG-0nMifhHAYVq8.apk). Cópia local: `APK/Elevva-1.0.0-preview.apk`, binário ignorado pelo Git, disponível no computador. Tamanho98.577.722 bytes (aproximadamente94MiB).

| Conferência no artefato final | Resultado |
|---|---|
| Pacote / versão | `com.elevva`,1.0.0, versionCode1; `debuggable=false` |
| Android / arquiteturas | minSdk24 (Android7), targetSdk35; arm64-v8a, armeabi-v7a, x86 e x86_64 |
| Integridade | CRC das entradas ZIP aprovado; SHA-256 `6df07b5807cbdb362017d0afa145c5ff2dfeeaea3c8b5d2ae5e7839bf75efc24` |
| Assinatura | Assinatura RSA/SHA-256 v2 e digest do conteúdo conferidos por diagnóstico somente de leitura em Python/cryptography, seguindo estrutura AOSP; chave pública do certificado corresponde ao assinante. **Não foi executado Android apksigner nem instalação.** |
| Certificado | SHA-256 `0c50351c8791dfbbc1f3ca861efcdd0e62211917eaa3b91eb527a30d0f003a31`; certificado remoto com campos de sujeito vazios, diferente do Android Debug padrão. O parser registrou aviso desses campos vazios, sem falha na verificação criptográfica. |
| Bundle | Hermes presente; URLs públicas API/autenticação conferidas no bundle. Nenhuma ocorrência das credenciais configuradas de servidor/Expo pesquisadas no conteúdo descompactado. Isso não é auditoria universal de segredos. |
| Arquivos privados | Nenhuma entrada `.env`, chave privada ou keystore identificada no ZIP. |
| Instalação / comportamento | **Pendente:** não há SDK/adb/aparelho conectado neste ambiente. O proprietário recebeu o link e foi solicitado o teste manual. |

Não foi feita submissão em loja. Manter a credencial Expo para futuras atualizações; não confundir a assinatura deste artefato com o debug do Gradle local. O script de diagnóstico local leu o artefato sem alterá-lo. [Formato e verificação AOSP](https://source.android.com/docs/security/features/apksigning/v2), [implementação oficial do assinante](https://android.googlesource.com/platform/tools/apksig/+/6be64b9/src/main/java/com/android/apksig/internal/apk/v2/V2SchemeSigner.java).

## Aceite ainda necessário

No celular, instalar o APK interno (não é Expo Go), entrar com a conta adulta já confirmada e a senha definida pelo proprietário; não enviar a senha ao assistente. Verificar sessão após fechar/reabrir, cadastro/observação/relatório, logout/troca de conta e conectividade. Depois exercitar aulas atribuídas com a carga sintética autorizada, retomada, respostas e relatório na mesma base.

Primeiro percurso de instalação, sem precisar criar conteúdo durante o teste:

1. Baixar no celular e instalar o APK. Não precisa iniciar Metro neste computador.
2. Entrar com a conta adulta confirmada e a senha que o proprietário redefiniu.
3. Abrir **Estudantes → Lia (demonstracao ficticia)** e conferir a observação/relatório remoto. Os dados iniciais são1 observação,0 tarefas concluídas e nenhum nível confirmado; eventos adicionais legítimos podem mudar essas contagens.
4. Em **Configurações**, alternar tema/alto contraste e ampliar texto; voltar ao estudante sem perder a seleção.
5. Fechar/reabrir o aplicativo e verificar restauração da sessão e dos dados; depois sair e conferir retorno ao acesso.
6. Testar leitura PT-BR com Ouvir/Parar/Repetir onde disponível, rotação, fonte do sistema e TalkBack. Registrar modelo/versão Android e o percurso de qualquer falha, sem senha ou dados de estudantes reais.

O retorno do usuário sobre instalação é evidência manual a registrar depois. Não foi presumido como aprovado neste registro.

Conferir TalkBack, fonte do sistema + ampliação interna, contraste/temas, foco/teclado quando disponível, rotação, leitura PT-BR e falhas de rede. A lista final de permissões está no recibo: inclui microfone, câmera, mídia/armazenamento, overlay, serviço de mídia e biometria, além de rede/áudio/vibração e permissão interna do pacote. Parte vem das bibliotecas/template. **Revisar necessidade e comportamento de solicitação antes de distribuição ao público real**; não interpretar declaração como funcionalidade implementada, solicitação já feita ou autorização para coletar dados. O APK interno não libera uso com dados reais de menores.

VLibras web permanece validado apenas no percurso público consentido. A flag de WebView Libras nativa continua desabilitada; vídeos revisados não existem. YouTube também permanece desabilitado no perfil até a revisão/configuração correspondente. Portabilidade iOS preservada no código, sem build/aceite iOS.

Permanecem do registro27: carga remota A/B/P/Q/G, domínio de e-mail verificado para destinatários distintos, revisão pedagógica D03, vídeos/revisão de Libras e liberação/termos/segredos D15. Build bem-sucedida não fecha essas entregas.

Referências: [APK e perfis Expo](https://docs.expo.dev/build-reference/apk/), [credenciais gerenciadas Expo](https://docs.expo.dev/app-signing/managed-credentials/), [estrutura de assinatura APK v2 — AOSP](https://source.android.com/docs/security/features/apksigning/v2).
