import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { ManagerHome } from './ManagerHome';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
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

test('guides school setup first when classrooms or students are empty without repeating CTAs', () => {
  mockOverview = {
    schools: [{ id: 's1', name: 'Escola Horizonte' }],
    school: { name: 'Escola Horizonte' },
    summary: {
      classrooms: 0,
      team_members: 1,
      students: 0,
      completed_tasks: 0,
      pending_followups: 0,
    },
    pagination: { next_offset: null },
    note: 'Dados consolidados em tempo real.',
  };

  const view = renderScreen();
  expect(view.getByText('Escola Horizonte')).toBeTruthy();
  expect(view.getByText('Organize turmas e equipe')).toBeTruthy();
  expect(view.queryAllByText('Gerenciar turmas e equipe')).toHaveLength(1);
  expect(view.queryByLabelText('Trocar escola')).toBeNull();

  fireEvent.press(view.getByRole('button', { name: 'Gerenciar turmas e equipe' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Schools');

  fireEvent.press(view.getByRole('button', { name: 'Relatórios da escola' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Reports');
});

test('prioritizes reports and pending followups for an active school with clear team entry', () => {
  mockOverview = {
    schools: [
      { id: 's1', name: 'Escola Horizonte' },
      { id: 's2', name: 'Escola Aurora' },
    ],
    school: { name: 'Escola Horizonte' },
    summary: {
      classrooms: 3,
      team_members: 5,
      students: 42,
      completed_tasks: 120,
      pending_followups: 2,
    },
    pagination: { next_offset: null },
    note: 'Visão institucional sem exposição de dados sensíveis.',
  };

  const view = renderScreen();
  expect(view.getByText('2 acompanhamentos em aberto')).toBeTruthy();
  expect(view.getByText('3 turmas · 5 membros na equipe · editar na aba Escolas')).toBeTruthy();
  expect(view.getByRole('button', { name: 'Trocar escola' })).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Ver relatórios da escola' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Reports');

  fireEvent.press(view.getByRole('button', { name: 'Revisar acompanhamentos' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Children');

  fireEvent.press(view.getByRole('button', { name: 'Turmas e equipe' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Schools');
});

test('auto-selects the only available school and shows empty-access card when none exist', () => {
  mockWorkspace = { schoolId: '', classroomId: '', studentId: '' };
  mockOverview = {
    schools: [{ id: 's1', name: 'Escola Única' }],
    summary: null,
    pagination: { next_offset: null },
    note: '',
  };
  renderScreen();
  expect(mockUpdate).toHaveBeenCalledWith({ schoolId: 's1', classroomId: '', studentId: '' });

  mockUpdate.mockReset();
  mockOverview = {
    schools: [],
    summary: null,
    pagination: { next_offset: null },
    note: '',
  };
  const emptyView = renderScreen();
  expect(emptyView.getByText('Seu acesso ainda não está liberado')).toBeTruthy();
  fireEvent.press(emptyView.getByRole('button', { name: 'Abrir meu perfil' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Profile');
});
