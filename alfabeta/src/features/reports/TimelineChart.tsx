import type { Report } from '@/shared/contracts';
import { TrendChart } from './TrendChart';

/** Individual and collective reports share bounded, accessible day inspection. */
export function TimelineChart({ series }: { series: Report['series'] }) {
  return <TrendChart series={series} title="Descobertas ao longo do tempo" />;
}
