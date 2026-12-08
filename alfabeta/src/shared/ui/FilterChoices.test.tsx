import { render, fireEvent } from '@testing-library/react-native';
import { FilterChoices } from './FilterChoices';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));

test('search finds accented labels, does not select while typing, and preserves selection feedback', () => {
  const choose = jest.fn();
  const view = render(
    <ThemeProvider>
      <FilterChoices
        label="Escola"
        value="s"
        options={[
          { value: 's', label: 'Escola São João' },
          { value: 'j', label: 'Jardim' },
        ]}
        choose={choose}
        back={jest.fn()}
      />
    </ThemeProvider>,
  );
  fireEvent.changeText(view.getByLabelText('Buscar escola'), 'sao joao');
  expect(view.queryByRole('button', { name: 'Jardim' })).toBeNull();
  expect(
    view.getByRole('button', { name: 'Escola São João' }).props.accessibilityState.selected,
  ).toBe(true);
  expect(choose).not.toHaveBeenCalled();
  fireEvent.press(view.getByRole('button', { name: 'Escola São João' }));
  expect(choose).toHaveBeenCalledWith('s');
});

test('long option lists reveal bounded batches and search can reach later options', () => {
  const options = Array.from({ length: 80 }, (_, i) => ({ value: String(i), label: 'Turma ' + i }));
  const view = render(
    <ThemeProvider>
      <FilterChoices label="Turma" value="" options={options} choose={jest.fn()} back={jest.fn()} />
    </ThemeProvider>,
  );
  expect(view.queryByRole('button', { name: 'Turma 70' })).toBeNull();
  fireEvent.changeText(view.getByLabelText('Buscar turma'), 'Turma 70');
  expect(view.getByRole('button', { name: 'Turma 70' })).toBeTruthy();
});
