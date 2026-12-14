import { goTo } from '@/app/go';
import { BookOpen, Users, FileChartColumn, Plus, School, Sparkles } from 'lucide-react-native';
import { Page, Card, Copy, Action } from '@/shared/ui';
import { MenuRow, SectionTitle } from '@/shared/ui/learning';
import { ScreenTitle, Metrics } from '@/shared/ui/presentation';
import { useResource } from '@/shared/data/hooks';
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
};
const PREVIEW = 3;

/** One next step, then the chosen class. Lessons, trails and the full list live in their tabs. */
export function TeacherHome({ navigation }: ScreenProps<'Home'>) {
  const { value, update, displayName } = useWorkspace();
  // Without a class the server returns no students, so there is nothing to ask for.
  const data = useResource<Context>(
    value.classroomId ? '/teaching/context' + contextQuery(value) + '&limit=' + PREVIEW : null,
  );
  const drafts = useResource<Paged<Lesson>>('/lessons?scope=mine&status=draft&limit=1');
  const draft = drafts.data?.items[0];
  const draftCount = drafts.data?.total ?? 0;
  const room = data.data?.classrooms.find((item) => item.id === value.classroomId);
  const total = data.data?.summary.students ?? 0;
  return (
    <Page>
      <ScreenTitle
        title={'Olá, ' + (displayName.split(' ')[0] || 'professor') + '.'}
        subtitle="O que vamos ensinar hoje?"
      />
      <Card>
        <Copy muted size="caption">
          Próximo passo
        </Copy>
        <Copy heading>{draft ? draft.title : 'Prepare sua próxima aula'}</Copy>
        <Copy muted>
          {!draft
            ? 'Escreva do seu jeito ou peça à IA um rascunho para revisar.'
            : draftCount > 1
              ? `Um dos seus ${draftCount} rascunhos. Os demais estão em Aulas.`
              : 'Seu rascunho ainda não foi disponibilizado.'}
        </Copy>
        {!!draft && (
          <Action
            icon={BookOpen}
            title="Continuar rascunho"
            onPress={() => navigation.navigate('LessonBuilder', { lessonId: draft.id })}
          />
        )}
        <Action
          secondary={!!draft}
          icon={Plus}
          title="Criar aula"
          onPress={() => navigation.navigate('LessonBuilder')}
        />
        <Action
          secondary
          icon={Sparkles}
          title="Criar com IA"
          accessibilityLabel="Criar aula com IA"
          onPress={() => navigation.navigate('LessonAI')}
        />
      </Card>
      {!!drafts.error && <LoadState resource={drafts} />}

      <SectionTitle
        title={value.classroomId ? room?.name || 'Turma selecionada' : 'Sua turma'}
        detail={
          value.classroomId
            ? undefined
            : 'Filtro opcional. Todos os seus alunos continuam na aba Alunos.'
        }
      />
      <ContextPicker period={false} />
      {!!value.classroomId && <LoadState resource={data} />}
      {!!value.classroomId && !!data.data && total === 0 && (
        <Card>
          <Copy heading>Turma ainda sem alunos</Copy>
          <Copy muted>Cadastre um aluno nesta turma ou aceite um vínculo na aba Alunos.</Copy>
          <Action
            secondary
            title="Adicionar aluno"
            onPress={() => goTo(navigation, 'Children', { add: Date.now() })}
          />
        </Card>
      )}
      {!!value.classroomId && !!data.data && total > 0 && (
        <>
          <Metrics
            items={[
              { value: total, label: 'Alunos' },
              { value: data.data.summary.completed_tasks, label: 'Tarefas concluídas' },
              { value: data.data.summary.pending_assessments, label: 'Avaliações a registrar' },
            ]}
          />
          {data.data.students.map((student) => (
            <MenuRow
              key={student.id}
              icon={Users}
              title={student.name}
              detail={
                student.next_step === 'assessment'
                  ? 'Registrar ponto de partida'
                  : 'Ver acompanhamento'
              }
              onPress={() => {
                update({ studentId: student.id });
                navigation.navigate('Student', { student });
              }}
            />
          ))}
          {total > data.data.students.length && (
            <Action
              secondary
              title={`Ver os ${total} alunos da turma`}
              onPress={() => goTo(navigation, 'Children')}
            />
          )}
        </>
      )}

      <SectionTitle title="Organizar e acompanhar" />
      <MenuRow
        icon={School}
        title="Escolas e turmas"
        detail="Seus grupos e sua equipe"
        onPress={() => goTo(navigation, 'Schools')}
      />
      <MenuRow
        icon={FileChartColumn}
        title="Relatórios"
        detail="Evidências por turma, aluno e período"
        onPress={() => goTo(navigation, 'Reports')}
      />
    </Page>
  );
}
