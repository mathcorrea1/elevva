import { Text } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { OnboardingGate, replayOnboarding } from './OnboardingGate';
import { EntryIntentProvider } from './EntryIntent';
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
test('onboarding completion persists; replay keeps the application mounted', async () => {
  const view = render(
    <ThemeProvider>
      <EntryIntentProvider>
        <OnboardingGate>
          <Text>Área da conta</Text>
        </OnboardingGate>
      </EntryIntentProvider>
    </ThemeProvider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
  expect(view.queryByText('Área da conta')).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Continuar →' }));
  fireEvent.press(view.getByRole('button', { name: 'Continuar →' }));
  fireEvent.press(view.getByRole('button', { name: 'Vamos começar' }));
  expect(view.getByText('Como você quer entrar?')).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Entrar como professor ou gestor' }));
  expect(view.getByText('Área da conta')).toBeTruthy();
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('eleva.onboarding.v1', 'done');
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('eleva.entry-intent.v1', 'teacher');
  act(() => replayOnboarding());
  expect(view.queryByText('Área da conta')).toBeNull();
  expect(view.getByText('Área da conta', { includeHiddenElements: true })).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Pular apresentação' }));
  fireEvent.press(view.getByRole('button', { name: 'Sou responsável' }));
  expect(view.getByText('Área da conta')).toBeTruthy();
});
