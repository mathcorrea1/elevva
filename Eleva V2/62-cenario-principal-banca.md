# 62 — Cenário principal da banca (backend e dados)

Responsável: Claude Code. Escopo: backend, scripts e dados sintéticos. Coordenação em [60](60-fechamento-mobile-apresentacao.md). Sem commit, push, deploy, APK, IA ou alteração de frontend.

## 1. Situação

- **Resumo institucional** `GET /institutional/overview` sem `school_id`: implementado e testado no código; contrato no fim do documento 60. **Só funciona online depois de publicar a API.**
- **Cenário principal**: aplicado no ambiente remoto `demo` (Neon `neondb`, schema `eleva`) e repetido sem duplicar.
- **Matheus**: conta existente e verificada; espaços Responsável, Professor e Gestor escolar (padrão: Gestor); gestor de 3 escolas; vínculo docente ativo com 22 estudantes sintéticos. Senha, identidade, papéis e vínculos não foram alterados.
- **Aluno principal**: **Alice Martins** (sintética, Turma Descobertas, Escola Horizonte), com login de estudante já existente.

## 2. O que foi escrito

Antes da escrita: backup novo com `pg_dump` 18 dos schemas `eleva` e `eleva_identity`, lista do arquivo conferida e hash SHA-256 gravado no recibo privado (`pre-institutional-20261214T235932Z.dump`).

- 3 aulas sintéticas de Matheus: **Palavras da casa**, **Palavras do quintal**, **Palavras das brincadeiras**.
- 1 trilha sintética sequencial: **Caminho das palavras**, atribuída a Alice, Miguel e Heloísa.
- Alice, pela API de estudante (mesmas rotas do app): primeiro encontro concluído (um erro e nova tentativa certa, com texto ampliado); segundo encontro parado na associação, retomável; terceiro bloqueado pela sequência.
- Miguel e Heloísa: trilha recebida, sem resultado algum.
- 2 observações de Matheus sobre Alice, identificadas como exemplo fictício e descrevendo só o que os eventos mostram.
- Sessões de estudante e de professora sintética usadas na conferência foram encerradas.

Sem reset, sem apagar histórico, sem criar aprovação pedagógica, nível ou total de relatório. As datas desses eventos são as da preparação (registradas em UTC em 15/12/2026), e as respostas foram enviadas por script em nome do estudante sintético: não são uso de criança real.

Script reproduzível: `backend/scripts/seed_main_scenario.py`. Sem `--apply` só confere alvo e escopo; com `--apply` exige host e banco nomeados, ambiente `demo` e backup verificado das últimas 3 horas. Repetir não refaz aulas, trilha, atribuição, respostas nem observações, e não restaura o que o ensaio tiver concluído. Se a trilha ou as aulas forem editadas ou arquivadas, o script para sem escrever por cima.

## 3. Números conferidos (antes de qualquer ensaio)

Calculados pelo código atual, como Matheus, em transação somente leitura.

| Escola | Turmas | Equipe | Estudantes | Tarefas concluídas | Acompanhamentos abertos |
|---|---|---|---|---|---|
| Escola Horizonte | 2 | 3 | 8 | 40 | 2 |
| Escola Jardim | 1 | 3 | 10 | 59 | 2 |
| Escola das Nuvens | 1 | 3 | 3 | 19 | 1 |
| **Todas (sem duplicar)** | **4** | **5** | **21** | **118** | **5** |

A equipe total é 5 (e não 9) porque as mesmas pessoas atuam em mais de uma escola. São 21 estudantes matriculados; o 22º vínculo sintético (Valentina) não está em turma.

Alice: 23 tarefas, 11 concluídas, 12 entregas, trilhas 1 de 3 concluídas, 4 observações, 1 avaliação. Início da Alice: **Continuar minha aula → Descobertas na escrita**.

## 4. Roteiro curto

Senhas ficam só na folha local ignorada `identity/APRESENTACAO-MATHEUS.local.md`; não projetar. Rótulos conferidos no código local; confirmar na versão publicada, pois as telas estão em ajuste.

### Gestor (conta de Matheus, entrada Escola)
1. Perfil → Trocar espaço de trabalho → **Gestor escolar**.
2. **Início**: resumo das escolas. Os números consolidados só aparecem com a API nova publicada.
3. Escolher **Escola Horizonte**: 2 turmas, 8 estudantes.
4. **Relatórios**: visão da escola; consultar um dia no gráfico.
5. **Escolas**: estrutura de turmas e equipe (sem editar durante a apresentação).

### Professor (mesma conta)
1. Perfil → Trocar espaço de trabalho → **Professor**. Escola Horizonte, **Turma Descobertas**.
2. **Aulas**: mostrar “Palavras do quintal” e onde está em uso.
3. **Trilhas**: “Caminho das palavras”, três encontros em sequência.
4. **Alunos** → Alice Martins → **Abrir acompanhamento**: entregas, a nova tentativa no primeiro encontro e as duas observações.
5. Relatórios → **Relatório da turma, IA coletiva e PDF**. Não acionar a IA ao vivo (preserva a cota).

### Aluna (entrada Estudante)
1. Alice → **Aprender**: “Continuar minha aula” abre **Descobertas na escrita**, já em andamento. Mostrar e voltar sem concluir.
2. **Trilhas** → **Caminho das palavras** (1 de 3) → **Palavras do quintal**: retoma na associação palavra e letra. Mostrar e voltar sem concluir.
3. Para **concluir uma aula ao vivo**, usar **Heloísa Ferreira** → Trilhas → Caminho das palavras → **Palavras da casa** (nunca iniciada). Respostas: MESA; sílabas ME + SA.
4. Se precisar de outra aula pronta com Alice: **Um passeio pelo jardim** ou **Novas combinações**, em Minhas aulas.

## 5. Cuidados ao projetar

- A lista de aulas da Alice repete seis títulos da biblioteca (um envio de Marina e outro de Matheus). É histórico preservado; prefira o caminho por **Trilhas**.
- A trilha antiga **Céu das Histórias** tem aulas com “· demo” no nome e “Jardim das palavras” usa aulas arquivadas. Não abrir na apresentação.
- Heloísa abre o Início numa aula antiga em andamento; entrar direto por Trilhas.
- A biblioteca de Matheus contém rascunhos próprios sobre sílabas; não foram revisados nem alterados.
- Matheus tem 1 estudante com vínculo de titular que não vem dos recibos sintéticos. Não foi aberto nem alterado; conferir a lista antes de projetar.
- Marina (conta sintética P) não vê a trilha nova, pois as aulas não foram compartilhadas com ela.
- Cada ensaio que conclui uma atividade muda os números da seção 3.

## 6. Verificação

Ver resultado final na seção 7. Não houve teste visual no app, aparelho Android, leitor de tela ou revisão pedagógica; a conferência de conteúdo foi de português e gabaritos das aulas novas.

## 7. Resultado final e congelamento

- Backend: **172 testes aprovados** (`pytest -q`), incluindo o isolamento do resumo entre escolas e o ensaio isolado do script (aplicar, repetir, sem resultado para colegas).
- `scripts.check_migrations`: cadeia completa aprovada em SQLite novo, sem operações pendentes. Nenhuma migração nova.
- Remoto: aplicação e repetição do script concluídas; login, Início, trilhas e lista de aulas conferidos como Alice e Heloísa; rota adulta negada ao estudante; relatório individual respondeu para a professora sintética.
- Arquivos de código: `backend/app/features/classrooms/overview.py`, `backend/tests/test_institutional_overview.py`, `backend/scripts/seed_main_scenario.py`, `backend/tests/test_main_scenario.py`.
- **Backend congelado.** Falta a quem integra: publicar a API (o resumo global depende disso) e conferir o roteiro no app publicado.
