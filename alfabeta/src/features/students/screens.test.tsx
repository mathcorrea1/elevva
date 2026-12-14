import { render, fireEvent } from '@testing-library/react-native';
import { StudentScreen } from './screens';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('./AttentionCard', () => ({ AttentionCard: () => null }));
jest.mock('@/features/learners/AccessCard', () => ({ LearnerAccessCard: () => null }));
let mockStudent: Record<string, unknown>;
let mockPaths: (string | null)[] = [];
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string | null) => {
    mockPaths.push(path);
    return {
      data: !path
        ? null
        : path.endsWith('/report')
          ? { completed_tasks: 2, assessments: 1, observations: 3 }
          : mockStudent,
      loading: false,
      error: '',
      reload: jest.fn(),
    };
  },
  useCommand: () => ({ run: jest.fn(), busy: false, error: '', message: '' }),
}));
beforeEach(() => {
  mockPaths = [];
  mockStudent = { id: 's', name: 'Aluno fictício', supports: [], role: 'owner' };
});
const show = () => {
  const navigation = { navigate: jest.fn() };
  const view = render(
    <ThemeProvider>
      <StudentScreen {...({ navigation, route: { params: { student: mockStudent } } } as any)} />
    </ThemeProvider>,
  );
  return { view, navigation };
};

test('records come first and every follow-up destination stays reachable', () => {
  const { view, navigation } = show();
  for (const [name, route] of [
    ['Relatório', 'Report'],
    ['Histórico', 'History'],
    ['Registrar observação', 'Observation'],
    ['Avaliação', 'Assessment'],
    ['Orientações do professor', 'Guidance'],
    ['Análise assistida por IA', 'Analysis'],
  ]) {
    fireEvent.press(view.getByRole('button', { name }));
    expect(navigation.navigate).toHaveBeenLastCalledWith(route, { student: mockStudent });
  }
});

test('the report is not requested outside records; activities and registration remain', () => {
  const { view, navigation } = show();
  expect(mockPaths).toContain('/students/s/report');
  fireEvent.press(view.getByRole('tab', { name: 'Atividades' }));
  mockPaths = [];
  fireEvent.press(view.getByRole('tab', { name: 'Cadastro' }));
  expect(mockPaths).not.toContain('/students/s/report');
  fireEvent.press(view.getByRole('button', { name: 'Adultos autorizados' }));
  expect(navigation.navigate).toHaveBeenLastCalledWith('Links', { student: mockStudent });
  fireEvent.press(view.getByRole('tab', { name: 'Atividades' }));
  fireEvent.press(view.getByRole('button', { name: 'Trilhas' }));
  expect(navigation.navigate).toHaveBeenLastCalledWith('Trail', { student: mockStudent });
  fireEvent.press(view.getByRole('button', { name: 'Aulas' }));
  expect(navigation.navigate).toHaveBeenLastCalledWith('AssignedLessons', { student: mockStudent });
});

test('a pending initial assessment is the single next step', () => {
  mockStudent.next_step = 'assessment';
  const { view, navigation } = show();
  expect(view.queryByRole('button', { name: 'Avaliação' })).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Registrar avaliação inicial' }));
  expect(navigation.navigate).toHaveBeenCalledWith('Assessment', { student: mockStudent });
});
