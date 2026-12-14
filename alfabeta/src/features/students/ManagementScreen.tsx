import { useEffect, useState } from 'react';
import { goTo } from '@/app/go';
import { ContextPicker } from '@/features/workspace/ContextPicker';
import { View, Pressable, FlatList } from 'react-native';
import { Plus, MoreHorizontal } from 'lucide-react-native';
import { Copy, Action, Card, Field, Notice } from '@/shared/ui';
import { Sheet } from '@/shared/ui/Sheet';
import { IconAction } from '@/shared/ui/IconAction';
import { Skeleton } from '@/shared/ui/Skeleton';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { useCommand, useResource } from '@/shared/data/hooks';
import { usePaged, useDebounced } from '@/shared/data/paged';
import { SaveState } from '@/shared/ui/ResourceState';
import { plural } from '@/shared/ui/plural';
import { useWorkspace } from '@/app/Workspace';
import { parseDisplayDate, displayDate, dateInput } from '@/shared/dates';
import { FilterChoice, FilterChoices } from '@/shared/ui/FilterChoices';
import type { Room } from '@/features/workspace/ContextPicker';
import { Initial } from '@/features/workspace/Dashboards';
import { StudentProfile } from './StudentProfile';
import { CharacteristicsForm, emptyCharacteristics } from './Characteristics';
import type { Characteristics } from './Characteristics';
import type { Student } from '@/shared/contracts';
import type { ScreenProps } from '@/app/routes';
export type Tasks = { completed_tasks?: number; pending_tasks?: number };
function taskSummary({ completed_tasks: done = 0, pending_tasks: open = 0 }: Tasks) {
  if (!done && !open) return 'Sem tarefas atribuídas';
  return `${done} ${done === 1 ? 'concluída' : 'concluídas'} · ${open} ${open === 1 ? 'pendente' : 'pendentes'}`;
}
function StudentRow({
  student,
  open,
  menu,
}: {
  student: Student;
  open: () => void;
  menu: () => void;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={{
        flexDirection: 'row',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.divider,
        backgroundColor: colors.surface,
        alignItems: 'center',
        gap: 4,
        paddingRight: 8,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Abrir jornada de ' + student.name}
        accessibilityHint="Acompanhamento, aulas e relatórios"
        onPress={open}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={({ pressed }) => ({
          flex: 1,
          padding: 14,
          minHeight: 86,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          borderWidth: 2,
          borderRadius: 18,
          borderColor: focused ? colors.focus : 'transparent',
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Initial name={student.name} size={44} />
        <View style={{ flex: 1 }}>
          <Copy>{student.name}</Copy>
          <Copy muted size="caption">
            {student.next_step === 'assessment'
              ? 'Avaliação inicial pendente'
              : taskSummary(student as Student & Tasks)}
          </Copy>
        </View>
      </Pressable>
      <IconAction label={'Mais ações para ' + student.name} icon={MoreHorizontal} onPress={menu} />
    </View>
  );
}
export function ManagementScreen({ navigation, route }: ScreenProps<'Children'>) {
  const { colors } = useTheme();
  const { profession, journey, update, value: context } = useWorkspace();
  const save = useCommand();
  // The teacher's tab is called "Alunos"; family and manager profiles keep "estudante".
  const teacherView = journey === 'teacher';
  const one = teacherView ? 'aluno' : 'estudante';
  const many = teacherView ? 'alunos' : 'estudantes';
  const filtered =
    (journey === 'teacher' || journey === 'manager') && !!(context.schoolId || context.classroomId);
  const [search, setSearch] = useState('');
  const query = useDebounced(search);
  const data = usePaged<Student>(
    '/students-page?q=' +
      encodeURIComponent(query) +
      ((journey === 'teacher' || journey === 'manager') && context.schoolId
        ? '&school_id=' + encodeURIComponent(context.schoolId)
        : '') +
      ((journey === 'teacher' || journey === 'manager') && context.classroomId
        ? '&classroom_id=' + encodeURIComponent(context.classroomId)
        : ''),
  );
  const [adding, setAdding] = useState(false);
  const [registrationRoom, setRegistrationRoom] = useState('');
  const [choosingRoom, setChoosingRoom] = useState(false);
  const rooms = useResource<Room[]>(
    adding && profession === 'teacher' && context.schoolId ? '/classrooms' : null,
  );
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [birth, setBirth] = useState('');
  const [characteristics, setCharacteristics] = useState<Characteristics>(emptyCharacteristics);
  const [selected, setSelected] = useState<Student | null>(null);
  const [editing, setEditing] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [token, setToken] = useState('');
  const requestedAdd = route.params?.add;
  const requestedInvite = route.params?.invite;
  useEffect(() => {
    if (!requestedAdd) return;
    setStep(0);
    setRegistrationRoom(context.classroomId);
    setChoosingRoom(false);
    setAdding(true);
    navigation.setParams({ add: undefined });
  }, [requestedAdd]);
  useEffect(() => {
    if (!requestedInvite) return;
    setAccepting(true);
    navigation.setParams({ invite: undefined });
  }, [requestedInvite, navigation]);
  function open(s: Student) {
    update({ studentId: s.id });
    navigation.navigate('Student', { student: s });
  }
  function go(destination: 'Care' | 'Links') {
    if (selected) {
      const student = selected;
      setSelected(null);
      navigation.navigate(destination, { student });
    }
  }
  const needsRoom = profession === 'teacher' && !!context.schoolId;
  const valid =
    name.trim().length >= 2 &&
    parseDisplayDate(birth) !== null &&
    (!needsRoom || !!registrationRoom);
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
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <Copy heading headingLevel={1} size="display">
                {teacherView ? 'Alunos' : 'Estudantes'}
              </Copy>
              <Action
                icon={Plus}
                title={'Adicionar ' + one}
                onPress={() => {
                  setStep(0);
                  setRegistrationRoom(context.classroomId);
                  setChoosingRoom(false);
                  setAdding(true);
                }}
              />
            </View>
            <Field
              label={'Buscar ' + one + ' pelo nome'}
              value={search}
              onChangeText={setSearch}
              maxLength={120}
            />
            {(journey === 'teacher' || journey === 'manager') && <ContextPicker period={false} />}
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <Copy muted size="caption">
                {plural(data.total, one, many)}
                {data.items.length < data.total ? ` · ${data.items.length} na tela` : ''}
              </Copy>
              <Action
                secondary
                quiet
                title="Vincular por código"
                accessibilityLabel={'Vincular ' + one + ' por código'}
                onPress={() => setAccepting(true)}
              />
              {profession === 'teacher' && (
                <Action
                  secondary
                  quiet
                  title="Escolas e turmas"
                  onPress={() => goTo(navigation, 'Schools')}
                />
              )}
            </View>
          </View>
        }
        data={data.items}
        keyExtractor={(s) => s.id}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={5}
        contentContainerStyle={{
          padding: 20,
          paddingTop: 0,
          gap: 10,
          width: '100%',
          maxWidth: 1040,
          alignSelf: 'center',
        }}
        renderItem={({ item }) => (
          <StudentRow
            student={item}
            open={() => open(item)}
            menu={() => {
              setSelected(item);
              setEditing(false);
            }}
          />
        )}
        ListEmptyComponent={
          data.loading ? (
            <Skeleton />
          ) : (
            <Card>
              <Copy heading>
                {search
                  ? 'Nenhum resultado'
                  : filtered
                    ? `Nenhum ${one} neste filtro`
                    : 'Sua primeira jornada'}
              </Copy>
              <Copy muted>
                {search
                  ? 'Experimente outro nome.'
                  : filtered
                    ? `Remova o filtro para ver todos ou adicione um ${one}.`
                    : `Adicione um ${one} ou vincule por código para começar.`}
              </Copy>
            </Card>
          )
        }
        ListFooterComponent={
          <View style={{ gap: 12, paddingVertical: 12 }}>
            {!!data.error && (
              <>
                <Notice error text={data.error} />
                <Action secondary title="Buscar novamente" onPress={() => void data.reload()} />
              </>
            )}
            {data.loading && !!data.items.length && <Skeleton />}
            {data.next !== null && (
              <Action
                secondary
                title={'Carregar mais ' + many}
                disabled={data.loading}
                onPress={() => void data.more()}
              />
            )}
          </View>
        }
      />
      <Sheet
        visible={adding}
        title={
          choosingRoom
            ? 'Escolher turma do ' + one
            : step
              ? 'Apoios e informações opcionais'
              : 'Adicionar ' + one
        }
        close={() => setAdding(false)}
        footer={
          !choosingRoom ? (
            <Action
              title={save.busy ? `Salvando ${one}…` : 'Salvar ' + one}
              disabled={!valid || save.busy}
              onPress={() =>
                void save.run<Student>(
                  '/students/register',
                  {
                    name,
                    birth_date: parseDisplayDate(birth) || null,
                    supports: [],
                    characteristics,
                    classroom_id: profession === 'teacher' ? registrationRoom || null : null,
                  },
                  async () => {
                    setAdding(false);
                    setName('');
                    setBirth('');
                    setCharacteristics(emptyCharacteristics);
                    await data.reload();
                  },
                )
              }
            />
          ) : undefined
        }
      >
        {profession === 'teacher' && !!context.classroomId && (
          <Copy muted>
            O cadastro já entra na turma selecionada. Sua conta será gestora deste cadastro.
          </Copy>
        )}
        {choosingRoom ? (
          <FilterChoices
            label="Turma"
            resource={rooms}
            value={registrationRoom}
            options={(rooms.data || [])
              .filter((room) => room.school_id === context.schoolId)
              .map((room) => ({ value: room.id, label: room.name }))}
            choose={(id) => {
              setRegistrationRoom(id);
              setChoosingRoom(false);
            }}
            back={() => setChoosingRoom(false)}
          />
        ) : step ? (
          <>
            <CharacteristicsForm value={characteristics} onChange={setCharacteristics} />
            <Action secondary title="Voltar aos dados básicos" onPress={() => setStep(0)} />
          </>
        ) : (
          <>
            <Copy muted>
              Comece pelos dados básicos. Adaptações são acessíveis sem informar diagnóstico.
            </Copy>
            <Field label={'Nome do ' + one} value={name} onChangeText={setName} maxLength={60} />
            <Field
              label="Nascimento (opcional, DD/MM/AAAA)"
              value={displayDate(birth)}
              onChangeText={(value) => setBirth(dateInput(value))}
              maxLength={10}
              inputMode="numeric"
            />
            {birth && parseDisplayDate(birth) === null ? (
              <Notice error text="Informe uma data válida, por exemplo 20/05/2018." />
            ) : null}
            {needsRoom && (
              <>
                <FilterChoice
                  label={'Turma do ' + one}
                  value={
                    rooms.data?.find((room) => room.id === registrationRoom)?.name ||
                    'Escolher turma na escola selecionada'
                  }
                  onPress={() => setChoosingRoom(true)}
                />
                {!registrationRoom && (
                  <Copy muted>
                    Escolha a turma para que o cadastro apareça na escola e nos relatórios desse
                    contexto.
                  </Copy>
                )}
                {rooms.error ? <Notice error text={rooms.error} /> : null}
              </>
            )}
            <Action
              secondary
              title="Informar necessidades e apoios (opcional)"
              onPress={() => setStep(1)}
            />
          </>
        )}
        <SaveState command={save} />
      </Sheet>
      <Sheet
        visible={!!selected}
        title={selected?.name || (teacherView ? 'Aluno' : 'Estudante')}
        close={() => setSelected(null)}
      >
        {selected && (
          <>
            {editing ? (
              <StudentProfile
                startEditing
                student={selected}
                changed={async () => {
                  setSelected(null);
                  await data.reload();
                }}
              />
            ) : (
              <>
                <Action
                  title="Abrir acompanhamento"
                  onPress={() => {
                    const s = selected;
                    setSelected(null);
                    open(s);
                  }}
                />
                {profession === 'teacher' && (
                  <Action
                    secondary
                    title="Atribuir aula"
                    onPress={() => {
                      const id = selected.id;
                      setSelected(null);
                      goTo(navigation, 'LessonLibrary', { studentId: id });
                    }}
                  />
                )}
                {selected.role === 'owner' && (
                  <>
                    <Action secondary title="Editar cadastro" onPress={() => setEditing(true)} />
                    <Action
                      secondary
                      title="Necessidades, comunicação e apoios"
                      onPress={() => go('Care')}
                    />
                    <Action
                      secondary
                      title="Gerenciar vínculos e permissões"
                      onPress={() => go('Links')}
                    />
                  </>
                )}
              </>
            )}
          </>
        )}
      </Sheet>
      <Sheet
        visible={accepting}
        title={'Vincular ' + one + ' por código'}
        close={() => setAccepting(false)}
      >
        <Copy muted>
          Informe o código de vínculo gerado pelo responsável ou gestor do cadastro. Aulas
          compartilhadas entre professores são aceitas em Aulas → Recebidas.
        </Copy>
        <Field
          label="Código do convite de vínculo"
          value={token}
          onChangeText={setToken}
          autoCapitalize="none"
        />
        <Action
          title="Aceitar vínculo"
          disabled={!token || save.busy}
          onPress={() =>
            void save.run('/invitations/accept', { token }, async () => {
              setAccepting(false);
              setToken('');
              await data.reload();
            })
          }
        />
        <SaveState command={save} />
      </Sheet>
    </View>
  );
}
