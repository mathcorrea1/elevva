import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { ProfileCard } from './ProfileCard';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
}));
// Avatar borrows the initial from the dashboards, which would pull the HTTP layer into this test.
jest.mock('@/features/workspace/Dashboards', () => ({ Initial: () => null }));
jest.mock('@/features/trails/pickImage', () => ({ pickImage: jest.fn() }));
let mockMe: object | null = null;
jest.mock('@/features/learning/hooks', () => ({
  useResource: () => ({ data: mockMe, loading: false, error: '', reload: jest.fn() }),
  useCommand: () => ({ run: jest.fn(), busy: false, error: '', message: '' }),
}));

const me = { id: 'u1', display_name: 'Marina', profession: 'teacher', avatar_uri: null };
const card = () => (
  <ThemeProvider>
    <ProfileCard />
  </ThemeProvider>
);

test('a photo-only reload keeps the name that was typed and not saved', () => {
  mockMe = me;
  const view = render(card());
  fireEvent.changeText(view.getByLabelText('Nome'), 'Marina Souza');
  // Returning from the image picker clears the resource before it is read again.
  mockMe = null;
  view.rerender(card());
  mockMe = { ...me, avatar_uri: 'data:image/png;base64,AA==' };
  view.rerender(card());
  expect(view.getByLabelText('Nome').props.value).toBe('Marina Souza');
  mockMe = { ...me };
  view.rerender(card());
  expect(view.getByLabelText('Nome').props.value).toBe('Marina Souza');
});

test('an untouched field follows the server, and another account replaces the draft', () => {
  mockMe = me;
  const view = render(card());
  mockMe = { ...me, display_name: 'Marina Lima' };
  view.rerender(card());
  expect(view.getByLabelText('Nome').props.value).toBe('Marina Lima');
  fireEvent.changeText(view.getByLabelText('Nome'), 'Rascunho');
  mockMe = { ...me, id: 'u2', display_name: 'Paulo' };
  view.rerender(card());
  expect(view.getByLabelText('Nome').props.value).toBe('Paulo');
});
