import React from 'react';
import * as RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { LessonLibraryScreen } from './LibraryScreen';
import type { Lesson } from './types';

const mockRun = jest.fn();
const mockReload = jest.fn();
const mockUsageReload = jest.fn();
const mockNavigate = jest.fn();
let lastUsagePath: string | null = null;

let mockPagedState: {
  items: Lesson[];
  total: number;
  next: number | null;
  loading: boolean;
  refreshing: boolean;
  error: string;
};

let mockUsageResponse: {
  loading: boolean;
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
      assigned_at: string;
      version: number;
    }[];
    next_offset: number | null;
    trails: { id: string; title: string; status: string; archived: boolean }[];
    shares: number;
    delete: { allowed: boolean; reason?: string };
  } | null;
};

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
}));
jest.mock('react-native-webview', () => ({
  WebView: () => null,
}));
jest.mock('@/shared/http/repository', () => ({
  repository: {
    get: jest.fn(),
    command: jest.fn(),
    assetURL: jest.fn((u: string) => u),
  },
  operationId: () => 'op-1',
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string | null) => {
    if (path && path.includes('/usage')) {
      lastUsagePath = path;
      return { ...mockUsageResponse, refreshing: false, reload: mockUsageReload };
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
jest.mock('@/shared/data/paged', () => ({
  useDebounced: (v: string) => v,
  usePaged: (path: string | null) => {
    if (path && path.includes('/shares')) {
      return {
        items: [],
        total: 0,
        next: null,
        loading: false,
        refreshing: false,
        error: '',
        more: jest.fn(),
        reload: jest.fn(),
      };
    }
    return {
      ...mockPagedState,
      more: jest.fn(),
      reload: mockReload,
    };
  },
}));

const availableLesson: Lesson = {
  id: 'lesson-1',
  revision_id: 'rev-1',
  title: 'As letras ao nosso redor',
  description: 'Observe a primeira letra das palavras.',
  author_id: 'prof-1',
  author_name: 'Marina',
  version: 3,
  status: 'published',
  archived_at: null,
  origin_content_id: null,
  origin_version: null,
  activity_kinds: [],
  screen_count: 4,
  cover: { builtin: 'sprout', alt: '' },
  body: {
    description: 'Observe a primeira letra das palavras.',
    objective: '',
    difficulty: 'not_defined',
    skills: [],
    audience: '',
    adaptations: '',
    cover: { builtin: 'sprout', alt: '' },
    screens: [],
    visibility: 'private',
    require_review_for_advance: false,
  },
  permissions: { edit: true, copy: true, redistribute: true },
};

const draftLesson: Lesson = {
  ...availableLesson,
  id: 'lesson-2',
  revision_id: 'rev-2',
  title: 'Rascunho de sílabas',
  version: 1,
  status: 'draft',
};

const screenProps = {
  navigation: { navigate: mockNavigate } as any,
  route: { key: 'LessonLibrary', name: 'LessonLibrary', params: undefined } as any,
};

beforeEach(() => {
  mockRun.mockReset();
  mockReload.mockReset();
  mockUsageReload.mockReset();
  mockNavigate.mockReset();
  lastUsagePath = null;
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
  jest
    .spyOn(RN.Dimensions, 'get')
    .mockReturnValue({ width: 390, height: 844, scale: 2, fontScale: 1 });
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 390, height: 844, scale: 2, fontScale: 1 });
  mockPagedState = {
    items: [availableLesson, draftLesson],
    total: 2,
    next: null,
    loading: false,
    refreshing: false,
    error: '',
  };
  mockUsageResponse = {
    loading: false,
    error: '',
    data: {
      recipients: { total: 2, completed: 1, in_progress: 1, not_started: 0, pending_assessment: 0 },
      classrooms: [
        { id: 'c-1', name: '1º Ano A', school_name: 'EMEF Aurora', students: 2, completed: 1 },
      ],
      students: [
        {
          id: 's-1',
          name: 'Alice',
          state: 'completed',
          pending_assessment: false,
          assigned_at: '2026-12-14T10:00:00Z',
          version: 3,
        },
      ],
      next_offset: null,
      trails: [],
      shares: 1,
      delete: { allowed: true },
    },
  };
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('lesson actions sheet highlights a single primary Disponibilizar CTA with short description and opens usage in a dedicated separate sheet', async () => {
  const view = render(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );

  // 4 origin tabs visible at 390px default font.
  expect(view.getByRole('tab', { name: 'Minhas' })).toBeTruthy();
  expect(view.getByRole('tab', { name: 'Equipe' })).toBeTruthy();
  expect(view.getByRole('tab', { name: 'Recebidas' })).toBeTruthy();
  expect(view.getByRole('tab', { name: 'Explorar' })).toBeTruthy();

  // Available lesson card: primary CTA + Edit + More only.
  expect(
    view.getByRole('button', { name: 'Disponibilizar aula As letras ao nosso redor para turmas' }),
  ).toBeTruthy();
  expect(view.getByRole('button', { name: 'Editar aula As letras ao nosso redor' })).toBeTruthy();
  expect(
    view.getByRole('button', { name: 'Mais ações para As letras ao nosso redor' }),
  ).toBeTruthy();
  expect(view.queryByRole('button', { name: /Arquivar aula As letras/ })).toBeNull();

  // Open Actions sheet: single primary Disponibilizar with short description + separated secondary sections.
  fireEvent.press(view.getByRole('button', { name: 'Mais ações para As letras ao nosso redor' }));
  expect(
    view.getByText('Envie esta versão para turmas ou estudantes com vínculo ativo.'),
  ).toBeTruthy();
  expect(
    view.getByRole('button', { name: 'Disponibilizar aula aos estudantes e turmas' }),
  ).toBeTruthy();
  expect(view.getByRole('button', { name: 'Ver uso e destinatários' })).toBeTruthy();
  expect(view.getByRole('button', { name: 'Visualizar telas desta versão' })).toBeTruthy();
  expect(view.getByRole('button', { name: 'Compartilhar com outro professor' })).toBeTruthy();
  expect(view.getByRole('button', { name: 'Arquivar aula' })).toBeTruthy();

  // Open dedicated Usage sheet: no competing edit/archive/share CTAs mixed in.
  fireEvent.press(view.getByRole('button', { name: 'Ver uso e destinatários' }));
  await waitFor(() => expect(view.getByText('Uso e destinatários')).toBeTruthy());
  expect(view.queryByRole('button', { name: 'Arquivar aula' })).toBeNull();
  expect(view.queryByRole('button', { name: 'Compartilhar com outro professor' })).toBeNull();
  expect(view.getByText('Alice')).toBeTruthy();
  expect(view.getByText('Concluída')).toBeTruthy();

  // Switch to Turmas and Vínculos tabs inside dedicated usage sheet.
  fireEvent.press(view.getByRole('tab', { name: 'Turmas' }));
  expect(view.getByText('1º Ano A')).toBeTruthy();
  expect(view.getByText('EMEF Aurora')).toBeTruthy();
  expect(view.getByText('1/2 concluídas')).toBeTruthy();

  fireEvent.press(view.getByRole('tab', { name: 'Vínculos' }));
  expect(view.getByText(/Compartilhamentos com professores: 1/)).toBeTruthy();
});

test('share with teacher opens a dedicated subview without competing with Disponibilizar', async () => {
  mockRun.mockImplementation(async (_path, _body, onSuccess) => {
    onSuccess?.({});
  });
  const view = render(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('button', { name: 'Mais ações para As letras ao nosso redor' }));
  fireEvent.press(view.getByRole('button', { name: 'Compartilhar com outro professor' }));

  // Share subview isolates the form and puts submit CTA in footer; Disponibilizar is not competing.
  expect(view.queryByRole('button', { name: 'Disponibilizar aula aos estudantes e turmas' })).toBeNull();
  fireEvent.changeText(view.getByLabelText('Identificador da conta do professor'), 'prof-2');
  fireEvent.press(view.getByRole('button', { name: 'Enviar aula ao professor' }));

  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(1));
  expect(mockRun.mock.calls[0][0]).toBe('/lessons/lesson-1/shares');
  expect(mockRun.mock.calls[0][1]).toEqual({
    revision_id: 'rev-1',
    recipient_id: 'prof-2',
    can_copy: true,
    can_redistribute: false,
  });
});

test('draft lesson deletes only via labeled More menu and respects usage.delete.allowed', async () => {
  mockUsageResponse.data!.delete = {
    allowed: false,
    reason: 'Esta aula faz parte de uma trilha. Arquive em vez de excluir.',
  };
  const view = render(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );

  expect(
    view.getByRole('button', { name: 'Continuar edição da aula Rascunho de sílabas' }),
  ).toBeTruthy();
  expect(view.queryByRole('button', { name: /Excluir rascunho Rascunho/ })).toBeNull();

  fireEvent.press(view.getByRole('button', { name: 'Mais ações para Rascunho de sílabas' }));
  fireEvent.press(view.getByRole('button', { name: 'Excluir rascunho' }));
  expect(
    view.getByText('Esta aula faz parte de uma trilha. Arquive em vez de excluir.'),
  ).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Confirmar exclusão do rascunho' })).toBeNull();
});

test('cached lessons still render alongside a background revalidation error notice', () => {
  mockPagedState.error = 'Sem conexão agora.';
  const view = render(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );
  expect(view.getByText('As letras ao nosso redor')).toBeTruthy();
  expect(view.getByText('Sem conexão agora.')).toBeTruthy();
});

test('dedicated usage sheet shows partial-list notice and paginates via pinned footer Próximos / Anteriores', () => {
  mockUsageResponse = {
    loading: false,
    error: '',
    data: {
      recipients: { total: 35, completed: 15, in_progress: 10, not_started: 10, pending_assessment: 0 },
      classrooms: [],
      students: Array.from({ length: 20 }, (_, i) => ({
        id: 'stu-' + (i + 1),
        name: 'Estudante ' + (i + 1),
        state: 'completed' as const,
        pending_assessment: false,
        assigned_at: '2026-12-14T10:00:00Z',
        version: 3,
      })),
      next_offset: 20,
      trails: [],
      shares: 0,
      delete: { allowed: false, reason: 'Já utilizada.' },
    },
  };

  const view = render(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('button', { name: 'Mais ações para As letras ao nosso redor' }));
  fireEvent.press(view.getByRole('button', { name: 'Ver uso e destinatários' }));

  expect(lastUsagePath).toBe('/lessons/lesson-1/usage?offset=0&limit=20');
  expect(view.getByText(/Lista parcial: exibindo 1 a 20 de 35 destinatários/)).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Próximos' }));
  expect(lastUsagePath).toBe('/lessons/lesson-1/usage?offset=20&limit=20');
  expect(view.getByRole('button', { name: 'Anteriores' })).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Anteriores' }));
  expect(lastUsagePath).toBe('/lessons/lesson-1/usage?offset=0&limit=20');
});

test('draft delete confirmation waits for usage.delete.allowed and shows error + retry when usage fails', () => {
  mockUsageResponse = { loading: true, error: '', data: null };
  const view = render(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('button', { name: 'Mais ações para Rascunho de sílabas' }));
  fireEvent.press(view.getByRole('button', { name: 'Excluir rascunho' }));

  expect(view.getByText(/Conferindo vínculos e utilização desta aula/)).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Confirmar exclusão do rascunho' })).toBeNull();

  // Usage error blocks confirm button and offers retry.
  mockUsageResponse = { loading: false, error: 'Erro ao consultar uso', data: null };
  view.rerender(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );
  expect(
    view.getByText(/Não foi possível confirmar se este rascunho pode ser excluído/),
  ).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Confirmar exclusão do rascunho' })).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Tentar novamente' }));
  expect(mockUsageReload).toHaveBeenCalledTimes(1);

  // Once usage.delete.allowed is loaded as true, confirm button appears in footer.
  mockUsageResponse = {
    loading: false,
    error: '',
    data: {
      recipients: { total: 0, completed: 0, in_progress: 0, not_started: 0, pending_assessment: 0 },
      classrooms: [],
      students: [],
      next_offset: null,
      trails: [],
      shares: 0,
      delete: { allowed: true },
    },
  };
  view.rerender(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );
  expect(view.getByRole('button', { name: 'Confirmar exclusão do rascunho' })).toBeTruthy();
});

test('restoring an archived published lesson warns that it returns as draft and must be published again', async () => {
  const archivedPublished: Lesson = {
    ...availableLesson,
    id: 'lesson-arch',
    revision_id: 'rev-arch',
    title: 'Aula Arquivada Publicada',
    status: 'published',
    archived_at: '2026-12-10T10:00:00Z',
  };
  mockPagedState.items = [archivedPublished];
  mockPagedState.total = 1;
  mockRun.mockImplementation(async (_path, _body, onSuccess) => {
    await onSuccess?.({ ...archivedPublished, status: 'draft', archived_at: null });
  });

  const view = render(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );

  fireEvent.press(
    view.getByRole('button', { name: 'Mais ações para Aula Arquivada Publicada' }),
  );
  expect(
    view.getByText(/volta como rascunho e precisará ser publicada novamente/),
  ).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Restaurar aula' }));
  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(1));
  expect(mockRun.mock.calls[0][0]).toBe('/lessons/lesson-arch/restore');
  expect(
    view.getByText(
      /Aula “Aula Arquivada Publicada” restaurada como rascunho.*publique novamente/,
    ),
  ).toBeTruthy();
});

test('renders cleanly at 320px width with 1.5x font scale and high contrast mode', async () => {
  jest
    .spyOn(RN.Dimensions, 'get')
    .mockReturnValue({ width: 320, height: 640, scale: 2, fontScale: 1.5 });
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 320, height: 640, scale: 2, fontScale: 1.5 });
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
    JSON.stringify({ theme: 'light', contrast: true, font_scale: 1.5 }),
  );

  const view = render(
    <ThemeProvider>
      <LessonLibraryScreen {...screenProps} />
    </ThemeProvider>,
  );

  await waitFor(() => expect(view.getByText('As letras ao nosso redor')).toBeTruthy());
  fireEvent.press(view.getByRole('button', { name: 'Mais ações para As letras ao nosso redor' }));
  expect(
    view.getByRole('button', { name: 'Disponibilizar aula aos estudantes e turmas' }),
  ).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Ver uso e destinatários' }));
  expect(view.getByText('Uso e destinatários')).toBeTruthy();
  expect(view.getByText('Concluída')).toBeTruthy();
});
