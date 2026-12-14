import { useState } from 'react';
import { View } from 'react-native';
import { SlidersHorizontal } from 'lucide-react-native';
import { Action, Copy } from '@/shared/ui';
import { Sheet } from '@/shared/ui/Sheet';
import { FilterChoice, FilterChoices, FilterChip } from '@/shared/ui/FilterChoices';
import { DateRangeFields } from '@/shared/ui/DateRangeFields';
import { useWorkspace } from '@/app/Workspace';
import { useResource } from '@/shared/data/hooks';
import { LoadState } from '@/shared/ui/ResourceState';
import { parseDisplayDate, displayDate } from '@/shared/dates';
export type School = {
  id: string;
  name: string;
  can_manage?: boolean;
  access_role?: 'owner' | 'manager' | 'teacher';
};
export type Room = { id: string; name: string; school_id: string; teacher_id?: string };
/** `period={false}` is for lists that are not time-based, such as the student list. */
export function ContextPicker({ period = true }: { period?: boolean }) {
  const { value, update } = useWorkspace();
  const schools = useResource<School[]>('/schools');
  const rooms = useResource<Room[]>('/classrooms');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [selection, setSelection] = useState<'school' | 'classroom' | null>(null);
  const dates = { start: parseDisplayDate(draft.start), end: parseDisplayDate(draft.end) };
  const validDates =
    dates.start !== null &&
    dates.end !== null &&
    (!dates.start || !dates.end || dates.start <= dates.end);
  const schoolName = schools.data?.find((s) => s.id === value.schoolId)?.name;
  const roomName = rooms.data?.find((r) => r.id === value.classroomId)?.name;
  const options =
    selection === 'school'
      ? [
          { value: '', label: 'Sem filtro de escola' },
          ...(schools.data || []).map((s) => ({ value: s.id, label: s.name })),
        ]
      : [
          { value: '', label: 'Todas as turmas da escola' },
          ...(rooms.data || [])
            .filter((r) => r.school_id === draft.schoolId)
            .map((r) => ({ value: r.id, label: r.name })),
        ];
  return (
    <>
      <Action
        secondary
        icon={SlidersHorizontal}
        title={
          period
            ? value.schoolId
              ? 'Trocar contexto e período'
              : 'Selecionar escola e turma'
            : value.schoolId
              ? 'Trocar escola ou turma'
              : 'Filtrar por escola e turma'
        }
        onPress={() => {
          setDraft(value);
          setSelection(null);
          setOpen(true);
        }}
      />
      {!!(value.schoolId || value.classroomId || value.start || value.end) && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {!!value.schoolId && (
            <FilterChip
              label={schoolName || 'Escola selecionada'}
              remove={() => update({ schoolId: '', classroomId: '', studentId: '' })}
            />
          )}
          {!!value.classroomId && (
            <FilterChip
              label={roomName || 'Turma selecionada'}
              remove={() => update({ classroomId: '', studentId: '' })}
            />
          )}
          {!!(value.start || value.end) && (
            <FilterChip
              label={`${displayDate(value.start) || 'Início'} a ${displayDate(value.end) || 'hoje'}`}
              remove={() => update({ start: '', end: '' })}
            />
          )}
        </View>
      )}
      <Sheet
        visible={open}
        title={
          selection === 'school'
            ? 'Escolher escola'
            : selection === 'classroom'
              ? 'Escolher turma'
              : period
                ? 'Contexto de acompanhamento'
                : 'Escola e turma'
        }
        close={() => setOpen(false)}
        footer={
          !selection ? (
            <Action
              title="Aplicar filtros"
              disabled={period && !validDates}
              onPress={() => {
                update(
                  period
                    ? { ...draft, start: dates.start!, end: dates.end! }
                    : { ...draft, start: value.start, end: value.end },
                );
                setOpen(false);
              }}
            />
          ) : undefined
        }
      >
        {selection ? (
          <FilterChoices
            key={selection}
            resource={selection === 'school' ? schools : rooms}
            label={selection === 'school' ? 'Escola' : 'Turma'}
            options={options}
            value={selection === 'school' ? draft.schoolId : draft.classroomId}
            back={() => setSelection(null)}
            choose={(id) => {
              setDraft(
                selection === 'school'
                  ? { ...draft, schoolId: id, classroomId: '', studentId: '' }
                  : { ...draft, classroomId: id, studentId: '' },
              );
              setSelection(null);
            }}
          />
        ) : (
          <>
            <LoadState resource={schools} />
            <FilterChoice
              label="Escola"
              value={schools.data?.find((s) => s.id === draft.schoolId)?.name || 'Escolher escola'}
              onPress={() => setSelection('school')}
            />
            <LoadState resource={rooms} />
            <FilterChoice
              label="Turma"
              value={
                !draft.schoolId
                  ? 'Primeiro escolha uma escola'
                  : rooms.data?.find((r) => r.id === draft.classroomId)?.name ||
                    'Todas as turmas da escola'
              }
              disabled={!draft.schoolId}
              onPress={() => setSelection('classroom')}
            />
            {period && (
              <>
                <Copy>Período opcional</Copy>
                <DateRangeFields
                  start={draft.start}
                  end={draft.end}
                  change={(start, end) => setDraft({ ...draft, start, end })}
                />
              </>
            )}
            <Action
              secondary
              title="Limpar seleções"
              onPress={() =>
                setDraft({ schoolId: '', classroomId: '', studentId: '', start: '', end: '' })
              }
            />
          </>
        )}
      </Sheet>
    </>
  );
}
export function contextQuery(
  value: { schoolId: string; classroomId: string; start: string; end: string },
  search = '',
) {
  const params = new URLSearchParams();
  if (value.schoolId) params.set('school_id', value.schoolId);
  if (value.classroomId) params.set('classroom_id', value.classroomId);
  if (value.start) params.set('start', value.start);
  if (value.end) params.set('end', value.end);
  if (search) params.set('search', search);
  return '?' + params.toString();
}
