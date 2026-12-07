import { useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { tokens, useTheme } from '@/shared/theme/ThemeProvider';
import { useEntryIntent } from '@/features/onboarding/EntryIntent';

const choices = [
  { value: 'student', label: 'Estudante' },
  { value: 'teacher', label: 'Professor' },
] as const;

export function AccessTabs({ disabled = false }: { disabled?: boolean }) {
  const { intent, choose } = useEntryIntent();
  const { colors, preferences } = useTheme();
  const [focused, setFocused] = useState<number | null>(null);
  const refs = useRef<Array<View | null>>([]);
  const active = intent === 'manager' ? 'teacher' : intent;
  function keyboard(index: number, event: any) {
    if (disabled) return;
    const key = event.nativeEvent.key;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    const next = key === 'Home' ? 0 : key === 'End' ? 1 : 1 - index;
    choose(choices[next].value);
    (refs.current[next] as unknown as HTMLElement | null)?.focus();
  }
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Tipo de acesso"
      style={{
        flexDirection: 'row',
        padding: 4,
        gap: 4,
        borderRadius: 18,
        backgroundColor: colors.mutedSurface,
      }}
    >
      {choices.map((option, index) => {
        const selected = active === option.value;
        return (
          <Pressable
            key={option.value}
            ref={(element) => {
              refs.current[index] = element;
            }}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            nativeID={'eleva-access-' + option.value}
            accessibilityState={{ selected, disabled }}
            aria-selected={selected}
            aria-controls={Platform.OS === 'web' ? 'eleva-access-panel' : undefined}
            disabled={disabled}
            onPress={() => choose(option.value)}
            onFocus={() => setFocused(index)}
            onBlur={() => setFocused(null)}
            {...(Platform.OS === 'web'
              ? {
                  tabIndex:
                    selected || (index === 0 && !['student', 'teacher'].includes(active)) ? 0 : -1,
                  onKeyDown: (event: any) => keyboard(index, event),
                }
              : {})}
            style={({ pressed }) => ({
              flex: 1,
              minWidth: 0,
              minHeight: 52,
              paddingHorizontal: 8,
              paddingVertical: 12,
              borderRadius: 14,
              borderWidth: 2,
              borderColor:
                focused === index ? colors.focus : selected ? colors.primary : 'transparent',
              backgroundColor: selected ? colors.surface : 'transparent',
              justifyContent: 'center',
              opacity: disabled ? 0.6 : pressed ? 0.8 : 1,
            })}
          >
            <Text
              style={{
                textAlign: 'center',
                fontFamily: selected ? tokens.fontSemibold : tokens.fontMedium,
                fontSize: 16 * preferences.font_scale,
                color: selected ? colors.primary : colors.secondary,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
