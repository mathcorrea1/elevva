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
test('first access goes straight to the app; replay shows the tour without unmounting it', async () => {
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
  expect(view.getByText('Área da conta')).toBeTruthy();
  expect(view.queryByRole('button', { name: 'Continuar →' })).toBeNull();
  act(() => replayOnboarding());
  expect(view.queryByText('Área da conta')).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Continuar →' }));
  fireEvent.press(view.getByRole('button', { name: 'Continuar →' }));
  fireEvent.press(view.getByRole('button', { name: 'Vamos começar' }));
  expect(view.getByText('Área da conta')).toBeTruthy();
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('eleva.onboarding.v1', 'done');
  act(() => replayOnboarding());
  expect(view.queryByText('Área da conta')).toBeNull();
  expect(view.getByText('Área da conta', { includeHiddenElements: true })).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Pular apresentação' }));
  expect(view.getByText('Área da conta')).toBeTruthy();
});

test('profile-specific onboarding presents concise guidance for teacher and manager', async () => {
  const view = render(
    <ThemeProvider>
      <EntryIntentProvider>
        <OnboardingGate>
          <Text>Área principal</Text>
        </OnboardingGate>
      </EntryIntentProvider>
    </ThemeProvider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
  act(() => replayOnboarding('teacher'));
  expect(view.getByText(/GUIA DO PROFESSOR/)).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Fechar guia' }));
  expect(view.getByText('Área principal')).toBeTruthy();

  act(() => replayOnboarding('manager'));
  expect(view.getByText(/GUIA DO GESTOR/)).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Pular apresentação' }));
  expect(view.getByText('Área principal')).toBeTruthy();
});
