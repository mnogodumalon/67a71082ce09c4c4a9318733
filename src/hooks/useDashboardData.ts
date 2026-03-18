import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Leadgenerierung, Vertriebsteam, Verkaufsaktivitaeten } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [leadgenerierung, setLeadgenerierung] = useState<Leadgenerierung[]>([]);
  const [vertriebsteam, setVertriebsteam] = useState<Vertriebsteam[]>([]);
  const [verkaufsaktivitaeten, setVerkaufsaktivitaeten] = useState<Verkaufsaktivitaeten[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [leadgenerierungData, vertriebsteamData, verkaufsaktivitaetenData] = await Promise.all([
        LivingAppsService.getLeadgenerierung(),
        LivingAppsService.getVertriebsteam(),
        LivingAppsService.getVerkaufsaktivitaeten(),
      ]);
      setLeadgenerierung(leadgenerierungData);
      setVertriebsteam(vertriebsteamData);
      setVerkaufsaktivitaeten(verkaufsaktivitaetenData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const leadgenerierungMap = useMemo(() => {
    const m = new Map<string, Leadgenerierung>();
    leadgenerierung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [leadgenerierung]);

  return { leadgenerierung, setLeadgenerierung, vertriebsteam, setVertriebsteam, verkaufsaktivitaeten, setVerkaufsaktivitaeten, loading, error, fetchAll, leadgenerierungMap };
}