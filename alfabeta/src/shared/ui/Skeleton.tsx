import { ActivityIndicator, View } from 'react-native';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Copy } from './index';
/**
 * Loading state for a screen or list: one centered indicator, announced to assistive tech.
 * With reduced motion the spinner is replaced by a still word, so nothing spins or flashes.
 */
export function Skeleton() {
  const { colors, reducedMotion } = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityLabel="Carregando"
      style={{ alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 40 }}
    >
      {reducedMotion ? (
        <Copy muted>Carregando…</Copy>
      ) : (
        <ActivityIndicator size="large" color={colors.primary} />
      )}
    </View>
  );
}
