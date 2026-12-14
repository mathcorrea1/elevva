import { goTo } from './go';
import { journeyTabs } from '@/features/onboarding/journeys';

test('teacher reaches students, lessons and trails directly under their owning tab', () => {
  const tabs = {
    getState: () => ({ routeNames: journeyTabs.teacher.map((tab) => tab.name) }),
    navigate: jest.fn(),
  };
  const navigation = { getParent: () => tabs, navigate: jest.fn() };
  goTo(navigation, 'Trails');
  goTo(navigation, 'LessonLibrary');
  goTo(navigation, 'Children', { add: 1 });
  expect(tabs.navigate.mock.calls).toEqual([
    ['Trilhas', { screen: 'Trails', params: undefined }],
    ['Aulas', { screen: 'LessonLibrary', params: undefined }],
    ['Estudantes', { screen: 'Children', params: { add: 1 } }],
  ]);
  expect(navigation.navigate).not.toHaveBeenCalled();
});

test('profile without an owning tab retains its authorized in-stack destination', () => {
  const tabs = {
    getState: () => ({ routeNames: journeyTabs.teacher.map((tab) => tab.name) }),
    navigate: jest.fn(),
  };
  const navigation = { getParent: () => tabs, navigate: jest.fn() };
  goTo(navigation, 'Reports');
  expect(navigation.navigate).toHaveBeenCalledWith('Reports', undefined);
  expect(tabs.navigate).not.toHaveBeenCalled();
});
