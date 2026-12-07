import { Text } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { EntryIntentProvider, useEntryIntent } from '@/features/onboarding/EntryIntent';
import { PublicEntry } from './PublicEntry';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async (key: string) => (key === 'eleva.entry-intent.v1' ? 'teacher' : null)),
  setItem: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));

function Content() {
  const { intent } = useEntryIntent();
  return <Text>{'Current entry: ' + intent}</Text>;
}
function setup(busy = false) {
  return render(
    <ThemeProvider>
      <EntryIntentProvider>
        <PublicEntry busy={busy}>
          <Content />
        </PublicEntry>
      </EntryIntentProvider>
    </ThemeProvider>,
  );
}

test('fresh entry defaults to student even with a legacy teacher preference; tabs switch inline', async () => {
  const view = setup();
  await act(async () => {
    await Promise.resolve();
  });
  expect(view.getByText('Current entry: student')).toBeTruthy();
  expect(view.getAllByRole('tab')).toHaveLength(2);
  expect(view.getByRole('tab', { name: 'Estudante' }).props.accessibilityState.selected).toBe(true);
  fireEvent.press(view.getByRole('tab', { name: 'Professor' }));
  expect(view.getByText('Current entry: teacher')).toBeTruthy();
  expect(view.queryByRole('dialog')).toBeNull();
  expect(view.queryByText('Escolher outra forma de usar')).toBeNull();
  fireEvent.press(view.getByRole('tab', { name: 'Estudante' }));
  expect(view.getByText('Current entry: student')).toBeTruthy();
});

test('secondary family and public demo entries remain available without a modal', async () => {
  const view = setup();
  await act(async () => {
    await Promise.resolve();
  });
  fireEvent.press(view.getByRole('button', { name: 'Sou responsável' }));
  expect(view.getByText('Current entry: guardian')).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Acesso da escola' }));
  expect(view.getByText('Current entry: teacher')).toBeTruthy();
  fireEvent.press(view.getByRole('button', { name: 'Conhecer o Elevva' }));
  expect(view.getByText('Current entry: demo')).toBeTruthy();
});

test('in-flight authentication disables changing the entry', async () => {
  const view = setup(true);
  await act(async () => {
    await Promise.resolve();
  });
  fireEvent.press(view.getByRole('tab', { name: 'Professor' }));
  expect(view.getByText('Current entry: student')).toBeTruthy();
  expect(view.getByRole('tab', { name: 'Professor' }).props.accessibilityState.disabled).toBe(true);
});
