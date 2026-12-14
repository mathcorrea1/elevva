import { useEffect, useState } from 'react';
import { School, Users, ChartColumn, Repeat } from 'lucide-react-native';
import { Page, Card, Copy, Action, Field } from '@/shared/ui';
import { MenuRow, SectionTitle } from '@/shared/ui/learning';
import { ScreenTitle, Metrics } from '@/shared/ui/presentation';
import { LoadState } from '@/shared/ui/ResourceState';
import { useResource } from '@/shared/data/hooks';
import { useWorkspace } from '@/app/Workspace';
import { goTo } from '@/app/go';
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
  const [search, setSearch] = useState('');
  const data = useResource<Overview>(
    '/institutional/overview?offset=' +
      offset +
      (value.schoolId ? '&school_id=' + encodeURIComponent(value.schoolId) : ''),
  );
  useEffect(() => {
    if (
      !value.schoolId &&
      offset === 0 &&
      data.data?.schools.length === 1 &&
      data.data.pagination.next_offset == null
    ) {
      update({ schoolId: data.data.schools[0].id, classroomId: '', studentId: '' });
    }
  }, [value.schoolId, offset, data.data, update]);

  const summary = data.data?.summary;
  const choosing = !value.schoolId;
  const schools = (data.data?.schools || []).filter((s) =>
    s.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const showSearch = offset > 0 || (data.data?.schools.length || 0) > 5;
  const hasMultipleSchools =
    offset > 0 || (data.data?.schools.length || 0) > 1 || data.data?.pagination.next_offset != null;

  return (
    <Page>
      <ScreenTitle
        title={choosing ? 'Painel do gestor' : data.data?.school?.name || 'Instituição'}
        subtitle={
          choosing
            ? 'Escolha uma escola para consultar indicadores e relatórios.'
            : 'Resumo da instituição. Para editar turmas e equipe, use a aba Escolas.'
        }
        action={
          !choosing && hasMultipleSchools ? (
            <Action
              secondary
              icon={Repeat}
              title="Trocar"
              accessibilityLabel="Trocar escola"
              onPress={() => update({ schoolId: '', classroomId: '', studentId: '' })}
            />
          ) : undefined
        }
      />
      <LoadState resource={data} />
      {choosing && (
        <>
          {showSearch && (
            <Field
              label="Buscar escola"
              value={search}
              onChangeText={setSearch}
              maxLength={80}
            />
          )}
          {schools.map((s) => (
            <MenuRow
              key={s.id}
              icon={School}
              title={s.name}
              detail="Ver indicadores da escola"
              onPress={() => update({ schoolId: s.id, classroomId: '', studentId: '' })}
            />
          ))}
          {!!search && !!data.data && schools.length === 0 && (
            <Copy muted>Nenhuma escola encontrada nesta página.</Copy>
          )}
          {data.data?.schools.length === 0 && (
            <Card>
              <Copy heading>Seu acesso ainda não está liberado</Copy>
              <Copy muted>
                Peça à instituição para ativar sua função de gestão. Enquanto isso, nenhuma
                informação escolar é exibida.
              </Copy>
              <Action title="Abrir meu perfil" onPress={() => goTo(navigation, 'Profile')} />
            </Card>
          )}
          {data.data?.pagination.next_offset !== null &&
            data.data?.pagination.next_offset !== undefined && (
              <Action
                secondary
                title="Próximas escolas"
                onPress={() => setOffset(data.data!.pagination.next_offset!)}
              />
            )}
          {offset > 0 && <Action quiet title="Voltar às primeiras" onPress={() => setOffset(0)} />}
        </>
      )}
      {!choosing && summary && (
        <>
          <SectionTitle title="Indicadores gerais" detail="Contagens reais registradas na escola." />
          <Metrics
            items={[
              { value: summary.classrooms, label: 'Turmas' },
              { value: summary.team_members, label: 'Equipe' },
              { value: summary.students, label: 'Estudantes' },
              { value: summary.completed_tasks, label: 'Tarefas concluídas' },
            ]}
          />
          <Action
            icon={ChartColumn}
            title="Acompanhar relatórios da escola"
            onPress={() => goTo(navigation, 'Reports')}
          />
          {summary.pending_followups > 0 && (
            <>
              <SectionTitle title="Pontos de atenção" />
              <MenuRow
                icon={Users}
                title={
                  summary.pending_followups +
                  (summary.pending_followups === 1
                    ? ' acompanhamento em aberto'
                    : ' acompanhamentos em aberto')
                }
                detail="Registrados por professores e responsáveis"
                onPress={() => goTo(navigation, 'Children')}
              />
            </>
          )}
          <Copy muted size="caption">
            {data.data?.note}
          </Copy>
        </>
      )}
    </Page>
  );
}
