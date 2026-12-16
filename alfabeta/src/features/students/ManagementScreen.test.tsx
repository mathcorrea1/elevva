import { render, fireEvent } from '@testing-library/react-native';
import { ManagementScreen } from './ManagementScreen';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/features/workspace/ContextPicker', () => ({ ContextPicker: () => null }));
jest.mock('@/features/workspace/Dashboards', () => ({ Initial: () => null }));
let mockJourney = 'teacher';
let mockItems: unknown[] = [];
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({
    profession: mockJourney === 'teacher' ? 'teacher' : 'guardian',
    journey: mockJourney,
    update: jest.fn(),
    value: { schoolId: '', classroomId: '', studentId: '', start: '', end: '' },
  }),
}));
jest.mock('@/shared/data/paged', () => ({
  useDebounced: (value: string) => value,
  usePaged: () => ({
    items: mockItems,
    total: mockItems.length,
    next: null,
    loading: false,
    error: '',
    reload: jest.fn(),
    more: jest.fn(),
  }),
}));
jest.mock('@/shared/data/hooks', () => ({
  useResource: () => ({ data: null, loading: false, error: '', reload: jest.fn() }),
  useCommand: () => ({ run: jest.fn(), busy: false, error: '', message: '' }),
}));
beforeEach(() => {
  mockJourney = 'teacher';
  mockItems = [];
});
const show = (params = {}) => {
  const navigation = { navigate: jest.fn(), setParams: jest.fn() };
  const view = render(
    <ThemeProvider>
      <ManagementScreen {...({ navigation, route: { params } } as any)} />
    </ThemeProvider>,
  );
  return { view, navigation };
};

test('the teacher list keeps registration and classes without duplicating invitation acceptance', () => {
  const { view, navigation } = show();
  expect(view.getByRole('header', { name: 'Alunos' })).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Vincular aluno por código' })).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Escolas e turmas' }));
  expect(navigation.navigate).toHaveBeenCalledWith('Schools', undefined);
  fireEvent.press(view.getByRole('button', { name: 'Adicionar aluno' }));
  expect(view.getByLabelText('Nome do aluno')).toBeTruthy();
});

test('family keeps "Estudantes" without school shortcuts', () => {
  mockJourney = 'guardian';
  const { view } = show();
  expect(view.getByRole('header', { name: 'Estudantes' })).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Escolas e turmas' })).toBeNull();
  expect(view.getByRole('button', { name: 'Adicionar estudante' })).toBeTruthy();
});

test('the teacher action menu keeps lesson assignment with the chosen student', () => {
  mockItems = [{ id: 's1', name: 'Bia', supports: [], role: 'owner' }];
  const { view, navigation } = show();
  fireEvent.press(view.getByRole('button', { name: 'Mais ações para Bia' }));
  for (const name of [
    'Abrir acompanhamento',
    'Editar cadastro',
    'Necessidades, comunicação e apoios',
    'Gerenciar vínculos e permissões',
  ])
    expect(view.getByRole('button', { name })).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Atribuir aula' }));
  expect(navigation.navigate).toHaveBeenCalledWith('LessonLibrary', { studentId: 's1' });
});

test('invitation acceptance remains reachable from the profile deep link', () => {
  const { view } = show({ invite: 1234 });
  expect(view.getByLabelText('Código do convite de vínculo')).toBeTruthy();
});
