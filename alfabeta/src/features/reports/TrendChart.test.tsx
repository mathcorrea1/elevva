import { useState } from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TrendChart } from './TrendChart';
import { ChartDayDetails } from './ChartDayDetails';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
const series = Array.from({ length: 18 }, (_, index) => ({
  day: `2026-12-${String(index + 1).padStart(2, '0')}`,
  activities: index,
  assessments: 1,
  observations: 2,
}));

test('chart inspects a single day and never expands a list of the whole series', () => {
  const view = render(
    <ThemeProvider>
      <TrendChart series={series} />
    </ThemeProvider>,
  );
  expect(view.queryByText('18/12/2026')).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Consultar por dia' }));
  expect(view.getByText('18/12/2026')).toBeTruthy();
  expect(view.queryByText('01/12/2026')).toBeNull();
  expect(view.getByLabelText('Entregas: 17')).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Dia anterior com registros' }));
  expect(view.getByText('17/12/2026')).toBeTruthy();
  expect(view.getByLabelText('Entregas: 16')).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Fechar detalhes do gráfico' }));
  expect(view.queryByText('17/12/2026')).toBeNull();
});

test('date picker limits its visible dates, pages, searches and returns exact persisted counts', () => {
  function Sample() {
    const [selected, select] = useState<string | null>(series[0].day);
    return <ChartDayDetails series={series} selected={selected} select={select} />;
  }
  const view = render(
    <ThemeProvider>
      <Sample />
    </ThemeProvider>,
  );
  fireEvent.press(view.getByRole('button', { name: 'Escolher dia' }));
  expect(view.getByRole('button', { name: '07/12/2026' })).toBeTruthy();
  expect(view.queryByRole('button', { name: '08/12/2026' })).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Próximos' }));
  expect(view.getByRole('button', { name: '08/12/2026' })).toBeTruthy();
  fireEvent.changeText(view.getByLabelText('Buscar data (DD/MM/AAAA)'), '18/12');
  fireEvent.press(view.getByRole('button', { name: '18/12/2026' }));
  expect(view.getByLabelText('Entregas: 17')).toBeTruthy();
});

test('empty series retains an honest empty state and no interactive fake zeros', () => {
  const view = render(
    <ThemeProvider>
      <TrendChart series={[]} />
    </ThemeProvider>,
  );
  expect(view.getByText(/Sem dados não significa resultado zero/)).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Consultar por dia' })).toBeNull();
});
