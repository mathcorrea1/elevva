import { useWindowDimensions } from 'react-native';
import { Header, HeaderBackButton } from '@react-navigation/elements';
import type { NativeStackHeaderProps } from '@react-navigation/native-stack';
import { useTheme, tokens } from '@/shared/theme/ThemeProvider';

/** Android's top inset is owned by the root SafeAreaView, including custom screens.
 * Keep the toolbar inside that area instead of mixing native window/header insets.
 */
export function AndroidHeader({ navigation, route, options, back }: NativeStackHeaderProps) {
  const { colors, preferences } = useTheme();
  const { fontScale } = useWindowDimensions();
  return (
    <Header
      title={options.title || route.name}
      headerStatusBarHeight={0}
      headerStyle={{
        backgroundColor: colors.surface,
        height: Math.max(56, Math.ceil(24 * preferences.font_scale * fontScale + 24)),
      }}
      headerTitleStyle={{
        color: colors.text,
        fontFamily: tokens.fontSemibold,
        fontSize: 16 * preferences.font_scale,
      }}
      headerTintColor={colors.text}
      headerTitle={options.headerTitle}
      headerRight={
        options.headerRight
          ? (props) => options.headerRight!({ ...props, canGoBack: !!back })
          : undefined
      }
      headerShadowVisible={false}
      headerLeft={
        options.headerLeft
          ? (props) => options.headerLeft!({ ...props, canGoBack: !!back })
          : back
            ? (props) => (
                <HeaderBackButton
                  {...props}
                  onPress={navigation.goBack}
                  accessibilityLabel="Voltar"
                  labelVisible={false}
                  style={{ minHeight: 48, minWidth: 48 }}
                />
              )
            : undefined
      }
    />
  );
}
