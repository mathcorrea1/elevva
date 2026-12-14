import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { JourneyPicker } from './JourneyPicker';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));

test('renders only effective roles bound to the account', () => {
  const choose = jest.fn();
  const view = render(
    <ThemeProvider>
      <JourneyPicker available={['manager', 'teacher']} choose={choose} busy={false} error="" />
    </ThemeProvider>,
  );
  expect(view.getByRole('button', { name: 'Gestor escolar' })).toBeTruthy();
  expect(view.getByRole('button', { name: 'Professor' })).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Responsável' })).toBeNull();

  fireEvent.press(view.getByRole('button', { name: 'Professor' }));
  expect(choose).toHaveBeenCalledWith('teacher');
});

test('guardian-only account does not show teacher or manager options', () => {
  const view = render(
    <ThemeProvider>
      <JourneyPicker available={['guardian']} choose={jest.fn()} busy={false} error="" />
    </ThemeProvider>,
  );
  expect(view.getByRole('button', { name: 'Responsável' })).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Professor' })).toBeNull();
  expect(view.queryByRole('button', { name: 'Gestor escolar' })).toBeNull();
});
