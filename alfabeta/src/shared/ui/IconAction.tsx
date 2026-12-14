import { useState } from 'react';
import { Pressable } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { controlHeight, decorativeProps } from './index';
export function IconAction({
  label,
  icon: Icon,
  onPress,
  disabled = false,
  bare = false,
  active = false,
  destructive = false,
}: {
  label: string;
  icon: LucideIcon;
  onPress: () => void;
  disabled?: boolean;
  /** No frame: for controls that live inside a field (e.g. show password). Target stays 52 px. */
  bare?: boolean;
  /** Visual highlight for active toggles or applied filters. */
  active?: boolean;
  destructive?: boolean;
}) {
  const { colors, preferences } = useTheme();
  const [focus, setFocus] = useState(false);
  const size = controlHeight(preferences.font_scale);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: active || undefined }}
      aria-pressed={active || undefined}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={({ pressed }) => ({
        minWidth: size,
        minHeight: size,
        borderWidth: 2,
        borderColor: focus
          ? colors.focus
          : bare
            ? 'transparent'
            : active
              ? colors.primary
              : destructive
                ? colors.error
                : colors.border,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed
          ? colors.primarySoft
          : bare
            ? 'transparent'
            : active
              ? colors.primarySoft
              : colors.surface,
        opacity: disabled ? 0.5 : 1,
      })}
    >
      <Icon
        color={destructive ? colors.error : colors.primary}
        size={20}
        {...decorativeProps}
      />
    </Pressable>
  );
}
