import React from 'react';
import * as RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { CatalogScreen } from './CatalogScreen';
import type { TrailSummary } from './types';

const mockRun = jest.fn();
const mockUsageReload = jest.fn();
let lastUsagePath: string | null = null;
let mockUsageState: {
  loading: boolean;
  refreshing: boolean;
  error: string;
  data: {
    recipients: {
      total: number;
      completed: number;
      in_progress: number;
      not_started: number;
      pending_assessment: number;
    };
    classrooms: { id: string; name: string; school_name: string; students: number; completed: number }[];
    students: {
      id: string;
      name: string;
      state: 'completed' | 'in_progress' | 'not_started';
      pending_assessment: boolean;
      completed_lessons?: number;
      total_lessons?: number;
    }[];
    next_offset: number | null;
    delete: { allowed: boolean; reason?: string };
  } | null;
};

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({
    profession: 'teacher',
    value: { studentId: '' },
    update: jest.fn(),
  }),
}));
jest.mock('@/shared/http/repository', () => ({
  repository: {
    get: jest.fn(),
    command: jest.fn(),
    assetURL: jest.fn((u: string) => u),
  },
  operationId: () => 'op-1',
}));
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string | null) => {
    if (path === '/me') {
      return { loading: false, refreshing: false, error: '', data: { id: 'prof-1' }, reload: jest.fn() };
    }
    if (path && path.includes('/usage')) {
      lastUsagePath = path;
      return { ...mockUsageState, reload: mockUsageReload };
    }
    return { loading: false, refreshing: false, error: '', data: null, reload: jest.fn() };
  },
  useCommand: () => ({
    busy: false,
    error: '',
    message: '',
    run: mockRun,
  }),
}));

const draftTrail: TrailSummary = {
  id: 'trail-draft',
  title: 'Trilha Rascunho',
  description: 'Sequência inicial em construção.',
  version: 1,
  status: 'draft',
  author_id: 'prof-1',
  cover: null,
  scenario: 'garden',
  availability: 'sequential',
  lesson_count: 2,
  archived_at: null,
};

const activeTrail: TrailSummary = {
  id: 'trail-1',
  title: 'Trilha das Letras',
  description: 'Exploração inicial do alfabeto.',
  version: 2,
  status: 'published',
  author_id: 'prof-1',
  cover: null,
  scenario: 'garden',
  availability: 'sequential',
  lesson_count: 4,
  archived_at: null,
};

jest.mock('@/shared/data/paged', () => ({
  useDebounced: (v: string) => v,
  usePaged: () => ({
    items: [activeTrail, draftTrail],
    total: 2,
    next: null,
    loading: false,
    refreshing: false,
    error: '',
    more: jest.fn(),
    reload: jest.fn(),
  }),
}));

beforeEach(() => {
  mockRun.mockReset();
  mockUsageReload.mockReset();
  lastUsagePath = null;
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 390, height: 844, scale: 2, fontScale: 1 });
  mockUsageState = {
    loading: false,
    refreshing: false,
    error: '',
    data: {
      recipients: { total: 25, completed: 10, in_progress: 10, not_started: 5, pending_assessment: 0 },
      classrooms: [
        { id: 'c-1', name: '1º Ano A', school_name: 'EMEF Aurora', students: 15, completed: 8 },
      ],
      students: Array.from({ length: 20 }, (_, i) => ({
        id: 's-' + (i + 1),
        name: 'Estudante ' + (i + 1),
        state: 'in_progress' as const,
        pending_assessment: false,
        completed_lessons: 1,
        total_lessons: 4,
      })),
      next_offset: 20,
      delete: { allowed: true },
    },
  };
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('trail options sheet puts Disponibilizar first with short description and opens usage in a dedicated separate sheet with pagination', () => {
  const view = render(
    <ThemeProvider>
      <CatalogScreen navigation={{ navigate: jest.fn() }} />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('button', { name: 'Mais opções da trilha Trilha das Letras' }));
  expect(
    view.getByText('Envie esta trilha para turmas ou estudantes com vínculo ativo.'),
  ).toBeTruthy();
  expect(
    view.getByRole('button', { name: 'Disponibilizar trilha para turmas e estudantes' }),
  ).toBeTruthy();
  expect(view.getByRole('button', { name: 'Ver uso e destinatários' })).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Ver uso e destinatários' }));

  expect(lastUsagePath).toBe('/trails/trail-1/usage?offset=0&limit=20');
  // Dedicated usage sheet does not mix edit/archive actions.
  expect(view.queryByRole('button', { name: 'Editar trilha' })).toBeNull();
  expect(view.queryByRole('button', { name: 'Arquivar trilha' })).toBeNull();
  expect(view.getByText('Estudante 1')).toBeTruthy();
  expect(view.getAllByText('Em andamento').length).toBeGreaterThan(0);
  expect(view.getByText(/Lista parcial: exibindo 1 a 20 de 25 destinatários/)).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Próximos' }));
  expect(lastUsagePath).toBe('/trails/trail-1/usage?offset=20&limit=20');
  expect(view.getByRole('button', { name: 'Anteriores' })).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Anteriores' }));
  expect(lastUsagePath).toBe('/trails/trail-1/usage?offset=0&limit=20');

  // Switch to Turmas tab inside dedicated usage sheet.
  fireEvent.press(view.getByRole('tab', { name: 'Turmas' }));
  expect(view.getByText('1º Ano A')).toBeTruthy();
  expect(view.getByText('8/15 concluídas')).toBeTruthy();
});

test('trail draft delete confirmation stays hidden during loading or usage error and offers retry', () => {
  mockUsageState = { loading: true, refreshing: false, error: '', data: null };
  const view = render(
    <ThemeProvider>
      <CatalogScreen navigation={{ navigate: jest.fn() }} />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('button', { name: 'Mais opções da trilha Trilha Rascunho' }));
  fireEvent.press(view.getByRole('button', { name: 'Excluir rascunho' }));

  expect(view.getByText(/Conferindo vínculos e utilização desta trilha/)).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Confirmar exclusão do rascunho' })).toBeNull();

  // Error state blocks deletion and provides retry.
  mockUsageState = { loading: false, refreshing: false, error: 'Falha de rede', data: null };
  view.rerender(
    <ThemeProvider>
      <CatalogScreen navigation={{ navigate: jest.fn() }} />
    </ThemeProvider>,
  );

  expect(
    view.getByText(/Não foi possível confirmar se este rascunho pode ser excluído/),
  ).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Confirmar exclusão do rascunho' })).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Tentar novamente' }));
  expect(mockUsageReload).toHaveBeenCalledTimes(1);
});

test('renders trail catalog and dedicated usage sheet cleanly at 320px high contrast 1.5x font', async () => {
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 320, height: 640, scale: 2, fontScale: 1.5 });
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
    JSON.stringify({ theme: 'dark', contrast: true, font_scale: 1.5 }),
  );

  const view = render(
    <ThemeProvider>
      <CatalogScreen navigation={{ navigate: jest.fn() }} />
    </ThemeProvider>,
  );

  await waitFor(() => expect(view.getByText('Trilha das Letras')).toBeTruthy());
  fireEvent.press(view.getByRole('button', { name: 'Mais opções da trilha Trilha das Letras' }));
  expect(
    view.getByRole('button', { name: 'Disponibilizar trilha para turmas e estudantes' }),
  ).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Ver uso e destinatários' }));
  expect(view.getByText('Uso e destinatários')).toBeTruthy();
});
