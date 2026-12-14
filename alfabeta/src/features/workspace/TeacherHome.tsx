import { View } from 'react-native';
import { goTo } from '@/app/go';
import {
  Sparkles,
  BookOpen,
  Users,
  FileChartColumn,
  Plus,
  School,
  Route,
} from 'lucide-react-native';
import { Page, Card, Copy, Action } from '@/shared/ui';
import { MenuRow, SectionTitle } from '@/shared/ui/learning';
import { ScreenTitle, ShortcutGrid, Metrics } from '@/shared/ui/presentation';
import { useResource } from '@/shared/data/hooks';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { LoadState } from '@/shared/ui/ResourceState';
import { useWorkspace } from '@/app/Workspace';
import type { ScreenProps } from '@/app/routes';
import type { Lesson, Paged } from '@/features/lessons/types';
import type { Student } from '@/shared/contracts';
import { ContextPicker, contextQuery } from './ContextPicker';

type Context = {
  summary: { students: number; completed_tasks: number; pending_assessments: number };
  students: Student[];
  classrooms: { id: string; name: string }[];
  schools: { id: string; access_role: string; can_manage?: boolean }[];
};
export function TeacherHome({ navigation }: ScreenProps<'Home'>) {
  const { preferences } = useTheme();
  const { value, update, displayName } = useWorkspace();
  const data = useResource<Context>('/teaching/context' + contextQuery(value) + '&limit=3');
  const lessons = useResource<Paged<Lesson>>('/lessons?scope=mine&limit=3');
  return (
    <Page>
      <ScreenTitle
        title={'Olá, ' + (displayName.split(' ')[0] || 'professor') + '.'}
        subtitle="O que vamos ensinar hoje?"
      />
      <ContextPicker />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <View style={{ flexGrow: 1, flexBasis: 150 * preferences.font_scale }}>
          <Action
            icon={Plus}
            title="Criar aula"
            onPress={() => navigation.navigate('LessonBuilder')}
          />
        </View>
        <View style={{ flexGrow: 1, flexBasis: 150 * preferences.font_scale }}>
          <Action
            secondary
            icon={Sparkles}
            title="Criar com IA"
            accessibilityLabel="Criar aula com IA"
            onPress={() => navigation.navigate('LessonAI')}
          />
        </View>
      </View>
      <ShortcutGrid
        columns={4}
        items={[
          {
            title: 'Aulas',
            detail: 'Criar, compartilhar e atribuir',
            icon: BookOpen,
            onPress: () => goTo(navigation, 'LessonLibrary'),
          },
          {
            title: 'Trilhas',
            detail: 'Explorar, criar e enviar às turmas',
            icon: Route,
            onPress: () => goTo(navigation, 'Trails'),
          },
          {
            title: 'Escolas e turmas',
            detail: 'Seus grupos e sua equipe',
            icon: School,
            onPress: () => goTo(navigation, 'Schools'),
          },
          {
            title: 'Relatórios',
            detail: 'Acompanhamento e evidências',
            icon: FileChartColumn,
            onPress: () => goTo(navigation, 'Reports'),
          },
        ]}
      />
      <SectionTitle title="Seu acompanhamento" />
      <LoadState resource={data} />
      {data.data && !!value.classroomId && (
        <Metrics
          items={[
            { value: data.data.summary.students, label: 'Estudantes vinculados' },
            { value: data.data.summary.completed_tasks, label: 'Tarefas concluídas' },
            { value: data.data.summary.pending_assessments, label: 'Avaliações a registrar' },
          ]}
        />
      )}
      {data.data?.students.map((student) => (
        <MenuRow
          key={student.id}
          icon={Users}
          title={student.name}
          detail={
            student.next_step === 'assessment'
              ? 'Registrar ponto de partida'
              : 'Continuar acompanhamento'
          }
          onPress={() => {
            update({ studentId: student.id });
            navigation.navigate('Student', { student });
          }}
        />
      ))}
      {data.data?.students.length === 0 && (
        <Card>
          <Copy heading>{value.classroomId ? 'Sua turma começa aqui' : 'Escolha uma turma'}</Copy>
          <Copy muted>
            {value.classroomId
              ? 'Adicione um estudante ou aceite um vínculo para acompanhar.'
              : 'Selecione a escola e a turma para ver os estudantes. Todos eles também estão na aba Estudantes.'}
          </Copy>
          <Action
            secondary
            title="Adicionar estudante"
            onPress={() => goTo(navigation, 'Children', { add: Date.now() })}
          />
        </Card>
      )}
      <SectionTitle title="Continue criando" />
      <LoadState resource={lessons} />
      {lessons.data?.items.map((lesson) => (
        <MenuRow
          key={lesson.id}
          icon={BookOpen}
          title={lesson.title}
          detail={
            (lesson.status === 'draft' ? 'Rascunho' : 'Disponível') +
            ' · ' +
            lesson.screen_count +
            ' telas'
          }
          onPress={() => navigation.navigate('LessonBuilder', { lessonId: lesson.id })}
        />
      ))}
      {lessons.data?.items.length === 0 && <Copy muted>Suas aulas salvas aparecerão aqui.</Copy>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <View style={{ flexGrow: 1, flexBasis: 150 * preferences.font_scale }}>
          <Action
            secondary
            icon={Route}
            title="Explorar trilhas"
            onPress={() => goTo(navigation, 'Trails')}
          />
        </View>
        <View style={{ flexGrow: 1, flexBasis: 150 * preferences.font_scale }}>
          <Action
            secondary
            icon={Plus}
            title="Criar trilha"
            onPress={() => navigation.navigate('TrailAuthor')}
          />
        </View>
      </View>
    </Page>
  );
}
