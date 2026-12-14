import { useState, type PropsWithChildren } from 'react';
import {
  ScrollView,
  View,
  Text,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, tokens } from '@/shared/theme/ThemeProvider';
import { Copy, Action } from '@/shared/ui';
import { useEntryIntent } from '@/features/onboarding/EntryIntent';
import { AccessTabs } from './AccessTabs';
import { Mascot } from '@/shared/ui/learning';
import { useServerInfo } from '@/shared/http/capabilities';
import { PresentationRequest } from '@/features/demo/PresentationRequest';

export function PublicEntry({ children, busy = false }: PropsWithChildren<{ busy?: boolean }>) {
  const { colors, preferences } = useTheme();
  const { intent, choose } = useEntryIntent();
  const { width, fontScale } = useWindowDimensions();
  const server = useServerInfo();
  // Only an API that explicitly lacks the feature hides it; a slow answer never changes the screen.
  const canRequest = server?.capabilities?.presentation_requests !== false;
  const [requesting, setRequesting] = useState(false);
  const wide = width >= 900 && fontScale * preferences.font_scale <= 1.3;
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, padding: wide ? 40 : 20, justifyContent: 'center' }}
        >
          <View style={{ width: '100%', maxWidth: 1040, alignSelf: 'center', gap: wide ? 32 : 14 }}>
            {wide && (
              <Text
                accessibilityRole="header"
                aria-level={1}
                style={{
                  fontFamily: tokens.fontDisplay,
                  color: colors.primary,
                  fontSize: 32 * preferences.font_scale,
                  letterSpacing: -1.4,
                }}
              >
                eleva.
              </Text>
            )}
            <View
              style={{
                flexDirection: wide ? 'row' : 'column',
                gap: wide ? 56 : 14,
                alignItems: 'stretch',
              }}
            >
              {wide ? (
                <View
                  style={{
                    flex: 1,
                    borderRadius: 32,
                    backgroundColor: colors.hero,
                    padding: 36,
                    justifyContent: 'center',
                    gap: 24,
                  }}
                >
                  <Mascot size={200} />
                  <Text
                    style={{
                      fontFamily: tokens.fontHeading,
                      color: colors.onHero,
                      fontSize: 38 * preferences.font_scale,
                      lineHeight: 47 * preferences.font_scale,
                    }}
                  >
                    Pequenos passos.{'\n'}Grandes descobertas.
                  </Text>
                  <Text
                    style={{
                      fontFamily: tokens.fontFamily,
                      color: colors.heroMuted,
                      fontSize: 16 * preferences.font_scale,
                      lineHeight: 25 * preferences.font_scale,
                    }}
                  >
                    Alfabetização acompanhada para redes de ensino e escolas: aulas, trilhas e
                    registros para quem ensina, aprende e acompanha em casa.
                  </Text>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                  <Mascot size={56} />
                  <View style={{ flex: 1 }}>
                    <Text
                      accessibilityRole="header"
                      aria-level={1}
                      style={{
                        fontFamily: tokens.fontDisplay,
                        color: colors.primary,
                        fontSize: 30 * preferences.font_scale,
                        lineHeight: 36 * preferences.font_scale,
                        letterSpacing: -1.2,
                      }}
                    >
                      eleva.
                    </Text>
                    <Copy muted size="caption">
                      Alfabetização para redes e escolas.
                    </Copy>
                  </View>
                </View>
              )}
              <View
                style={{
                  flex: wide ? 1 : undefined,
                  minWidth: 0,
                  gap: 14,
                  justifyContent: 'center',
                }}
              >
                <AccessTabs disabled={busy} />
                <View
                  nativeID="eleva-access-panel"
                  {...(Platform.OS === 'web'
                    ? {
                        role: 'tabpanel' as const,
                        'aria-labelledby': ['student', 'teacher', 'manager'].includes(intent)
                          ? 'eleva-access-' + (intent === 'manager' ? 'teacher' : intent)
                          : undefined,
                      }
                    : {})}
                >
                  {children}
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: 4,
                  }}
                >
                  <Action
                    quiet
                    title={intent === 'guardian' ? 'Acesso da escola' : 'Sou responsável'}
                    disabled={busy}
                    onPress={() => choose(intent === 'guardian' ? 'teacher' : 'guardian')}
                  />
                  {canRequest && (
                    <Action
                      quiet
                      title="Solicitar uma apresentação"
                      disabled={busy}
                      onPress={() => setRequesting(true)}
                    />
                  )}
                </View>
              </View>
            </View>
          </View>
          <PresentationRequest visible={requesting} close={() => setRequesting(false)} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
