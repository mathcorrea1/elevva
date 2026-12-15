import { useState } from 'react';
import { View } from 'react-native';
import { School, Users, ChartColumn, SlidersHorizontal } from 'lucide-react-native';
import { Page, Card, Copy, Action, Field } from '@/shared/ui';
import { MenuRow, SectionTitle } from '@/shared/ui/learning';
import { ScreenTitle, Metrics } from '@/shared/ui/presentation';
import { Sheet } from '@/shared/ui/Sheet';
import { LoadState } from '@/shared/ui/ResourceState';
import { useResource } from '@/shared/data/hooks';
import { useWorkspace } from '@/app/Workspace';
import { goTo } from '@/app/go';
import type { ScreenProps } from '@/app/routes';

type Overview = {
  schools: { id: string; name: string }[];
  school?: { name: string };
  school_count?: number;
  scope?: string;
  summary: {
    classrooms: number;
    team_members: number;
    students: number;
    completed_tasks: number;
    pending_followups: number;
  } | null;
  pagination: { total?: number; next_offset: number | null };
  note: string;
};

/** Home summarizes. The Schools tab owns structure, team and enrollment management. */
export function ManagerHome({ navigation }: ScreenProps<'Home'>) {
  const { value, update } = useWorkspace();
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(false);
  const data = useResource<Overview>(
    '/institutional/overview?offset=' +
      offset +
      (value.schoolId ? '&school_id=' + encodeURIComponent(value.schoolId) : ''),
  );
  const summary = data.data?.summary;
  const allSchools = !value.schoolId;
  const schoolCount = data.data?.school_count ?? data.data?.pagination.total;
  const schools = (data.data?.schools || []).filter((school) =>
    school.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const empty = !!data.data && (schoolCount === 0 || (!schoolCount && !data.data.schools.length));
  function choose(schoolId: string) {
    update({ schoolId, classroomId: '', studentId: '' });
    setFilter(false);
    setOffset(0);
    setSearch('');
  }
  const needsSetup = !!summary && (summary.classrooms === 0 || summary.students === 0);
  const pending = summary?.pending_followups ?? 0;
  return (
    <Page>
      <ScreenTitle title="Visão geral" subtitle="Um resumo para decidir o próximo passo." />
      <Action
        secondary
        icon={SlidersHorizontal}
        title={allSchools ? 'Todas as escolas' : data.data?.school?.name || 'Escola selecionada'}
        accessibilityLabel="Filtrar resumo por escola"
        onPress={() => {
          setOffset(0);
          setSearch('');
          setFilter(true);
        }}
      />
      <LoadState resource={data} />
      {!!data.data && !empty && (
        <Copy muted size="caption">
          {allSchools
            ? schoolCount === undefined
              ? 'Escolas com gestão autorizada'
              : schoolCount + (schoolCount === 1 ? ' escola autorizada' : ' escolas autorizadas')
            : 'Resumo da escola selecionada'}
          {' · A estrutura e as matrículas ficam em Escolas.'}
        </Copy>
      )}
      {summary && !empty && (
        <>
          <Metrics
            items={[
              { value: summary.students, label: 'Alunos vinculados' },
              { value: summary.completed_tasks, label: 'Tarefas concluídas' },
              { value: summary.classrooms, label: 'Turmas' },
              { value: summary.team_members, label: 'Equipe' },
            ]}
          />
          <SectionTitle title="Próximo passo" />
          <Card>
            <Copy heading>
              {needsSetup
                ? 'Organize turmas e equipe'
                : pending > 0
                  ? pending +
                    (pending === 1 ? ' acompanhamento em aberto' : ' acompanhamentos em aberto')
                  : 'Acompanhe as descobertas'}
            </Copy>
            <Copy muted>
              {needsSetup
                ? 'Em Escolas, organize a estrutura e os vínculos para começar.'
                : 'Abra os relatórios para investigar as evidências por turma, aluno e período.'}
            </Copy>
            <Action
              icon={needsSetup ? School : ChartColumn}
              title={
                needsSetup
                  ? 'Gerenciar turmas e equipe'
                  : allSchools
                    ? 'Ver relatórios'
                    : 'Ver relatórios da escola'
              }
              onPress={() => goTo(navigation, needsSetup ? 'Schools' : 'Reports')}
            />
            {pending > 0 && (
              <Action
                secondary
                icon={Users}
                title="Revisar acompanhamentos"
                onPress={() => goTo(navigation, 'Children')}
              />
            )}
          </Card>
        </>
      )}
      {empty && (
        <Card>
          <Copy heading>Seu acesso ainda não está liberado</Copy>
          <Copy muted>
            Solicite um vínculo de gestão à instituição. Nenhum dado escolar é liberado pelo cargo
            sozinho.
          </Copy>
          <Action title="Abrir meu perfil" onPress={() => goTo(navigation, 'Profile')} />
        </Card>
      )}
      {!empty && (
        <>
          <SectionTitle title="Acessos da gestão" />
          {(!summary || needsSetup) && (
            <MenuRow
              icon={ChartColumn}
              title="Relatórios"
              detail="Evidências, filtros e acompanhamento"
              onPress={() => goTo(navigation, 'Reports')}
            />
          )}
          <MenuRow
            icon={School}
            title="Gerenciar escolas e turmas"
            detail="Equipe, organização e matrículas"
            onPress={() => goTo(navigation, 'Schools')}
          />
          {!!data.data?.note && (
            <Copy muted size="caption">
              {data.data.note}
            </Copy>
          )}
        </>
      )}
      <Sheet visible={filter} title="Filtrar resumo por escola" close={() => setFilter(false)}>
        <Action
          secondary
          title="Todas as escolas"
          selected={allSchools}
          onPress={() => choose('')}
        />
        <Field
          label="Buscar escola nesta página"
          value={search}
          onChangeText={setSearch}
          maxLength={80}
        />
        <LoadState resource={data} />
        {schools.map((school) => (
          <MenuRow
            key={school.id}
            icon={School}
            title={school.name}
            detail={school.id === value.schoolId ? 'Filtro atual' : 'Ver o resumo desta escola'}
            onPress={() => choose(school.id)}
          />
        ))}
        {!schools.length && !data.loading && <Copy>Nenhuma escola encontrada nesta página.</Copy>}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {offset > 0 && (
            <View style={{ flex: 1 }}>
              <Action secondary title="Primeiras escolas" onPress={() => setOffset(0)} />
            </View>
          )}
          {data.data?.pagination.next_offset != null && (
            <View style={{ flex: 1 }}>
              <Action
                secondary
                title="Próximas escolas"
                onPress={() => setOffset(data.data!.pagination.next_offset!)}
              />
            </View>
          )}
        </View>
      </Sheet>
    </Page>
  );
}
