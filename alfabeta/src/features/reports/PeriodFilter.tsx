import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react-native';
import { Sheet } from '@/shared/ui/Sheet';
import { Action, Copy } from '@/shared/ui';
import { Badge } from '@/shared/ui/learning';
import { parseDisplayDate, displayDate } from '@/shared/dates';
import { DateRangeFields } from '@/shared/ui/DateRangeFields';
export function PeriodFilter({
  start,
  end,
  apply,
}: {
  start: string;
  end: string;
  apply: (start: string, end: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState(end);
  const fromISO = parseDisplayDate(from),
    toISO = parseDisplayDate(to);
  const valid = fromISO !== null && toISO !== null && (!fromISO || !toISO || fromISO <= toISO);
  return (
    <>
      <Badge
        text={
          start || end
            ? `${displayDate(start) || 'Início'} até ${displayDate(end) || 'hoje'}`
            : 'Todo o histórico'
        }
      />
      <Action
        secondary
        icon={SlidersHorizontal}
        title="Filtrar período"
        onPress={() => {
          setFrom(start);
          setTo(end);
          setOpen(true);
        }}
      />
      <Sheet
        visible={open}
        title="Qual período acompanhar?"
        close={() => setOpen(false)}
        footer={
          <Action
            title="Aplicar período"
            disabled={!valid}
            onPress={() => {
              apply(fromISO!, toISO!);
              setOpen(false);
            }}
          />
        }
      >
        <Copy>Para um relatório bimestral, informe as datas do bimestre.</Copy>
        <DateRangeFields
          start={from}
          end={to}
          change={(start, end) => {
            setFrom(start);
            setTo(end);
          }}
        />
        <Action
          secondary
          title="Limpar período"
          onPress={() => {
            setFrom('');
            setTo('');
          }}
        />
        <Action quiet title="Cancelar alterações" onPress={() => setOpen(false)} />
      </Sheet>
    </>
  );
}
export function periodQuery(start: string, end: string) {
  return start || end
    ? '?' +
        [start && 'start=' + encodeURIComponent(start), end && 'end=' + encodeURIComponent(end)]
          .filter(Boolean)
          .join('&')
    : '';
}
