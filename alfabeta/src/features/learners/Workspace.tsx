import { createContext, useContext, useState } from 'react';
import { View, Text, useWindowDimensions, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { HeaderBackButton } from '@react-navigation/elements';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, Route, Settings, LogOut } from 'lucide-react-native';
import { Page, Card, Copy, Action } from '@/shared/ui';
import { Badge, Mascot, MenuRow } from '@/shared/ui/learning';
import { ScreenTitle } from '@/shared/ui/presentation';
import { LoadState } from '@/shared/ui/ResourceState';
import { useResource } from '@/shared/data/hooks';
import { useTheme, tokens } from '@/shared/theme/ThemeProvider';
import { Reading } from '@/features/accessibility/Reading';
import { SettingsScreen } from '@/features/accessibility/SettingsScreen';
import { MapScreen } from '@/features/trails/MapScreen';
import { LessonScreen } from '@/features/trails/LessonScreen';
import { PlayerScreen } from '@/features/lessons/PlayerScreen';
import { AssignedScreen } from '@/features/lessons/AssignedScreen';
import { ExecuteScreen } from '@/features/activities/ExecuteScreen';
import { TabNavigation } from '@/app/TabNavigation';
import { AssistantDock, ASSISTANT_DOCK_INSET, useSoftwareKeyboard } from '@/app/AssistantDock';
import { Sheet } from '@/shared/ui/Sheet';
import type { Routes, ScreenProps } from '@/app/routes';
import type { Assignment } from '@/shared/contracts';
import type { Enrollment } from '@/features/trails/types';
import type { LearnerIdentity } from './session';

const Identity = createContext<LearnerIdentity | null>(null);
function useLearner() {
  const value = useContext(Identity);
  if (!value) throw new Error('Learner workspace required');
  return value;
}
type Home = {
  next_task: (Assignment & { state: string; runner?: string }) | null;
  completed_tasks: number;
  total_tasks: number;
  assessment_required: boolean;
  achievements: { id: string; title: string }[];
};
function LearnerHome({ navigation }: ScreenProps<'Home'>) {
  const { student } = useLearner();
  const data = useResource<Home>('/home');
  const next = data.data?.next_task;
  return (
    <Page>
      <ScreenTitle title={'Oi, ' + student.name + '!'} subtitle="Uma descoberta de cada vez." />
      <LoadState resource={data} />
      {data.data && (
        <>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Mascot size={84} />
              <View style={{ flex: 1 }}>
                <Copy heading>
                  {next
                    ? 'Vamos continuar?'
                    : data.data.total_tasks
                      ? 'Você fez novas descobertas!'
                      : 'Seu caminho está começando.'}
                </Copy>
              </View>
            </View>
            {next ? (
              <>
                <Copy>{next.title}</Copy>
                <Reading text={'Vamos aprender? ' + next.title} />
                <Action
                  icon={BookOpen}
                  title={
                    next.state === 'in_progress' ? 'Continuar minha aula' : 'Começar minha aula'
                  }
                  onPress={() =>
                    next.runner === 'screens'
                      ? navigation.navigate('LessonPlayer', { student, assignment: next })
                      : navigation.navigate('Execute', { student, assignment: next })
                  }
                />
              </>
            ) : (
              <Copy muted>
                {data.data.assessment_required
                  ? 'Seu professor ou responsável vai preparar o ponto de partida. Peça ajuda a ele.'
                  : data.data.total_tasks
                    ? 'Você pode explorar suas trilhas novamente.'
                    : 'Peça ao seu professor ou responsável uma aula para explorar.'}
              </Copy>
            )}
          </Card>
          <Badge
            text={
              data.data.completed_tasks +
              (data.data.completed_tasks === 1 ? ' atividade concluída' : ' atividades concluídas')
            }
          />
          <MenuRow
            icon={BookOpen}
            title="Minhas aulas"
            detail="Aulas preparadas para você"
            onPress={() => navigation.navigate('AssignedLessons', { student })}
          />
          <MenuRow
            icon={Route}
            title="Minhas trilhas"
            detail="Cada aula é um novo passo"
            onPress={() => navigation.navigate('Trails')}
          />
          {data.data.achievements.map((a) => (
            <Badge key={a.id} text={a.title} />
          ))}
        </>
      )}
    </Page>
  );
}
function LearnerTrails({ navigation }: ScreenProps<'Trails'>) {
  const { student } = useLearner();
  const paths = useResource<Enrollment[]>('/students/' + student.id + '/trails');
  return (
    <Page>
      <ScreenTitle title="Minhas trilhas" subtitle="Seu caminho, no seu ritmo." />
      <LoadState resource={paths} />
      {paths.data?.map((path) => (
        <MenuRow
          key={path.id}
          icon={Route}
          title={path.title}
          detail={path.completed_lessons + ' de ' + path.total_lessons + ' aulas concluídas'}
          onPress={() => navigation.navigate('TrailMap', { student, enrollmentId: path.id })}
        />
      ))}
      {paths.data?.length === 0 && (
        <Card>
          <Mascot size={100} />
          <Copy heading>Uma nova trilha vem aí.</Copy>
          <Copy>
            Seu professor ou responsável pode preparar seu próximo caminho. As aulas disponíveis
            também aparecem em Aprender.
          </Copy>
        </Card>
      )}
    </Page>
  );
}
function LearnerSettings() {
  return <SettingsScreen audience="learner" />;
}
function LearnerProfile({ navigation, exit }: ScreenProps<'Profile'> & { exit: () => void }) {
  const { student } = useLearner();
  const [confirm, setConfirm] = useState(false);
  return (
    <Page>
      <ScreenTitle title="Perfil" />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Mascot size={72} />
          <View style={{ flex: 1, gap: 8 }}>
            <Copy heading>{student.name}</Copy>
            <Badge text="Estudante" />
          </View>
        </View>
      </Card>
      <MenuRow
        icon={Settings}
        title="Configurações"
        detail="Texto, cores, áudio e Libras"
        onPress={() => navigation.navigate('Settings')}
      />
      <Action
        secondary
        destructive
        icon={LogOut}
        title="Sair da conta"
        onPress={() => setConfirm(true)}
      />
      <Sheet visible={confirm} title="Sair do Eleva?" close={() => setConfirm(false)}>
        <Copy>
          Suas respostas salvas continuam aqui. Para voltar, entre com seu usuário e senha.
        </Copy>
        <Action title="Continuar aprendendo" onPress={() => setConfirm(false)} />
        <Action secondary destructive icon={LogOut} title="Sair da conta" onPress={exit} />
      </Sheet>
    </Page>
  );
}
const Stack = createNativeStackNavigator<Routes>();
const Tabs = createBottomTabNavigator();
function LearningStack({
  initial,
  exit,
}: {
  initial: 'Home' | 'Trails' | 'Profile';
  exit: () => void;
}) {
  const { colors, preferences, reducedMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <Stack.Navigator
      initialRouteName={initial}
      screenOptions={({ route, navigation }) => ({
        headerShown: route.name !== initial,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontFamily: tokens.fontSemibold,
          fontSize: 16 * preferences.font_scale,
        },
        headerShadowVisible: false,
        // One line with an ellipsis: the native header has a fixed height and a second line overlaps the content.
        headerTitle: ({ children }) => (
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              flexShrink: 1,
              // Leaves room for the enlarged back button.
              maxWidth: Math.max(120, width - 160),
              color: colors.text,
              fontFamily: tokens.fontSemibold,
              fontSize: 16 * preferences.font_scale,
            }}
          >
            {children}
          </Text>
        ),
        animation: reducedMotion ? 'none' : 'default',
        headerLeft:
          Platform.OS === 'web'
            ? (props) =>
                props.canGoBack ? (
                  <HeaderBackButton
                    {...props}
                    onPress={navigation.goBack}
                    accessibilityLabel="Voltar"
                    labelVisible={false}
                  />
                ) : null
            : undefined,
        contentStyle: {
          backgroundColor: colors.background,
          paddingTop: route.name === initial ? insets.top : 0,
        },
      })}
    >
      <Stack.Screen name="Home" component={LearnerHome} options={{ title: 'Aprender' }} />
      <Stack.Screen name="Trails" component={LearnerTrails} options={{ title: 'Minhas trilhas' }} />
      <Stack.Screen name="Profile" options={{ title: 'Meu espaço' }}>
        {(props) => <LearnerProfile {...props} exit={exit} />}
      </Stack.Screen>
      <Stack.Screen
        name="Settings"
        component={LearnerSettings}
        options={{ title: 'Do seu jeito' }}
      />
      <Stack.Screen name="TrailMap" component={MapScreen} options={{ title: 'Minha trilha' }} />
      <Stack.Screen name="Lesson" component={LessonScreen} options={{ title: 'Minha aula' }} />
      <Stack.Screen
        name="AssignedLessons"
        component={AssignedScreen}
        options={{ title: 'Minhas aulas' }}
      />
      <Stack.Screen
        name="LessonPlayer"
        component={PlayerScreen}
        options={{ title: 'Vamos aprender', gestureEnabled: false }}
      />
      <Stack.Screen
        name="Execute"
        component={ExecuteScreen}
        options={{ title: 'Vamos aprender', gestureEnabled: false }}
      />
    </Stack.Navigator>
  );
}
export function LearnerWorkspace({
  identity,
  exit,
}: {
  identity: LearnerIdentity;
  exit: () => void;
}) {
  const { colors, dark, preferences } = useTheme();
  const dimensions = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboard = useSoftwareKeyboard();
  const [height, setHeight] = useState(72);
  const [executing, setExecuting] = useState(false);
  const sidebar =
    Platform.OS === 'web' &&
    dimensions.width >= 1000 &&
    preferences.font_scale * dimensions.fontScale <= 1.25;
  const theme = dark ? DarkTheme : DefaultTheme;
  return (
    <Identity.Provider value={identity}>
      <NavigationContainer
        theme={{
          ...theme,
          colors: {
            ...theme.colors,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            border: colors.border,
            primary: colors.primary,
          },
        }}
        onStateChange={(state) => {
          // Each tab keeps its stack under `state`; the active screen is the innermost one.
          let route: any = state?.routes[state.index || 0];
          while (route?.state) route = route.state.routes[route.state.index ?? 0];
          setExecuting(route?.name === 'LessonPlayer' || route?.name === 'Execute');
        }}
      >
        <Tabs.Navigator
          tabBar={(props) => <TabNavigation {...props} onHeightChange={setHeight} />}
          screenOptions={{ headerShown: false }}
          sceneContainerStyle={{
            marginLeft: sidebar && !executing ? 240 : 0,
            paddingBottom: keyboard ? 0 : ASSISTANT_DOCK_INSET,
          }}
        >
          <Tabs.Screen name="Inicio" options={{ title: 'Aprender' }}>
            {() => <LearningStack initial="Home" exit={exit} />}
          </Tabs.Screen>
          <Tabs.Screen name="Trilhas">
            {() => <LearningStack initial="Trails" exit={exit} />}
          </Tabs.Screen>
          <Tabs.Screen name="Perfil" options={{ title: 'Meu espaço' }}>
            {() => <LearningStack initial="Profile" exit={exit} />}
          </Tabs.Screen>
        </Tabs.Navigator>
        {!keyboard && (
          <AssistantDock
            showAI={false}
            openAI={() => {}}
            bottomInset={executing || sidebar ? insets.bottom : height}
          />
        )}
      </NavigationContainer>
    </Identity.Provider>
  );
}
