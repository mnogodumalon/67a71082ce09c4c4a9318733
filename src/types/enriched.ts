import type { Verkaufsaktivitaeten } from './app';

export type EnrichedVerkaufsaktivitaeten = Verkaufsaktivitaeten & {
  select_leadName: string;
};
