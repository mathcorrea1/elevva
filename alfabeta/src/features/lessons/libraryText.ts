/** What the library says when the list has no rows. A failed request must never read as "empty". */
export function emptyLibraryMessage(scope: string, status: string, error: string) {
  if (error) return error;
  if (scope === 'mine' && status === 'archived') return 'Nenhuma aula arquivada.';
  if (scope === 'mine' && status === 'draft') return 'Nenhum rascunho. Comece uma nova aula.';
  if (scope === 'received') return 'Nenhuma aula recebida no momento.';
  return 'Nenhuma aula neste filtro. Crie uma aula ou receba uma de outro professor.';
}
