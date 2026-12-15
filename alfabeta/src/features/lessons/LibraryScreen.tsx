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
  ArrowLeft,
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

type ActionView = 'menu' | 'share' | 'archive' | 'delete';
type UsageSection = 'students' | 'classrooms' | 'links';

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

function StatusPill({ state }: { state: 'completed' | 'in_progress' | 'not_started' }) {
  const { colors, preferences } = useTheme();
  const label = studentStateLabel[state] || state;
  const borderColor =
    state === 'completed'
      ? colors.success
      : state === 'in_progress'
        ? colors.primary
        : colors.border;
  const backgroundColor =
    state === 'completed' || state === 'in_progress' ? colors.primarySoft : colors.mutedSurface;
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        borderWidth: preferences.contrast ? 2 : 1,
        borderColor,
        backgroundColor,
      }}
    >
      <Copy size="caption">{label}</Copy>
    </View>
  );
}

export function LessonLibraryScreen({ route, navigation }: ScreenProps<'LessonLibrary'>) {
  const { colors, preferences } = useTheme();
  const save = useCommand();
  const [scope, setScope] = useState('mine');
  const [status, setStatus] = useState('');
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

  // Separate sheets/views: Actions panel vs dedicated Usage & Recipients panel.
  const [selected, setSelected] = useState<Lesson | null>(null);
  const [actionView, setActionView] = useState<ActionView>('menu');
  const [usageLesson, setUsageLesson] = useState<Lesson | null>(null);
  const [usageSection, setUsageSection] = useState<UsageSection>('students');
  const [usageOffset, setUsageOffset] = useState(0);

  const [restoreNotice, setRestoreNotice] = useState('');
  const [assign, setAssign] = useState<Lesson | null>(null);
  const [recipient, setRecipient] = useState('');
  const [canCopy, setCanCopy] = useState(true);
  const [redistribute, setRedistribute] = useState(false);
  const [preview, setPreview] = useState<Lesson | null>(null);

  const usageTarget = usageLesson || (selected && actionView === 'delete' ? selected : null);
  const usage = useResource<LessonUsage>(
    usageTarget
      ? '/lessons/' + usageTarget.id + '/usage?offset=' + usageOffset + '&limit=20'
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

  function openLessonActions(lesson: Lesson) {
    setUsageLesson(null);
    setSelected(lesson);
    setActionView('menu');
    setUsageOffset(0);
    setRecipient('');
  }

  function closeLessonActions() {
    setSelected(null);
    setActionView('menu');
    setUsageOffset(0);
  }

  function openLessonUsage(lesson: Lesson) {
    setSelected(null);
    setActionView('menu');
    setUsageLesson(lesson);
    setUsageSection('students');
    setUsageOffset(0);
  }

  function closeLessonUsage() {
    setUsageLesson(null);
    setUsageSection('students');
    setUsageOffset(0);
  }

  function restoreLesson(lesson: Lesson, closeSheet = false) {
    setRestoreNotice('');
    const wasPublished = lesson.status === 'published';
    void save.run<Lesson>(
      '/lessons/' + lesson.id + '/restore',
      { version: lesson.version },
      async (restored) => {
        if (closeSheet) {
          closeLessonActions();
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

  const actionsSheetTitle =
    actionView === 'share'
      ? 'Compartilhar com professor'
      : actionView === 'archive'
        ? 'Arquivar aula'
        : actionView === 'delete'
          ? 'Excluir rascunho'
          : selected?.title || 'Aula';

  const actionsSheetFooter = (() => {
    if (!selected) return undefined;
    if (actionView === 'share') {
      return (
        <Action
          icon={Share2}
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
                setActionView('menu');
                setRecipient('');
              },
            )
          }
        />
      );
    }
    if (actionView === 'archive') {
      return (
        <View style={{ gap: 8 }}>
          <Action
            destructive
            icon={Archive}
            title="Confirmar arquivamento"
            disabled={save.busy}
            onPress={() =>
              void save.run(
                '/lessons/' + selected.id + '/archive',
                { version: selected.version },
                async () => {
                  closeLessonActions();
                  await lessons.reload();
                },
              )
            }
          />
          <Action quiet title="Cancelar" onPress={() => setActionView('menu')} />
        </View>
      );
    }
    if (actionView === 'delete') {
      const canConfirmDelete =
        !usage.loading && !usage.refreshing && !usage.error && !!usage.data?.delete.allowed;
      return (
        <View style={{ gap: 8 }}>
          {canConfirmDelete && (
            <Action
              destructive
              icon={Trash2}
              title="Confirmar exclusão do rascunho"
              disabled={save.busy}
              onPress={() =>
                void save.run(
                  '/lessons/' + selected.id + '/delete',
                  { version: selected.version },
                  async () => {
                    closeLessonActions();
                    await lessons.reload();
                  },
                )
              }
            />
          )}
          <Action quiet title="Cancelar" onPress={() => setActionView('menu')} />
        </View>
      );
    }
    return undefined;
  })();

  const usageFooter = (() => {
    if (!usageLesson || !usage.data) return undefined;
    const studentPage = usage.data.students;
    const totalRecipients = usage.data.recipients.total;
    const pageStart = studentPage.length ? usageOffset + 1 : 0;
    const pageEnd = usageOffset + studentPage.length;
    const hasMore = usage.data.next_offset !== null;
    const isPartial = usageOffset > 0 || hasMore || studentPage.length < totalRecipients;
    const showPagination = usageSection === 'students' && (usageOffset > 0 || hasMore);

    if (showPagination) {
      return (
        <View style={{ gap: 10 }}>
          <Copy muted size="caption">
            {isPartial
              ? `Lista parcial: exibindo ${pageStart} a ${pageEnd} de ${totalRecipients} destinatários. Os totais acima consideram todos.`
              : `Exibindo ${pageStart}–${pageEnd} de ${totalRecipients} destinatários.`}
          </Copy>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {usageOffset > 0 && (
              <View style={{ flex: 1, minWidth: 120 }}>
                <Action
                  secondary
                  title="Anteriores"
                  disabled={usage.loading || usage.refreshing}
                  onPress={() => setUsageOffset(Math.max(0, usageOffset - 20))}
                />
              </View>
            )}
            {hasMore && (
              <View style={{ flex: 1, minWidth: 120 }}>
                <Action
                  secondary
                  title="Próximos"
                  disabled={usage.loading || usage.refreshing}
                  onPress={() => setUsageOffset(usage.data!.next_offset!)}
                />
              </View>
            )}
          </View>
        </View>
      );
    }

    return (
      <Action
        secondary
        icon={ArrowLeft}
        title="Voltar às ações da aula"
        onPress={() => openLessonActions(usageLesson)}
      />
    );
  })();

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
                  onPress={() => openLessonActions(l)}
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

      {/* Dedicated Sheet 1: Actions & separated subviews (share / archive / protected delete) */}
      <Sheet
        visible={!!selected}
        title={actionsSheetTitle}
        close={closeLessonActions}
        footer={actionsSheetFooter}
      >
        {selected && (
          <>
            <Copy muted size="caption">
              {selected.title} · versão {selected.version} · autor{' '}
              {selected.author_name || selected.author_id}
            </Copy>

            {actionView === 'menu' && (
              <View style={{ gap: 16 }}>
                {/* Primary action block at the top with short description before recipients */}
                {selected.status !== 'draft' && !selected.archived_at ? (
                  <View
                    style={{
                      padding: 14,
                      borderRadius: 16,
                      backgroundColor: colors.primarySoft,
                      borderWidth: preferences.contrast ? 2 : 1,
                      borderColor: colors.primary,
                      gap: 10,
                    }}
                  >
                    <Copy size="caption">
                      Envie esta versão para turmas ou estudantes com vínculo ativo.
                    </Copy>
                    <Action
                      icon={Send}
                      title="Disponibilizar"
                      accessibilityLabel="Disponibilizar aula aos estudantes e turmas"
                      onPress={() => {
                        const target = selected;
                        closeLessonActions();
                        setAssign(target);
                      }}
                    />
                  </View>
                ) : selected.archived_at ? (
                  <View style={{ gap: 10 }}>
                    {selected.status === 'published' && (
                      <Notice text="Ao restaurar uma aula que estava publicada, ela volta como rascunho e precisará ser publicada novamente antes de novas atribuições." />
                    )}
                    {scope === 'mine' && selected.permissions?.edit && (
                      <Action
                        icon={ArchiveRestore}
                        title="Restaurar aula"
                        disabled={save.busy}
                        onPress={() => restoreLesson(selected, true)}
                      />
                    )}
                  </View>
                ) : (
                  <View
                    style={{
                      padding: 14,
                      borderRadius: 16,
                      backgroundColor: colors.mutedSurface,
                      borderWidth: preferences.contrast ? 2 : 1,
                      borderColor: colors.divider,
                      gap: 10,
                    }}
                  >
                    <Copy muted size="caption">
                      Rascunho em edição. Publique a aula para disponibilizá-la aos estudantes.
                    </Copy>
                    {selected.permissions?.edit && (
                      <Action
                        icon={Pencil}
                        title="Continuar edição"
                        onPress={() => {
                          const id = selected.id;
                          closeLessonActions();
                          navigation.navigate('LessonBuilder', { lessonId: id });
                        }}
                      />
                    )}
                  </View>
                )}

                {/* Dedicated Usage & Recipients entry point */}
                <View style={{ gap: 8 }}>
                  <Copy muted size="caption">
                    Acompanhamento
                  </Copy>
                  <Action
                    secondary
                    icon={Users}
                    title="Ver uso e destinatários"
                    onPress={() => openLessonUsage(selected)}
                  />
                </View>

                {/* Secondary content & collaboration actions */}
                <View style={{ gap: 8 }}>
                  <Copy muted size="caption">
                    Conteúdo e equipe
                  </Copy>
                  <Action
                    secondary
                    icon={Eye}
                    title="Visualizar telas desta versão"
                    onPress={() => {
                      const target = selected;
                      closeLessonActions();
                      setPreview(target);
                    }}
                  />
                  {selected.permissions?.edit && !selected.archived_at && selected.status !== 'draft' && (
                    <Action
                      secondary
                      icon={Pencil}
                      title="Editar em nova versão"
                      onPress={() => {
                        const id = selected.id;
                        closeLessonActions();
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
                            closeLessonActions();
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
                        onPress={() => setActionView('share')}
                      />
                    )}
                </View>

                {/* Separated lifecycle / protection actions */}
                {scope === 'mine' && selected.permissions?.edit && !selected.archived_at && (
                  <View
                    style={{
                      gap: 8,
                      paddingTop: 12,
                      borderTopWidth: 1,
                      borderColor: colors.divider,
                    }}
                  >
                    <Copy muted size="caption">
                      Organização
                    </Copy>
                    <Action
                      secondary
                      icon={Archive}
                      title="Arquivar aula"
                      onPress={() => setActionView('archive')}
                    />
                    {selected.status === 'draft' && (
                      <Action
                        secondary
                        destructive
                        icon={Trash2}
                        title="Excluir rascunho"
                        onPress={() => {
                          setUsageOffset(0);
                          setActionView('delete');
                        }}
                      />
                    )}
                  </View>
                )}
                <SaveState command={save} />
              </View>
            )}

            {actionView === 'share' && (
              <View style={{ gap: 12 }}>
                <Action
                  quiet
                  icon={ArrowLeft}
                  title="Voltar às ações"
                  onPress={() => setActionView('menu')}
                />
                <Notice text="Compartilhar conteúdo com outro professor nunca libera acesso aos seus estudantes ou relatórios." />
                <Field
                  label="Identificador da conta do professor"
                  value={recipient}
                  onChangeText={setRecipient}
                  maxLength={128}
                  autoCapitalize="none"
                />
                <Copy muted size="caption">
                  O professor encontra o identificador em Perfil → Meu identificador e aceita na aba
                  Recebidas.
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
              </View>
            )}

            {actionView === 'archive' && (
              <View style={{ gap: 12 }}>
                <Action
                  quiet
                  icon={ArrowLeft}
                  title="Voltar às ações"
                  onPress={() => setActionView('menu')}
                />
                <Notice text="A aula sai da lista ativa e não poderá receber novas atribuições. Tentativas, relatórios e atribuições anteriores continuam salvos." />
                <SaveState command={save} />
              </View>
            )}

            {actionView === 'delete' && (
              <View style={{ gap: 12 }}>
                <Action
                  quiet
                  icon={ArrowLeft}
                  title="Voltar às ações"
                  onPress={() => setActionView('menu')}
                />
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
                  <Notice
                    error
                    text="Excluir remove permanentemente este rascunho sem uso. Aulas já disponibilizadas ou com histórico só podem ser arquivadas."
                  />
                )}
                <SaveState command={save} />
              </View>
            )}
          </>
        )}
      </Sheet>

      {/* Dedicated Sheet 2: Compact Usage & Recipients View (no editing forms or competing CTAs) */}
      <Sheet
        visible={!!usageLesson}
        title="Uso e destinatários"
        close={closeLessonUsage}
        footer={usageFooter}
      >
        {usageLesson && (
          <View style={{ gap: 14 }}>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <Copy heading>{usageLesson.title}</Copy>
              <Badge text={'VERSÃO ' + usageLesson.version} />
            </View>

            {usage.loading && <Skeleton />}
            {!!usage.error && (
              <View style={{ gap: 10 }}>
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
              </View>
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

                  {!totalRecipients && !usage.data.trails.length && !usage.data.shares ? (
                    <Notice text="Esta aula ainda não foi disponibilizada para turmas ou estudantes." />
                  ) : (
                    <>
                      <SegmentedTabs
                        label="Categorias de uso da aula"
                        value={usageSection}
                        onChange={(v) => setUsageSection(v as UsageSection)}
                        options={[
                          { value: 'students', label: 'Estudantes' },
                          { value: 'classrooms', label: 'Turmas' },
                          { value: 'links', label: 'Vínculos' },
                        ]}
                      />

                      {usageSection === 'students' && (
                        <View style={{ gap: 8 }}>
                          {studentPage.length > 0 ? (
                            <>
                              <Copy muted size="caption">
                                Exibindo {pageStart}–{pageEnd} de {totalRecipients} estudantes
                                vinculados
                                {isPartial ? ' (até 20 por página)' : ''}.
                              </Copy>
                              {studentPage.map((s) => (
                                <View
                                  key={s.id}
                                  style={{
                                    padding: 12,
                                    borderRadius: 14,
                                    borderWidth: preferences.contrast ? 2 : 1,
                                    borderColor: colors.divider,
                                    backgroundColor: colors.surface,
                                    flexDirection: 'row',
                                    flexWrap: 'wrap',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 8,
                                  }}
                                >
                                  <View style={{ flex: 1, minWidth: 140, gap: 2 }}>
                                    <Copy>{s.name}</Copy>
                                    {s.pending_assessment && (
                                      <Copy muted size="caption">
                                        Avaliação inicial pendente
                                      </Copy>
                                    )}
                                  </View>
                                  <StatusPill state={s.state} />
                                </View>
                              ))}
                            </>
                          ) : (
                            <Copy muted>Nenhum estudante vinculado a esta aula.</Copy>
                          )}
                        </View>
                      )}

                      {usageSection === 'classrooms' && (
                        <View style={{ gap: 8 }}>
                          {usage.data.classrooms.length > 0 ? (
                            usage.data.classrooms.map((c) => (
                              <View
                                key={c.id}
                                style={{
                                  padding: 12,
                                  borderRadius: 14,
                                  borderWidth: preferences.contrast ? 2 : 1,
                                  borderColor: colors.divider,
                                  backgroundColor: colors.surface,
                                  flexDirection: 'row',
                                  flexWrap: 'wrap',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: 8,
                                }}
                              >
                                <View style={{ flex: 1, minWidth: 140, gap: 2 }}>
                                  <Copy>{c.name}</Copy>
                                  <Copy muted size="caption">
                                    {c.school_name}
                                  </Copy>
                                </View>
                                <Badge text={`${c.completed}/${c.students} concluídas`} />
                              </View>
                            ))
                          ) : (
                            <Copy muted>Nenhuma turma vinculada a esta aula.</Copy>
                          )}
                        </View>
                      )}

                      {usageSection === 'links' && (
                        <View style={{ gap: 10 }}>
                          <View
                            style={{
                              padding: 12,
                              borderRadius: 14,
                              borderWidth: preferences.contrast ? 2 : 1,
                              borderColor: colors.divider,
                              backgroundColor: colors.surface,
                              gap: 6,
                            }}
                          >
                            <Copy heading>Trilhas que usam esta aula</Copy>
                            {usage.data.trails.length > 0 ? (
                              usage.data.trails.map((t) => (
                                <Copy key={t.id}>
                                  {t.title} {t.archived ? '(arquivada)' : ''}
                                </Copy>
                              ))
                            ) : (
                              <Copy muted size="caption">
                                Esta aula não está incluída em nenhuma trilha.
                              </Copy>
                            )}
                          </View>
                          <View
                            style={{
                              padding: 12,
                              borderRadius: 14,
                              borderWidth: preferences.contrast ? 2 : 1,
                              borderColor: colors.divider,
                              backgroundColor: colors.surface,
                            }}
                          >
                            <Copy muted size="caption">
                              Compartilhamentos com professores: {usage.data.shares}.
                            </Copy>
                          </View>
                        </View>
                      )}
                    </>
                  )}
                </>
              );
            })()}
          </View>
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
