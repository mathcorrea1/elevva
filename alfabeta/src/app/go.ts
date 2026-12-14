/**
 * Opens a destination under the tab that owns it, so the bar always shows where the person is
 * and no second copy of a screen is stacked under another tab. A profile without that tab
 * (for example, a teacher has no "Escolas" tab) keeps the screen in the current stack.
 */
const owner: Record<string, string> = {
  Children: 'Estudantes',
  Schools: 'Escolas',
  Reports: 'Relatórios',
  Trails: 'Trilhas',
  LessonLibrary: 'Aulas',
  Profile: 'Perfil',
};

type Navigator = {
  navigate: (...args: any[]) => void;
  getParent?: () => { getState?: () => { routeNames?: string[] }; navigate: (...a: any[]) => void } | undefined;
};

export function goTo(navigation: Navigator, route: string, params?: object) {
  const tabs = navigation.getParent?.();
  const tab = owner[route];
  const names = tabs?.getState?.().routeNames || [];
  if (tabs && tab && names.includes(tab)) tabs.navigate(tab, { screen: route, params });
  else navigation.navigate(route, params);
}
