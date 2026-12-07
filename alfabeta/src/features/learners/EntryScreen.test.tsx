import { act, fireEvent, render } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { EntryIntentProvider } from '@/features/onboarding/EntryIntent';
import { learnerSession } from './session';
import { LearnerEntry } from './EntryScreen';
jest.mock('./session', () => ({ learnerSession: { redeem: jest.fn() } }));
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  getAvailableVoicesAsync: jest.fn(async () => []),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));

test('a pending code redemption is submitted once, blocks switching, and shows a recoverable error', async () => {
  let reject!: (error: Error) => void;
  jest.mocked(learnerSession.redeem).mockImplementation(
    () =>
      new Promise((_, fail) => {
        reject = fail;
      }),
  );
  const busy = jest.fn();
  const view = render(
    <ThemeProvider>
      <EntryIntentProvider>
        <LearnerEntry onBusyChange={busy} />
      </EntryIntentProvider>
    </ThemeProvider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
  fireEvent.press(view.getByRole('button', { name: 'Ainda não tenho um código' }));
  expect(view.getByText(/Peça um código ao seu professor/)).toBeTruthy();
  expect(view.getByLabelText('Código do estudante')).toBeTruthy();
  fireEvent.changeText(view.getByLabelText('Código do estudante'), 'ab12 cd34 ef56');
  fireEvent.press(view.getByRole('button', { name: 'Começar' }));
  fireEvent.press(view.getByRole('button', { name: 'Abrindo seu espaço…' }));
  expect(learnerSession.redeem).toHaveBeenCalledTimes(1);
  expect(learnerSession.redeem).toHaveBeenCalledWith('AB12CD34EF56');
  expect(busy).toHaveBeenLastCalledWith(true);
  await act(async () => {
    reject(new Error('Código indisponível. Peça um novo código ao adulto.'));
  });
  expect(view.getByText('Código indisponível. Peça um novo código ao adulto.')).toBeTruthy();
  expect(busy).toHaveBeenLastCalledWith(false);
  expect(view.getByRole('button', { name: 'Começar' })).toBeTruthy();
});
