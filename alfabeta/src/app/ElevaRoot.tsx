import React, { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, useWindowDimensions } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  useNavigationContainerRef,
  type ParamListBase,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Card, Copy, Action, Field, Notice, Loading } from '@/shared/ui';
import { ThemeProvider, useTheme } from '@/shared/theme/ThemeProvider';
import {
  betterAuthSession,
  authRequest,
  AuthError,
  resendVerification,
  verificationLinkNotice,
} from '@/features/auth/session';
import { repository, operationId } from '@/shared/http/repository';
import {
  StudentScreen,
  AssessmentScreen,
  ObservationScreen,
  TrailScreen,
  ExecuteScreen,
  HistoryScreen,
  AnalysisScreen,
  LinksScreen,
} from '@/features/learning/screens';
import type { Routes } from '@/features/learning/screens';
import { LibraryScreen, ClassroomsScreen } from '@/features/teaching/screens';
import { SettingsScreen } from '@/features/accessibility/SettingsScreen';
import { ResetPasswordGate } from '@/features/auth/ResetPasswordGate';
import { PublicEntry } from '@/features/auth/PublicEntry';
import { PasswordField } from '@/features/auth/PasswordField';
import { onSessionExpired } from '@/features/auth/session';
import { GuidanceScreen } from '@/features/guidance/GuidanceScreen';
import { TabNavigation } from './TabNavigation';
import { AccessibleErrorBoundary } from '@/shared/ui/AccessibleErrorBoundary';
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { JourneyPicker } from '@/features/onboarding/JourneyPicker';
import { EntryIntentProvider, useEntryIntent } from '@/features/onboarding/EntryIntent';
import { LearnerEntry } from '@/features/learners/EntryScreen';
import { DemoTour } from '@/features/demo/DemoTour';
import { LearnerWorkspace } from '@/features/learners/Workspace';
import {
  learnerSession,
  onLearnerChanged,
  type LearnerIdentity,
} from '@/features/learners/session';
import { type AdultJourney, journeyTabs } from '@/features/onboarding/journeys';
import { useFonts } from 'expo-font';
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import { Poppins_800ExtraBold } from '@expo-google-fonts/poppins/800ExtraBold';
import { OnboardingGate } from '@/features/onboarding/OnboardingGate';
import { withStudentAccess } from '@/features/learning/StudentAccess';
import { tokens } from '@/shared/theme/ThemeProvider';
import { WorkspaceProvider } from './Workspace';
import { GenerateScreen } from '@/features/lessons/GenerateScreen';
import { LibrasProvider } from '@/features/accessibility/GlobalLibras';
import { AssistantDock, ASSISTANT_DOCK_INSET, useSoftwareKeyboard } from './AssistantDock';
import { DashboardScreen, SchoolsScreen, AIHub } from '@/features/workspace/Dashboards';
import { ManagementScreen as ChildrenScreen } from '@/features/students/ManagementScreen';
import { ProfileScreen } from '@/features/auth/ProfileScreen';
import { CollectiveScreen } from '@/features/reports/CollectiveScreen';
import { HeaderBackButton } from '@react-navigation/elements';
import { TrailsCatalog, StudentCatalog } from '@/features/trails/CatalogScreen';
import { MapScreen } from '@/features/trails/MapScreen';
import { LessonScreen } from '@/features/trails/LessonScreen';
import { AuthorScreen } from '@/features/trails/AuthorScreen';
import { OverviewScreen } from '@/features/reports/OverviewScreen';
import { InvestigationScreen } from '@/features/reports/InvestigationScreen';
import { CareScreen } from '@/features/students/CareScreen';
import { BuilderScreen } from '@/features/lessons/BuilderScreen';
import { LessonLibraryScreen } from '@/features/lessons/LibraryScreen';
import { PlayerScreen } from '@/features/lessons/PlayerScreen';
import { AssignedScreen } from '@/features/lessons/AssignedScreen';

const ProtectedAssessment = withStudentAccess(AssessmentScreen);
const ProtectedObservation = withStudentAccess(ObservationScreen);
const ProtectedExecutor = withStudentAccess(ExecuteScreen);
const ProtectedLessonPlayer = withStudentAccess(PlayerScreen);

const StackNav = createNativeStackNavigator<Routes>();
const Tabs = createBottomTabNavigator();
function LearningNavigator({ initial = 'Home' }: { initial?: keyof Routes }) {
  const { colors, reducedMotion, preferences } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <StackNav.Navigator
      initialRouteName={initial}
      screenOptions={({ navigation, route }) => ({
        headerShown: route.name !== initial,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontFamily: tokens.fontSemibold,
          fontSize: 16 * preferences.font_scale,
        },
        headerShadowVisible: false,
        headerBackTitle: 'Voltar',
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
          paddingTop: route.name === initial || route.name === 'LessonBuilder' ? insets.top : 0,
        },
        animation: reducedMotion ? 'none' : 'default',
      })}
    >
      <StackNav.Screen
        name="Children"
        component={ChildrenScreen}
        options={{ title: 'Estudantes' }}
      />
      <StackNav.Screen name="Schools" component={SchoolsScreen} options={{ title: 'Escolas' }} />
      <StackNav.Screen name="Trails" component={TrailsCatalog} options={{ title: 'Trilhas' }} />
      <StackNav.Screen name="Reports" component={OverviewScreen} options={{ title: 'Panorama' }} />
      <StackNav.Screen
        name="TrailMap"
        component={MapScreen}
        options={{ title: 'Mapa da trilha' }}
      />
      <StackNav.Screen name="Lesson" component={LessonScreen} options={{ title: 'Aula' }} />
      <StackNav.Screen
        name="LessonBuilder"
        component={BuilderScreen}
        options={{ title: 'Ateliê de aulas', headerShown: false }}
      />
      <StackNav.Screen
        name="LessonLibrary"
        component={LessonLibraryScreen}
        options={{ title: 'Biblioteca de aulas' }}
      />
      <StackNav.Screen
        name="AssignedLessons"
        component={AssignedScreen}
        options={{ title: 'Aulas para explorar' }}
      />
      <StackNav.Screen
        name="LessonPlayer"
        component={ProtectedLessonPlayer}
        options={{ title: 'Nossa aula', gestureEnabled: false }}
      />
      <StackNav.Screen
        name="TrailAuthor"
        component={AuthorScreen}
        options={{ title: 'Ateliê de trilhas' }}
      />
      <StackNav.Screen
        name="Care"
        component={CareScreen}
        options={{ title: 'Comunicação e apoios' }}
      />
      <StackNav.Screen name="Profile" component={ProfileScreen} options={{ title: 'Perfil' }} />
      <StackNav.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Configurações' }}
      />
      <StackNav.Screen name="Library" component={LibraryScreen} options={{ title: 'Biblioteca' }} />
      <StackNav.Screen
        name="ClassroomManagement"
        component={ClassroomsScreen}
        options={{ title: 'Escolas e matrículas' }}
      />
      <StackNav.Screen
        name="Collective"
        component={CollectiveScreen}
        options={{ title: 'Relatório coletivo' }}
      />
      <StackNav.Screen name="AIHub" component={AIHub} options={{ title: 'Apoio com IA' }} />
      <StackNav.Screen
        name="LessonAI"
        component={GenerateScreen}
        options={{ title: 'Criar com IA' }}
      />
      <StackNav.Screen name="Home" component={DashboardScreen} options={{ title: 'Eleva' }} />
      <StackNav.Screen
        name="Student"
        component={StudentScreen}
        options={{ title: 'Acompanhamento' }}
      />
      <StackNav.Screen
        name="Assessment"
        component={ProtectedAssessment}
        options={{ title: 'Avaliação' }}
      />
      <StackNav.Screen
        name="Observation"
        component={ProtectedObservation}
        options={{ title: 'Observação' }}
      />
      <StackNav.Screen
        name="Trail"
        component={StudentCatalog}
        options={{ title: 'Trilhas do estudante' }}
      />
      <StackNav.Screen
        name="LegacyTrail"
        component={TrailScreen}
        options={{ title: 'Atividades anteriores' }}
      />
      <StackNav.Screen
        name="Execute"
        component={ProtectedExecutor}
        options={{ title: 'Atividade' }}
      />
      <StackNav.Screen name="History" component={HistoryScreen} options={{ title: 'Histórico' }} />
      <StackNav.Screen
        name="Report"
        component={InvestigationScreen}
        options={{ title: 'Relatório individual' }}
      />
      <StackNav.Screen
        name="Analysis"
        component={AnalysisScreen}
        options={{ title: 'Análise assistida' }}
      />
      <StackNav.Screen name="Links" component={LinksScreen} options={{ title: 'Vínculos' }} />
      <StackNav.Screen
        name="Guidance"
        component={GuidanceScreen}
        options={{ title: 'Orientações' }}
      />
    </StackNav.Navigator>
  );
}
function Root() {
  const { colors, dark, scope, preferences } = useTheme();
  const insets = useSafeAreaInsets();
  const navigationRef = useNavigationContainerRef<ParamListBase>();
  const keyboardOpen = useSoftwareKeyboard();
  const [tabBarHeight, setTabBarHeight] = useState(72);
  const [activeTab, setActiveTab] = useState('Inicio');
  const [activeScreen, setActiveScreen] = useState('Home');
  const dimensions = useWindowDimensions();
  const sidebar =
    Platform.OS === 'web' &&
    dimensions.width >= 1000 &&
    preferences.font_scale * dimensions.fontScale <= 1.25;
  const [account, setAccount] = useState<string | null>(null);
  const [learner, setLearner] = useState<LearnerIdentity | null>(null);
  const { intent } = useEntryIntent();
  const [registration, setRegistration] = useState<'loading' | 'open' | 'closed' | 'unavailable'>(
    'loading',
  );
  const staffEntry = intent === 'teacher' || intent === 'manager';
  const [profession, setProfession] = useState<'guardian' | 'teacher'>('guardian');
  const [journey, setJourney] = useState<AdultJourney | null>(null);
  const [availableJourneys, setAvailableJourneys] = useState<AdultJourney[]>([
    'guardian',
    'teacher',
  ]);
  const [displayName, setDisplayName] = useState('');
  const [booting, setBooting] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState('');
  const [noticeIsError, setNoticeIsError] = useState(true);
  const [verificationPending, setVerificationPending] = useState(false);
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [learnerEntering, setLearnerEntering] = useState(false);
  const authAction = useRef(false);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const notice = verificationLinkNotice(window.location.href);
    if (notice) {
      setError(notice);
      setNoticeIsError(true);
      setVerificationPending(true);
    }
  }, []);
  useEffect(() => {
    setExecuting(false);
    setActiveTab('Inicio');
    setActiveScreen('Home');
  }, [account, journey]);
  useEffect(() => {
    if (Platform.OS === 'web' && !account) document.title = 'Eleva';
  }, [account]);
  useEffect(
    () =>
      onSessionExpired(() => {
        void learnerSession.expire();
        setAccount(null);
        setExecuting(false);
        scope(null);
        setNoticeIsError(true);
        setError('Sua sessão expirou. Entre novamente.');
      }),
    [],
  );
  useEffect(
    () =>
      onLearnerChanged((value) => {
        setLearner(value);
        if (value) {
          setAccount(null);
          setPassword('');
          scope('learner:' + value.student.id, value.preferences);
        }
      }),
    [],
  );
  async function load(preferEntry = false) {
    const me = await repository.get<{
      id: string;
      preferences: object;
      profession: 'guardian' | 'teacher';
      display_name: string;
      available_journeys?: AdultJourney[];
      default_journey?: AdultJourney;
    }>('/me');
    const available = me.available_journeys || ['guardian', 'teacher'];
    const saved = await AsyncStorage.getItem('eleva.journey:' + me.id).catch(() => null);
    setAvailableJourneys(available);
    setDisplayName(me.display_name);
    const preferred =
      preferEntry && staffEntry
        ? me.default_journey || (me.profession === 'teacher' ? 'teacher' : saved)
        : preferEntry && intent === 'guardian'
          ? 'guardian'
          : saved || me.default_journey;
    setJourney(available.includes(preferred as AdultJourney) ? (preferred as AdultJourney) : null);
    setProfession(me.profession);
    scope(me.id, me.preferences);
    setAccount(me.id);
  }
  useEffect(() => {
    let alive = true;
    if (!account && !learner)
      void authRequest('/eleva-capabilities')
        .then((value) => {
          if (alive) setRegistration(value?.registration_open === true ? 'open' : 'closed');
        })
        .catch(() => {
          if (alive) setRegistration('unavailable');
        });
    return () => {
      alive = false;
    };
  }, [account, learner]);
  useEffect(() => {
    setMode('login');
    setPassword('');
    setVerificationPending(false);
    setError('');
  }, [intent]);
  async function chooseJourney(next: AdultJourney) {
    if (busy || !account || !availableJourneys.includes(next)) return;
    setBusy(true);
    setError('');
    try {
      if (next !== 'manager') {
        const profile = await repository.command<{ profession: 'teacher' | 'guardian' }>(
          '/me',
          {
            display_name: displayName,
            profession: next,
          },
          operationId(),
          'PATCH',
        );
        setProfession(profile.profession);
      }
      await AsyncStorage.setItem('eleva.journey:' + account, next);
      setJourney(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void learnerSession
      .restore()
      .then(async (student) => {
        if (student || (await learnerSession.blocksAdultRestore())) return;
        const value = await betterAuthSession.restore();
        if (value) await load();
      })
      .catch(() => {
        /* Sign-in remains usable when identity is offline. */
      })
      .finally(() => setBooting(false));
  }, []);
  async function login() {
    if (authAction.current) return;
    authAction.current = true;
    setBusy(true);
    setError('');
    setNoticeIsError(true);
    setVerificationPending(false);
    try {
      if (mode === 'reset') {
        await authRequest('/request-password-reset', {
          email: email.trim(),
          redirectTo: Platform.OS === 'web' ? window.location.origin : 'alfabeta://',
        });
        setNoticeIsError(false);
        setError('Se houver conta e envio de e-mail configurado, você receberá o link.');
      } else {
        if (mode === 'register') {
          if (registration !== 'open')
            throw new Error(
              'O cadastro por e-mail ainda não está liberado. A escola pode preparar seu acesso.',
            );
          const signed = await betterAuthSession.signUp(name.trim(), email.trim(), password);
          if (!signed) {
            setMode('login');
            setPassword('');
            setNoticeIsError(false);
            setVerificationPending(true);
            setError('Confira seu e-mail para confirmar a conta. Depois, entre com sua senha.');
            return;
          }
        } else await betterAuthSession.signIn(email.trim(), password);
        await learnerSession.clearForAdult();
        await load(true);
        setPassword('');
      }
    } catch (e) {
      if (e instanceof AuthError && e.code === 'EMAIL_NOT_VERIFIED') setVerificationPending(true);
      setError((e as Error).message);
    } finally {
      authAction.current = false;
      setBusy(false);
    }
  }
  async function sendConfirmation() {
    if (authAction.current) return;
    authAction.current = true;
    setBusy(true);
    setError('');
    try {
      await resendVerification(email.trim());
      setNoticeIsError(false);
      setError(
        'Se houver uma conta aguardando confirmação, enviaremos um novo link. Confira também o spam e use o e-mail mais recente.',
      );
    } catch (e) {
      setNoticeIsError(true);
      setError((e as Error).message);
    } finally {
      authAction.current = false;
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    setAccount(null);
    setExecuting(false);
    scope(null);
    setPassword('');
    try {
      await betterAuthSession.logout();
    } catch {
      setNoticeIsError(true);
      setError(
        'Sessão local encerrada. O servidor de identidade não confirmou a saída; reconecte para revogar a sessão.',
      );
    } finally {
      setBusy(false);
    }
  }
  const navTheme = {
    ...(dark ? DarkTheme : DefaultTheme),
    colors: {
      ...(dark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      primary: colors.primary,
      border: colors.border,
      notification: colors.primary,
    },
  };
  return (
    <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {booting ? (
        <Loading />
      ) : learner ? (
        <LearnerWorkspace
          identity={learner}
          exit={() => {
            void learnerSession
              .exit()
              .catch((e) => setError((e as Error).message))
              .finally(() => scope(null));
          }}
        />
      ) : !account ? (
        <PublicEntry busy={busy || learnerEntering}>
          {intent === 'student' ? (
            <LearnerEntry onBusyChange={setLearnerEntering} />
          ) : intent === 'demo' ? (
            <DemoTour />
          ) : (
            <Card>
              <Copy heading>
                {mode === 'register'
                  ? 'Criar conta'
                  : mode === 'reset'
                    ? 'Recuperar acesso'
                    : staffEntry
                      ? 'Acesso da escola'
                      : 'Que bom ter você aqui'}
              </Copy>
              <Copy muted>
                {mode === 'register'
                  ? 'Comece a acompanhar novas descobertas.'
                  : mode === 'reset'
                    ? 'Enviaremos as instruções para o seu e-mail.'
                    : staffEntry
                      ? 'Entre com o e-mail e a senha do seu acesso escolar. Professores e gestores usam esta mesma entrada.'
                      : 'Acesse suas aulas e acompanhamentos.'}
              </Copy>
              {mode === 'register' && (
                <Field label="Seu nome" value={name} onChangeText={setName} maxLength={100} />
              )}
              <Field
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              {mode !== 'reset' && (
                <PasswordField
                  value={password}
                  onChangeText={setPassword}
                  registering={mode === 'register'}
                />
              )}
              <Action
                title={
                  busy
                    ? 'Aguarde…'
                    : mode === 'register'
                      ? 'Criar minha conta'
                      : mode === 'reset'
                        ? 'Solicitar recuperação'
                        : 'Entrar'
                }
                disabled={
                  busy ||
                  !email.trim() ||
                  (mode !== 'reset' && !password) ||
                  (mode === 'register' && (!name.trim() || password.length < 10))
                }
                onPress={() => void login()}
              />
              {(!staffEntry || mode !== 'login') && (
                <Action
                  secondary
                  quiet
                  title={mode === 'login' ? 'Criar uma conta' : 'Voltar para entrar'}
                  disabled={busy || (mode === 'login' && registration !== 'open')}
                  onPress={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    setError('');
                    setVerificationPending(false);
                  }}
                />
              )}
              {mode === 'login' && staffEntry && (
                <Copy muted size="caption">
                  Ainda não recebeu seu acesso? Solicite à coordenação da escola. A visão de gestão
                  é liberada pelos vínculos institucionais da conta.
                </Copy>
              )}
              {mode === 'login' && !staffEntry && registration !== 'open' && (
                <Notice
                  text={
                    registration === 'loading'
                      ? 'Conferindo disponibilidade do cadastro…'
                      : registration === 'unavailable'
                        ? 'Não foi possível conferir o cadastro agora. Tente novamente mais tarde. Contas existentes podem entrar.'
                        : 'O cadastro por e-mail aguarda ativação do envio neste ambiente. Contas existentes continuam funcionando.'
                  }
                />
              )}
              {mode === 'login' && (
                <Action
                  secondary
                  quiet
                  title="Esqueci minha senha"
                  onPress={() => setMode('reset')}
                />
              )}
              {mode === 'login' && verificationPending && (
                <Action
                  secondary
                  quiet
                  title="Reenviar confirmação de e-mail"
                  disabled={busy || !email.trim()}
                  onPress={() => void sendConfirmation()}
                />
              )}
            </Card>
          )}
          {!!error && <Notice text={error} error={noticeIsError} />}
        </PublicEntry>
      ) : !journey ? (
        <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
          <JourneyPicker
            available={availableJourneys}
            choose={(next) => void chooseJourney(next)}
            busy={busy}
            error={error}
          />
        </SafeAreaView>
      ) : (
        <WorkspaceProvider
          key={account + ':' + journey}
          account={account}
          profession={profession}
          displayName={displayName}
          journey={journey}
          changeJourney={() => {
            setBusy(true);
            setError('');
            void load()
              .catch((e) => {
                setAvailableJourneys(['guardian', 'teacher']);
                setError((e as Error).message);
              })
              .finally(() => {
                setJourney(null);
                setBusy(false);
              });
          }}
          logout={() => void logout()}
          profileChanged={load}
        >
          <NavigationContainer
            ref={navigationRef}
            theme={navTheme}
            onStateChange={(state) => {
              setActiveTab(state?.routes[state.index || 0]?.name || 'Inicio');
              let active: any = state;
              let name = '';
              while (active?.routes) {
                const route = active.routes[active.index || 0];
                name = route.name;
                active = route.state;
              }
              setExecuting(name === 'Execute' || name === 'LessonPlayer');
              setActiveScreen(name);
            }}
          >
            <Tabs.Navigator
              tabBar={(props) => <TabNavigation {...props} onHeightChange={setTabBarHeight} />}
              sceneContainerStyle={{
                marginLeft: sidebar && !executing ? 240 : 0,
                paddingBottom: keyboardOpen ? 0 : ASSISTANT_DOCK_INSET,
              }}
              screenOptions={{ headerShown: false }}
            >
              {journeyTabs[journey].map((tab) => (
                <Tabs.Screen
                  key={tab.name}
                  name={tab.name}
                  options={{ title: tab.title || tab.name }}
                >
                  {() => <LearningNavigator initial={tab.screen as keyof Routes} />}
                </Tabs.Screen>
              ))}
            </Tabs.Navigator>
            {!keyboardOpen && (
              <AssistantDock
                bottomInset={executing || sidebar ? insets.bottom : tabBarHeight}
                showAI={!executing}
                aiSelected={activeScreen === 'AIHub'}
                openAI={() => {
                  if (navigationRef.isReady() && activeScreen !== 'AIHub')
                    navigationRef.navigate(activeTab, { screen: 'AIHub' });
                }}
              />
            )}
          </NavigationContainer>
        </WorkspaceProvider>
      )}
    </SafeAreaView>
  );
}
export function ElevaRoot() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <ThemeProvider>
        <LibrasProvider>
          <AccessibleErrorBoundary>
            <ResetPasswordGate>
              {fontsLoaded || fontError ? (
                <EntryIntentProvider>
                  <OnboardingGate>
                    <Root />
                  </OnboardingGate>
                </EntryIntentProvider>
              ) : (
                <Loading />
              )}
            </ResetPasswordGate>
          </AccessibleErrorBoundary>
        </LibrasProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
