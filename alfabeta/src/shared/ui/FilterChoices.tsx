import { useMemo, useState } from 'react';
import { View, Pressable, Platform } from 'react-native';
import { ChevronRight, Check, X, SlidersHorizontal } from 'lucide-react-native';
import { Copy, Field, Action, decorativeProps } from './index';
import { IconAction } from './IconAction';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { LoadState } from './ResourceState';

export type FilterOption = { value: string; label: string; detail?: string };
export const foldSearch = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');

export function FilterChoice({
  label,
  value,
  onPress,
  disabled = false,
}: {
  label: string;
  value: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label + ': ' + value}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={({ pressed }) => ({
        minHeight: 64,
        borderRadius: 14,
        padding: 14,
        gap: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: focus ? colors.focus : colors.divider,
        backgroundColor: pressed ? colors.primarySoft : colors.surface,
        opacity: disabled ? 0.65 : 1,
      })}
    >
      <View style={{ flex: 1, gap: 3 }}>
        <Copy muted size="caption">
          {label}
        </Copy>
        <Copy>{value}</Copy>
      </View>
      <ChevronRight
        size={18}
        color={colors.secondary}
        aria-hidden
        accessible={Platform.OS === 'web' ? undefined : false}
      />
    </Pressable>
  );
}

/** Selection stays in the existing sheet: no stacked dialogs or giant pill clouds. */
export function FilterChoices({
  label,
  options,
  value,
  choose,
  back,
  resource,
}: {
  label: string;
  options: FilterOption[];
  value: string;
  choose: (value: string) => void;
  back: () => void;
  resource?: { loading: boolean; error: string; reload: () => Promise<void> };
}) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(30);
  const filtered = useMemo(
    () =>
      options.filter((o) =>
        foldSearch(o.label + ' ' + (o.detail || '')).includes(foldSearch(query.trim())),
      ),
    [options, query],
  );
  if (resource && (resource.loading || resource.error))
    return (
      <>
        <Action quiet title="Voltar aos filtros" onPress={back} />
        <LoadState resource={resource} />
      </>
    );
  return (
    <>
      <Action quiet title="Voltar aos filtros" onPress={back} />
      <Field
        label={'Buscar ' + label.toLocaleLowerCase('pt-BR')}
        value={query}
        autoFocus
        onChangeText={(text) => {
          setQuery(text);
          setLimit(30);
        }}
        maxLength={120}
      />
      <Copy muted size="caption">
        {filtered.length} {filtered.length === 1 ? 'opção disponível' : 'opções disponíveis'}
      </Copy>
      {filtered.slice(0, limit).map((option) => (
        <OptionRow
          key={option.value}
          option={option}
          selected={option.value === value}
          choose={() => choose(option.value)}
        />
      ))}
      {!filtered.length && <Copy>Nenhum resultado. Tente outro nome ou limpe a busca.</Copy>}
      {filtered.length > limit && (
        <Action secondary title="Mostrar mais opções" onPress={() => setLimit(limit + 30)} />
      )}
      {!!query && <Action quiet title="Limpar busca" onPress={() => setQuery('')} />}
      <View style={{ height: 1, backgroundColor: colors.divider }} />
    </>
  );
}

function OptionRow({
  option,
  selected,
  choose,
}: {
  option: FilterOption;
  selected: boolean;
  choose: () => void;
}) {
  const { colors } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={option.label}
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={choose}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={({ pressed }) => ({
        minHeight: 52,
        padding: 12,
        gap: 12,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: focus ? colors.focus : selected ? colors.primary : colors.divider,
        backgroundColor: selected || pressed ? colors.primarySoft : colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
      })}
    >
      <View style={{ flex: 1 }}>
        <Copy>{option.label}</Copy>
        {!!option.detail && (
          <Copy muted size="caption">
            {option.detail}
          </Copy>
        )}
      </View>
      {selected && (
        <Check
          size={20}
          color={colors.primary}
          aria-hidden
          accessible={Platform.OS === 'web' ? undefined : false}
        />
      )}
    </Pressable>
  );
}

export function FilterChip({ label, remove }: { label: string; remove: () => void }) {
  const { colors } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={'Remover filtro: ' + label}
      onPress={remove}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingHorizontal: 10,
        paddingVertical: 8,
        gap: 8,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: focus ? colors.focus : colors.divider,
        flexDirection: 'row',
        alignItems: 'center',
        maxWidth: '100%',
        backgroundColor: pressed ? colors.mutedSurface : colors.primarySoft,
      })}
    >
      <Copy size="caption">{label}</Copy>
      <X size={16} color={colors.primary} {...decorativeProps} />
    </Pressable>
  );
}

/**
 * Shared search input + filter icon row with identical scaled control heights.
 * Keeps label above the input while aligning the filter button cleanly to the bottom edge.
 */
export function SearchFilterRow({
  label,
  value,
  onChangeText,
  filterLabel,
  filterActive = false,
  onOpenFilters,
  placeholder,
  maxLength = 120,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  filterLabel: string;
  filterActive?: boolean;
  onOpenFilters: () => void;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
      <View style={{ flex: 1 }}>
        <Field
          label={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          maxLength={maxLength}
        />
      </View>
      <IconAction
        icon={SlidersHorizontal}
        label={filterLabel}
        active={filterActive}
        onPress={onOpenFilters}
      />
    </View>
  );
}
