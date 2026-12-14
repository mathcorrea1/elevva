import { plural } from '@/shared/ui/plural';
import { goTo } from '@/app/go';
import { useState, useRef } from 'react';
import { View, Pressable } from 'react-native';
import {
  Plus,
  Route,
  Users,
  Pencil,
  BookOpen,
  MoreHorizontal,
  Send,
  Archive,
  ArchiveRestore,
  Trash2,
} from 'lucide-react-native';
import { Page, Card, Copy, Action, Notice, Field } from '@/shared/ui';
import { usePaged, useDebounced } from '@/shared/data/paged';
import { Eyebrow, Badge, MenuRow, Pills, SegmentedTabs } from '@/shared/ui/learning';
import { Metrics, ScreenTitle } from '@/shared/ui/presentation';
import { Sheet } from '@/shared/ui/Sheet';
import { FilterChip, SearchFilterRow } from '@/shared/ui/FilterChoices';
import { useResource, useCommand } from '@/shared/data/hooks';
import { LoadState, SaveState } from '@/shared/ui/ResourceState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { useWorkspace } from '@/app/Workspace';
import type { ScreenProps } from '@/app/routes';
import type { Student } from '@/shared/contracts';
import { Illustration } from './Illustration';
import type { TrailSummary, Enrollment } from './types';
import { AssignSheet } from '@/features/lessons/AssignSheet';
import { repository } from '@/shared/http/repository';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { IconAction } from '@/shared/ui/IconAction';
import { LevelFilter } from '@/features/assessments/LevelFilter';
import { levelLabel } from '@/features/assessments/levels';

type TrailUsage = {
  recipients: {
    total: number;
    completed: number;
    in_progress: number;
    not_started: number;
    pending_assessment: number;
  };
  classrooms: {
    id: string;
    name: string;
    school_name: string;
    students: number;
    completed: number;
  }[];
  students: {
    id: string;
    name: string;
    state: 'completed' | 'in_progress' | 'not_started';
    pending_assessment: boolean;
    completed_lessons?: number;
    total_lessons?: number;
  }[];
  next_offset: number | null;
  delete: { allowed: boolean; reason?: string };
};

const statusLabels: Record<string, string> = {
  '': 'Todas',
  available: 'Disponíveis',
  draft: 'Rascunhos',
  archived: 'Arquivadas',
};

export function CatalogScreen({
  navigation,
  student: provided,
}: {
  navigation: Pick<ScreenProps<'Trails'>['navigation'], 'navigate'>;
  student?: Student;
}) {
  const { profession, value, update } = useWorkspace();
  const { colors } = useTheme();
  const teacherMode = profession === 'teacher' && !provided;
  const [pendingTrail, setPendingTrail] = useState<TrailSummary | null>(null);
  const [tools, setTools] = useState<TrailSummary | null>(null);
  const [toolsTab, setToolsTab] = useState<'actions' | 'usage'>('actions');
  const [usageOffset, setUsageOffset] = useState(0);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [focusedTrail, setFocusedTrail] = useState('');
  const [openError, setOpenError] = useState('');
  const opening = useRef(false);
  const me = useResource<{ id: string }>('/me');
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const [status, setStatus] = useState('');
  const [filters, setFilters] = useState(false);
  const query = useDebounced(search);
  const catalog = usePaged<TrailSummary>(
    '/trails-page?q=' +
      encodeURIComponent(query) +
      (level ? '&level=' + level : '') +
      (teacherMode && status ? '&status=' + status : ''),
  );
  const usage = useResource<TrailUsage>(
    tools && (toolsTab === 'usage' || confirmDelete)
      ? '/trails/' + tools.id + '/usage?offset=' + usageOffset + '&limit=20'
      : null,
  );
  const save = useCommand();
  const [picker, setPicker] = useState(false);
  const [newVersion, setNewVersion] = useState<TrailSummary | null>(null);
  const [groupTrail, setGroupTrail] = useState<TrailSummary | null>(null);
  const [studentSearch, setStudentSearch] = useState('');
  const studentQuery = useDebounced(studentSearch);
  const students = usePaged<Student>(
    picker ? '/students-page?q=' + encodeURIComponent(studentQuery) : null,
  );
  const selectedResource = useResource<Student>(
    !teacherMode && !provided && value.studentId ? '/students/' + value.studentId : null,
  );
  const selected = teacherMode ? null : provided || selectedResource.data;
  const enrollments = useResource<Enrollment[]>(
    selected ? '/students/' + selected.id + '/trails' : null,
  );

  function openTools(trail: TrailSummary, tab: 'actions' | 'usage' = 'actions') {
    setTools(trail);
    setToolsTab(tab);
    setUsageOffset(0);
    setConfirmArchive(false);
    setConfirmDelete(false);
  }

  async function open(trail: TrailSummary, forceNew = false, target = selected) {
    if (teacherMode) {
      openTools(trail, 'actions');
      return;
    }
    if (!target) {
      setPendingTrail(trail);
      setPicker(true);
      return;
    }
    if (opening.current || save.busy) return;
    opening.current = true;
    setOpenError('');
    try {
      const saved =
        target.id === selected?.id && enrollments.data
          ? enrollments.data
          : await repository.get<Enrollment[]>('/students/' + target.id + '/trails');
      const existing = saved
        .filter((e) => e.trail_id === trail.id)
        .sort((a, b) => b.version - a.version)[0];
      if (existing && !forceNew) {
        navigation.navigate('TrailMap', { student: target, enrollmentId: existing.id });
        return;
      }
      await save.run<{ id: string }>(
        '/students/' + target.id + '/trails',
        { trail_id: trail.id, version: trail.version },
        (r) => navigation.navigate('TrailMap', { student: target, enrollmentId: r.id }),
      );
    } catch (error) {
      setOpenError((error as Error).message);
    } finally {
      opening.current = false;
    }
  }

  const activeFilterCount = (level ? 1 : 0) + (teacherMode && status ? 1 : 0);
  const visibleTrails = catalog.items?.filter((t) =>
    teacherMode && status === 'archived' ? !!t.archived_at : !t.archived_at,
  );

  return (
    <Page>
      {teacherMode ? (
        <ScreenTitle
          title="Trilhas"
          subtitle="Organize sequências de aulas e disponibilize para suas turmas. O acompanhamento individual fica em Relatórios."
          action={
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Action
                secondary
                icon={BookOpen}
                title="Aulas"
                accessibilityLabel="Abrir biblioteca de aulas"
                onPress={() => goTo(navigation, 'LessonLibrary')}
              />
              <Action
                icon={Plus}
                title="Criar trilha"
                onPress={() => navigation.navigate('TrailAuthor')}
              />
            </View>
          }
        />
      ) : (
        <>
          <Eyebrow>UM MUNDO DE DESCOBERTAS</Eyebrow>
          <Copy heading headingLevel={1} size="display">
            Qual caminho{'\n'}vamos explorar?
          </Copy>
          <Copy muted>
            Cada trilha tem seu cenário e suas aulas. Escolha uma para conhecer o mapa.
          </Copy>
          {!provided && (
            <Action
              secondary
              icon={Users}
              title={selected ? 'Acompanhando ' + selected.name : 'Escolher estudante'}
              onPress={() => setPicker(true)}
            />
          )}
        </>
      )}
      <SearchFilterRow
        label="Buscar trilhas"
        value={search}
        onChangeText={setSearch}
        filterActive={activeFilterCount > 0}
        filterLabel={
          activeFilterCount
            ? `Filtros de trilhas: ${plural(activeFilterCount, 'ativo', 'ativos')}`
            : 'Filtrar trilhas'
        }
        onOpenFilters={() => setFilters(true)}
      />
      {activeFilterCount > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {teacherMode && !!status && (
            <FilterChip
              label={'Situação: ' + (statusLabels[status] || status)}
              remove={() => setStatus('')}
            />
          )}
          {!!level && (
            <FilterChip label={'Nível: ' + levelLabel(level)} remove={() => setLevel('')} />
          )}
        </View>
      )}
      <Sheet
        visible={filters}
        title="Filtrar trilhas"
        close={() => setFilters(false)}
        footer={<Action title="Ver trilhas" onPress={() => setFilters(false)} />}
      >
        {teacherMode && (
          <>
            <Copy heading>Situação</Copy>
            <Pills
              value={status}
              options={[
                { value: '', label: 'Todas' },
                { value: 'available', label: 'Disponíveis' },
                { value: 'draft', label: 'Rascunhos' },
                { value: 'archived', label: 'Arquivadas' },
              ]}
              onChange={setStatus}
            />
          </>
        )}
        <Copy heading>Nível pedagógico</Copy>
        <LevelFilter value={level} onChange={setLevel} />
        <Copy muted size="caption">
          Escolha uma trilha com orientação do adulto, respeitando os apoios e o ritmo do estudante.
        </Copy>
        {activeFilterCount > 0 && (
          <Action
            secondary
            title="Limpar filtros"
            onPress={() => {
              setStatus('');
              setLevel('');
            }}
          />
        )}
      </Sheet>
      {catalog.loading && <Copy>Buscando trilhas…</Copy>}
      {!!catalog.error && <Notice error text={catalog.error} />}
      {!teacherMode && <LoadState resource={enrollments} />}
      {visibleTrails?.map((trail) => {
        const enrolled = enrollments.data
          ?.filter((e) => e.trail_id === trail.id)
          .sort((a, b) => b.version - a.version)[0];
        const available = ['published', 'synthetic'].includes(trail.status) && !trail.archived_at;
        const isAuthor = trail.author_id === me.data?.id;
        return (
          <Card key={trail.id}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Badge
                text={
                  trail.archived_at
                    ? 'ARQUIVADA'
                    : trail.status === 'draft'
                      ? 'RASCUNHO'
                      : 'DISPONÍVEL'
                }
              />
              {teacherMode && (
                <Copy muted size="caption">
                  versão {trail.version}
                </Copy>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                (teacherMode ? 'Abrir opções da trilha ' : 'Explorar trilha ') + trail.title
              }
              accessibilityState={{ disabled: (!teacherMode && !available) || save.busy }}
              disabled={(!teacherMode && !available) || save.busy}
              onPress={() => void open(trail)}
              onFocus={() => setFocusedTrail(trail.id)}
              onBlur={() => setFocusedTrail('')}
              style={{
                gap: 12,
                borderRadius: 18,
                borderWidth: 2,
                borderColor: focusedTrail === trail.id ? colors.focus : 'transparent',
              }}
            >
              <View style={{ borderRadius: 18, overflow: 'hidden' }}>
                <Illustration
                  image={trail.cover || { builtin: trail.scenario, alt: '' }}
                  height={180}
                  cover
                />
              </View>
              <Copy heading>{trail.title}</Copy>
              <Copy muted>{trail.description}</Copy>
              <Copy>
                {plural(trail.lesson_count, 'aula', 'aulas')}
                {enrolled
                  ? ' · ' +
                    enrolled.completed_lessons +
                    ' de ' +
                    enrolled.total_lessons +
                    ' concluídas'
                  : ''}
              </Copy>
            </Pressable>
            {teacherMode ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <View style={{ flex: 1, minWidth: 140 }}>
                  {trail.archived_at && isAuthor ? (
                    <Action
                      secondary
                      icon={ArchiveRestore}
                      title="Restaurar trilha"
                      disabled={save.busy}
                      onPress={() =>
                        void save.run(
                          '/trails/' + trail.id + '/restore',
                          { version: trail.version },
                          catalog.reload,
                        )
                      }
                    />
                  ) : trail.status === 'draft' && isAuthor ? (
                    <Action
                      icon={Pencil}
                      title="Continuar edição"
                      onPress={() => navigation.navigate('TrailAuthor', { trailId: trail.id })}
                    />
                  ) : (
                    <Action
                      icon={Send}
                      title="Disponibilizar"
                      accessibilityLabel={'Disponibilizar trilha ' + trail.title + ' para turmas'}
                      disabled={!available || save.busy}
                      onPress={() => setGroupTrail(trail)}
                    />
                  )}
                </View>
                {isAuthor && !trail.archived_at && trail.status !== 'draft' && (
                  <IconAction
                    icon={Pencil}
                    label={'Editar trilha ' + trail.title}
                    onPress={() => navigation.navigate('TrailAuthor', { trailId: trail.id })}
                  />
                )}
                <IconAction
                  icon={MoreHorizontal}
                  label={'Mais opções da trilha ' + trail.title}
                  onPress={() => openTools(trail, 'actions')}
                />
              </View>
            ) : (
              <>
                <Action
                  icon={Route}
                  title={
                    enrolled ? 'Continuar trilha' : selected ? 'Começar trilha' : 'Explorar trilha'
                  }
                  disabled={save.busy || !available}
                  onPress={() => void open(trail)}
                />
                {enrolled && enrolled.version < trail.version && (
                  <Action
                    secondary
                    title={'Conhecer versão ' + trail.version}
                    onPress={() => setNewVersion(trail)}
                  />
                )}
              </>
            )}
          </Card>
        );
      })}
      {!!openError && <Notice error text={openError} />}
      <Sheet
        visible={!!tools}
        title={tools?.title || 'Opções da trilha'}
        close={() => {
          setTools(null);
          setUsageOffset(0);
          setConfirmArchive(false);
          setConfirmDelete(false);
        }}
      >
        {tools && (
          <>
            <SegmentedTabs
              label="Detalhes da trilha"
              value={toolsTab}
              onChange={(v) => setToolsTab(v as 'actions' | 'usage')}
              options={[
                { value: 'actions', label: 'Ações' },
                { value: 'usage', label: 'Onde está em uso' },
              ]}
            />
            {toolsTab === 'usage' ? (
              <>
                {usage.loading && <Skeleton />}
                {!!usage.error && (
                  <>
                    <Notice
                      error
                      text="A consulta detalhada de uso não respondeu agora. Tente novamente em instantes."
                    />
                    <Action
                      secondary
                      title="Tentar novamente"
                      disabled={usage.loading}
                      onPress={() => void usage.reload()}
                    />
                  </>
                )}
                {usage.data && (() => {
                  const studentPage = usage.data.students;
                  const totalRecipients = usage.data.recipients.total;
                  const pageStart = studentPage.length ? usageOffset + 1 : 0;
                  const pageEnd = usageOffset + studentPage.length;
                  const hasMore = usage.data.next_offset !== null;
                  const isPartial =
                    usageOffset > 0 || hasMore || studentPage.length < totalRecipients;
                  return (
                    <>
                      <Metrics
                        items={[
                          { value: totalRecipients, label: 'Destinatários' },
                          { value: usage.data.recipients.completed, label: 'Concluídas' },
                          { value: usage.data.recipients.in_progress, label: 'Em andamento' },
                          { value: usage.data.recipients.not_started, label: 'Não iniciadas' },
                        ]}
                      />
                      {usage.data.recipients.pending_assessment > 0 && (
                        <Notice
                          text={`${plural(usage.data.recipients.pending_assessment, 'estudante aguarda', 'estudantes aguardam')} avaliação inicial para liberar a trilha.`}
                        />
                      )}
                      {!!usage.data.classrooms.length && (
                        <Card>
                          <Copy heading>Turmas</Copy>
                          {usage.data.classrooms.map((c) => (
                            <Copy key={c.id}>
                              {c.name} ({c.school_name}) · {c.completed}/{c.students} concluídas
                            </Copy>
                          ))}
                        </Card>
                      )}
                      {!!studentPage.length && (
                        <Card>
                          <Copy heading>Estudantes vinculados</Copy>
                          <Copy muted size="caption">
                            Exibindo {pageStart}–{pageEnd} de {totalRecipients} estudantes
                            vinculados.
                          </Copy>
                          {isPartial && (
                            <Notice
                              text={`Lista parcial: exibindo ${pageStart} a ${pageEnd} de ${totalRecipients} destinatários (até 20 por página). Os totais acima consideram todos os destinatários vinculados.`}
                            />
                          )}
                          {studentPage.map((s) => (
                            <Copy key={s.id}>
                              {s.name}
                              {s.total_lessons
                                ? ` · ${s.completed_lessons || 0}/${s.total_lessons} aulas`
                                : ''}
                              {s.pending_assessment ? ' · avaliação inicial pendente' : ''}
                            </Copy>
                          ))}
                          {(usageOffset > 0 || hasMore) && (
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                              {usageOffset > 0 && (
                                <Action
                                  secondary
                                  title="Anteriores"
                                  disabled={usage.loading || usage.refreshing}
                                  onPress={() => setUsageOffset(Math.max(0, usageOffset - 20))}
                                />
                              )}
                              {hasMore && (
                                <Action
                                  secondary
                                  title="Próximos"
                                  disabled={usage.loading || usage.refreshing}
                                  onPress={() => setUsageOffset(usage.data!.next_offset!)}
                                />
                              )}
                            </View>
                          )}
                        </Card>
                      )}
                      {!totalRecipients && (
                        <Copy muted>
                          Esta trilha ainda não foi disponibilizada para turmas ou estudantes.
                        </Copy>
                      )}
                    </>
                  );
                })()}
              </>
            ) : (
              <>
                <Action
                  secondary
                  icon={Users}
                  title="Onde está sendo usada"
                  onPress={() => setToolsTab('usage')}
                />
                {['published', 'synthetic'].includes(tools.status) && !tools.archived_at && (
                  <Action
                    icon={Send}
                    title="Disponibilizar para turmas e estudantes"
                    onPress={() => {
                      setGroupTrail(tools);
                      setTools(null);
                    }}
                  />
                )}
                {tools.author_id === me.data?.id && !tools.archived_at && (
                  <Action
                    secondary
                    icon={Pencil}
                    title="Editar trilha"
                    onPress={() => {
                      const trail = tools;
                      setTools(null);
                      navigation.navigate('TrailAuthor', { trailId: trail.id });
                    }}
                  />
                )}
                {tools.status === 'draft' && (
                  <Copy muted size="caption">
                    Rascunhos ainda não podem ser disponibilizados. Edite a trilha e torne-a
                    disponível antes.
                  </Copy>
                )}
                {tools.author_id === me.data?.id && (
                  <>
                    {tools.archived_at ? (
                      <Action
                        secondary
                        icon={ArchiveRestore}
                        title="Restaurar trilha"
                        disabled={save.busy}
                        onPress={() =>
                          void save.run(
                            '/trails/' + tools.id + '/restore',
                            { version: tools.version },
                            async () => {
                              setTools(null);
                              await catalog.reload();
                            },
                          )
                        }
                      />
                    ) : confirmArchive ? (
                      <>
                        <Notice text="Arquivar retira a trilha de novas atribuições, preservando percursos, respostas e relatórios já registrados." />
                        <Action
                          secondary
                          destructive
                          icon={Archive}
                          title="Confirmar arquivamento"
                          disabled={save.busy}
                          onPress={() =>
                            void save.run(
                              '/trails/' + tools.id + '/archive',
                              { version: tools.version },
                              async () => {
                                setConfirmArchive(false);
                                setTools(null);
                                await catalog.reload();
                              },
                            )
                          }
                        />
                        <Action quiet title="Cancelar" onPress={() => setConfirmArchive(false)} />
                      </>
                    ) : (
                      <Action
                        secondary
                        icon={Archive}
                        title="Arquivar trilha"
                        onPress={() => {
                          setConfirmDelete(false);
                          setConfirmArchive(true);
                        }}
                      />
                    )}
                    {tools.status === 'draft' && !tools.archived_at && (
                      confirmDelete ? (
                        <>
                          {usage.loading || (!usage.data && !usage.error) ? (
                            <Copy muted>Conferindo vínculos e utilização desta trilha…</Copy>
                          ) : usage.error ? (
                            <>
                              <Notice
                                error
                                text="Não foi possível confirmar se este rascunho pode ser excluído. Tente novamente antes de excluir."
                              />
                              <Action
                                secondary
                                title="Tentar novamente"
                                disabled={usage.loading}
                                onPress={() => void usage.reload()}
                              />
                            </>
                          ) : !usage.data?.delete.allowed ? (
                            <Notice
                              error
                              text={
                                usage.data?.delete.reason ||
                                'Esta trilha possui vínculos ou histórico e não pode ser excluída. Use Arquivar.'
                              }
                            />
                          ) : (
                            <>
                              <Notice
                                error
                                text="Excluir remove permanentemente este rascunho sem uso. Trilhas já utilizadas só podem ser arquivadas."
                              />
                              <Action
                                destructive
                                icon={Trash2}
                                title="Confirmar exclusão do rascunho"
                                disabled={save.busy || usage.loading || !!usage.refreshing}
                                onPress={() =>
                                  void save.run(
                                    '/trails/' + tools.id + '/delete',
                                    { version: tools.version },
                                    async () => {
                                      setConfirmDelete(false);
                                      setTools(null);
                                      setUsageOffset(0);
                                      await catalog.reload();
                                    },
                                  )
                                }
                              />
                            </>
                          )}
                          <Action quiet title="Cancelar" onPress={() => setConfirmDelete(false)} />
                        </>
                      ) : (
                        <Action
                          secondary
                          destructive
                          icon={Trash2}
                          title="Excluir rascunho"
                          onPress={() => {
                            setConfirmArchive(false);
                            setConfirmDelete(true);
                          }}
                        />
                      )
                    )}
                  </>
                )}
                <SaveState command={save} />
              </>
            )}
          </>
        )}
      </Sheet>
      {!teacherMode &&
        enrollments.data
          ?.filter((e) => !catalog.items.some((t) => t.id === e.trail_id && !t.archived_at))
          .map((e) => (
            <Card key={e.id}>
              <Illustration image={e.cover} height={140} cover />
              <Copy heading>{e.title}</Copy>
              <Copy muted>Versão {e.version} já atribuída. Seu histórico permanece disponível.</Copy>
              <Action
                title="Abrir meu percurso salvo"
                onPress={() => {
                  if (selected)
                    navigation.navigate('TrailMap', { student: selected, enrollmentId: e.id });
                }}
              />
            </Card>
          ))}
      {catalog.next !== null && (
        <Action
          secondary
          title="Carregar mais trilhas"
          disabled={catalog.loading}
          onPress={() => void catalog.more()}
        />
      )}
      {!catalog.loading && visibleTrails.length === 0 && (
        <Notice
          text={
            teacherMode && status === 'archived'
              ? 'Nenhuma trilha arquivada.'
              : teacherMode && status === 'draft'
                ? 'Nenhum rascunho de trilha. Use Criar trilha para começar.'
                : 'Nenhuma trilha encontrada neste filtro. Um professor pode criar uma nova trilha acima.'
          }
        />
      )}
      {selected && (
        <>
          <MenuRow
            icon={BookOpen}
            title="Aulas disponibilizadas"
            detail="Continuar aulas e atividades criadas pelo professor"
            onPress={() => navigation.navigate('AssignedLessons', { student: selected })}
          />
          <MenuRow
            icon={Route}
            title="Atividades atribuídas anteriormente"
            detail="Conserva os registros anteriores à organização em trilhas"
            onPress={() => navigation.navigate('LegacyTrail', { student: selected })}
          />
        </>
      )}
      <SaveState command={save} />
      {groupTrail && (
        <AssignSheet
          key={groupTrail.id}
          trail
          lesson={groupTrail}
          close={() => {
            setGroupTrail(null);
            if (!teacherMode) void enrollments.reload();
          }}
        />
      )}
      <Sheet visible={!!newVersion} title="Iniciar nova versão?" close={() => setNewVersion(null)}>
        <Copy>
          O percurso anterior e as respostas serão preservados. A nova versão começa sem conclusões
          anteriores.
        </Copy>
        <Action secondary title="Cancelar" onPress={() => setNewVersion(null)} />
        <Action
          title="Criar novo percurso desta versão"
          disabled={save.busy}
          onPress={() => {
            if (newVersion) {
              const trail = newVersion;
              setNewVersion(null);
              void open(trail, true);
            }
          }}
        />
      </Sheet>
      <Sheet
        visible={picker}
        title="Quem vai explorar?"
        close={() => {
          setPicker(false);
          setPendingTrail(null);
        }}
      >
        <Field
          label="Buscar estudante para acompanhar"
          value={studentSearch}
          onChangeText={setStudentSearch}
          maxLength={120}
        />
        {students.loading && <Copy>Buscando estudantes…</Copy>}
        {!!students.error && <Notice error text={students.error} />}
        {students.items.map((s) => (
          <Action
            key={s.id}
            secondary
            selected={s.id === selected?.id}
            title={s.name}
            onPress={() => {
              update({ studentId: s.id });
              setPicker(false);
              if (pendingTrail) {
                const trail = pendingTrail;
                setPendingTrail(null);
                void open(trail, false, s);
              } else if (provided) navigation.navigate('Trail', { student: s });
            }}
          />
        ))}
        {students.next !== null && (
          <Action
            secondary
            title="Carregar mais estudantes"
            disabled={students.loading}
            onPress={() => void students.more()}
          />
        )}
        {!students.loading && students.items.length === 0 && (
          <Copy>Cadastre um estudante ou aceite um convite para acompanhar uma jornada.</Copy>
        )}
      </Sheet>
    </Page>
  );
}
export function TrailsCatalog(p: ScreenProps<'Trails'>) {
  return <CatalogScreen navigation={p.navigation} />;
}
export function StudentCatalog(p: ScreenProps<'Trail'>) {
  return <CatalogScreen navigation={p.navigation} student={p.route.params.student} />;
}
