# Continuidade delegada ao Claude Code — 08/12/2026

O usuário pediu que **Claude execute a continuidade**, usando seu terminal visível, para reduzir consumo do Codex. Você é agora o único responsável pela implementação. Codex não editará em paralelo. Trabalhe efetivamente: não termine só com plano/auditoria.

## Pedido integral e referências

Leia o pedido completo do usuário em `C:/Users/math_/.codex/attachments/8e0bb974-13ce-42ec-ac47-3f51b54722eb/Pasted text.txt`. Ele rege esta etapa. Nesse diretório leia somente esse anexo, não configurações/credenciais do Codex.

Leia `Eleva V2/31-consolidacao-institucional.md`, `30-prontidao-apresentacao.md`, as FRDs e o TCC original em `alfabeta/Eleva-para-Codex/Eleva-TCC.md`. O original tem 63 páginas físicas e figuras 21–29. Não o altere para esconder divergências; documento final externo do colega ainda não foi recebido. A skill `ux-ui-expert.skill` da raiz é um ZIP; leia `ux-ui-expert/SKILL.md` dentro dele com Python/ZipFile, sem instalar ou extrair dependências desnecessárias.

## O que realmente aconteceu ontem

Você/Claude Code 2.1.335 fez **somente revisão independente estática**, em modo sem ferramentas, sobre material selecionado. Parecer salvo em `Eleva V2/evidencias/claude-consolidacao-inicial.md`. Não navegou no app nem implementou as mudanças daquela sessão. Não conte essa revisão como teste visual, segurança comprovada ou validação pedagógica.

Codex implementou, ainda **sem commit** nesta etapa:

- `shared/ui/FilterChoices.tsx`: seleção pesquisável, opções em lotes, foco/estado e chips removíveis. Busca local ignora acentos. Opções remotas extensas ainda precisam de consulta/paginação adequada, não apenas limitar renderização.
- `shared/ui/DateRangeFields.tsx` e `shared/dates.ts`: DD/MM/AAAA na UI, conversão ISO na API, calendário real, digitação numérica com separadores e período recente no fuso brasileiro.
- `features/workspace/ContextPicker.tsx`: escola/turma pesquisáveis na mesma sheet; dependentes limpos; aplicação fixa no rodapé; chips. Acabamentos recentes ainda precisam de revisão visual.
- `features/reports/OverviewScreen.tsx`: resumo dos filtros em vez de nuvens de pills; busca ativa visível/removível em todas as abas; resumo usa offset zero. Verificar rótulos, paginação e escopo com app renderizado.
- `features/students/ManagementScreen.tsx`: limpar todos os vínculos limpa escola também; cadastro em escola exige turma, com seletor no formulário e data brasileira. Payload mantém `classroom_id`, compatível com API anterior.
- `backend/app/features/students/management.py`: campo opcional `school_id`, validação de escola/turma antes de criar; cadastro familiar sem escola preservado.
- `iniciar-eleva.ps1`: limpa variável CI para execução de desenvolvimento; ainda falta confirmar se isso resolve o watcher local.
- Testes novos/ajustados de filtros, datas, contexto e cadastro. Nenhum teste foi excluído.

Verificações executadas: TypeScript/lint aprovados; **66 testes frontend em 29 suítes aprovados**; dois novos testes backend de registro/contexto aprovados. A suíte backend anterior tinha 107 testes e identidade 7; não declare nova suíte completa aprovada sem rodá-la. Algumas pequenas alterações de carregamento/JSX vieram depois da rodada completa do frontend: conferir e repetir quando necessário.

Capturas locais **antes** em `Eleva V2/evidencias/institucional-*-antes.png`. A interface local estava usando bundle antigo; novas telas não foram visualmente aprovadas. Não declare capturas depois inexistentes.

## Primeiro ponto a resolver

O app local foi iniciado com `powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1 -Demo`: identidade 3001, API 8100, web 8081, SQLite local. Seed existente foi preservado: seis adultos A/B/P/Q/G/H, três escolas e 22 estudantes, sem envio de e-mails nem chamada de IA. Backups locais foram produzidos pelo preparador. O computador é desenvolvimento, não hospedagem final.

O navegador ainda mostrou ContextPicker antigo apesar do código novo. Tentativa segura de reiniciar somente Metro em `.eleva-local/restart-metro-institutional.ps1` **abortou sem parar processo**, por não encontrar exatamente um registro web. Provável causa: `processos.json` tem registros aninhados, que o launcher já trata por `Expand-ProcessRecords`, e o helper não trata. Verifique, não presuma. Corrija o helper ou reinicie apenas processos comprovadamente deste workspace, conferindo PID, horário de início, comando e porta. Não mate outros Node/Python do computador da empresa. Limpe cache do Metro, recarregue e confirme que as telas novas são realmente renderizadas. O helper é privado/ignorado; não precisa ser commitado. Não imprima ambientes ou senhas ao diagnosticar.

## Prova técnica de identidade já feita

`.eleva-local/probe-student-identity.mjs` executou Better Auth **1.7.12** real em SQLite exclusivamente em memória. Com plugins nativos `username`, `bearer`, `admin` e campo privado `isStudent` (`input:false`), comprovou login por usuário, marca de estudante na sessão, recusa de criação administrativa pelo estudante, redefinição com hash da própria biblioteca e revogação das sessões antigas. `deleteUserSessions(userId)` é a operação correta; `deleteSessions` recebe lista de tokens. Esta prova não integra ainda o fluxo do produto. Não atualize toda a stack nem edite node_modules.

Direção recomendada: Better Auth continua dono de senha; uma associação explícita liga identidade estudantil ao estudante. A API adulta deve negar qualquer identidade com marca estudantil antes de criar um Adult por bootstrap. Login/recuperação assistida e sessão restrita devem ser testados contra acesso direto às APIs adultas. O código temporário pode ser alternativa supervisionada, não entrada principal, conforme preferência atual do usuário. Não criar senha caseira no FastAPI. Não exigir e-mail pessoal infantil; identificadores internos do provedor não devem virar e-mail de contato nem disparar mensagens.

## Trabalho restante autorizado

1. Concluir e validar filtros/cadastro; corrigir achados confirmados do parecer. A trava de IA já tem recuperação no lifespan: avalie também exceções/lease sem fingir ausência total de recuperação. Preserve vínculos familiares ao tratar desligamento institucional.
2. Implementar login estudantil convencional, provisionamento/recuperação assistida, isolamento e preferências por estudante, com testes reais da biblioteca e autorização no servidor.
3. Importação institucional funcional proporcional: CSV com modelo, preview/erros por linha, referência externa por escola, conflitos, idempotência/transação, auditoria e isolamento. Importador atual `backend/scripts/institution_import.py` não é ainda um fluxo de produto; não reativar vínculo revogado por reimportar nem atualizar silenciosamente turma/professor. CSV é uma escolha aceitável; não prometer XLSX sem suporte real. Evitar deduplicação por nome/nascimento.
4. Entrada institucional, responsável preservado, acompanhamento natural dos vinculados, solicitação comercial distinta da visita navegável. Canal comercial é configuração, sem endereço oficial inventado. Não afirmar envio de e-mail sem entrega real. Cadastro adulto/recuperação continuam requisitos, apesar do posicionamento B2G.
5. Auditoria renderizada de telas, modais, estados, perfis e tamanhos; melhorar hierarquia e produtividade usando Trilhas como referência. Preserve azul/branco, temas, contraste, fonte, leitura, foco/teclado e suporte mobile. Não apagar funcionalidades para reduzir menus.
6. Refinar seed determinístico com nomes naturais e cenário temporal coerente, a partir de eventos reais da base sintética. Identificar o ambiente; nunca apresentar clientes ou aprendizagem reais. Preservar edições/revogações e não fabricar rubricas, limiares ou percentuais de alfabetização.
7. Produzir base Markdown pedagógica oficial e **integrá-la realmente ao backend de IA**. Groq `openai/gpt-oss-120b` continua decisão; sem treinamento, GPU, Gemini ou arquitetura vetorial. Currículo e rubrica são fontes diferentes: adicionar BNCC não aprova instrumentos nem libera classificação sem D03. Referências por código, versão, hash, seleção limitada e validação no servidor; IA com revisão humana e falhas preservando núcleo. D15 não foi resolvida por conta adulta/backend.
8. Reauditar, testar, gerar APK pelo projeto Expo existente quando tecnicamente adequado e consolidar Git. Não deixar APK novo silenciosamente incompatível com backend online anterior: validar compatibilidade/capacidades e registrar o que depende do deploy aprovado.

## Fontes oficiais já localizadas (confira antes de usar)

- BNCC oficial acessível via CDN MEC: `https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf` (documento retornou 600 páginas). Recorte: transição final da Educação Infantil e alfabetização no 1º/2º anos, conforme TCC a partir de cinco anos. Consultar tabelas efetivas antes de registrar códigos. A primeira URL gov.br caiu em CAPTCHA; não afirmar que foi lida.
- `https://basenacionalcomum.mec.gov.br/a-base` e `https://downloadbncc.mec.gov.br/`.
- `https://basenacionalcomum.mec.gov.br/implementacao/praticas/caderno-de-praticas/aprofundamentos/196-educacao-inclusiva-na-escola-regular`.
- Inep, pergunta oficial “O que é o atendimento educacional especializado (AEE)?” em gov.br/inep; apoio complementar, não substituição de classe comum. Consultar fonte atual, sem declarar conformidade jurídica.
- Better Auth: `https://better-auth.com/docs/plugins/username` e `/docs/plugins/admin`, conferindo o código instalado 1.7.12.
- Referências UX oficiais: Classroom organiza trabalho por status e contexto; ClassDojo distingue escola/família/estudante e permite auxílio familiar. Não copiar nem remover requisitos só por essas referências. BNCC não foi ainda incorporada ao produto.

## Git, segurança e nuvem

- Workspace: `C:/Users/math_/OneDrive/Área de Trabalho/Elevva`.
- Branch atual `feat/consolidacao-institucional`, base `7dd7a70`; local main sincronizada nessa base. A antiga `feat/consolidacao-mobile-jornadas` não tem trabalho exclusivo. Nenhuma branch foi apagada.
- Usuário autorizou **desativar deploy automático e publicar a main**. Já desativado e conferido no Railway para web/api/identity/libras, repositórios preservados. Mantenha desativado; nenhum deploy, migration remota, contratação ou cobrança está autorizado nesta etapa. Código pode ser commitado e integrado por fast-forward/merge apropriado após testes; sem force push, reset destrutivo ou reescrita do histórico.
- GitHub `https://github.com/mathcorrea1/elevva`. GCM também tem conta corporativa; para push use por comando `git -c credential.https://github.com.username=mathcorrea1 push origin main`, sem alterar credenciais globais.
- Preserve `TCC Imagens/` e `TCC Imagens.zip` do usuário, não os inclua por `git add .`. Preserve alterações existentes, inclusive as não commitadas acima.
- Segredos/credenciais em `.env`, arquivos `.local`, `.eleva-local/railway`, acessos locais/remotos e token Expo são privados/ignorados. Não mostre valores, não os envie a outros modelos, não os inclua no APK/Git/screenshots/relatório. Use placeholders na documentação e scripts de checagem que só imprimam flags/nomes. Nunca leia pastas pessoais/corporativas fora do escopo.
- E-mail geral depende de remetente/domínio próprio verificado; Railway/Vercel não fornecem DNS do domínio deles para isso. Libras ainda sem vídeos revisados; widget externo já retornou 500. Não mascarar essas pendências como concluídas.

## Relatório e acompanhamento visível

Use o terminal visível para informar incrementos curtos: o que está implementando, arquivos afetados, resultados e bloqueios. Não imprima segredos. Atualize `31-consolidacao-institucional.md` com checkpoints para sobreviver a interrupções.

Ao concluir, gere **`Eleva V2/33-relatorio-execucao-claude.md`**: realizado anteriormente x realizado por você; decisão/aderência ao TCC; inventário e screenshots antes/depois; base BNCC e integração efetiva com IA; seed e localização privada das credenciais; testes executados e resultados; build/APK; commits/branches/sincronização; pendências reais e próximos passos. Diferencie implementado, integrado, simulado, testado e validação pendente. Não declarar todos os recursos prontos por existirem arquivos. Se houver impedimento externo, conclua as partes independentes e registre o bloqueio exato.

Comece verificando o estado real, resolvendo o bundle antigo e validando o primeiro incremento. Depois avance no pedido completo, sem reconstruir o aplicativo ou encerrar somente com documentação.
