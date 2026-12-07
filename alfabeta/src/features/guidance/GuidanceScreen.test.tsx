import { render, fireEvent } from '@testing-library/react-native';
import { GuidanceScreen } from './GuidanceScreen';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
let mockProfession = 'guardian';
const mockRun = jest.fn();
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({ profession: mockProfession }),
}));
jest.mock('@/shared/data/hooks', () => ({
  useResource: () => ({ data: [], loading: false, error: '', reload: jest.fn() }),
  useCommand: () => ({ run: mockRun, busy: false, error: '', message: '' }),
}));

test.each([
  ['teacher', 'guardian', true],
  ['owner', 'teacher', true],
  ['owner', 'guardian', false],
  ['guardian', 'teacher', false],
])('guidance authoring respects grant %s with profession %s', (role, profession, allowed) => {
  mockProfession = profession;
  mockRun.mockReset();
  const props: any = {
    route: { params: { student: { id: 'synthetic-student', name: 'Aluno fictício', role } } },
  };
  const view = render(
    <ThemeProvider>
      <GuidanceScreen {...props} />
    </ThemeProvider>,
  );
  const author = view.queryByRole('button', { name: 'Escrever orientação docente' });
  expect(!!author).toBe(allowed);
  if (author) {
    fireEvent.press(author);
    fireEvent.changeText(view.getByLabelText('Título da orientação'), 'Orientação fictícia');
    fireEvent.changeText(
      view.getByLabelText('Orientação para os adultos que acompanham'),
      'Somente para testar a autoria autorizada.',
    );
    fireEvent.press(view.getByRole('button', { name: 'Salvar orientação para revisão' }));
    expect(mockRun).toHaveBeenCalledWith(
      '/students/synthetic-student/guidance',
      { title: 'Orientação fictícia', text: 'Somente para testar a autoria autorizada.' },
      expect.any(Function),
    );
  } else {
    expect(mockRun).not.toHaveBeenCalled();
  }
});
