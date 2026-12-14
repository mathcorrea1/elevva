import { act, fireEvent, render } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { EntryIntentProvider } from '@/features/onboarding/EntryIntent';
import { learnerSession } from './session';
import { LearnerEntry } from './EntryScreen';
jest.mock('./session', () => ({ learnerSession: { login: jest.fn() } }));
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  getAvailableVoicesAsync: jest.fn(async () => []),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));

function open(busy = jest.fn()) {
  return render(
    <ThemeProvider>
      <EntryIntentProvider>
        <LearnerEntry onBusyChange={busy} />
      </EntryIntentProvider>
    </ThemeProvider>,
  );
}

test('the first paint is already username and password: no code field, ever', async () => {
  const view = open();
  expect(view.getByLabelText('Usuário')).toBeTruthy();
  expect(view.getByLabelText('Senha')).toBeTruthy();
  expect(view.queryByLabelText('Código do estudante')).toBeNull();
  await act(async () => {
    await Promise.resolve();
  });
  fireEvent.press(view.getByRole('button', { name: 'Precisa de ajuda para entrar?' }));
  expect(view.getByText(/Peça ajuda ao seu professor/)).toBeTruthy();
  expect(view.queryByText(/código/i)).toBeNull();
  expect(view.queryByLabelText('Código do estudante')).toBeNull();
});

test('a pending sign-in is submitted once, blocks switching, and shows a recoverable error', async () => {
  let reject!: (error: Error) => void;
  jest.mocked(learnerSession.login).mockImplementation(
    () =>
      new Promise((_, fail) => {
        reject = fail;
      }),
  );
  const busy = jest.fn();
  const view = open(busy);
  fireEvent.changeText(view.getByLabelText('Usuário'), 'Ana.1234');
  fireEvent.changeText(view.getByLabelText('Senha'), 'sol-lua-42');
  fireEvent.press(view.getByRole('button', { name: 'Entrar' }));
  fireEvent.press(view.getByRole('button', { name: 'Abrindo seu espaço…' }));
  expect(learnerSession.login).toHaveBeenCalledTimes(1);
  expect(learnerSession.login).toHaveBeenCalledWith('ana.1234', 'sol-lua-42');
  expect(busy).toHaveBeenLastCalledWith(true);
  await act(async () => {
    reject(new Error('Usuário ou senha incorretos.'));
  });
  expect(view.getByText('Usuário ou senha incorretos.')).toBeTruthy();
  expect(busy).toHaveBeenLastCalledWith(false);
  expect(view.getByRole('button', { name: 'Entrar' })).toBeTruthy();
});
