import type { EnrichedVerkaufsaktivitaeten } from '@/types/enriched';
import type { Leadgenerierung, Verkaufsaktivitaeten } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface VerkaufsaktivitaetenMaps {
  leadgenerierungMap: Map<string, Leadgenerierung>;
}

export function enrichVerkaufsaktivitaeten(
  verkaufsaktivitaeten: Verkaufsaktivitaeten[],
  maps: VerkaufsaktivitaetenMaps
): EnrichedVerkaufsaktivitaeten[] {
  return verkaufsaktivitaeten.map(r => ({
    ...r,
    select_leadName: resolveDisplay(r.fields.select_lead, maps.leadgenerierungMap, 'lead_firstname'),
  }));
}
