# Eleva

**Revisão local de jornadas:** [resultado, acessos, imagens e próximos passos](Eleva%20V2/29-consolidacao-produto.md). Estudante com acesso restrito, inícios por contexto, demonstração com6 contas/22 estudantes e provas novas de IA. Para revisar: `powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1 -Demo`; acessos em `identity/ACESSOS-PITCH.local.md`. Ainda não publicada no Railway ou no APK abaixo.

**APK — 29/11/2026:** [baixar APK Android interno](https://expo.dev/artifacts/eas/JuSGJQAZPmW6StOUNNZNXbJvWNm6kG-0nMifhHAYVq8.apk), [build Expo](https://expo.dev/accounts/eleva-student/projects/eleva-student/builds/192e1f0d-0001-432e-9b90-fc2fce6a170d) e [resultado/roteiro de instalação](Eleva%20V2/28-apk-expo.md). Artefato release gerado com assinatura gerenciada, URLs Railway e inspeção técnica concluída. Instalação e aceite em aparelho ainda pendentes. A cópia local está em `APK/`, ignorada pelo Git.

**29/11/2026:** [estado e pendências de fechamento](Eleva%20V2/27-retomada-e-fechamento.md), complementado pelo APK acima. [Aplicativo online](https://web-production-56933b0d.up.railway.app), login/recuperação reais, Groq testado no Railway e VLibras web em origem isolada. Carga remota completa, aceite no celular e revisões humanas permanecem pendentes.

**24/11/2026:** [Railway, configuração privada e testes reais de Groq/Neon](Eleva%20V2/26-railway-integracoes-reais.md). Duas análises e duas criações de aulas por IA verificadas com dados sintéticos. Persistência/isolamento testados no PostgreSQL real em schemas descartáveis. Deploy Railway, entrega de e-mail e APK ainda aguardam configuração/validação. Este registro atualiza os estados históricos abaixo.

Aplicativo educacional de alfabetização e acompanhamento. React Native/Expo/TypeScript em `alfabeta/`, API FastAPI em `backend/` e identidade Better Auth em `identity/`.

## Executar no Windows

Com as dependências preparadas conforme [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md), execute na raiz:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\iniciar-eleva.ps1
```

Abra **http://localhost:8081**. O iniciador prepara somente os bancos SQLite conhecidos de desenvolvimento, com backup e seed reproduzível. Não provisiona nuvem nem altera banco remoto. Para parar, execute `./parar-eleva.ps1`.

Os acessos fictícios ficam em `identity/ACESSOS-TESTE.local.md`, gerado localmente e ignorado pelo git: A/B responsáveis, P/Q professores e G gestor escolar com concessões explícitas. Não há senhas ou chaves de acesso embutidas no aplicativo.

## Estado e revisão

Atalhos fixos de IA e Libras: [implementação e prova técnica web](Eleva%20V2/25-atalhos-flutuantes.md), [capturas atuais](Eleva%20V2/evidencias/atalhos-galeria.html). Na web, um trecho público curto teve resposta real e reprodução no VLibras; isso não encerra revisão linguística ou validação Android.

- [Mudanças implementadas e percursos testados](Eleva%20V2/24-implementacao-ux-integrada.md).
- [Galeria de telas reais](Eleva%20V2/evidencias/ux-final-galeria.html).
- [Verificações e limites](Eleva%20V2/evidencias/ux-final-verificacao.json).
- [Documentação, FRDs e rastreabilidade do TCC](Eleva%20V2/README.md).

Há persistência e identidade reais locais e serviços remotos operacionais. Aulas, retomada, autoria/compartilhamento, vínculos, escolas/turmas e relatórios foram exercitados no ambiente local sintético. No Railway foram verificados acesso confirmado/recuperação, cadastro e observação fictícios persistidos, relatório coerente, autoria Groq real e tradução pública VLibras. A carga remota completa, o envio de e-mail a destinatários distintos, a instalação/aceite Android e as revisões pedagógica/Libras/infantil continuam pendentes. O APK está disponível acima; não se declara conformidade integral ou validação com estudantes reais.
