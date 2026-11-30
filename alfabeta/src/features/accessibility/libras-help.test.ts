import { isPublicLibrasHelp, publicLibrasHelp } from './libras-help';

test('translation accepts only exact public instructions, never appended private data', () => {
  for (const text of Object.values(publicLibrasHelp)) {
    expect(isPublicLibrasHelp(text)).toBe(true);
    expect(isPublicLibrasHelp(text + '\nAluno fictício: avaliação privada')).toBe(false);
  }
  expect(isPublicLibrasHelp('Atividade privada do professor')).toBe(false);
  expect(isPublicLibrasHelp('')).toBe(false);
});
