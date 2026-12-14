import { plural } from '@/shared/ui/plural';
import { useState } from 'react';
import { View, FlatList } from 'react-native';
import {
  Plus,
  Share2,
  Pencil,
  Copy as CopyIcon,
  Sparkles,
  Archive,
  ArchiveRestore,
  Trash2,
  Send,
  Users,
  MoreHorizontal,
  Eye,
} from 'lucide-react-native';
import { Action, Card, Copy, Field, Notice } from '@/shared/ui';
import { Badge, Pills, Disclosure, SegmentedTabs } from '@/shared/ui/learning';
import { Metrics } from '@/shared/ui/presentation';
import { Sheet } from '@/shared/ui/Sheet';
import { FilterChip, SearchFilterRow } from '@/shared/ui/FilterChoices';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { useCommand, useResource } from '@/shared/data/hooks';
import { usePaged, useDebounced } from '@/shared/data/paged';
import { SaveState } from '@/shared/ui/ResourceState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { Illustration } from '@/features/trails/Illustration';
import type { ScreenProps } from '@/app/routes';
import type { Lesson } from './types';
import { AssignSheet } from './AssignSheet';
import { emptyLibraryMessage } from './libraryText';
import { PreviewSheet } from './PreviewSheet';
import { LevelFilter } from '@/features/assessments/LevelFilter';
import { levelLabel } from '@/features/assessments/levels';
import { IconAction } from '@/shared/ui/IconAction';

type LessonUsage = {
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
    assigned_at: string;
    version: number;
  }[];
  next_offset: number | null;
  trails: { id: string; title: string; status: string; archived: boolean }[];
  shares: number;
  delete: { allowed: boolean; reason?: string };
};

const statusLabels: Record<string, string> = {
  '': 'Todas',
  available: 'Disponíveis',
  draft: 'Rascunhos',
  archived: 'Arquivadas',
};

const studentStateLabel: Record<string, string> = {
  completed: 'Concluída',
  in_progress: 'Em andamento',
  not_started: 'Não iniciada',
};

export function LessonLibraryScreen({ route, navigation }: ScreenProps<'LessonLibrary'>) {
  const { colors } = useTheme();
  const save = useCommand();
  const [scope, setScope] = useState('mine');
  const [status, setStatus] = useState('');
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const [filters, setFilters] = useState(false);
  const query = useDebounced(search);
  const lessons = usePaged<Lesson>(
    '/lessons?scope=' +
      scope +
      '&q=' +
      encodeURIComponent(query) +
      (level ? '&level=' + level : '') +
      (scope === 'mine' && status ? '&status=' + status : ''),
  );
  const [selected, setSelected] = useState<Lesson | null>(null);
  const [sheetTab, setSheetTab] = useState<'actions' | 'usage'>('actions');
  const [usageOffset, setUsageOffset] = useState(0);
  const [restoreNotice, setRestoreNotice] = useState('');
  const [assign, setAssign] = useState<Lesson | null>(null);
  const [sharing, setSharing] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [canCopy, setCanCopy] = useState(true);
  const [redistribute, setRedistribute] = useState(false);
  const [preview, setPreview] = useState<Lesson | null>(null);

  const usage = useResource<LessonUsage>(
    selected && (sheetTab === 'usage' || confirmDelete)
      ? '/lessons/' + selected.id + '/usage?offset=' + usageOffset + '&limit=20'
      : null,
  );

  const outgoing = usePaged<{
    id: string;
    recipient_id: string;
    recipient_name?: string;
    status: string;
    can_copy: boolean;
    can_redistribute: boolean;
  }>(
    selected && (selected.permissions.edit || selected.permissions.redistribute)
      ? '/lessons/' + selected.id + '/shares'
      : null,
  );

  const activeFilterCount = (level ? 1 : 0) + (scope === 'mine' && status ? 1 : 0);

  function openLessonSheet(lesson: Lesson, initialTab: 'actions' | 'usage' = 'actions') {
    setSelected(lesson);
    setSheetTab(initialTab);
    setUsageOffset(0);
    setSharing(false);
    setConfirmArchive(false);
    setConfirmDelete(false);
  }

  function restoreLesson(lesson: Lesson, closeSheet = false) {
    setRestoreNotice('');
    const wasPublished = lesson.status === 'published';
    void save.run<Lesson>(
      '/lessons/' + lesson.id + '/restore',
      { version: lesson.version },
      async (restored) => {
        if (closeSheet) {
          setSelected(null);
          setUsageOffset(0);
        }
        if (wasPublished || restored?.status === 'draft') {
          setRestoreNotice(
            `Aula “${lesson.title}” restaurada como rascunho. Para disponibilizá-la novamente aos estudantes, abra a edição e publique novamente.`,
          );
        } else {
          setRestoreNotice(`Aula “${lesson.title}” restaurada na sua biblioteca.`);
        }
        await lessons.reload();
      },
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        // An element (not a component) keeps the search field mounted, so it never loses focus.
        ListHeaderComponent={
          <View style={{ paddingTop: 20, gap: 14, marginBottom: 4 }}>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 12,
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Copy heading headingLevel={1} size="display">
                Aulas
              </Copy>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Action
                  secondary
                  icon={Sparkles}
                  title="Com IA"
                  accessibilityLabel="Criar aula com IA"
                  onPress={() => navigation.navigate('LessonAI')}
                />
                <Action
                  icon={Plus}
                  title="Nova aula"
                  onPress={() => navigation.navigate('LessonBuilder')}
                />
              </View>
            </View>
            <SearchFilterRow
              label="Buscar aulas"
              value={search}
              onChangeText={setSearch}
              filterActive={activeFilterCount > 0}
              filterLabel={
                activeFilterCount
                  ? `Filtros de aulas: ${plural(activeFilterCount, 'ativo', 'ativos')}`
                  : 'Filtrar aulas'
              }
              onOpenFilters={() => setFilters(true)}
            />
            <SegmentedTabs
              label="Origem das aulas"
              value={scope}
              options={[
                { value: 'mine', label: 'Minhas' },
                { value: 'shared', label: 'Equipe' },
                { value: 'received', label: 'Recebidas' },
                { value: 'public', label: 'Explorar' },
              ]}
              onChange={(next) => {
                setScope(next);
                if (next !== 'mine') setStatus('');
              }}
            />
            {activeFilterCount > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {scope === 'mine' && !!status && (
                  <FilterChip
                    label={'Situação: ' + (statusLabels[status] || status)}
                    remove={() => setStatus('')}
                  />
                )}
                {!!level && (
                  <FilterChip
                    label={'Nível: ' + levelLabel(level)}
                    remove={() => setLevel('')}
                  />
                )}
              </View>
            )}
            <Copy muted size="caption">
              {plural(lessons.total, 'aula', 'aulas')}
              {scope === 'mine' && status ? ' · ' + (statusLabels[status] || status) : ''}
            </Copy>
            {!!lessons.error && !!lessons.items.length && <Notice error text={lessons.error} />}
            {!!restoreNotice && <Notice text={restoreNotice} />}
            <SaveState command={save} />
          </View>
        }
        data={lessons.items}
        keyExtractor={(l) => l.revision_id || l.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 20,
          paddingTop: 0,
          gap: 16,
          width: '100%',
          maxWidth: 1040,
          alignSelf: 'center',
        }}
        renderItem={({ item: l }) => (
          <Card>
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
              <View style={{ width: 88 }}>
                <Illustration image={l.cover || { builtin: 'sprout', alt: '' }} height={92} />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Copy heading>{l.title}</Copy>
                <Copy muted size="caption">
                  {l.author_name || l.author_id} · versão {l.version}
                  {l.origin_content_id ? ' · cópia de uma aula' : ''}
                </Copy>
                <Badge
                  text={
                    scope === 'received'
                      ? 'RECEBIDA'
                      : l.archived_at
                        ? 'ARQUIVADA'
                        : l.status === 'draft'
                          ? 'RASCUNHO'
                          : 'DISPONÍVEL'
                  }
                />
              </View>
            </View>
            {!!l.description && <Copy muted>{l.description}</Copy>}
            {scope === 'received' ? (
              <Action
                title="Aceitar aula compartilhada"
                disabled={save.busy}
                onPress={() =>
                  void save.run('/lesson-shares/' + l.share_id + '/accept', {}, lessons.reload)
                }
              />
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <View style={{ flex: 1, minWidth: 140 }}>
                  {l.archived_at && l.permissions?.edit ? (
                    <Action
                      secondary
                      icon={ArchiveRestore}
                      title="Restaurar"
                      accessibilityLabel={'Restaurar aula ' + l.title}
                      disabled={save.busy}
                      onPress={() => restoreLesson(l, false)}
                    />
                  ) : l.status === 'draft' && l.permissions?.edit ? (
                    <Action
                      icon={Pencil}
                      title="Continuar edição"
                      accessibilityLabel={'Continuar edição da aula ' + l.title}
                      onPress={() => navigation.navigate('LessonBuilder', { lessonId: l.id })}
                    />
                  ) : (
                    <Action
                      icon={Send}
                      title="Disponibilizar"
                      accessibilityLabel={'Disponibilizar aula ' + l.title + ' para turmas'}
                      disabled={l.status === 'draft' || !!l.archived_at}
                      onPress={() => setAssign(l)}
                    />
                  )}
                </View>
                {l.permissions?.edit && !l.archived_at && l.status !== 'draft' && (
                  <IconAction
                    icon={Pencil}
                    label={'Editar aula ' + l.title}
                    onPress={() => navigation.navigate('LessonBuilder', { lessonId: l.id })}
                  />
                )}
                <IconAction
                  icon={MoreHorizontal}
                  label={'Mais ações para ' + l.title}
                  onPress={() => openLessonSheet(l, 'actions')}
                />
              </View>
            )}
          </Card>
        )}
        ListEmptyComponent={
          lessons.loading ? (
            <Skeleton />
          ) : (
            <Notice
              text={emptyLibraryMessage(scope, status, lessons.error)}
              error={!!lessons.error}
            />
          )
        }
        ListFooterComponent={
          <View style={{ gap: 12 }}>
            {lessons.loading && !!lessons.items.length && <Skeleton />}
            {lessons.next !== null && (
              <Action
                secondary
                title="Carregar mais aulas"
                disabled={lessons.loading}
                onPress={() => void lessons.more()}
              />
            )}
            {!!lessons.error && (
              <Action secondary title="Tentar novamente" onPress={() => void lessons.reload()} />
            )}
          </View>
        }
      />
      <Sheet
        visible={!!selected}
        title={selected?.title || 'Aula'}
        close={() => {
          setSelected(null);
          setUsageOffset(0);
          setConfirmArchive(false);
          setConfirmDelete(false);
        }}
      >
        {selected && (
          <>
            <Copy muted size="caption">
              Versão {selected.version} · autor {selected.author_name || selected.author_id}
            </Copy>
            <SegmentedTabs
              label="Detalhes da aula"
              value={sheetTab}
              onChange={(v) => setSheetTab(v as 'actions' | 'usage')}
              options={[
                { value: 'actions', label: 'Ações' },
                { value: 'usage', label: 'Onde está em uso' },
              ]}
            />
            {sheetTab === 'usage' ? (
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
                          text={`${plural(usage.data.recipients.pending_assessment, 'estudante aguarda', 'estudantes aguardam')} avaliação inicial para liberar a aula.`}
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
                              {s.name} · {studentStateLabel[s.state] || s.state}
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
                      {!!usage.data.trails.length && (
                        <Card>
                          <Copy heading>Trilhas que usam esta aula</Copy>
                          {usage.data.trails.map((t) => (
                            <Copy key={t.id}>
                              {t.title} {t.archived ? '(arquivada)' : ''}
                            </Copy>
                          ))}
                        </Card>
                      )}
                      {!totalRecipients && !usage.data.trails.length && (
                        <Copy muted>
                          Esta aula ainda não foi disponibilizada para turmas ou estudantes.
                        </Copy>
                      )}
                      <Copy muted size="caption">
                        Compartilhamentos com professores: {usage.data.shares}.
                      </Copy>
                    </>
                  );
                })()}
              </>
            ) : (
              <>
                <Action
                  secondary
                  icon={Eye}
                  title="Visualizar telas desta versão"
                  onPress={() => {
                    setPreview(selected);
                    setSelected(null);
                  }}
                />
                <Action
                  secondary
                  icon={Users}
                  title="Onde está sendo usada"
                  onPress={() => setSheetTab('usage')}
                />
                {selected.status !== 'draft' && !selected.archived_at && (
                  <Action
                    icon={Send}
                    title="Disponibilizar aos estudantes e turmas"
                    onPress={() => {
                      setAssign(selected);
                      setSelected(null);
                    }}
                  />
                )}
                {selected.permissions?.edit && !selected.archived_at && (
                  <Action
                    secondary
                    icon={Pencil}
                    title="Editar em nova versão"
                    onPress={() => {
                      const id = selected.id;
                      setSelected(null);
                      navigation.navigate('LessonBuilder', { lessonId: id });
                    }}
                  />
                )}
                {selected.permissions?.copy && (
                  <Action
                    secondary
                    icon={CopyIcon}
                    title="Duplicar para personalizar"
                    disabled={save.busy}
                    onPress={() =>
                      void save.run<Lesson>(
                        '/lessons/' + selected.id + '/copy',
                        { version: selected.version },
                        (l) => {
                          setSelected(null);
                          navigation.navigate('LessonBuilder', { lessonId: l.id });
                        },
                      )
                    }
                  />
                )}
                {selected.permissions?.redistribute &&
                  selected.status !== 'draft' &&
                  !selected.archived_at && (
                    <Action
                      secondary
                      icon={Share2}
                      title="Compartilhar com outro professor"
                      onPress={() => setSharing(!sharing)}
                    />
                  )}
                {sharing && (
                  <Card>
                    <Copy muted size="caption">
                      Compartilhar conteúdo com outro professor nunca libera acesso aos seus
                      estudantes ou relatórios.
                    </Copy>
                    <Field
                      label="Identificador da conta do professor"
                      value={recipient}
                      onChangeText={setRecipient}
                      maxLength={128}
                      autoCapitalize="none"
                    />
                    <Copy muted size="caption">
                      O professor encontra o identificador em Perfil → Meu identificador e aceita na
                      aba Recebidas.
                    </Copy>
                    <Action
                      secondary
                      selected={canCopy}
                      title={'Permitir cópia: ' + (canCopy ? 'sim' : 'não')}
                      onPress={() => setCanCopy(!canCopy)}
                    />
                    <Action
                      secondary
                      selected={redistribute}
                      title={'Permitir redistribuição: ' + (redistribute ? 'sim' : 'não')}
                      onPress={() => setRedistribute(!redistribute)}
                    />
                    <Action
                      title="Enviar aula ao professor"
                      disabled={!recipient.trim() || save.busy}
                      onPress={() =>
                        void save.run(
                          '/lessons/' + selected.id + '/shares',
                          {
                            revision_id: selected.revision_id,
                            recipient_id: recipient,
                            can_copy: canCopy,
                            can_redistribute: redistribute,
                          },
                          () => {
                            setSharing(false);
                            setRecipient('');
                          },
                        )
                      }
                    />
                  </Card>
                )}
                {scope === 'mine' && selected.permissions?.edit && (
                  <>
                    {selected.archived_at ? (
                      <>
                        {selected.status === 'published' && (
                          <Notice text="Ao restaurar uma aula que estava publicada, ela volta como rascunho e precisará ser publicada novamente antes de novas atribuições." />
                        )}
                        <Action
                          secondary
                          icon={ArchiveRestore}
                          title="Restaurar aula"
                          disabled={save.busy}
                          onPress={() => restoreLesson(selected, true)}
                        />
                      </>
                    ) : confirmArchive ? (
                      <>
                        <Notice text="A aula sai da lista ativa e não poderá receber novas atribuições. Tentativas, relatórios e atribuições anteriores continuam salvos." />
                        <Action
                          secondary
                          destructive
                          icon={Archive}
                          title="Confirmar arquivamento"
                          disabled={save.busy}
                          onPress={() =>
                            void save.run(
                              '/lessons/' + selected.id + '/archive',
                              { version: selected.version },
                              async () => {
                                setConfirmArchive(false);
                                setSelected(null);
                                await lessons.reload();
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
                        title="Arquivar aula"
                        onPress={() => {
                          setConfirmDelete(false);
                          setConfirmArchive(true);
                        }}
                      />
                    )}
                    {selected.status === 'draft' && !selected.archived_at && (
                      confirmDelete ? (
                        <>
                          {usage.loading || (!usage.data && !usage.error) ? (
                            <Copy muted>Conferindo vínculos e utilização desta aula…</Copy>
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
                                'Esta aula já possui vínculos ou histórico e não pode ser excluída. Use Arquivar para preservá-la.'
                              }
                            />
                          ) : (
                            <>
                              <Notice
                                error
                                text="Excluir remove permanentemente este rascunho sem uso. Aulas já disponibilizadas ou com histórico só podem ser arquivadas."
                              />
                              <Action
                                destructive
                                icon={Trash2}
                                title="Confirmar exclusão do rascunho"
                                disabled={save.busy || usage.loading || !!usage.refreshing}
                                onPress={() =>
                                  void save.run(
                                    '/lessons/' + selected.id + '/delete',
                                    { version: selected.version },
                                    async () => {
                                      setConfirmDelete(false);
                                      setSelected(null);
                                      setUsageOffset(0);
                                      await lessons.reload();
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
                {!!outgoing.total && (
                  <Disclosure title="Compartilhamentos enviados">
                    {outgoing.items.map((s) => (
                      <View key={s.id} style={{ gap: 8 }}>
                        <Copy>
                          {s.recipient_name || s.recipient_id} ·{' '}
                          {s.status === 'accepted'
                            ? 'Aceito'
                            : s.status === 'revoked'
                              ? 'Revogado'
                              : 'Aguardando aceite'}
                        </Copy>
                        {s.status !== 'revoked' && (
                          <Action
                            secondary
                            destructive
                            title="Revogar compartilhamento de conteúdo"
                            disabled={save.busy}
                            onPress={() =>
                              void save.run(
                                '/lesson-shares/' + s.id + '/revoke',
                                {},
                                outgoing.reload,
                              )
                            }
                          />
                        )}
                      </View>
                    ))}
                    {outgoing.next !== null && (
                      <Action
                        secondary
                        title="Ver mais compartilhamentos"
                        disabled={outgoing.loading}
                        onPress={() => void outgoing.more()}
                      />
                    )}
                    <Copy muted size="caption">
                      A revogação impede novos usos dessa versão recebida. Atribuições anteriores e
                      cópias já autorizadas preservam seus registros e limites originais.
                    </Copy>
                  </Disclosure>
                )}
              </>
            )}
          </>
        )}
      </Sheet>
      <Sheet
        visible={filters}
        title="Filtrar aulas"
        close={() => setFilters(false)}
        footer={<Action title="Ver aulas" onPress={() => setFilters(false)} />}
      >
        {scope === 'mine' && (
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
          Os filtros ajudam a localizar conteúdos. A escolha pedagógica cabe sempre ao adulto.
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
      {assign && (
        <AssignSheet
          key={assign.revision_id}
          lesson={assign}
          close={() => setAssign(null)}
          studentId={route.params?.studentId}
        />
      )}
      {!!preview && (
        <PreviewSheet key={preview.revision_id} lesson={preview} close={() => setPreview(null)} />
      )}
    </View>
  );
}
