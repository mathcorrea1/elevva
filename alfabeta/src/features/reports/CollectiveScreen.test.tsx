import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { CollectiveScreen } from './CollectiveScreen';
import type { CollectiveAnalysis } from './CollectiveScreen';

const mockReloadAnalyses = jest.fn();
const mockAiRun = jest.fn();
const mockReviewRun = jest.fn();
let mockCommandCallIndex = 0;
let mockAiCommandState = { busy: false, error: '', message: '' };
let mockAnalysesList: CollectiveAnalysis[] = [];

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/app/Workspace', () => ({
  useWorkspace: () => ({
    value: { start: '', end: '' },
    update: jest.fn(),
  }),
}));
jest.mock('./ExportPDF', () => ({
  ExportPDF: () => null,
}));
jest.mock('./TrendChart', () => ({
  TrendChart: () => null,
}));
jest.mock('./PeriodFilter', () => ({
  PeriodFilter: () => null,
  periodQuery: () => '',
}));
jest.mock('@/shared/data/hooks', () => ({
  useResource: (path: string | null) => {
    if (path && path.includes('/report')) {
      return {
        loading: false,
        refreshing: false,
        error: '',
        reload: jest.fn(),
        data: {
          students: [],
          student_profiles: [],
          totals: { students: 4, completed_tasks: 8, assessments: 4, observations: 2 },
          series: [],
          note: 'Relatório baseado nos eventos autorizados.',
          pagination: { total: 4, next_offset: null },
        },
      };
    }
    if (path && path.includes('/analyses')) {
      return {
        loading: false,
        refreshing: false,
        error: '',
        reload: mockReloadAnalyses,
        data: mockAnalysesList,
      };
    }
    return { loading: false, refreshing: false, error: '', reload: jest.fn(), data: null };
  },
  useCommand: () => {
    const slot = mockCommandCallIndex % 2;
    mockCommandCallIndex += 1;
    if (slot === 0) {
      return { ...mockAiCommandState, run: mockAiRun };
    }
    return { busy: false, error: '', message: '', run: mockReviewRun };
  },
}));

const screenProps = {
  navigation: { navigate: jest.fn() } as any,
  route: {
    key: 'Collective',
    name: 'Collective',
    params: { classroomId: 'room-1', title: '1º Ano A' },
  } as any,
};

const validAnalysis: CollectiveAnalysis = {
  id: 'ana-valid',
  status: 'completed',
  origin: 'live',
  created_at: '2026-12-14T10:00:00Z',
  review: null,
  evidence: {
    students: 5,
    students_with_evidence: 4,
    groups: [
      {
        id: 'g1',
        title: 'Consciência fonológica',
        skill: 'EF01LP07',
        prompt: 'Qual letra começa a palavra BOLA?',
        students: 4,
        responses: 6,
        correct: 2,
        pending_review: 1,
      },
      {
        id: 'g2',
        title: 'Sílabas iniciais',
        skill: 'EF01LP08',
        prompt: 'Marque a sílaba inicial de CASA',
        students: 3,
        responses: 3,
        correct: 1,
        pending_review: 0,
      },
    ],
  },
  selection: {
    rule: 'itens com menor proporção de acertos primeiro',
    groups_total: 4,
    groups_included: 2,
    activities_total: 15,
    activities_included: 10,
  },
  result: {
    state: 'suggestion',
    summary: 'A turma demonstra oportunidade de retomar correspondência letra-som.',
    attention_points: [
      { group_ids: ['g1'], note: 'Baixa taxa de acerto na identificação da letra inicial.' },
    ],
    recommendations: [
      {
        activity_id: 'act-1',
        activity_title: 'Sons das letras iniciais',
        reason: 'Retoma o reconhecimento fonêmico com apoio visual.',
        group_ids: ['g1', 'g2'],
      },
    ],
    limitations: ['Análise baseada apenas nas respostas registradas no período.'],
  },
};

beforeEach(() => {
  mockCommandCallIndex = 0;
  mockReloadAnalyses.mockReset();
  mockAiRun.mockReset();
  mockReviewRun.mockReset();
  mockAiCommandState = { busy: false, error: '', message: '' };
  mockAnalysesList = [validAnalysis];
});

test('shows Portuguese error state without misleading Salvo on HTTP 200 timeout, preserves last valid result, and offers explicit retry', async () => {
  const timeoutRecord: CollectiveAnalysis = {
    id: 'ana-timeout',
    status: 'timeout',
    origin: 'live',
    created_at: '2026-12-14T11:00:00Z',
    result: null,
  };
  mockAiRun.mockImplementation(async (_path, _body, onSuccess) => {
    mockAiCommandState.message = 'Salvo.';
    mockAnalysesList = [timeoutRecord, validAnalysis];
    await onSuccess?.(timeoutRecord);
  });

  const view = render(
    <ThemeProvider>
      <CollectiveScreen {...screenProps} />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('tab', { name: 'Análise IA' }));
  fireEvent.press(view.getByRole('button', { name: 'Analisar evidências da turma' }));

  await waitFor(() => expect(mockAiRun).toHaveBeenCalledTimes(1));

  // Never displays misleading "Salvo." or raw English "timeout".
  expect(view.queryByText('Salvo.')).toBeNull();
  expect(view.queryByText(/Situação: timeout/i)).toBeNull();
  expect(view.getAllByText(/Tempo esgotado na análise/).length).toBeGreaterThan(0);

  // Explicit retry button respecting quota.
  const retryButton = view.getByRole('button', { name: 'Tentar novamente' });
  expect(retryButton).toBeTruthy();
  expect(view.getByText(/respeitam o intervalo mínimo.*limite diário/i)).toBeTruthy();

  // Previous valid result remains preserved and visible.
  expect(
    view.getByText('A turma demonstra oportunidade de retomar correspondência letra-som.'),
  ).toBeTruthy();
  expect(view.getByText(/último resultado válido anterior permanece preservado/i)).toBeTruthy();

  // Clicking retry dispatches a new analysis command.
  fireEvent.press(retryButton);
  await waitFor(() => expect(mockAiRun).toHaveBeenCalledTimes(2));
});

test('translates invalid_response, unavailable, pending, and interrupted statuses to Portuguese', () => {
  mockAnalysesList = [
    { id: 'a1', status: 'pending', created_at: '2026-12-14T11:04:00Z', result: null },
    { id: 'a2', status: 'invalid_response', created_at: '2026-12-14T11:03:00Z', result: null },
    { id: 'a3', status: 'unavailable', created_at: '2026-12-14T11:02:00Z', result: null },
    { id: 'a4', status: 'interrupted', created_at: '2026-12-14T11:01:00Z', result: null },
  ];

  const view = render(
    <ThemeProvider>
      <CollectiveScreen {...screenProps} />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('tab', { name: 'Análise IA' }));

  expect(view.getByText(/Situação: Em processamento/)).toBeTruthy();
  expect(view.getByText(/Situação: Resposta inválida da IA \(descartada\)/)).toBeTruthy();
  expect(view.getByText(/Situação: Serviço de IA indisponível no momento/)).toBeTruthy();
  expect(view.getByText(/Situação: Processamento interrompido/)).toBeTruthy();
  expect(view.getByRole('button', { name: 'Atualizar situação da análise' })).toBeTruthy();
  expect(view.queryByText(/invalid_response|unavailable|interrupted|pending/)).toBeNull();
});

test('renders linked evidence groups with counts, selection cut notice, and revised_result without inventing literacy percentages', () => {
  mockAnalysesList = [
    {
      ...validAnalysis,
      review: 'edited',
      review_note: 'Ajustado pela professora para priorizar sílabas.',
      reviewed_at: '2026-12-14T10:30:00Z',
      revised_result: {
        state: 'suggestion',
        summary: 'Resumo revisado pela professora com foco em sílabas iniciais.',
        attention_points: [{ group_ids: ['g2'], note: 'Reforçar sílaba inicial em duplas.' }],
        recommendations: [
          {
            activity_id: 'act-1',
            activity_title: 'Sons das letras iniciais',
            reason: 'Uso guiado em pequena roda.',
            group_ids: ['g1', 'g2'],
          },
        ],
        limitations: ['Acompanhamento contínuo em sala.'],
      },
    },
  ];

  const view = render(
    <ThemeProvider>
      <CollectiveScreen {...screenProps} />
    </ThemeProvider>,
  );

  fireEvent.press(view.getByRole('tab', { name: 'Análise IA' }));

  // Selection cut notice is shown.
  expect(
    view.getByText(/Recorte aplicado pelo orçamento da IA: 2 de 4 grupos de evidência e 10 de 15 atividades consideradas/),
  ).toBeTruthy();

  // Revised result and review note are displayed prominently.
  expect(view.getByText('RESULTADO AJUSTADO PELO ADULTO')).toBeTruthy();
  expect(
    view.getByText('Resumo revisado pela professora com foco em sílabas iniciais.'),
  ).toBeTruthy();
  expect(
    view.getByText('Justificativa do ajuste: Ajustado pela professora para priorizar sílabas.'),
  ).toBeTruthy();

  // Linked evidence counts (correct/responses/pending_review) appear for points & recommendations.
  expect(
    view.getAllByText(
      /Evidência — Consciência fonológica · EF01LP07: 2 corretas de 6 respondidas · 1 aguardando revisão · 4 estudantes/,
    ).length,
  ).toBeGreaterThan(0);
  expect(
    view.getAllByText(
      /Evidência — Sílabas iniciais · EF01LP08: 1 correta de 3 respondidas · 0 aguardando revisão · 3 estudantes/,
    ).length,
  ).toBeGreaterThan(0);

  // Original AI result remains accessible via disclosure.
  expect(view.getByText('Ver sugestão original da IA')).toBeTruthy();

  // Does not invent any literacy percentage.
  expect(view.queryByText(/%/)).toBeNull();
});
