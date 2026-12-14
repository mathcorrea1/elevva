import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { LearnerWorkspace } from './Workspace';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
}));

const mockNavigate = jest.fn();
const mockParentNavigate = jest.fn();
let mockActiveTabName = 'Inicio';

jest.mock('@react-navigation/native', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const react = require('react');
  return {
    DefaultTheme: { colors: {} },
    DarkTheme: { colors: {} },
    NavigationContext: react.createContext(undefined),
    NavigationContainer: ({ children }: any) => children,
  };
});

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children }: any) => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const react = require('react');
      const list = react.Children.toArray(children) as any[];
      const match = list.find((child) => child.props.name === mockActiveTabName) || list[0];
      return match ? match.props.children() : null;
    },
    Screen: () => null,
  }),
}));

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: () => ({
    Navigator: ({ initialRouteName, children }: any) => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const react = require('react');
      const list = react.Children.toArray(children) as any[];
      const match = list.find((child) => child.props.name === initialRouteName) || list[0];
      const nav = {
        navigate: mockNavigate,
        goBack: jest.fn(),
        getParent: () => ({
          getState: () => ({ routeNames: ['Inicio', 'Trilhas', 'Perfil'] }),
          navigate: mockParentNavigate,
        }),
      };
      const route = { key: initialRouteName, name: initialRouteName };
      if (!match) return null;
      if (match.props.component) {
        const Comp = match.props.component;
        return react.createElement(Comp, { navigation: nav, route });
      }
      return match.props.children({ navigation: nav, route });
    },
    Screen: () => null,
  }),
}));

jest.mock('@/features/onboarding/OnboardingGate', () => ({
  replayOnboarding: jest.fn(),
}));
jest.mock('@/features/accessibility/SettingsScreen', () => ({ SettingsScreen: () => null }));
jest.mock('@/features/trails/MapScreen', () => ({ MapScreen: () => null }));
jest.mock('@/features/trails/LessonScreen', () => ({ LessonScreen: () => null }));
jest.mock('@/features/lessons/PlayerScreen', () => ({ PlayerScreen: () => null }));
jest.mock('@/features/lessons/AssignedScreen', () => ({ AssignedScreen: () => null }));
jest.mock('@/features/activities/ExecuteScreen', () => ({ ExecuteScreen: () => null }));
jest.mock('@/app/TabNavigation', () => ({ TabNavigation: () => null }));
jest.mock('@/app/AndroidHeader', () => ({ AndroidHeader: () => null }));

let mockHome: any = null;
let mockTrails: any = [];
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string) => ({
    data: path === '/home' ? mockHome : mockTrails,
    loading: false,
    error: '',
    reload: jest.fn(async () => {}),
  }),
}));

const identity = {
  student: { id: 'st-1', name: 'Lucas' },
  preferences: {},
} as any;

const mockExit = jest.fn();

const renderWorkspace = () =>
  render(
    <ThemeProvider>
      <LearnerWorkspace identity={identity} exit={mockExit} />
    </ThemeProvider>,
  );

beforeEach(() => {
  mockActiveTabName = 'Inicio';
  mockNavigate.mockReset();
  mockParentNavigate.mockReset();
  mockExit.mockReset();
});

test('learner home highlights one primary resume action and keeps separate LessonPlayer runner', () => {
  mockHome = {
    next_task: {
      id: 'a1',
      title: 'Sons das vogais',
      state: 'in_progress',
      runner: 'screens',
    },
    completed_tasks: 2,
    total_tasks: 5,
    assessment_required: false,
    achievements: [{ id: 'ach1', title: 'Primeira conquista' }],
  };

  const view = renderWorkspace();
  expect(view.getByText('Oi, Lucas!')).toBeTruthy();
  expect(view.getByText('Em andamento')).toBeTruthy();
  expect(view.getByText('Continue sua aula')).toBeTruthy();
  expect(view.getByText('2 de 5 atividades concluídas')).toBeTruthy();
  expect(view.getByText('Primeira conquista')).toBeTruthy();
  // Trails tab already exists on the bar, so Home does not repeat a Minhas trilhas row.
  expect(view.queryByText('Minhas trilhas')).toBeNull();

  fireEvent.press(view.getByRole('button', { name: 'Continuar minha aula' }));
  expect(mockNavigate).toHaveBeenCalledWith('LessonPlayer', {
    student: identity.student,
    assignment: mockHome.next_task,
  });

  fireEvent.press(view.getByRole('button', { name: 'Todas as minhas aulas' }));
  expect(mockNavigate).toHaveBeenCalledWith('AssignedLessons', { student: identity.student });
});

test('learner home preserves legacy Execute runner and offers trail CTA when all tasks are done', () => {
  mockHome = {
    next_task: {
      id: 'a2',
      title: 'Sílabas iniciais',
      state: 'assigned',
      runner: 'legacy',
    },
    completed_tasks: 0,
    total_tasks: 1,
    assessment_required: false,
    achievements: [],
  };
  const startView = renderWorkspace();
  fireEvent.press(startView.getByRole('button', { name: 'Começar minha aula' }));
  expect(mockNavigate).toHaveBeenCalledWith('Execute', {
    student: identity.student,
    assignment: mockHome.next_task,
  });

  mockHome = {
    next_task: null,
    completed_tasks: 3,
    total_tasks: 3,
    assessment_required: false,
    achievements: [],
  };
  const doneView = renderWorkspace();
  fireEvent.press(doneView.getByRole('button', { name: 'Explorar minhas trilhas' }));
  expect(mockParentNavigate).toHaveBeenCalledWith('Trilhas', {
    screen: 'Trails',
    params: undefined,
  });
});

test('learner trails empty state offers an exit to assigned lessons and profile aligns with Meu espaço', () => {
  mockActiveTabName = 'Trilhas';
  mockTrails = [];
  const trailsView = renderWorkspace();
  expect(trailsView.getByText('Uma nova trilha vem aí.')).toBeTruthy();
  fireEvent.press(trailsView.getByRole('button', { name: 'Ver minhas aulas' }));
  expect(mockNavigate).toHaveBeenCalledWith('AssignedLessons', { student: identity.student });

  mockActiveTabName = 'Perfil';
  const profileView = renderWorkspace();
  expect(profileView.getByText('Meu espaço')).toBeTruthy();
  fireEvent.press(profileView.getByRole('button', { name: 'Configurações' }));
  expect(mockNavigate).toHaveBeenCalledWith('Settings');

  fireEvent.press(profileView.getByRole('button', { name: 'Sair da conta' }));
  const buttons = profileView.getAllByRole('button', { name: 'Sair da conta' });
  fireEvent.press(buttons[buttons.length - 1]);
  expect(mockExit).toHaveBeenCalled();
});

test('assigned tasks blocked by assessment are never presented as all completed', () => {
  mockHome = {
    next_task: null,
    completed_tasks: 0,
    total_tasks: 3,
    assessment_required: true,
    achievements: [],
  };
  const view = renderWorkspace();
  expect(view.queryByText('Você fez novas descobertas!')).toBeNull();
  expect(view.queryByRole('button', { name: 'Explorar minhas trilhas' })).toBeNull();
  expect(view.getByText(/Seu professor ou responsável vai preparar o ponto de partida/)).toBeTruthy();
  expect(view.getByText('0 de 3 atividades concluídas')).toBeTruthy();
});
