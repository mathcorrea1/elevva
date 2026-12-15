import { useState } from 'react';
import { View } from 'react-native';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Action, Copy, Field } from '@/shared/ui';
import { Sheet } from '@/shared/ui/Sheet';
import { IconAction } from '@/shared/ui/IconAction';
import { Metrics } from '@/shared/ui/presentation';
import type { Report } from '@/shared/contracts';

const PAGE_SIZE = 7;
const dateLabel = (day: string) => day.split('-').reverse().join('/');
export function selectedDayIndex(series: Report['series'], selected: string | null) {
  if (selected === null || !series.length) return -1;
  const found = series.findIndex((point) => point.day === selected);
  return found >= 0 ? found : series.length - 1;
}

/** One selected day's exact values, instead of hundreds of expanded rows. */
export function ChartDayDetails({
  series,
  selected,
  select,
}: {
  series: Report['series'];
  selected: string | null;
  select: (day: string | null) => void;
}) {
  const [picker, setPicker] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const index = selectedDayIndex(series, selected);
  const point = series[index];
  const filtered = series.filter((item) => dateLabel(item.day).includes(query.trim()));
  const lastPage = Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1);
  const current = Math.min(page, lastPage);
  const visible = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  if (!series.length) return null;
  return (
    <>
      {!point ? (
        <Action
          secondary
          title="Consultar por dia"
          onPress={() => select(series[series.length - 1].day)}
        />
      ) : (
        <View style={{ gap: 12 }}>
          <View accessibilityLiveRegion="polite">
            <Copy heading>{dateLabel(point.day)}</Copy>
          </View>
          <Metrics
            items={[
              { value: point.activities, label: 'Entregas' },
              { value: point.assessments, label: 'Avaliações' },
              { value: point.observations, label: 'Observações' },
            ]}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <IconAction
              label="Dia anterior com registros"
              icon={ChevronLeft}
              disabled={index === 0}
              onPress={() => select(series[index - 1].day)}
            />
            <View style={{ flex: 1 }}>
              <Copy muted size="caption">
                Dia {index + 1} de {series.length}
              </Copy>
            </View>
            <IconAction
              label="Próximo dia com registros"
              icon={ChevronRight}
              disabled={index === series.length - 1}
              onPress={() => select(series[index + 1].day)}
            />
          </View>
          <Action
            secondary
            icon={CalendarDays}
            title="Escolher dia"
            onPress={() => {
              setPage(0);
              setQuery('');
              setPicker(true);
            }}
          />
          <Copy muted size="caption">
            As setas percorrem as datas com registros.
          </Copy>
          <Action quiet title="Fechar detalhes do gráfico" onPress={() => select(null)} />
        </View>
      )}
      <Sheet
        visible={picker}
        title="Escolher dia do gráfico"
        close={() => setPicker(false)}
        footer={
          filtered.length > PAGE_SIZE ? (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Action
                  secondary
                  title="Anteriores"
                  disabled={current === 0}
                  onPress={() => setPage(current - 1)}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Action
                  secondary
                  title="Próximos"
                  disabled={current === lastPage}
                  onPress={() => setPage(current + 1)}
                />
              </View>
            </View>
          ) : undefined
        }
      >
        <Field
          label="Buscar data (DD/MM/AAAA)"
          value={query}
          maxLength={10}
          onChangeText={(value) => {
            setQuery(value);
            setPage(0);
          }}
        />
        <Copy muted size="caption">
          {filtered.length} datas com registros · página {current + 1} de {lastPage + 1}
        </Copy>
        {visible.map((item) => (
          <Action
            key={item.day}
            secondary
            title={dateLabel(item.day)}
            selected={item.day === point?.day}
            onPress={() => {
              select(item.day);
              setPicker(false);
            }}
          />
        ))}
        {!visible.length && <Copy>Nenhum registro para essa busca. Experimente outra data.</Copy>}
      </Sheet>
    </>
  );
}
