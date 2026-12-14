import { View, Text } from 'react-native';
import { goTo } from '@/app/go';
import { BookOpen, Users, Plus, ChartColumn, ArrowRight, KeyRound } from 'lucide-react-native';
import { Page, Card, Copy, Action } from '@/shared/ui';
import { Mascot, MenuRow, SectionTitle } from '@/shared/ui/learning';
import { ManagerHome } from './ManagerHome';
import { ScreenTitle } from '@/shared/ui/presentation';
import { useTheme, tokens } from '@/shared/theme/ThemeProvider';
import { useResource } from '@/shared/data/hooks';
import { LoadState } from '@/shared/ui/ResourceState';
import type { PageResult } from '@/shared/data/paged';
import type { Student } from '@/shared/contracts';
import type { ScreenProps } from '@/app/routes';
import { useWorkspace } from '@/app/Workspace';
import { TeacherHome } from './TeacherHome';
import { SchoolWorkspace } from './SchoolWorkspace';
export { AIHubScreen as AIHub } from './AIHubScreen';

export function Initial({ name, size = 52 }: { name: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{ color: colors.primary, fontFamily: tokens.fontHeading, fontSize: size * 0.36 }}
      >
        {name
          .split('·')[0]
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((s) => s[0])
          .join('')}
      </Text>
    </View>
  );
}
export function DashboardScreen(props: ScreenProps<'Home'>) {
  const { journey } = useWorkspace();
  return journey === 'manager' ? (
    <ManagerHome {...props} />
  ) : journey === 'teacher' ? (
    <TeacherHome {...props} />
  ) : (
    <GuardianHome {...props} />
  );
}
function GuardianHome({ navigation }: ScreenProps<'Home'>) {
  const { colors, preferences } = useTheme();
  const { update, displayName } = useWorkspace();
  const students = useResource<PageResult<Student>>('/students-page?limit=4');
  const items = students.data?.items || [];
  const total = students.data?.total ?? items.length;
  const isEmpty = !!students.data && items.length === 0;
  const singleStudent = items.length === 1 && total === 1 ? items[0] : null;
  function openStudent(student: Student) {
    update({ studentId: student.id });
    navigation.navigate('Student', { student });
  }
  return (
    <Page>
      <ScreenTitle
        title={displayName ? 'Olá, ' + displayName.split(' ')[0] + '.' : 'Seu acompanhamento'}
        subtitle={
          isEmpty
            ? 'Adicione um estudante ou aceite um convite para começar.'
            : 'Acompanhe cada descoberta no seu ritmo.'
        }
      />
      <LoadState resource={students} />
      {isEmpty && (
        <>
          <View style={{ backgroundColor: colors.hero, borderRadius: 28, padding: 24, gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1, gap: 8 }}>
                <Text
                  style={{
                    color: colors.onHero,
                    fontFamily: tokens.fontHeading,
                    fontSize: 24 * preferences.font_scale,
                    lineHeight: 32 * preferences.font_scale,
                  }}
                >
                  Sua primeira jornada
                </Text>
                <Text
                  style={{
                    color: colors.heroMuted,
                    fontFamily: tokens.fontFamily,
                    fontSize: 14 * preferences.font_scale,
                    lineHeight: 22 * preferences.font_scale,
                  }}
                >
                  O Lumi acompanha vocês, uma descoberta por vez. Cadastre quem você acompanha para
                  liberar trilhas e relatórios.
                </Text>
              </View>
              <Mascot size={80} />
            </View>
            <Action
              secondary
              icon={Plus}
              title="Adicionar estudante"
              onPress={() => goTo(navigation, 'Children', { add: Date.now() })}
            />
          </View>
          <Action
            secondary
            icon={KeyRound}
            title="Vincular estudante por código"
            onPress={() => goTo(navigation, 'Children', { invite: Date.now() })}
          />
        </>
      )}
      {singleStudent && (
        <>
          <SectionTitle title="Próximo passo" />
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Initial name={singleStudent.name} size={52} />
              <View style={{ flex: 1, gap: 4 }}>
                <Copy heading>{singleStudent.name}</Copy>
                <Copy muted size="caption">
                  {singleStudent.next_step === 'assessment'
                    ? 'Ponto de partida pendente'
                    : (singleStudent.completed_tasks || 0) +
                      (singleStudent.completed_tasks === 1
                        ? ' tarefa concluída'
                        : ' tarefas concluídas')}
                </Copy>
              </View>
            </View>
            <Action
              icon={ArrowRight}
              title={
                singleStudent.next_step === 'assessment'
                  ? 'Iniciar ponto de partida'
                  : 'Continuar acompanhamento'
              }
              onPress={() => openStudent(singleStudent)}
            />
          </Card>
        </>
      )}
      {!isEmpty && !singleStudent && items.length > 0 && (
        <>
          <SectionTitle title="Seus estudantes" detail="Escolha quem acompanhar agora." />
          {items.map((student) => (
            <MenuRow
              key={student.id}
              icon={Users}
              title={student.name}
              detail={
                student.next_step === 'assessment'
                  ? 'Conhecer o ponto de partida'
                  : (student.completed_tasks || 0) +
                    (student.completed_tasks === 1 ? ' tarefa concluída' : ' tarefas concluídas') +
                    ' · abrir jornada'
              }
              onPress={() => openStudent(student)}
            />
          ))}
          {!!students.data && total > items.length && (
            <Action
              secondary
              title="Ver todos os estudantes"
              onPress={() => goTo(navigation, 'Children')}
            />
          )}
        </>
      )}
      <SectionTitle title="Resultados e apoio" />
      <MenuRow
        icon={ChartColumn}
        title="Relatórios e resultados"
        detail="Histórico e evolução dos estudantes vinculados"
        onPress={() => goTo(navigation, 'Reports')}
      />
      <MenuRow
        icon={BookOpen}
        title="Orientações pedagógicas"
        detail="Ideias e conteúdos para apoiar a rotina em casa"
        onPress={() => navigation.navigate('Library')}
      />
    </Page>
  );
}
export function SchoolsScreen({ navigation }: ScreenProps<'Schools'>) {
  return <SchoolWorkspace navigation={navigation} />;
}
