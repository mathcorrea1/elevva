import React from 'react';
import * as RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { AssignSheet, MAX_CLASSROOMS, MAX_STUDENTS } from './AssignSheet';

const mockRun = jest.fn();

let mockClassrooms = [
  {
    id: 'room-1',
    name: '1º Ano A',
    school_id: 'school-1',
    school_name: 'EMEF Aurora',
    students: 2,
    pending_assessment: 1,
  },
];

let mockDirectStudents: { id: string; name: string }[] = [];

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string | null) => {
    if (path === '/distribution/classrooms') {
      return {
        loading: false,
        error: '',
        reload: jest.fn(),
        data: { items: mockClassrooms },
      };
    }
    if (path === '/distribution/classrooms/room-1/students') {
      return {
        loading: false,
        error: '',
        reload: jest.fn(),
        data: {
          items: [
            { id: 'stu-1', name: 'Alice', pending_assessment: false },
            { id: 'stu-2', name: 'Bruno', pending_assessment: true },
          ],
        },
      };
    }
    return { loading: false, error: '', reload: jest.fn(), data: null };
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
  usePaged: () => ({
    items: mockDirectStudents,
    total: mockDirectStudents.length,
    next: null,
    loading: false,
    error: '',
    more: jest.fn(),
    reload: jest.fn(),
  }),
}));

beforeEach(() => {
  mockRun.mockReset();
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 390, height: 844, scale: 2, fontScale: 1 });
  mockClassrooms = [
    {
      id: 'room-1',
      name: '1º Ano A',
      school_id: 'school-1',
      school_name: 'EMEF Aurora',
      students: 2,
      pending_assessment: 1,
    },
  ];
  mockDirectStudents = [];
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('selecting a whole classroom sends classroom_ids; choosing specific students sends only student_ids and shows pending assessment feedback', async () => {
  mockRun.mockImplementation(async (_path, _body, onSuccess) => {
    onSuccess?.({ assigned: 1, created: 1, already_assigned: 0, pending_assessment: 1 });
  });

  const view = render(
    <ThemeProvider>
      <AssignSheet
        lesson={{ id: 'l-1', title: 'As letras', version: 1, revision_id: 'rev-1' }}
        close={jest.fn()}
      />
    </ThemeProvider>,
  );

  // Short clear description before recipients and concise mode tabs.
  expect(view.getByText(/Escolha turmas ou estudantes com vínculo ativo/)).toBeTruthy();
  expect(view.getByRole('tab', { name: 'Por turma' })).toBeTruthy();
  expect(view.getByRole('tab', { name: 'Por estudante' })).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Selecionar turma 1º Ano A' }));
  fireEvent.press(
    view.getByRole('button', { name: 'Escolher estudantes específicos desta turma (opcional)' }),
  );
  fireEvent.press(view.getByRole('button', { name: /Bruno/ }));
  fireEvent.press(view.getByRole('button', { name: 'Disponibilizar aula' }));

  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(1));
  expect(mockRun.mock.calls[0][0]).toBe('/lessons/l-1/assign');
  expect(mockRun.mock.calls[0][1]).toEqual({
    revision_id: 'rev-1',
    student_ids: ['stu-2'],
    classroom_ids: [],
    school_ids: [],
  });
  expect(view.getByText(/bloqueada até o registro da avaliação inicial/)).toBeTruthy();
});

test('enforces the 20-classroom UI limit with explicit prevention and message while preserving payload contract', async () => {
  mockClassrooms = Array.from({ length: MAX_CLASSROOMS + 1 }, (_, i) => ({
    id: `room-${i + 1}`,
    name: `Turma ${i + 1}`,
    school_id: 'school-1',
    school_name: 'EMEF Aurora',
    students: 5,
    pending_assessment: 0,
  }));
  mockRun.mockImplementation(async (_path, _body, onSuccess) => {
    onSuccess?.({ assigned: 20, created: 20, already_assigned: 0, pending_assessment: 0 });
  });

  const view = render(
    <ThemeProvider>
      <AssignSheet
        lesson={{ id: 'l-1', title: 'As letras', version: 1, revision_id: 'rev-1' }}
        close={jest.fn()}
      />
    </ThemeProvider>,
  );

  expect(view.getByText(/0\/20 turmas inteiras · 0\/100 estudantes específicos/)).toBeTruthy();

  for (let i = 1; i <= MAX_CLASSROOMS; i++) {
    fireEvent.press(view.getByRole('button', { name: `Selecionar turma Turma ${i}` }));
  }

  expect(view.getByText(/20\/20 turmas inteiras/)).toBeTruthy();

  // Attempt to select the 21st classroom is prevented with explicit notice.
  fireEvent.press(
    view.getByRole('button', { name: `Selecionar turma Turma ${MAX_CLASSROOMS + 1}` }),
  );
  expect(
    view.getByText(/Limite de 20 turmas inteiras por envio atingido\. Remova uma turma/),
  ).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Disponibilizar aula' }));
  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(1));
  expect(mockRun.mock.calls[0][1].classroom_ids).toHaveLength(MAX_CLASSROOMS);
  expect(mockRun.mock.calls[0][1].student_ids).toEqual([]);
  expect(mockRun.mock.calls[0][1].school_ids).toEqual([]);
});

test('enforces the 100-student UI limit with explicit prevention and message', async () => {
  mockDirectStudents = Array.from({ length: MAX_STUDENTS + 1 }, (_, i) => ({
    id: `stu-${i + 1}`,
    name: `Estudante ${i + 1}`,
  }));
  mockRun.mockImplementation(async (_path, _body, onSuccess) => {
    onSuccess?.({ assigned: 100, created: 100, already_assigned: 0, pending_assessment: 0 });
  });

  const view = render(
    <ThemeProvider>
      <AssignSheet
        lesson={{ id: 'l-1', title: 'As letras', version: 1, revision_id: 'rev-1' }}
        close={jest.fn()}
      />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('tab', { name: 'Por estudante' }));

  for (let i = 1; i <= MAX_STUDENTS; i++) {
    // Press through the visible text; resolving the entire accessible tree 100 times is costly.
    // fireEvent bubbles to the same Pressable, retaining every real selection/state update.
    fireEvent.press(view.getByText(`Estudante ${i}`, { exact: true }));
  }
  expect(view.getByText(/100\/100 estudantes específicos/)).toBeTruthy();

  // Attempt to select the 101st student is prevented with explicit notice.
  fireEvent.press(view.getByRole('button', { name: `Estudante ${MAX_STUDENTS + 1}` }));
  expect(
    view.getByText(/Limite de 100 estudantes específicos por envio atingido\. Remova um estudante/),
  ).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Disponibilizar aula' }));
  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(1));
  expect(mockRun.mock.calls[0][1].student_ids).toHaveLength(MAX_STUDENTS);
  expect(mockRun.mock.calls[0][1].classroom_ids).toEqual([]);
  // This integration scenario performs 101 complete RN interactions; it is not a latency test.
  // Keep every limit assertion and give only this high-volume scenario a Windows CI budget.
}, 20000);

test('preserves school -> classroom filtering, trail version payload, and renders cleanly at 320px high contrast 1.5x font', async () => {
  jest
    .spyOn(RN, 'useWindowDimensions')
    .mockReturnValue({ width: 320, height: 640, scale: 2, fontScale: 1.5 });
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
    JSON.stringify({ theme: 'dark', contrast: true, font_scale: 1.5 }),
  );
  mockClassrooms = [
    {
      id: 'room-1',
      name: '1º Ano A',
      school_id: 'school-1',
      school_name: 'EMEF Aurora',
      students: 12,
      pending_assessment: 0,
    },
    {
      id: 'room-2',
      name: '2º Ano B',
      school_id: 'school-2',
      school_name: 'EMEF Horizonte',
      students: 10,
      pending_assessment: 0,
    },
  ];
  mockRun.mockImplementation(async (_path, _body, onSuccess) => {
    onSuccess?.({ assigned: 10, created: 10, already_assigned: 0, pending_assessment: 0 });
  });

  const view = render(
    <ThemeProvider>
      <AssignSheet
        trail
        lesson={{ id: 't-1', title: 'Trilha das Letras', version: 3 }}
        close={jest.fn()}
      />
    </ThemeProvider>,
  );

  await waitFor(() => expect(view.getByText('1. Escola')).toBeTruthy());
  expect(view.getByText('VERSÃO 3')).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'EMEF Horizonte' }));
  expect(view.queryByText('1º Ano A')).toBeNull();
  expect(view.getByText('2º Ano B')).toBeTruthy();

  fireEvent.press(view.getByRole('button', { name: 'Selecionar turma 2º Ano B' }));
  fireEvent.press(view.getByRole('button', { name: 'Disponibilizar trilha' }));

  await waitFor(() => expect(mockRun).toHaveBeenCalledTimes(1));
  expect(mockRun.mock.calls[0][0]).toBe('/trails/t-1/assign');
  expect(mockRun.mock.calls[0][1]).toEqual({
    version: 3,
    student_ids: [],
    classroom_ids: ['room-2'],
    school_ids: [],
  });
});
