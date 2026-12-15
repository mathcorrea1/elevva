/** Public product instructions only. Never register lesson, profile or report content here. */
export const publicLibrasHelp: Record<string, string> = {
  navigation:
    'Use a barra inferior para abrir as áreas do seu acesso. Perfil reúne sua conta, as configurações e o apoio em Libras. Voltar retorna à tela anterior sem encerrar sua conta.',
  learner:
    'Vamos começar. Em Aprender, continue sua próxima atividade. Em Trilhas, escolha um caminho. Meu espaço reúne suas preferências e permite sair deste acesso.',
  lessons:
    'Cada aula tem uma tela por vez. Use anterior e próxima para navegar. Quando houver uma atividade, escolha sua resposta e confirme. Para continuar depois, use pausar. Confira se o progresso foi salvo antes de sair.',
  reports:
    'Relatórios mostram os registros de aprendizagem no período escolhido. Tarefas concluídas são diferentes de tentativas. Itens aguardando revisão ainda não contam como erro ou acerto. O nível é informado pelo professor.',
  settings:
    'Em configurações, escolha aparência clara, escura ou do sistema. Alto contraste pode ser ativado separadamente. Você pode ampliar o texto, mostrar a leitura das instruções e reduzir movimentos.',
};

export function isPublicLibrasHelp(text: string) {
  return Object.values(publicLibrasHelp).includes(text);
}
