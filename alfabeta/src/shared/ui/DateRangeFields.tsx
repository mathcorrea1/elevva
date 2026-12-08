import { View } from 'react-native';
import { Action, Copy, Field } from './index';
import { parseDisplayDate, displayDate, recentRange, dateInput } from '@/shared/dates';

export function DateRangeFields({
  start,
  end,
  change,
}: {
  start: string;
  end: string;
  change: (start: string, end: string) => void;
}) {
  const from = parseDisplayDate(start),
    to = parseDisplayDate(end);
  const invalid = from === null || to === null || (!!from && !!to && from > to);
  return (
    <>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Action secondary quiet title="Todo o histórico" onPress={() => change('', '')} />
        <Action
          secondary
          quiet
          title="Últimos 30 dias"
          onPress={() => {
            const range = recentRange(30);
            change(range.start, range.end);
          }}
        />
      </View>
      <Field
        label="Data inicial (DD/MM/AAAA)"
        placeholder="Ex.: 01/12/2026"
        value={displayDate(start)}
        onChangeText={(value) => change(dateInput(value), end)}
        maxLength={10}
        inputMode="numeric"
      />
      <Field
        label="Data final (DD/MM/AAAA)"
        placeholder="Ex.: 31/12/2026"
        value={displayDate(end)}
        onChangeText={(value) => change(start, dateInput(value))}
        maxLength={10}
        inputMode="numeric"
      />
      {invalid && <Copy>Confira as datas. O início precisa ser anterior ou igual ao fim.</Copy>}
    </>
  );
}
