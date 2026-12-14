import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Platform, ScrollView, useWindowDimensions } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { useTheme, tokens } from '@/shared/theme/ThemeProvider';
import { decorativeProps } from '@/shared/ui';
import { House, Route, Users, UserRound, ChartColumn, School, BookOpen } from 'lucide-react-native';
export function TabNavigation({
  state,
  descriptors,
  navigation,
  insets,
  onHeightChange,
}: BottomTabBarProps & { onHeightChange?: (height: number) => void }) {
  const { colors, preferences } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const sidebar =
    Platform.OS === 'web' && width >= 1000 && preferences.font_scale * fontScale <= 1.25;
  const effectiveScale = preferences.font_scale * fontScale;
  const large = effectiveScale > 1.6 || (width < 480 && effectiveScale > 1.25) || width < 300;
  // Few destinations that do not fit in one row go to two rows instead of hiding the last one.
  const grid =
    large &&
    !sidebar &&
    state.routes.length <= 4 &&
    state.routes.length * Math.max(112, 76 * effectiveScale) > width;
  const scroll = useRef<ScrollView>(null);
  const positions = useRef<Record<string, number>>({});
  const refs = useRef<(View | null)[]>([]);
  const [focused, setFocused] = useState<string | null>(null);
  const current = state.routes[state.index].key;
  useEffect(() => {
    if (large && !sidebar)
      scroll.current?.scrollTo({
        x: Math.max(0, (positions.current[current] || 0) - width / 3),
        animated: false,
      });
  }, [current, large, sidebar, width]);
  if (
    ['Execute', 'LessonPlayer'].includes(
      getFocusedRouteNameFromRoute(state.routes[state.index]) || '',
    )
  )
    return null;
  function keyboard(index: number, e: any) {
    const key = e.nativeEvent.key;
    const offset =
      key === 'ArrowRight' || key === 'ArrowDown'
        ? 1
        : key === 'ArrowLeft' || key === 'ArrowUp'
          ? -1
          : 0;
    if (!offset && key !== 'Home' && key !== 'End') return;
    e.preventDefault();
    const next =
      key === 'Home'
        ? 0
        : key === 'End'
          ? state.routes.length - 1
          : (index + offset + state.routes.length) % state.routes.length;
    refs.current[next]?.focus();
  }
  const content = (
    <View
      onLayout={(event) => onHeightChange?.(sidebar ? 0 : event.nativeEvent.layout.height)}
      accessibilityRole="tablist"
      accessibilityLabel="Destinos principais"
      style={
        sidebar
          ? {
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 240,
              padding: 20,
              paddingTop: 32,
              gap: 10,
              backgroundColor: colors.surface,
              borderRightWidth: 1,
              borderColor: colors.divider,
            }
          : {
              flexDirection: 'row',
              flexWrap: grid ? 'wrap' : 'nowrap',
              width: grid ? width : undefined,
              borderTopWidth: 1,
              borderColor: colors.divider,
              backgroundColor: colors.surface,
              paddingBottom: Math.max(insets.bottom, 4),
              flexGrow: 1,
            }
      }
    >
      {sidebar && (
        <View style={{ padding: 14, marginBottom: 22, gap: 6 }}>
          <Text style={{ color: colors.primary, fontFamily: tokens.fontDisplay, fontSize: 34 }}>
            eleva.
          </Text>
          <Text style={{ color: colors.secondary, fontFamily: tokens.fontFamily, fontSize: 12 }}>
            Cada descoberta importa.
          </Text>
        </View>
      )}
      {state.routes.map((route, index) => {
        const selected = index === state.index;
        const label = descriptors[route.key].options.title || route.name;
        const Icon =
          (
            {
              Inicio: House,
              Estudantes: Users,
              Escolas: School,
              Aulas: BookOpen,
              Trilhas: Route,
              Relatórios: ChartColumn,
              Perfil: UserRound,
            } as Record<string, typeof House>
          )[route.name] || House;
        return (
          <Pressable
            key={route.key}
            ref={(el) => {
              refs.current[index] = el;
            }}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            aria-selected={selected}
            onLayout={(event) => {
              positions.current[route.key] = event.nativeEvent.layout.x;
            }}
            onFocus={() => {
              // No scrolling here: moving the bar while a finger or mouse is down swallows the tap.
              setFocused(route.key);
            }}
            onBlur={() => setFocused(null)}
            {...(Platform.OS === 'web' ? { onKeyDown: (e: any) => keyboard(index, e) } : {})}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!event.defaultPrevented) {
                const destinations: Record<string, string> = {
                  Inicio: 'Home',
                  Estudantes: 'Children',
                  Escolas: 'Schools',
                  Trilhas: 'Trails',
                  Relatórios: 'Reports',
                  Perfil: 'Profile',
                };
                // Returning to a tab restores its screen/form. Re-selecting the active tab returns home.
                if (!selected) navigation.navigate(route.name);
                else
                  navigation.navigate(route.name, {
                    screen:
                      destinations[route.name] ||
                      (route.name === 'Aulas' ? 'LessonLibrary' : 'Home'),
                  });
              }
            }}
            style={({ pressed }) => ({
              width: sidebar ? '100%' : undefined,
              flexBasis: sidebar ? undefined : grid ? '50%' : 0,
              flexGrow: sidebar ? undefined : 1,
              minWidth: sidebar
                ? 0
                : grid
                  ? 0
                  : large
                    ? state.routes.length <= 3
                      ? Math.floor(width / state.routes.length)
                      : Math.max(112, 76 * effectiveScale)
                    : tokens.touchTarget,
              minHeight: sidebar ? 60 : 68,
              flexDirection: sidebar ? 'row' : 'column',
              gap: sidebar ? 14 : 4,
              paddingHorizontal: sidebar ? 16 : 2,
              paddingVertical: 10,
              alignItems: 'center',
              justifyContent: sidebar ? 'flex-start' : 'center',
              borderWidth: 2,
              borderColor: focused === route.key ? colors.focus : 'transparent',
              borderRadius: sidebar ? 18 : 14,
              backgroundColor: selected ? colors.primarySoft : colors.surface,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Icon
              size={22}
              color={selected ? colors.primary : colors.secondary}
              {...decorativeProps}
            />
            <Text
              numberOfLines={1}
              style={{
                fontFamily: selected ? tokens.fontSemibold : tokens.fontMedium,
                fontSize: (sidebar ? 14 : 12) * preferences.font_scale,
                color: selected ? colors.primary : colors.text,
                textAlign: 'center',
                flexShrink: 1,
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
  return sidebar ? (
    content
  ) : (
    <ScrollView
      ref={scroll}
      horizontal
      bounces={false}
      showsHorizontalScrollIndicator={large}
      keyboardShouldPersistTaps="handled"
      style={{ flexGrow: 0, backgroundColor: colors.surface }}
      contentContainerStyle={{ flexGrow: 1 }}
      accessibilityHint={large ? 'Deslize para encontrar os demais destinos.' : undefined}
    >
      {content}
    </ScrollView>
  );
}
