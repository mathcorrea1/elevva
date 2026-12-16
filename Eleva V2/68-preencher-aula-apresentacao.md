# Preencher aula — modo apresentação, 16/12/2026

Atalho solicitado para poupar digitação na defesa. Alterações restritas a `landing/`: botão
**Preencher aula** nos controles externos, exibido apenas quando o formulário **Criar com IA**
está disponível. Não aparece no APK nem no aplicativo aberto diretamente.

## Usar

1. Atualizar o modo apresentação com Ctrl+F5, entrar como professor e abrir **Aulas → Com IA**.
2. Clicar em **Preencher aula**, no painel externo, junto a Recarregar e Abrir direto.
3. Conferir o formulário e clicar em **Gerar proposta de aula**, dentro do aplicativo.

Exemplo preenchido: palavras de duas sílabas (MALA, PATO e BOLA), público-alvo silábico com valor
sonoro, duas atividades — escolha única e ordenação. A declaração de que o pedido só contém
objetivo/conteúdo pedagógico é marcada para esse texto fixo, sem nomes ou registros de estudantes.
Isso não confirma o nível de um aluno nem substitui o consentimento separado do VLibras.

O atalho não chama IA, cria rascunho, salva ou publica. A geração posterior usa a integração real e
continua sujeita a cota, rede, validação e revisão. O exemplo curto reduz digitação e complexidade;
não garante correção pedagógica nem disponibilidade do provedor.

## Implementação e verificação

- `demo-prefill.js` usa somente campos/botões visíveis do iframe de mesma origem, por seus nomes
  acessíveis. Atualiza o campo controlado pelos eventos normais e seleciona opções pelo fluxo da UI.
  Não lê credenciais, não altera armazenamento/estado interno do React e não chama endpoints.
- Botão oculto no login, no início, no editor manual e enquanto outro diálogo está aberto; bloqueia
  preenchimentos concorrentes. Falhas mostram orientação para conferir os campos, sem enviar nada.
- Prévia real com API publicada: objetivo, nível, quantidade, cinco estados de formatos e declaração
  conferidos; reaplicar restaura duas atividades e remove formatos extras. Sem overflow externo em
  1280, 390 e 320 px. `node --check` e `git diff --check` aprovados.
- Teste de contrato na prévia: o POST de geração foi interceptado no navegador e recebeu um erro
  explícito de teste, **sem chegar ao servidor/Groq**. O corpo confirmou `silabico-com-valor`,
  `mechanics: [single, order]`, `activity_count: 2`, objetivo correto e `privacy_confirmed: true`.
  Essa interceptação foi removida; não é apresentada como geração real.
- No Railway publicado, o preenchimento foi repetido com conta sintética de professor. Campos,
  opções e botão Gerar habilitado confirmados, sem iniciar geração. [Captura](evidencias/apresentacao/14-preencher-aula-publicado.png).
- **22 verificações HTTP aprovadas**, incluindo igualdade dos assets publicados com o commit.
  [Recibo](evidencias/apresentacao/preencher-aula-http-20261216.json).

## Publicação

Commit `ae5aaad3affd9450a2d6c3822076912d107ff5e2`; serviço web Railway
`cd052085-6c2d-4111-96a8-c3ea4ccafd2f`, **SUCCESS**. Anterior/rollback confirmado:
`32410689-b8a4-4346-a40c-d668f834fd07`. Autodeploy permanece desligado. Aplicativo, backend,
identidade, Libras, banco, variáveis, aulas e progresso sem alterações. Nenhum novo APK ou chamada
de IA. O teste de login abriu apenas a sessão normal da conta sintética.

[Abrir modo apresentação](https://web-production-56933b0d.up.railway.app/apresentacao/demo.html).
