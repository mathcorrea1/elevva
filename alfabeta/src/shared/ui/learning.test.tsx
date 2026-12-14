import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { SegmentedTabs } from './learning';

let mockScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 390, height: 844, scale: 1, fontScale: 1 }),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('@/shared/theme/ThemeProvider', () => {
  const actual = jest.requireActual('@/shared/theme/ThemeProvider');
  return {
    ...actual,
    useTheme: () => ({
      colors: actual.palette(false, false),
      preferences: { font_scale: mockScale },
    }),
  };
});

const options = [
  { value: 'learn', label: 'Aprender' },
  { value: 'follow', label: 'Acompanhar' },
  { value: 'profile', label: 'Perfil' },
];

test('student sections keep whole labels and changing a tab selects the requested section', () => {
  mockScale = 1;
  const change = jest.fn();
  const view = render(
    <SegmentedTabs options={options} value="follow" onChange={change} label="Seções do estudante" />,
  );
  fireEvent(view.getByLabelText('Seções do estudante'), 'layout', {
    nativeEvent: { layout: { width: 320, height: 54 } },
  });
  expect(view.getByText('Acompanhar').props.numberOfLines).toBe(1);
  expect(view.getByRole('tab', { name: 'Acompanhar' }).props.accessibilityState.selected).toBe(true);
  fireEvent.press(view.getByRole('tab', { name: 'Aprender' }));
  expect(change).toHaveBeenCalledWith('learn');
});

test('large text and narrow containers retain every section with intrinsic width', () => {
  mockScale = 1.5;
  const view = render(<SegmentedTabs options={options} value="learn" onChange={jest.fn()} />);
  fireEvent(view.getByLabelText('Seções'), 'layout', {
    nativeEvent: { layout: { width: 230, height: 64 } },
  });
  expect(view.getAllByRole('tab')).toHaveLength(3);
  expect(view.getByRole('tab', { name: 'Acompanhar' })).toHaveStyle({ minWidth: 173, flexShrink: 0 });
});
