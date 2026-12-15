import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { LibrasContext } from '@/features/accessibility/libras-context';
import { ProfileScreen } from './ProfileScreen';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('./Avatar', () => ({ Avatar: () => null }));
jest.mock('./ProfileCard', () => ({ ProfileCard: () => null }));
jest.mock('@/features/feedback/FollowupCard', () => ({ FollowupCard: () => null }));

const mockReplayOnboarding = jest.fn();
jest.mock('@/features/onboarding/OnboardingGate', () => ({
  replayOnboarding: (...args: any[]) => mockReplayOnboarding(...args),
}));

const mockGoTo = jest.fn();
jest.mock('@/app/go', () => ({
  goTo: (...args: any[]) => mockGoTo(...args),
}));

const mockLogout = jest.fn();
const mockChangeJourney = jest.fn();
const mockProfileChanged = jest.fn(async () => {});
let mockJourney: 'teacher' | 'manager' | 'guardian' = 'teacher';
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({
    logout: mockLogout,
    journey: mockJourney,
    changeJourney: mockChangeJourney,
    profileChanged: mockProfileChanged,
  }),
}));

let mockMe: any = null;
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string | null) => ({
    data: path === '/me' ? mockMe : [],
    loading: false,
    error: '',
    reload: jest.fn(async () => {}),
  }),
  useCommand: () => ({
    run: jest.fn(),
    busy: false,
    error: '',
    message: '',
  }),
}));

const mockOpenLibras = jest.fn();
const navigation = { navigate: jest.fn() } as any;
const route = { key: 'Profile', name: 'Profile' } as any;

const renderProfile = () =>
  render(
    <ThemeProvider>
      <LibrasContext.Provider value={{ open: mockOpenLibras, close: jest.fn() } as any}>
        <ProfileScreen navigation={navigation} route={route} />
      </LibrasContext.Provider>
    </ThemeProvider>,
  );

beforeEach(() => {
  mockJourney = 'teacher';
  mockLogout.mockReset();
  mockChangeJourney.mockReset();
  mockReplayOnboarding.mockReset();
  mockGoTo.mockReset();
  mockOpenLibras.mockReset();
  navigation.navigate.mockReset();
});

test('hides space switcher when account has only one real journey and preserves settings and RF009', () => {
  mockMe = {
    id: 'acc-1',
    display_name: 'Marina',
    profession: 'teacher',
    available_journeys: ['teacher'],
  };

  const view = renderProfile();
  expect(view.getByText('Preferências e acesso')).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Trocar espaço de trabalho' })).toBeNull();

  fireEvent.press(view.getByRole('button', { name: 'Configurações e acessibilidade' }));
  expect(navigation.navigate).toHaveBeenCalledWith('Settings');

  fireEvent.press(view.getByRole('button', { name: 'Orientações pedagógicas' }));
  expect(navigation.navigate).toHaveBeenCalledWith('Library');
});

test('shows real space switcher when multiple journeys exist and avoids repeating Settings in help', () => {
  mockMe = {
    id: 'acc-2',
    display_name: 'Carlos',
    profession: 'teacher',
    available_journeys: ['teacher', 'manager'],
  };

  const view = renderProfile();
  const switcher = view.getByRole('button', { name: 'Trocar espaço de trabalho' });
  expect(switcher).toBeTruthy();
  expect(view.getByText('Ativo: Professor · Disponíveis: Professor, Gestor escolar')).toBeTruthy();
  fireEvent.press(switcher);
  expect(mockChangeJourney).toHaveBeenCalled();

  fireEvent.press(view.getByRole('button', { name: 'Ajuda e sugestões' }));
  // Settings CTA must remain unique (only on the main profile screen, not repeated inside help).
  expect(view.getAllByRole('button', { name: 'Configurações e acessibilidade' })).toHaveLength(1);
  expect(view.getByText(/Em Alunos, acompanhe cada estudante/)).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Ver guia rápido (Professor)' }));
  expect(mockReplayOnboarding).toHaveBeenCalledWith('teacher');

  fireEvent.press(view.getByRole('button', { name: 'Ajuda e sugestões' }));
  fireEvent.press(view.getByRole('button', { name: 'Tradutor de instruções em Libras' }));
  expect(mockOpenLibras).toHaveBeenCalled();
});

test('identifier sheet preserves UC011 link action and logout sheet requires confirmation', () => {
  mockMe = {
    id: 'acc-3',
    display_name: 'Ana',
    profession: 'guardian',
    available_journeys: ['guardian'],
  };
  mockJourney = 'guardian';

  const view = renderProfile();
  fireEvent.press(view.getByRole('button', { name: 'Meu identificador' }));
  fireEvent.press(view.getByRole('button', { name: 'Vincular estudante por código' }));
  expect(mockGoTo).toHaveBeenCalledWith(
    navigation,
    'Children',
    expect.objectContaining({ invite: expect.any(Number) }),
  );

  fireEvent.press(view.getByRole('button', { name: 'Sair da conta' }));
  const logoutButtons = view.getAllByRole('button', { name: 'Sair da conta' });
  fireEvent.press(logoutButtons[logoutButtons.length - 1]);
  expect(mockLogout).toHaveBeenCalled();
});

test('Libras is directly discoverable on the profile without opening help', () => {
  const view = renderProfile();
  fireEvent.press(view.getByRole('button', { name: 'Apoio em Libras' }));
  expect(mockOpenLibras).toHaveBeenCalled();
});
