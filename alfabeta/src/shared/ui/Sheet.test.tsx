import React from 'react';
import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Sheet } from './Sheet';
let mockWidth = 320;
let mockScale: 1 | 1.5 = 1.5;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 640, scale: 1, fontScale: 1 }),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/shared/theme/ThemeProvider', () => {
  const actual = jest.requireActual('@/shared/theme/ThemeProvider');
  return {
    ...actual,
    useTheme: () => ({
      colors: actual.palette(false, false),
      preferences: { font_scale: mockScale, contrast: false },
      reducedMotion: true,
    }),
  };
});
function headerStyle(width: number, scale: 1 | 1.5) {
  mockWidth = width;
  mockScale = scale;
  const view = render(
    <Sheet visible title="Disponibilizar aula" close={jest.fn()}>
      <Text>conteúdo</Text>
    </Sheet>,
  );
  let node = view.getByLabelText('Fechar painel').parent;
  const flat = (n: typeof node) => JSON.stringify(n?.props.style ?? null) ?? '';
  while (node && !flat(node).includes('flexDirection')) node = node.parent;
  const result = flat(node);
  view.unmount();
  return result;
}
test('enlarged text on a narrow screen puts the close button above the title', () => {
  expect(headerStyle(320, 1.5)).toContain('column-reverse');
});
test('normal text keeps the title and close button on one row', () => {
  expect(headerStyle(320, 1)).toContain('"flexDirection":"row"');
  expect(headerStyle(390, 1.5)).toContain('column-reverse');
  expect(headerStyle(800, 1.5)).toContain('"flexDirection":"row"');
});
