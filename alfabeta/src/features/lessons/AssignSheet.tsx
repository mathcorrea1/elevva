import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Check, School as SchoolIcon, Users, UserCheck } from 'lucide-react-native';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Sheet } from '@/shared/ui/Sheet';
import { Action, Card, Copy, Field, Notice, decorativeProps } from '@/shared/ui';
import { Badge, Pills, SegmentedTabs } from '@/shared/ui/learning';
import { useCommand, useResource } from '@/shared/data/hooks';
import { usePaged, useDebounced } from '@/shared/data/paged';
import { SaveState, LoadState } from '@/shared/ui/ResourceState';
import { plural } from '@/shared/ui/plural';
import type { Student } from '@/shared/contracts';
import type { School, Room } from '@/features/workspace/ContextPicker';
import type { Lesson } from './types';

export const MAX_CLASSROOMS = 20;
export const MAX_STUDENTS = 100;

type DistributionClassroom = {
  id: string;
  name: string;
  school_id: string;
  school_name: string;
  students: number;
  pending_assessment: number;
};

type DistributionStudent = {
  id: string;
  name: string;
  pending_assessment: boolean;
};

type AssignResponse = {
  assigned: number;
  created?: number;
  already_assigned?: number;
  pending_assessment?: number;
};

export function AssignSheet({
  lesson,
  close,
  studentId,
  trail = false,
}: {
  lesson: (Pick<Lesson, 'id' | 'title' | 'version'> & { revision_id?: string }) | null;
  close: () => void;
  studentId?: string;
  trail?: boolean;
}) {
  const { colors } = useTheme();
  const [mode, setMode] = useState<'classrooms' | 'students'>(studentId ? 'students' : 'classrooms');
  const [schoolId, setSchoolId] = useState('');
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  // Optional per-classroom student subset. When non-empty for a classroom, only those student_ids
  // are sent (and the classroom id is omitted) because the API unions classroom_ids + student_ids.
  const [classStudents, setClassStudents] = useState<Record<string, string[]>>({});
  const [customizingRoom, setCustomizingRoom] = useState<string | null>(null);
  const [directStudents, setDirectStudents] = useState<string[]>(studentId ? [studentId] : []);
  const [search, setSearch] = useState('');
  const q = useDebounced(search);

  const distRooms = useResource<{ items: DistributionClassroom[] }>(
    lesson && mode === 'classrooms' ? '/distribution/classrooms' : null,
  );
  // Graceful fallback to /schools + /classrooms if /distribution/classrooms is unavailable.
  const fallbackSchools = useResource<School[]>(
    lesson && mode === 'classrooms' && !!distRooms.error ? '/schools' : null,
  );
  const fallbackRooms = useResource<Room[]>(
    lesson && mode === 'classrooms' && !!distRooms.error ? '/classrooms' : null,
  );

  const roomStudents = useResource<{ items: DistributionStudent[] }>(
    lesson && customizingRoom && !distRooms.error
      ? '/distribution/classrooms/' + customizingRoom + '/students'
      : null,
  );
  const fallbackRoomStudents = usePaged<Student>(
    lesson && customizingRoom && (!!distRooms.error || !!roomStudents.error)
      ? '/students-page?classroom_id=' + encodeURIComponent(customizingRoom)
      : null,
  );
  const directList = usePaged<Student>(
    lesson && mode === 'students' ? '/students-page?q=' + encodeURIComponent(q) : null,
  );

  const classrooms: DistributionClassroom[] = useMemo(() => {
    if (distRooms.data?.items) return distRooms.data.items;
    if (fallbackRooms.data) {
      const schoolMap = new Map((fallbackSchools.data || []).map((s) => [s.id, s.name]));
      return fallbackRooms.data.map((r) => ({
        id: r.id,
        name: r.name,
        school_id: r.school_id,
        school_name: schoolMap.get(r.school_id) || 'Escola',
        students: -1,
        pending_assessment: 0,
      }));
    }
    return [];
  }, [distRooms.data, fallbackRooms.data, fallbackSchools.data]);

  const schools = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of classrooms) {
      if (!map.has(c.school_id)) map.set(c.school_id, c.school_name);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [classrooms]);

  useEffect(() => {
    if (!schoolId && schools.length === 1) setSchoolId(schools[0].id);
  }, [schoolId, schools]);

  const visibleClassrooms = useMemo(
    () => (schoolId ? classrooms.filter((c) => c.school_id === schoolId) : classrooms),
    [classrooms, schoolId],
  );

  const save = useCommand();
  const [result, setResult] = useState<AssignResponse | null>(null);
  const [limitNotice, setLimitNotice] = useState('');

  const finalClassroomIds = selectedClasses.filter((cid) => !(classStudents[cid]?.length));
  const finalStudentIds = Array.from(
    new Set([
      ...directStudents,
      ...selectedClasses.flatMap((cid) => classStudents[cid] || []),
    ]),
  );
  const selectionCount = finalClassroomIds.length + finalStudentIds.length;
  const classroomLimitReached = finalClassroomIds.length >= MAX_CLASSROOMS;
  const studentLimitReached = finalStudentIds.length >= MAX_STUDENTS;
  const overLimit =
    finalClassroomIds.length > MAX_CLASSROOMS || finalStudentIds.length > MAX_STUDENTS;

  function toggleClass(cid: string) {
    if (selectedClasses.includes(cid)) {
      setLimitNotice('');
      setSelectedClasses((prev) => prev.filter((id) => id !== cid));
      setClassStudents((prev) => {
        const next = { ...prev };
        delete next[cid];
        return next;
      });
      if (customizingRoom === cid) setCustomizingRoom(null);
    } else {
      if (finalClassroomIds.length >= MAX_CLASSROOMS) {
        setLimitNotice(
          `Limite de ${MAX_CLASSROOMS} turmas inteiras por envio atingido. Remova uma turma ou faça o envio em etapas.`,
        );
        return;
      }
      setLimitNotice('');
      setSelectedClasses((prev) => [...prev, cid]);
    }
  }

  function toggleClassStudent(cid: string, sid: string) {
    const current = classStudents[cid] || [];
    if (current.includes(sid)) {
      if (current.length === 1 && finalClassroomIds.length >= MAX_CLASSROOMS) {
        setLimitNotice(
          `Limite de ${MAX_CLASSROOMS} turmas inteiras por envio atingido. Remova outra turma antes de liberar esta turma inteira.`,
        );
        return;
      }
      setLimitNotice('');
      setClassStudents((prev) => {
        const list = prev[cid] || [];
        return { ...prev, [cid]: list.filter((id) => id !== sid) };
      });
      return;
    }
    if (!finalStudentIds.includes(sid) && finalStudentIds.length >= MAX_STUDENTS) {
      setLimitNotice(
        `Limite de ${MAX_STUDENTS} estudantes específicos por envio atingido. Remova um estudante ou faça o envio em etapas.`,
      );
      return;
    }
    setLimitNotice('');
    setClassStudents((prev) => {
      const list = prev[cid] || [];
      return { ...prev, [cid]: [...list, sid] };
    });
  }

  function toggleDirectStudent(sid: string) {
    if (directStudents.includes(sid)) {
      setLimitNotice('');
      setDirectStudents((prev) => prev.filter((id) => id !== sid));
      return;
    }
    if (!finalStudentIds.includes(sid) && finalStudentIds.length >= MAX_STUDENTS) {
      setLimitNotice(
        `Limite de ${MAX_STUDENTS} estudantes específicos por envio atingido. Remova um estudante ou faça o envio em etapas.`,
      );
      return;
    }
    setLimitNotice('');
    setDirectStudents((prev) => [...prev, sid]);
  }

  if (result !== null) {
    const kindWord = trail ? 'Trilha' : 'Aula';
    return (
      <Sheet
        visible={!!lesson}
        title="Conteúdo disponibilizado"
        close={close}
        footer={<Action title="Concluir" onPress={close} />}
      >
        <Copy heading>{lesson?.title}</Copy>
        <Notice
          text={
            result.assigned
              ? `${kindWord} disponível para ${plural(result.assigned, 'estudante', 'estudantes')} com vínculo autorizado.`
              : 'Nenhum estudante elegível foi encontrado nos grupos selecionados.'
          }
        />
        {(result.created !== undefined || result.already_assigned !== undefined) && (
          <Copy muted>
            {result.created !== undefined
              ? `${plural(result.created, 'novo envio', 'novos envios')}`
              : ''}
            {result.created !== undefined && result.already_assigned !== undefined ? ' · ' : ''}
            {result.already_assigned !== undefined
              ? `${result.already_assigned} já possuía(m) esta versão`
              : ''}
            .
          </Copy>
        )}
        {!!result.pending_assessment && result.pending_assessment > 0 && (
          <Notice
            text={`${plural(result.pending_assessment, 'estudante recebeu', 'estudantes receberam')} o conteúdo, mas a atividade permanece bloqueada até o registro da avaliação inicial.`}
          />
        )}
        <Copy muted size="caption">
          As respostas e o progresso aparecerão no histórico e nos relatórios assim que cada estudante
          realizar a atividade.
        </Copy>
      </Sheet>
    );
  }

  const activeRoom = classrooms.find((c) => c.id === customizingRoom) || null;
  const activeRoomStudents: DistributionStudent[] = roomStudents.data?.items
    ? roomStudents.data.items
    : fallbackRoomStudents.items.map((s) => ({
        id: s.id,
        name: s.name,
        pending_assessment: s.next_step === 'assessment',
      }));

  return (
    <Sheet
      visible={!!lesson}
      title={trail ? 'Disponibilizar trilha' : 'Disponibilizar aula'}
      close={close}
      footer={
        <Action
          title={
            save.busy
              ? 'Disponibilizando…'
              : trail
                ? 'Disponibilizar trilha'
                : 'Disponibilizar aula'
          }
          disabled={!selectionCount || overLimit || save.busy}
          onPress={() =>
            void save.run<AssignResponse>(
              (trail ? '/trails/' : '/lessons/') + lesson?.id + '/assign',
              {
                ...(trail ? { version: lesson?.version } : { revision_id: lesson?.revision_id }),
                student_ids: finalStudentIds,
                classroom_ids: finalClassroomIds,
                school_ids: [],
              },
              (response) => setResult(response),
            )
          }
        />
      }
    >
      <Copy heading>{lesson?.title}</Copy>
      <Copy muted size="caption">
        Versão {lesson?.version} · Disponibilizar aos estudantes é diferente de compartilhar a aula
        com outros professores. Apenas estudantes com vínculo ativo recebem o conteúdo.
      </Copy>
      <SegmentedTabs
        label="Forma de disponibilização"
        value={mode}
        onChange={(v) => {
          setMode(v as 'classrooms' | 'students');
          setCustomizingRoom(null);
        }}
        options={[
          { value: 'classrooms', label: 'Por escola e turma' },
          { value: 'students', label: 'Estudantes avulsos' },
        ]}
      />
      <Copy muted size="caption">
        Selecionados: {finalClassroomIds.length}/{MAX_CLASSROOMS}{' '}
        {finalClassroomIds.length === 1 ? 'turma inteira' : 'turmas inteiras'} ·{' '}
        {finalStudentIds.length}/{MAX_STUDENTS}{' '}
        {finalStudentIds.length === 1 ? 'estudante específico' : 'estudantes específicos'}
      </Copy>
      {limitNotice ? (
        <Notice error text={limitNotice} />
      ) : classroomLimitReached ? (
        <Notice
          text={`Limite de ${MAX_CLASSROOMS} turmas inteiras por envio atingido. Você pode enviar agora e distribuir para outras turmas em uma próxima etapa.`}
        />
      ) : studentLimitReached ? (
        <Notice
          text={`Limite de ${MAX_STUDENTS} estudantes específicos por envio atingido. Você pode enviar agora e distribuir para outros estudantes em uma próxima etapa.`}
        />
      ) : null}
      <SaveState command={save} />

      {mode === 'classrooms' ? (
        customizingRoom && activeRoom ? (
          <>
            <Action
              quiet
              title="← Voltar às turmas"
              onPress={() => setCustomizingRoom(null)}
            />
            <Card>
              <Copy heading>{activeRoom.name}</Copy>
              <Copy muted size="caption">
                Marque estudantes específicos desta turma. Se deixar nenhum marcado, a turma inteira
                recebe o conteúdo.
              </Copy>
            </Card>
            {roomStudents.loading && <Copy>Carregando estudantes da turma…</Copy>}
            {activeRoomStudents.map((s) => {
              const checked = (classStudents[customizingRoom] || []).includes(s.id);
              return (
                <Action
                  key={s.id}
                  secondary
                  icon={checked ? Check : undefined}
                  selected={checked}
                  title={s.name + (s.pending_assessment ? ' (avaliação inicial pendente)' : '')}
                  onPress={() => toggleClassStudent(customizingRoom, s.id)}
                />
              );
            })}
            {!roomStudents.loading && !activeRoomStudents.length && (
              <Copy muted>Nenhum estudante com vínculo ativo encontrado nesta turma.</Copy>
            )}
            {!!(classStudents[customizingRoom]?.length) && (
              <Action
                quiet
                title="Enviar para a turma inteira (limpar filtro)"
                onPress={() => {
                  if (finalClassroomIds.length >= MAX_CLASSROOMS) {
                    setLimitNotice(
                      `Limite de ${MAX_CLASSROOMS} turmas inteiras por envio atingido. Remova outra turma antes de enviar para esta turma inteira.`,
                    );
                    return;
                  }
                  setLimitNotice('');
                  setClassStudents((prev) => {
                    const next = { ...prev };
                    delete next[customizingRoom];
                    return next;
                  });
                }}
              />
            )}
          </>
        ) : (
          <>
            {distRooms.loading && <LoadState resource={distRooms} />}
            {!!distRooms.error && <LoadState resource={fallbackRooms} />}
            {schools.length > 1 && (
              <View style={{ gap: 8 }}>
                <Copy heading>1. Escola</Copy>
                <Pills
                  scrollable
                  value={schoolId}
                  options={[
                    { value: '', label: 'Todas as escolas' },
                    ...schools.map((s) => ({ value: s.id, label: s.name })),
                  ]}
                  onChange={setSchoolId}
                />
              </View>
            )}
            {schools.length === 1 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <SchoolIcon size={16} color={colors.primary} {...decorativeProps} />
                <Badge text={schools[0].name} />
              </View>
            )}
            <Copy heading>{schools.length > 1 ? '2. Turmas' : 'Turmas disponíveis'}</Copy>
            {visibleClassrooms.map((room) => {
              const selected = selectedClasses.includes(room.id);
              const subset = classStudents[room.id] || [];
              return (
                <Card key={room.id}>
                  <Action
                    secondary
                    icon={selected ? Check : Users}
                    selected={selected}
                    title={room.name}
                    accessibilityLabel={
                      (selected ? 'Remover turma ' : 'Selecionar turma ') + room.name
                    }
                    onPress={() => toggleClass(room.id)}
                  />
                  <Copy muted size="caption">
                    {room.school_name}
                    {room.students >= 0
                      ? ' · ' + plural(room.students, 'estudante vinculado', 'estudantes vinculados')
                      : ''}
                    {room.pending_assessment > 0
                      ? ' · ' + room.pending_assessment + ' sem avaliação inicial'
                      : ''}
                  </Copy>
                  {selected && (
                    <Action
                      quiet
                      icon={UserCheck}
                      title={
                        subset.length
                          ? `Filtrado: ${plural(subset.length, 'estudante escolhido', 'estudantes escolhidos')} (alterar)`
                          : 'Escolher estudantes específicos desta turma (opcional)'
                      }
                      onPress={() => setCustomizingRoom(room.id)}
                    />
                  )}
                </Card>
              );
            })}
            {!distRooms.loading && !fallbackRooms.loading && !visibleClassrooms.length && (
              <Notice text="Nenhuma turma disponível no seu vínculo. Você ainda pode disponibilizar em “Estudantes avulsos”." />
            )}
          </>
        )
      ) : (
        <>
          <Field
            label="Buscar estudante autorizado"
            value={search}
            onChangeText={setSearch}
            maxLength={120}
          />
          {directList.loading && <Copy>Buscando estudantes…</Copy>}
          {!!directList.error && <Notice error text={directList.error} />}
          {directList.items.map((s) => {
            const checked = directStudents.includes(s.id);
            return (
              <Action
                key={s.id}
                secondary
                icon={checked ? Check : undefined}
                selected={checked}
                title={s.name}
                onPress={() => toggleDirectStudent(s.id)}
              />
            );
          })}
          {directList.next !== null && (
            <Action
              secondary
              title="Carregar mais estudantes"
              disabled={directList.loading}
              onPress={() => void directList.more()}
            />
          )}
          {!directList.loading && !directList.items.length && (
            <Copy muted>Nenhum estudante corresponde à busca.</Copy>
          )}
        </>
      )}
    </Sheet>
  );
}
