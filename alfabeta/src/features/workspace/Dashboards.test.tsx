import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { DashboardScreen } from './Dashboards';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));

jest.mock('./ManagerHome', () => ({
  ManagerHome: () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Text } = require('react-native');
    return <Text>ManagerHomeMock</Text>;
  },
}));
jest.mock('./TeacherHome', () => ({
  TeacherHome: () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Text } = require('react-native');
    return <Text>TeacherHomeMock</Text>;
  },
}));
jest.mock('./SchoolWorkspace', () => ({ SchoolWorkspace: () => null }));
jest.mock('./AIHubScreen', () => ({ AIHubScreen: () => null }));

const mockUpdate = jest.fn();
let mockJourney: 'guardian' | 'teacher' | 'manager' = 'guardian';
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({
    journey: mockJourney,
    displayName: 'Ana Paula',
    update: mockUpdate,
  }),
}));

let mockStudents: any = { items: [], total: 0 };
jest.mock('@/shared/data/hooks', () => ({
  useResource: () => ({
    data: mockStudents,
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

const renderDashboard = () =>
  render(
    <ThemeProvider>
      <DashboardScreen navigation={navigation} route={route} />
    </ThemeProvider>,
  );

beforeEach(() => {
  mockUpdate.mockReset();
  mockGoTo.mockReset();
  navigation.navigate.mockReset();
  mockJourney = 'guardian';
});

test('dispatches manager and teacher journeys to their dedicated homes', () => {
  mockJourney = 'manager';
  expect(renderDashboard().getByText('ManagerHomeMock')).toBeTruthy();

  mockJourney = 'teacher';
  expect(renderDashboard().getByText('TeacherHomeMock')).toBeTruthy();
});

test('guardian empty state renders a single onboarding hero without duplicate cards or trails CTA', () => {
  mockStudents = { items: [], total: 0 };
  const view = renderDashboard();

  expect(view.getByText('Olá, Ana.')).toBeTruthy();
  expect(view.queryAllByText('Sua primeira jornada')).toHaveLength(1);
  expect(view.queryByText('Explorar trilhas')).toBeNull();

  fireEvent.press(view.getByRole('button', { name: 'Adicionar estudante' }));
  expect(mockGoTo).toHaveBeenCalledWith(
    navigation,
    'Children',
    expect.objectContaining({ add: expect.any(Number) }),
  );

  fireEvent.press(view.getByRole('button', { name: 'Vincular estudante por código' }));
  expect(mockGoTo).toHaveBeenCalledWith(
    navigation,
    'Children',
    expect.objectContaining({ invite: expect.any(Number) }),
  );
});

test('guardian with one student elevates a focused next-step card', () => {
  const student = {
    id: 'st-1',
    name: 'Lia',
    next_step: 'assessment',
    completed_tasks: 0,
  };
  mockStudents = { items: [student], total: 1 };
  const view = renderDashboard();

  expect(view.getByText('Próximo passo')).toBeTruthy();
  expect(view.getByText('Ponto de partida pendente')).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Iniciar ponto de partida' }));

  expect(mockUpdate).toHaveBeenCalledWith({ studentId: 'st-1' });
  expect(navigation.navigate).toHaveBeenCalledWith('Student', { student });
});

test('guardian with multiple students separates student list from reports and guidance', () => {
  mockStudents = {
    items: [
      { id: 'st-1', name: 'Lia', next_step: 'learn', completed_tasks: 3 },
      { id: 'st-2', name: 'Theo', next_step: 'learn', completed_tasks: 1 },
    ],
    total: 5,
  };
  const view = renderDashboard();

  expect(view.getByText('Seus estudantes')).toBeTruthy();
  expect(view.getByText('Resultados e apoio')).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Ver todos os estudantes' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Children');

  fireEvent.press(view.getByRole('button', { name: 'Relatórios e resultados' }));
  expect(mockGoTo).toHaveBeenCalledWith(navigation, 'Reports');

  fireEvent.press(view.getByRole('button', { name: 'Orientações pedagógicas' }));
  expect(navigation.navigate).toHaveBeenCalledWith('Library');
});
