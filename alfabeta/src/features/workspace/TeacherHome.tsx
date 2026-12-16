import { goTo } from '@/app/go';
import { BookOpen, FileChartColumn, Plus, School, Sparkles } from 'lucide-react-native';
import { Page, Card, Copy, Action } from '@/shared/ui';
import { MenuRow, SectionTitle } from '@/shared/ui/learning';
import { ScreenTitle } from '@/shared/ui/presentation';
import { useResource } from '@/shared/data/hooks';
import { LoadState } from '@/shared/ui/ResourceState';
import { useWorkspace } from '@/app/Workspace';
import type { ScreenProps } from '@/app/routes';
import type { Lesson, Paged } from '@/features/lessons/types';

/** One next step. Student and class filters live in their dedicated destinations. */
export function TeacherHome({ navigation }: ScreenProps<'Home'>) {
  const { displayName } = useWorkspace();
  const drafts = useResource<Paged<Lesson>>('/lessons?scope=mine&status=draft&limit=1');
  const draft = drafts.data?.items[0];
  const draftCount = drafts.data?.total ?? 0;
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
