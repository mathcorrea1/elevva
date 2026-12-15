import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { ManagerHome } from './ManagerHome';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const mockUpdate = jest.fn();
let mockWorkspace = { schoolId: 's1', classroomId: '', studentId: '' };
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({ value: mockWorkspace, update: mockUpdate }),
}));

let mockOverview: any = null;
jest.mock('@/shared/data/hooks', () => ({
  useResource: () => ({
    data: mockOverview,
    loading: false,
    error: '',
    reload: jest.fn(async () => {}),
  }),
}));

const mockGoTo = jest.fn();
jest.mock('@/app/go', () => ({
  goTo: (...args: any[]) => mockGoTo(...args),
}));

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'Home', name: 'Home' } as any;

const renderScreen = () =>
  render(
    <ThemeProvider>
      <ManagerHome navigation={navigation} route={route} />
    </ThemeProvider>,
  );

beforeEach(() => {
  mockUpdate.mockReset();
  mockGoTo.mockReset();
  mockWorkspace = { schoolId: 's1', classroomId: '', studentId: '' };
});

test('unfiltered management opens a real summary instead of the school directory', () => {
  mockWorkspace = { schoolId: '', classroomId: '', studentId: '' };
  mockOverview = {
    schools: [
      { id: 's1', name: 'Horizonte' },
      { id: 's2', name: 'Aurora' },
    ],
    school_count: 3,
    scope: 'all_authorized_schools',
    summary: {
      students: 12,
      completed_tasks: 20,
      classrooms: 4,
      team_members: 6,
      pending_followups: 0,
    },
    pagination: { total: 3, next_offset: null },
    note: '',
  };
  const view = renderScreen();
  expect(view.getByText('Visão geral')).toBeTruthy();
  expect(view.getByText(/3 escolas autorizadas/)).toBeTruthy();
  expect(view.getByLabelText('Alunos vinculados: 12')).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Horizonte' })).toBeNull();
  expect(mockUpdate).not.toHaveBeenCalled();
  fireEvent.press(view.getByRole('button', { name: 'Ver relatórios' }));
  expect(mockGoTo).toHaveBeenLastCalledWith(navigation, 'Reports');
  fireEvent.press(view.getByRole('button', { name: 'Gerenciar escolas e turmas' }));
  expect(mockGoTo).toHaveBeenLastCalledWith(navigation, 'Schools');
});

test('school selection is optional and explicit inside a bounded filter, never an automatic student choice', () => {
  mockWorkspace = { schoolId: '', classroomId: '', studentId: '' };
  mockOverview = {
    schools: [{ id: 's1', name: 'Horizonte' }],
    summary: null,
    pagination: { total: 1, next_offset: null },
    note: '',
  };
  const view = renderScreen();
  expect(mockUpdate).not.toHaveBeenCalled();
  fireEvent.press(view.getByRole('button', { name: 'Filtrar resumo por escola' }));
  fireEvent.press(view.getByRole('button', { name: 'Horizonte' }));
  expect(mockUpdate).toHaveBeenCalledWith({ schoolId: 's1', classroomId: '', studentId: '' });
});

test('school summary retains follow-up and structural management as distinct destinations', () => {
  mockOverview = {
    schools: [{ id: 's1', name: 'Horizonte' }],
    school: { name: 'Horizonte' },
    summary: {
      students: 12,
      completed_tasks: 20,
      classrooms: 4,
      team_members: 6,
      pending_followups: 2,
    },
    pagination: { total: 1, next_offset: null },
    note: '',
  };
  const view = renderScreen();
  expect(view.getByText('2 acompanhamentos em aberto')).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Ver relatórios da escola' }));
  expect(mockGoTo).toHaveBeenLastCalledWith(navigation, 'Reports');
  fireEvent.press(view.getByRole('button', { name: 'Revisar acompanhamentos' }));
  expect(mockGoTo).toHaveBeenLastCalledWith(navigation, 'Children');
});

test('no authorized school displays an access state instead of made-up statistics', () => {
  mockWorkspace = { schoolId: '', classroomId: '', studentId: '' };
  mockOverview = {
    schools: [],
    summary: null,
    school_count: 0,
    pagination: { total: 0, next_offset: null },
    note: '',
  };
  const view = renderScreen();
  expect(view.getByText('Seu acesso ainda não está liberado')).toBeTruthy();
  expect(view.queryByLabelText(/Alunos vinculados:/)).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Abrir meu perfil' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Profile');
});
