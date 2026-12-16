import React, { useContext } from 'react';
import { Pressable, Text } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { LibrasProvider } from './GlobalLibras';
import { LibrasContext } from './libras-context';

let mockOwner: string | null = 'adult-1';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('react-native-webview', () => ({
  WebView: () => null,
}));
jest.mock('expo-video', () => ({
  useVideoPlayer: () => ({}),
  VideoView: () => null,
}));
jest.mock('@/shared/theme/ThemeProvider', () => {
  const actual = jest.requireActual('@/shared/theme/ThemeProvider');
  return {
    ...actual,
    useTheme: () => ({
      colors: actual.palette(false, false),
      dark: false,
      preferences: {
        font_scale: 1,
        contrast: false,
        theme: 'light',
        read_enabled: true,
        reduce_motion: false,
      },
      preferenceOwner: mockOwner,
      reducedMotion: true,
    }),
  };
});

function Trigger() {
  const { open } = useContext(LibrasContext);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Abrir Libras" onPress={open}>
      <Text>Abrir Libras</Text>
    </Pressable>
  );
}

test('adult translator requires explicit consent and blocks private contact data', () => {
  mockOwner = 'adult-1';
  const view = render(
    <LibrasProvider>
      <Trigger />
    </LibrasProvider>,
  );
  fireEvent.press(view.getByRole('button', { name: 'Abrir Libras' }));
  expect(
    view.getByRole('tab', { name: 'Digitar instrução' }).props.accessibilityState.selected,
  ).toBe(true);
  const input = view.getByLabelText(/Instrução para traduzir/);
  const consentBtn = view.getByRole('button', {
    name: 'Revisei o trecho e autorizo o envio ao VLibras',
  });
  expect(consentBtn.props.accessibilityState.disabled).toBe(true);

  fireEvent.changeText(input, 'Contato: professor@escola.gov.br');
  expect(view.getByText(/Remova links, e-mails, telefones ou números de documento/)).toBeTruthy();
  expect(consentBtn.props.accessibilityState.disabled).toBe(true);

  fireEvent.changeText(input, 'Leia a frase e marque a palavra correta.');
  expect(consentBtn.props.accessibilityState.disabled).toBe(false);
  fireEvent.press(view.getByRole('tab', { name: 'Guias prontos' }));
  expect(view.queryByLabelText(/Instrução para traduzir/)).toBeNull();
  expect(view.getByRole('button', { name: 'Configurações' })).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Fechar painel' }));
  fireEvent.press(view.getByRole('button', { name: 'Abrir Libras' }));
  expect(
    view.getByRole('tab', { name: 'Digitar instrução' }).props.accessibilityState.selected,
  ).toBe(true);
  expect(
    view.getByRole('button', { name: 'Revisei o trecho e autorizo o envio ao VLibras' }).props
      .accessibilityState.selected,
  ).toBe(false);
});

test('learner session stays restricted to safe public help presets without free-text input', () => {
  mockOwner = 'learner:student-1';
  const view = render(
    <LibrasProvider>
      <Trigger />
    </LibrasProvider>,
  );
  fireEvent.press(view.getByRole('button', { name: 'Abrir Libras' }));
  expect(view.queryByLabelText(/Instrução para traduzir/)).toBeNull();
  expect(view.getByText(/Escolha uma instrução pública de apoio/)).toBeTruthy();
});
