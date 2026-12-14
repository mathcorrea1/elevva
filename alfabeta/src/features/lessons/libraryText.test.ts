import { emptyLibraryMessage } from './libraryText';

test('a failed request shows the failure, not an empty-archive message', () => {
  expect(emptyLibraryMessage('mine', 'archived', 'Sem conexão. Tente novamente.')).toBe(
    'Sem conexão. Tente novamente.',
  );
  expect(emptyLibraryMessage('received', '', 'Falha')).toBe('Falha');
});

test('empty lists explain the filter that produced them', () => {
  expect(emptyLibraryMessage('mine', 'archived', '')).toBe('Nenhuma aula arquivada.');
  expect(emptyLibraryMessage('mine', 'draft', '')).toMatch(/Nenhum rascunho/);
  expect(emptyLibraryMessage('received', 'archived', '')).toMatch(/recebida/);
  expect(emptyLibraryMessage('mine', '', '')).toMatch(/Nenhuma aula neste filtro/);
});
