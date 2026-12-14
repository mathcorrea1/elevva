import { Image, View } from 'react-native';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Initial } from '@/features/workspace/Dashboards';

/** Profile photo when the account has one (small data URI from the API); initials otherwise. */
export function Avatar({
  name,
  uri,
  size = 64,
}: {
  name: string;
  uri?: string | null;
  size?: number;
}) {
  const { colors } = useTheme();
  if (!uri || !/^data:image\/(jpeg|png|webp);base64,/.test(uri))
    return <Initial name={name || 'E'} size={size} />;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        overflow: 'hidden',
        backgroundColor: colors.primarySoft,
      }}
    >
      <Image
        source={{ uri }}
        accessible={false}
        accessibilityIgnoresInvertColors
        style={{ width: size, height: size }}
      />
    </View>
  );
}
