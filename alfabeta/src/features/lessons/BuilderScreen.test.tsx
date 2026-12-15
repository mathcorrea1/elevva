import React from 'react';
import * as RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { BuilderScreen } from './BuilderScreen';
import type { Lesson } from './types';

const mockRun = jest.fn();
const mockGoBack = jest.fn();
const mockReplace = jest.fn();
const mockAddListener = jest.fn(() => jest.fn());
let mockLessonResource: {
  loading: boolean;
  refreshing: boolean;
  error: string;
  data: Lesson | null;
};

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
}));
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: jest.fn(),
  MediaTypeOptions: { Images: 'Images' },
}));
jest.mock('react-native-webview', () => ({
  WebView: () => null,
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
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
    if (path && path.startsWith('/lessons/')) {
      return { ...mockLessonResource, reload: jest.fn() };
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

const existingLesson: Lesson = {
  id: 'lesson-10',
  revision_id: 'rev-10',
  title: 'Sílabas iniciais',
  description: 'Identifique o som inicial.',
  author_id: 'prof-1',
  author_name: 'Matheus',
  version: 2,
  status: 'draft',
  archived_at: null,
  origin_content_id: null,
  origin_version: null,
  activity_kinds: [],
  screen_count: 2,
  cover: { builtin: 'sprout', alt: '' },
  body: {
    description: 'Identifique o som inicial.',
    objective: 'Reconhecer sílabas simples.',
    difficulty: 'initial',
    skills: ['consciência fonológica'],
    audience: '1º ano',
    adaptations: '',
    cover: { builtin: 'sprout', alt: '' },
    screens: [
      {
        id: 's-1',
        type: 'text',
        title: 'Boas-vindas',
        text: 'Vamos ler juntos.',
        instruction: '',
        image: null,
        video_id: null,
        transcript: '',
        media_reviewed: false,
        question: null,
      },
      {
        id: 's-2',
        type: 'text',
        title: 'Segunda tela',
        text: 'Observe as vogais.',
        instruction: '',
        image: null,
        video_id: null,
        transcript: '',
        media_reviewed: false,
        question: null,
      },
    ],
    visibility: 'private',
    require_review_for_advance: false,
  },
  permissions: { edit: true, copy: true, redistribute: true },
};

beforeEach(() => {
  mockRun.mockReset();
  mockGoBack.mockReset();
  mockReplace.mockReset();
  mockAddListener.mockReset();
  mockAddListener.mockReturnValue(jest.fn());
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 390, height: 844, scale: 2, fontScale: 1 });
  mockLessonResource = { loading: false, refreshing: false, error: '', data: null };
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('creates a draft, navigates steps via SegmentedTabs, previews screens with footer controls, and saves via /lesson-drafts', async () => {
  mockRun.mockImplementation(async (_path, _body, onSuccess) => {
    onSuccess?.({ ...existingLesson, id: 'lesson-new', version: 1, title: 'Nova aula de vogais' });
  });

  const view = render(
    <ThemeProvider>
      <BuilderScreen
        navigation={{ goBack: mockGoBack, replace: mockReplace, addListener: mockAddListener } as any}
        route={{ key: 'LessonBuilder', name: 'LessonBuilder', params: undefined } as any}
      />
    </ThemeProvider>,
  );

  // Step tabs in header.
  expect(view.getByRole('tab', { name: '1. Sobre' })).toBeTruthy();
  expect(view.getByRole('tab', { name: '2. Telas' })).toBeTruthy();
  expect(view.getByRole('tab', { name: '3. Publicar' })).toBeTruthy();

  fireEvent.changeText(view.getByLabelText('Título da aula'), 'Nova aula de vogais');
  fireEvent.press(view.getByRole('tab', { name: '2. Telas' }));
  fireEvent.changeText(view.getByLabelText('Título da tela'), 'Tela inicial');

  // Open preview and check pinned navigation buttons.
  fireEvent.press(view.getByRole('button', { name: 'Prévia' }));
  expect(view.getByText('PRÉVIA DO AUTOR · NÃO GERA TENTATIVAS')).toBeTruthy();
  expect(view.getByRole('button', { name: 'Prévia anterior' })).toBeTruthy();
  expect(view.getByRole('button', { name: 'Próxima prévia' })).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Fechar painel' }));

  // Go to publish step: unsaved shortcut is available and saves draft.
  fireEvent.press(view.getByRole('tab', { name: '3. Publicar' }));
  expect(view.getByText('Salve o rascunho antes de publicar esta versão.')).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Salvar rascunho agora' }));

  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(1));
  expect(mockRun.mock.calls[0][0]).toBe('/lesson-drafts');
  expect(mockRun.mock.calls[0][1].title).toBe('Nova aula de vogais');
});

test('hydrates existing lesson, preserves immutable version on revision save, and supports both publish endpoints', async () => {
  mockLessonResource = { loading: false, refreshing: false, error: '', data: existingLesson };
  mockRun.mockImplementation(async (path, _body, onSuccess) => {
    if (path.includes('/revisions')) {
      onSuccess?.({ ...existingLesson, version: 3 });
      return;
    }
    onSuccess?.({ ...existingLesson, version: 3, status: 'published' });
  });

  const view = render(
    <ThemeProvider>
      <BuilderScreen
        navigation={{ goBack: mockGoBack, replace: mockReplace, addListener: mockAddListener } as any}
        route={{ key: 'LessonBuilder', name: 'LessonBuilder', params: { lessonId: 'lesson-10' } } as any}
      />
    </ThemeProvider>,
  );

  await waitFor(() => expect(view.getByText('Versão 2 salva · rascunho')).toBeTruthy());

  // Edit title and save new immutable revision.
  fireEvent.changeText(view.getByLabelText('Título da aula'), 'Sílabas iniciais v3');
  fireEvent.press(view.getByRole('button', { name: 'Salvar rascunho' }));
  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(1));
  expect(mockRun.mock.calls[0][0]).toBe('/lesson-drafts/lesson-10/revisions');
  expect(mockRun.mock.calls[0][1].version).toBe(2);

  // Move to publish step and publish to classrooms (?synthetic=true) then reviewed (/publish).
  fireEvent.press(view.getByRole('tab', { name: '3. Publicar' }));
  expect(view.getByText('VERSÃO 3')).toBeTruthy();
  expect(
    view.getByText(/Torne esta versão disponível na biblioteca para enviar às turmas e estudantes/),
  ).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Disponibilizar à turma' }));
  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(2));
  expect(mockRun.mock.calls[1][0]).toBe('/lessons/lesson-10/publish?synthetic=true');
  expect(mockRun.mock.calls[1][1]).toEqual({ version: 3 });
  expect(mockReplace).toHaveBeenCalledWith('LessonLibrary');

  fireEvent.press(view.getByRole('button', { name: 'Publicar versão revisada' }));
  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(3));
  expect(mockRun.mock.calls[2][0]).toBe('/lessons/lesson-10/publish');
  expect(mockRun.mock.calls[2][1]).toEqual({ version: 3 });
});

test('renders cleanly at 320px width with 1.5x font scale and high contrast', async () => {
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 320, height: 640, scale: 2, fontScale: 1.5 });
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
    JSON.stringify({ theme: 'light', contrast: true, font_scale: 1.5 }),
  );
  mockLessonResource = { loading: false, refreshing: false, error: '', data: existingLesson };

  const view = render(
    <ThemeProvider>
      <BuilderScreen
        navigation={{ goBack: mockGoBack, replace: mockReplace, addListener: mockAddListener } as any}
        route={{ key: 'LessonBuilder', name: 'LessonBuilder', params: { lessonId: 'lesson-10' } } as any}
      />
    </ThemeProvider>,
  );

  await waitFor(() => expect(view.getByText('Versão 2 salva · rascunho')).toBeTruthy());
  fireEvent.press(view.getByRole('tab', { name: '3. Publicar' }));
  expect(view.getByRole('button', { name: 'Disponibilizar à turma' })).toBeTruthy();
  expect(view.getByRole('button', { name: 'Publicar versão revisada' })).toBeTruthy();
});
