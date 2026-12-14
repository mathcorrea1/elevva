import { render, fireEvent } from '@testing-library/react-native';
import { TeacherHome } from './TeacherHome';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('./ContextPicker', () => ({
  ContextPicker: () => null,
  contextQuery: ({ classroomId }: { classroomId: string }) => '?classroom_id=' + classroomId,
}));
const mockUpdate = jest.fn();
let mockClassroom = '';
let mockDrafts: unknown[] = [];
let mockStudents: unknown[] = [];
const mockPaths: (string | null)[] = [];
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({
    value: { schoolId: '', classroomId: mockClassroom, studentId: '', start: '', end: '' },
    update: mockUpdate,
    displayName: 'Ana Teste',
  }),
}));
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string | null) => {
    mockPaths.push(path);
    return {
      data: !path
        ? null
        : path.startsWith('/lessons')
          ? { items: mockDrafts, total: mockDrafts.length }
          : {
              summary: {
                students: mockStudents.length,
                completed_tasks: 0,
                pending_assessments: 0,
              },
              students: mockStudents.slice(0, 3),
              classrooms: [{ id: 'room-1', name: '1º A' }],
            },
      loading: false,
      error: '',
      reload: jest.fn(),
    };
  },
}));
beforeEach(() => {
  mockClassroom = '';
  mockDrafts = [];
  mockStudents = [];
  mockPaths.length = 0;
  mockUpdate.mockReset();
});
const show = () => {
  const navigation = { navigate: jest.fn() };
  const view = render(
    <ThemeProvider>
      <TeacherHome {...({ navigation, route: {} } as any)} />
    </ThemeProvider>,
  );
  return { view, navigation };
};

test('without a class filter there is no student request and no add-student suggestion', () => {
  const { view, navigation } = show();
  expect(mockPaths.some((path) => path?.startsWith('/teaching'))).toBe(false);
  expect(view.queryByRole('button', { name: 'Adicionar aluno' })).toBeNull();
  expect(view.queryByText(/trilha/i)).toBeNull();
  expect(mockUpdate).not.toHaveBeenCalled();
  fireEvent.press(view.getByRole('button', { name: 'Criar aula' }));
  expect(navigation.navigate).toHaveBeenLastCalledWith('LessonBuilder');
  fireEvent.press(view.getByRole('button', { name: 'Criar aula com IA' }));
  expect(navigation.navigate).toHaveBeenLastCalledWith('LessonAI');
  fireEvent.press(view.getByRole('button', { name: 'Relatórios' }));
  expect(navigation.navigate).toHaveBeenLastCalledWith('Reports', undefined);
  fireEvent.press(view.getByRole('button', { name: 'Escolas e turmas' }));
  expect(navigation.navigate).toHaveBeenLastCalledWith('Schools', undefined);
});

test('a draft becomes the next step and opens that lesson', () => {
  mockDrafts = [{ id: 'l1', title: 'Rimas', status: 'draft' }];
  const { view, navigation } = show();
  fireEvent.press(view.getByRole('button', { name: 'Continuar rascunho' }));
  expect(navigation.navigate).toHaveBeenCalledWith('LessonBuilder', { lessonId: 'l1' });
});

test('only an empty selected class offers registration', () => {
  mockClassroom = 'room-1';
  const { view, navigation } = show();
  fireEvent.press(view.getByRole('button', { name: 'Adicionar aluno' }));
  expect(navigation.navigate).toHaveBeenCalledWith('Children', { add: expect.any(Number) });
});

test('a class with students previews three, never selecting one by itself', () => {
  mockClassroom = 'room-1';
  mockStudents = [1, 2, 3, 4].map((n) => ({ id: 's' + n, name: 'Aluno ' + n }));
  const { view, navigation } = show();
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(view.queryByRole('button', { name: 'Aluno 4' })).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Ver os 4 alunos da turma' }));
  expect(navigation.navigate).toHaveBeenLastCalledWith('Children', undefined);
  fireEvent.press(view.getByRole('button', { name: 'Aluno 2' }));
  expect(mockUpdate).toHaveBeenCalledWith({ studentId: 's2' });
  expect(navigation.navigate).toHaveBeenLastCalledWith('Student', { student: mockStudents[1] });
});
