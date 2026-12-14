import React from 'react';
import * as RN from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { SegmentedTabs } from './learning';
import { SearchFilterRow } from './FilterChoices';
import { controlHeight } from './index';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));

const originOptions = [
  { value: 'mine', label: 'Minhas' },
  { value: 'shared', label: 'Equipe' },
  { value: 'received', label: 'Recebidas' },
  { value: 'public', label: 'Explorar' },
];

afterEach(() => {
  jest.restoreAllMocks();
});

test('SegmentedTabs exposes accessible tablist and tab selection state', () => {
  const onChange = jest.fn();
  const view = render(
    <ThemeProvider>
      <SegmentedTabs
        label="Seções do relatório"
        value="summary"
        onChange={onChange}
        options={[
          { value: 'summary', label: 'Resumo' },
          { value: 'students', label: 'Estudantes' },
          { value: 'evidence', label: 'Evidências' },
        ]}
      />
    </ThemeProvider>,
  );
  expect(view.getByLabelText('Seções do relatório')).toBeTruthy();
  expect(view.getByRole('tab', { name: 'Resumo' }).props.accessibilityState.selected).toBe(true);
  expect(view.getByRole('tab', { name: 'Estudantes' }).props.accessibilityState.selected).toBe(false);
  fireEvent.press(view.getByRole('tab', { name: 'Evidências' }));
  expect(onChange).toHaveBeenCalledWith('evidence');
});

test('SegmentedTabs fits 4 short origin tabs in one row on 360px and 390px default font without wrapping', () => {
  for (const width of [360, 390]) {
    jest
      .spyOn(RN.Dimensions, 'get')
      .mockReturnValue({ width, height: 844, scale: 2, fontScale: 1 });
    const view = render(
      <ThemeProvider>
        <SegmentedTabs
          label="Origem das aulas"
          value="mine"
          onChange={jest.fn()}
          options={originOptions}
        />
      </ThemeProvider>,
    );
    expect(view.UNSAFE_queryAllByType(RN.ScrollView)).toHaveLength(0);
    expect(view.getByRole('tab', { name: 'Explorar' })).toBeTruthy();
    expect(view.getByText('Recebidas').props.numberOfLines).toBe(1);
    view.unmount();
  }
});

test('SegmentedTabs enables horizontal scroll for 4 tabs on 320px or enlarged font scale', () => {
  const cases = [
    { width: 320, fontScale: 1 },
    { width: 390, fontScale: 1.5 },
  ];
  for (const dim of cases) {
    jest
      .spyOn(RN.Dimensions, 'get')
      .mockReturnValue({ width: dim.width, height: 844, scale: 2, fontScale: dim.fontScale });
    const view = render(
      <ThemeProvider>
        <SegmentedTabs
          label="Origem das aulas"
          value="mine"
          onChange={jest.fn()}
          options={originOptions}
        />
      </ThemeProvider>,
    );
    const scrolls = view.UNSAFE_queryAllByType(RN.ScrollView);
    expect(scrolls).toHaveLength(1);
    expect(scrolls[0].props.horizontal).toBe(true);
    view.unmount();
  }
});

test('SearchFilterRow aligns input and filter action height coherently', () => {
  const open = jest.fn();
  const view = render(
    <ThemeProvider>
      <SearchFilterRow
        label="Buscar aulas"
        value=""
        onChangeText={jest.fn()}
        filterLabel="Filtrar aulas"
        filterActive
        onOpenFilters={open}
      />
    </ThemeProvider>,
  );
  const input = view.getByLabelText('Buscar aulas');
  const button = view.getByRole('button', { name: 'Filtrar aulas' });
  expect(JSON.stringify(input.props.style)).toContain(`"minHeight":${controlHeight(1)}`);
  expect(button.props.accessibilityState.selected).toBe(true);
  fireEvent.press(button);
  expect(open).toHaveBeenCalledTimes(1);
});
