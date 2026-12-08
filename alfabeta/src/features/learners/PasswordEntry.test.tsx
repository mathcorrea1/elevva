import { act, fireEvent, render } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { learnerSession } from './session';
import { LearnerEntry } from './EntryScreen';
import { validatePresentation } from '@/features/demo/PresentationRequest';

jest.mock('./session', () => ({
  learnerSession: { redeem: jest.fn(), login: jest.fn(async () => {}) },
}));
jest.mock('@/shared/http/repository', () => ({ repository: {}, operationId: () => 'id' }));
jest.mock('@/shared/http/capabilities', () => ({
  useServerInfo: () => ({ capabilities: { student_password_login: true } }),
}));
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  getAvailableVoicesAsync: jest.fn(async () => []),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));

test('students enter with username and password; the code remains as assisted alternative', async () => {
  const view = render(
    <ThemeProvider>
      <LearnerEntry />
    </ThemeProvider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
  fireEvent.changeText(view.getByLabelText('Usuário'), ' Ana.1234 ');
  fireEvent.changeText(view.getByLabelText('Senha'), 'sol-lua-42');
  await act(async () => {
    fireEvent.press(view.getByRole('button', { name: 'Começar' }));
  });
  expect(learnerSession.login).toHaveBeenCalledWith('ana.1234', 'sol-lua-42');
  expect(learnerSession.redeem).not.toHaveBeenCalled();
  fireEvent.press(view.getByRole('button', { name: 'Preciso de ajuda para entrar' }));
  fireEvent.press(view.getByRole('button', { name: 'Tenho um código temporário' }));
  expect(view.getByLabelText('Código do estudante')).toBeTruthy();
});

test('a presentation request needs contact data, institution size and consent', () => {
  const form = {
    name: 'Marina Alves',
    email: 'marina@rede.example',
    phone: '',
    institution: 'Rede Exemplo',
    role: 'Diretora',
    city: 'Campinas',
    state: 'SP',
    students: '800',
    schools: '',
    notes: '',
  };
  expect(validatePresentation(form, 'public_school', true)).toEqual([]);
  expect(validatePresentation({ ...form, email: 'x', phone: '123' }, '', false)).toHaveLength(4);
});
