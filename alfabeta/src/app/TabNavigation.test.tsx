import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { TabNavigation } from './TabNavigation';
import { palette } from '@/shared/theme/ThemeProvider';
import { journeyTabs } from '@/features/onboarding/journeys';
let mockWidth = 320;
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 640, scale: 1, fontScale: 1 }),
}));
jest.mock('@/shared/theme/ThemeProvider', () => {
  const actual = jest.requireActual('@/shared/theme/ThemeProvider');
  return {
    ...actual,
    useTheme: () => ({
      colors: actual.palette(false, false),
      preferences: { font_scale: 1.5 },
    }),
  };
});
const routes = ['Inicio', 'Aulas', 'Estudantes', 'Perfil'].map((name) => ({ key: name, name }));
function bar() {
  const props: any = {
    state: { index: 0, routes },
    descriptors: Object.fromEntries(routes.map((r) => [r.key, { options: {} }])),
    navigation: { emit: jest.fn(() => ({ defaultPrevented: false })), navigate: jest.fn() },
    insets: { bottom: 0 },
  };
  return render(<TabNavigation {...props} />);
}
test('with maximum text on a narrow screen every destination stays in view on two rows', () => {
  mockWidth = 320;
  const view = bar();
  expect(view.getAllByRole('tab')).toHaveLength(4);
  const list = view.getByLabelText('Destinos principais');
  expect(JSON.stringify(list.props.style)).toContain('"flexWrap":"wrap"');
  expect(palette(false, false).text).toBeTruthy();
});
test('wide screens keep a single row', () => {
  mockWidth = 800;
  const list = bar().getByLabelText('Destinos principais');
  expect(JSON.stringify(list.props.style)).toContain('"flexWrap":"nowrap"');
});

test('new teacher tabs open their own stack and a reselected tab returns to its root', () => {
  const tabs = journeyTabs.teacher.map((tab) => ({ ...tab, key: tab.name }));
  const navigate = jest.fn();
  const view = render(
    <TabNavigation
      {...({
        state: { index: 0, routes: tabs },
        descriptors: Object.fromEntries(tabs.map((tab) => [tab.key, { options: { title: tab.title } }])),
        navigation: { emit: jest.fn(() => ({ defaultPrevented: false })), navigate },
        insets: { bottom: 0 },
      } as any)}
    />,
  );
  fireEvent.press(view.getByRole('tab', { name: 'Trilhas' }));
  expect(navigate).toHaveBeenLastCalledWith('Trilhas');
  fireEvent.press(view.getByRole('tab', { name: 'Alunos' }));
  expect(navigate).toHaveBeenLastCalledWith('Estudantes');
  fireEvent.press(view.getByRole('tab', { name: 'Início' }));
  expect(navigate).toHaveBeenLastCalledWith('Inicio', { screen: 'Home' });
});
