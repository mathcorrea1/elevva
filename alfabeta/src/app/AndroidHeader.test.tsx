import { render, fireEvent, waitFor } from '@testing-library/react-native';
import type { NativeStackHeaderProps } from '@react-navigation/native-stack';
import { AndroidHeader } from './AndroidHeader';
import { Pressable, Text } from 'react-native';

jest.mock('@/shared/theme/ThemeProvider', () => ({
  useTheme: () => ({
    colors: { surface: '#fff', text: '#142239' },
    preferences: { font_scale: 1.5 },
  }),
  tokens: { fontSemibold: 'sans-serif' },
}));
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 36, bottom: 24, left: 0, right: 0 }),
  useSafeAreaFrame: () => ({ x: 0, y: 0, width: 390, height: 844 }),
}));

test('the shared Android toolbar keeps an accessible back action at enlarged text', async () => {
  const goBack = jest.fn();
  const props = {
    navigation: { goBack },
    route: { key: 'report', name: 'Report' },
    options: { title: 'Relatório individual' },
    back: { title: 'Panorama' },
  } as unknown as NativeStackHeaderProps;
  const view = render(<AndroidHeader {...props} />);
  expect(view.getByRole('header', { name: 'Relatório individual' })).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Voltar' }));
  await waitFor(() => expect(goBack).toHaveBeenCalledTimes(1));
  view.rerender(<AndroidHeader {...props} back={undefined} />);
  expect(view.queryByRole('button', { name: 'Voltar' })).toBeNull();
});

test('an activity can replace Back with its pause-and-save action', () => {
  const pause = jest.fn();
  const goBack = jest.fn();
  const props = {
    navigation: { goBack },
    route: { key: 'lesson', name: 'LessonPlayer' },
    options: {
      title: 'Aula',
      headerLeft: () => (
        <Pressable accessibilityRole="button" accessibilityLabel="Pausar aula" onPress={pause}>
          <Text>Voltar</Text>
        </Pressable>
      ),
    },
    back: { title: 'Trilhas' },
  } as unknown as NativeStackHeaderProps;
  const view = render(<AndroidHeader {...props} />);
  fireEvent.press(view.getByRole('button', { name: 'Pausar aula' }));
  expect(pause).toHaveBeenCalledTimes(1);
  expect(goBack).not.toHaveBeenCalled();
});
