import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { AnswerDoubts } from './AnswerDoubts';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));

const doubts = [
  { question_id: 'a', title: 'Letra inicial', message: 'Há mais de uma resposta possível.' },
  { question_id: 'a', title: 'Letra inicial', message: 'A segunda leitura divergiu.' },
  { question_id: 'b', title: 'Rimas', message: 'O enunciado é ambíguo.' },
  { question_id: 'b', title: 'Rimas', message: 'Confira as alternativas.' },
];

test('summarises by question and expands to every warning', () => {
  const view = render(
    <ThemeProvider>
      <AnswerDoubts doubts={doubts} />
    </ThemeProvider>,
  );
  expect(view.getByText('Revise o gabarito de 2 questões antes de usar.')).toBeTruthy();
  expect(view.queryByText(/ambíguo/)).toBeNull();
  fireEvent.press(view.getByRole('button', { name: 'Ver os alertas (4)' }));
  for (const doubt of doubts) expect(view.getByText('• ' + doubt.message)).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Ocultar alertas' }));
  expect(view.getByText('Revise o gabarito de 2 questões antes de usar.')).toBeTruthy();
});

test('shows nothing when there is no doubt', () => {
  const view = render(
    <ThemeProvider>
      <AnswerDoubts doubts={[]} />
    </ThemeProvider>,
  );
  expect(view.queryByText(/gabarito/)).toBeNull();
});
