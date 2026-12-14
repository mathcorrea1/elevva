import { render, fireEvent } from '@testing-library/react-native';
import { ContextPicker } from './ContextPicker';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
const mockUpdate = jest.fn();
let mockValue: Record<string, string>;
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({ value: mockValue, update: mockUpdate }),
}));
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string) => ({
    data:
      path === '/schools'
        ? [
            { id: 'school-1', name: 'São João' },
            { id: 'school-2', name: 'Horizonte' },
          ]
        : [
            { id: 'room-1', school_id: 'school-1', name: '1º A' },
            { id: 'room-2', school_id: 'school-2', name: '2º A' },
          ],
    loading: false,
    error: '',
    reload: jest.fn(async () => {}),
  }),
}));
beforeEach(() => {
  mockUpdate.mockReset();
  mockValue = {
    schoolId: 'school-1',
    classroomId: 'room-1',
    studentId: 'student-1',
    start: '2026-12-01',
    end: '2026-12-31',
  };
});

test('changing school clears dependent class and student only when applying the draft', () => {
  const view = render(
    <ThemeProvider>
      <ContextPicker />
    </ThemeProvider>,
  );
  fireEvent.press(view.getByRole('button', { name: 'Trocar turma ou período' }));
  fireEvent.press(view.getByRole('button', { name: 'Escola: São João' }));
  fireEvent.press(view.getByRole('button', { name: 'Horizonte' }));
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(view.getByRole('button', { name: 'Turma: Todas as turmas da escola' })).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Aplicar filtros' }));
  expect(mockUpdate).toHaveBeenCalledWith({
    schoolId: 'school-2',
    classroomId: '',
    studentId: '',
    start: '2026-12-01',
    end: '2026-12-31',
  });
});

test('canceling a filtered period leaves context unchanged; removing a school clears its dependents', () => {
  const view = render(
    <ThemeProvider>
      <ContextPicker />
    </ThemeProvider>,
  );
  fireEvent.press(view.getByRole('button', { name: 'Trocar turma ou período' }));
  fireEvent.changeText(view.getByLabelText('Data inicial (DD/MM/AAAA)'), '05122026');
  fireEvent.press(view.getByRole('button', { name: 'Fechar painel' }));
  expect(mockUpdate).not.toHaveBeenCalled();
  fireEvent.press(view.getByRole('button', { name: 'Remover filtro: São João' }));
  expect(mockUpdate).toHaveBeenCalledWith({ schoolId: '', classroomId: '', studentId: '' });
});

test('a class can be chosen directly and brings its school, without picking a student', () => {
  mockValue = { schoolId: '', classroomId: '', studentId: '', start: '', end: '' };
  const view = render(
    <ThemeProvider>
      <ContextPicker period={false} />
    </ThemeProvider>,
  );
  fireEvent.press(view.getByRole('button', { name: 'Filtrar por turma' }));
  fireEvent.press(view.getByRole('button', { name: 'Turma: Todas as turmas' }));
  fireEvent.press(view.getByRole('button', { name: '2º A · Horizonte' }));
  fireEvent.press(view.getByRole('button', { name: 'Aplicar filtros' }));
  expect(mockUpdate).toHaveBeenCalledWith({
    schoolId: 'school-2',
    classroomId: 'room-2',
    studentId: '',
    start: '',
    end: '',
  });
});
