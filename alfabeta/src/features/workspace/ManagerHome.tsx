import { useState } from 'react';
import { School, Users, ChartColumn } from 'lucide-react-native';
import { Page, Card, Copy, Action } from '@/shared/ui';
import { Badge, MenuRow, SectionTitle } from '@/shared/ui/learning';
import { ScreenTitle, Metrics, ShortcutGrid } from '@/shared/ui/presentation';
import { LoadState } from '@/shared/ui/ResourceState';
import { useResource } from '@/shared/data/hooks';
import { useWorkspace } from '@/app/Workspace';
import type { ScreenProps } from '@/app/routes';

type Overview = {
  schools: { id: string; name: string }[];
  school?: { name: string };
  summary: {
    classrooms: number;
    team_members: number;
    students: number;
    completed_tasks: number;
    pending_followups: number;
  } | null;
  pagination: { next_offset: number | null };
  note: string;
};
export function ManagerHome({ navigation }: ScreenProps<'Home'>) {
  const { value, update } = useWorkspace();
  const [offset, setOffset] = useState(0);
  const data = useResource<Overview>(
    '/institutional/overview?offset=' +
      offset +
      (value.schoolId ? '&school_id=' + encodeURIComponent(value.schoolId) : ''),
  );
  const summary = data.data?.summary;
  return (
    <Page>
      <Badge text="ESPAÇO DA GESTÃO ESCOLAR" />
      <ScreenTitle
        title="Sua escola, mais perto."
        subtitle={data.data?.school?.name || 'Escolha uma instituição para acompanhar.'}
      />
      <LoadState resource={data} />
      {value.schoolId ? (
        <Action
          quiet
          title="Trocar instituição"
          onPress={() => update({ schoolId: '', classroomId: '', studentId: '' })}
        />
      ) : (
        <>
          {data.data?.schools.map((s) => (
            <MenuRow
              key={s.id}
              icon={School}
              title={s.name}
              detail="Gestão autorizada"
              onPress={() => update({ schoolId: s.id, classroomId: '', studentId: '' })}
            />
          ))}
          {data.data?.schools.length === 0 && (
            <Card>
              <Copy heading>Seu vínculo precisa estar ativo</Copy>
              <Copy muted>
                Peça à instituição uma concessão de gestão. Escolher este espaço não libera dados
                escolares.
              </Copy>
              <Action title="Abrir meu perfil" onPress={() => navigation.navigate('Profile')} />
            </Card>
          )}
          {data.data?.pagination.next_offset !== null &&
            data.data?.pagination.next_offset !== undefined && (
              <Action
                secondary
                title="Próximas instituições"
                onPress={() => setOffset(data.data!.pagination.next_offset!)}
              />
            )}
          {offset > 0 && (
            <Action quiet title="Primeiras instituições" onPress={() => setOffset(0)} />
          )}
        </>
      )}
      {summary && (
        <>
          <Metrics
            items={[
              { value: summary.classrooms, label: 'Turmas' },
              { value: summary.team_members, label: 'Pessoas na equipe' },
              { value: summary.students, label: 'Estudantes com vínculo' },
              { value: summary.completed_tasks, label: 'Tarefas concluídas' },
            ]}
          />
          <ShortcutGrid
            items={[
              {
                icon: Users,
                title: 'Estudantes da escola',
                detail: 'Todos os cadastros autorizados desta instituição',
                onPress: () => navigation.navigate('Children'),
              },
              {
                icon: School,
                title: 'Professores e turmas',
                detail: 'Organização institucional',
                onPress: () => navigation.navigate('Schools'),
              },
              {
                icon: ChartColumn,
                title: 'Relatórios',
                detail: 'Evidências e evolução',
                onPress: () => navigation.navigate('Reports'),
              },
            ]}
          />
          <SectionTitle title="Acompanhamento registrado" />
          <MenuRow
            icon={Users}
            title={summary.pending_followups + ' acompanhamentos em aberto'}
            detail="Sinalizações registradas por adultos, sem classificação automática"
            onPress={() => navigation.navigate('Children')}
          />
          <Copy muted size="caption">
            {data.data?.note}
          </Copy>
        </>
      )}
    </Page>
  );
}
