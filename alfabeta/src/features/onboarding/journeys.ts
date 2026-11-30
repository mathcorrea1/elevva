export type AdultJourney = 'guardian' | 'teacher' | 'manager';
export const journeyLabels: Record<AdultJourney, string> = {
  guardian: 'Responsável',
  teacher: 'Professor',
  manager: 'Gestor escolar',
};
export const journeyTabs: Record<AdultJourney, { name: string; title?: string; screen: string }[]> =
  {
    guardian: [
      { name: 'Inicio', title: 'Início', screen: 'Home' },
      { name: 'Estudantes', screen: 'Children' },
      { name: 'Trilhas', screen: 'Trails' },
      { name: 'Perfil', screen: 'Profile' },
    ],
    teacher: [
      { name: 'Inicio', title: 'Início', screen: 'Home' },
      { name: 'Aulas', screen: 'LessonLibrary' },
      { name: 'Estudantes', screen: 'Children' },
      { name: 'Perfil', screen: 'Profile' },
    ],
    manager: [
      { name: 'Inicio', title: 'Início', screen: 'Home' },
      { name: 'Escolas', screen: 'Schools' },
      { name: 'Relatórios', screen: 'Reports' },
      { name: 'Perfil', screen: 'Profile' },
    ],
  };
