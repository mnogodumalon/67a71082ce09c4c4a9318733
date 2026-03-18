import { useState, useMemo, useCallback } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichVerkaufsaktivitaeten } from '@/lib/enrich';
import type { EnrichedVerkaufsaktivitaeten } from '@/types/enriched';
import type { Leadgenerierung, Verkaufsaktivitaeten } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Plus, Pencil, Trash2, User, Phone, Mail, Building2, Activity, ChevronRight, Clock, FileText, Search, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatCard } from '@/components/StatCard';
import { LeadgenerierungDialog } from '@/components/dialogs/LeadgenerierungDialog';
import { VerkaufsaktivitaetenDialog } from '@/components/dialogs/VerkaufsaktivitaetenDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function DashboardOverview() {
  const {
    leadgenerierung, vertriebsteam, verkaufsaktivitaeten,
    leadgenerierungMap,
    loading, error, fetchAll,
  } = useDashboardData();

  // All hooks BEFORE early returns
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [leadSearch, setLeadSearch] = useState('');
  const [leadDialogOpen, setLeadDialogOpen] = useState(false);
  const [editLead, setEditLead] = useState<Leadgenerierung | null>(null);
  const [deleteLeadTarget, setDeleteLeadTarget] = useState<Leadgenerierung | null>(null);
  const [activityDialogOpen, setActivityDialogOpen] = useState(false);
  const [editActivity, setEditActivity] = useState<Verkaufsaktivitaeten | null>(null);
  const [deleteActivityTarget, setDeleteActivityTarget] = useState<EnrichedVerkaufsaktivitaeten | null>(null);

  const enrichedVerkaufsaktivitaeten = enrichVerkaufsaktivitaeten(verkaufsaktivitaeten, { leadgenerierungMap });

  // Activity count per lead
  const activityCountMap = useMemo(() => {
    const m = new Map<string, number>();
    verkaufsaktivitaeten.forEach(a => {
      const id = extractRecordId(a.fields.select_lead);
      if (id) m.set(id, (m.get(id) ?? 0) + 1);
    });
    return m;
  }, [verkaufsaktivitaeten]);

  // Activities for selected lead
  const selectedLeadActivities = useMemo(() => {
    if (!selectedLeadId) return [];
    return enrichedVerkaufsaktivitaeten
      .filter(a => extractRecordId(a.fields.select_lead) === selectedLeadId)
      .sort((a, b) => {
        const da = a.fields.activity_datetime ?? '';
        const db = b.fields.activity_datetime ?? '';
        return db.localeCompare(da);
      });
  }, [selectedLeadId, enrichedVerkaufsaktivitaeten]);

  // Filtered leads
  const filteredLeads = useMemo(() => {
    const q = leadSearch.toLowerCase();
    return leadgenerierung.filter(l => {
      if (!q) return true;
      const name = `${l.fields.lead_firstname ?? ''} ${l.fields.lead_lastname ?? ''}`.toLowerCase();
      const company = (l.fields.company ?? '').toLowerCase();
      return name.includes(q) || company.includes(q);
    });
  }, [leadgenerierung, leadSearch]);

  // Activity type stats for chart
  const activityTypeStats = useMemo(() => {
    const m = new Map<string, number>();
    verkaufsaktivitaeten.forEach(a => {
      const t = a.fields.activity_type ?? 'Unbekannt';
      m.set(t, (m.get(t) ?? 0) + 1);
    });
    return Array.from(m.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [verkaufsaktivitaeten]);

  // Selected lead object
  const selectedLead = useMemo(
    () => selectedLeadId ? leadgenerierungMap.get(selectedLeadId) ?? null : null,
    [selectedLeadId, leadgenerierungMap]
  );

  const handleCreateLead = useCallback(async (fields: Leadgenerierung['fields']) => {
    await LivingAppsService.createLeadgenerierungEntry(fields);
    fetchAll();
  }, [fetchAll]);

  const handleUpdateLead = useCallback(async (fields: Leadgenerierung['fields']) => {
    if (!editLead) return;
    await LivingAppsService.updateLeadgenerierungEntry(editLead.record_id, fields);
    fetchAll();
  }, [editLead, fetchAll]);

  const handleDeleteLead = useCallback(async () => {
    if (!deleteLeadTarget) return;
    await LivingAppsService.deleteLeadgenerierungEntry(deleteLeadTarget.record_id);
    if (selectedLeadId === deleteLeadTarget.record_id) setSelectedLeadId(null);
    setDeleteLeadTarget(null);
    fetchAll();
  }, [deleteLeadTarget, selectedLeadId, fetchAll]);

  const handleCreateActivity = useCallback(async (fields: Verkaufsaktivitaeten['fields']) => {
    await LivingAppsService.createVerkaufsaktivitaetenEntry(fields);
    fetchAll();
  }, [fetchAll]);

  const handleUpdateActivity = useCallback(async (fields: Verkaufsaktivitaeten['fields']) => {
    if (!editActivity) return;
    await LivingAppsService.updateVerkaufsaktivitaetenEntry(editActivity.record_id, fields);
    fetchAll();
  }, [editActivity, fetchAll]);

  const handleDeleteActivity = useCallback(async () => {
    if (!deleteActivityTarget) return;
    await LivingAppsService.deleteVerkaufsaktivitaetenEntry(deleteActivityTarget.record_id);
    setDeleteActivityTarget(null);
    fetchAll();
  }, [deleteActivityTarget, fetchAll]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const leadsWithActivity = leadgenerierung.filter(l => (activityCountMap.get(l.record_id) ?? 0) > 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Vertriebsübersicht</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Leads verwalten & Aktivitäten tracken</p>
        </div>
        <Button
          onClick={() => { setEditLead(null); setLeadDialogOpen(true); }}
          className="shrink-0"
        >
          <UserPlus size={16} className="mr-2 shrink-0" />
          <span className="hidden sm:inline">Neuer Lead</span>
          <span className="sm:hidden">Lead</span>
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Leads gesamt"
          value={String(leadgenerierung.length)}
          description="Kontakte im System"
          icon={<User size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Aktive Leads"
          value={String(leadsWithActivity)}
          description="Mit mind. 1 Aktivität"
          icon={<Activity size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Aktivitäten"
          value={String(verkaufsaktivitaeten.length)}
          description="Kontaktpunkte gesamt"
          icon={<FileText size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Teammitglieder"
          value={String(vertriebsteam.length)}
          description="Im Vertriebsteam"
          icon={<User size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Main workspace: Lead list + Detail panel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
        {/* Lead List (left panel) */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Lead suchen..."
                  value={leadSearch}
                  onChange={e => setLeadSearch(e.target.value)}
                  className="pl-8 h-8 text-sm"
                />
              </div>
            </div>
          </div>

          {filteredLeads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center px-4">
              <User size={40} className="text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                {leadSearch ? 'Keine Leads gefunden' : 'Noch keine Leads. Erstelle deinen ersten Lead.'}
              </p>
              {!leadSearch && (
                <Button size="sm" variant="outline" onClick={() => { setEditLead(null); setLeadDialogOpen(true); }}>
                  <Plus size={14} className="mr-1" /> Lead erstellen
                </Button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-border max-h-[520px] overflow-y-auto">
              {filteredLeads.map(lead => {
                const actCount = activityCountMap.get(lead.record_id) ?? 0;
                const isSelected = selectedLeadId === lead.record_id;
                return (
                  <li key={lead.record_id}>
                    <button
                      className={`w-full text-left px-4 py-3 transition-colors hover:bg-accent/50 flex items-center gap-3 min-w-0 ${isSelected ? 'bg-accent' : ''}`}
                      onClick={() => setSelectedLeadId(isSelected ? null : lead.record_id)}
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-semibold text-sm">
                        {(lead.fields.lead_firstname?.[0] ?? lead.fields.lead_lastname?.[0] ?? '?').toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {[lead.fields.lead_firstname, lead.fields.lead_lastname].filter(Boolean).join(' ') || '(Kein Name)'}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {lead.fields.company || lead.fields.email || '—'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {actCount > 0 && (
                          <Badge variant="secondary" className="text-xs px-1.5 py-0">
                            {actCount}
                          </Badge>
                        )}
                        <ChevronRight size={14} className={`text-muted-foreground transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail Panel (right) */}
        <div className="lg:col-span-3 space-y-4">
          {!selectedLead ? (
            /* Activity type chart when no lead selected */
            <div className="bg-card border border-border rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-foreground mb-1">Aktivitäten nach Typ</h2>
              <p className="text-xs text-muted-foreground mb-4">Häufigkeit der Kontaktarten</p>
              {activityTypeStats.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 gap-2">
                  <Activity size={36} className="text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">Noch keine Aktivitäten erfasst</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={activityTypeStats} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
                    <XAxis type="number" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                    <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                      cursor={{ fill: 'var(--accent)' }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} name="Aktivitäten">
                      {activityTypeStats.map((_, i) => (
                        <Cell key={i} fill={i === 0 ? 'var(--primary)' : `hsl(${220 + i * 15}, 70%, ${55 + i * 3}%)`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
              <p className="text-xs text-muted-foreground mt-3 text-center">← Wähle einen Lead aus, um dessen Aktivitäten zu sehen</p>
            </div>
          ) : (
            <>
              {/* Lead Detail Card */}
              <div className="bg-card border border-border rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-lg">
                      {(selectedLead.fields.lead_firstname?.[0] ?? selectedLead.fields.lead_lastname?.[0] ?? '?').toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-foreground truncate">
                        {[selectedLead.fields.lead_firstname, selectedLead.fields.lead_lastname].filter(Boolean).join(' ') || '(Kein Name)'}
                      </h2>
                      {selectedLead.fields.company && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Building2 size={12} className="shrink-0" />
                          <span className="truncate">{selectedLead.fields.company}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { setEditLead(selectedLead); setLeadDialogOpen(true); }}
                    >
                      <Pencil size={14} className="mr-1 shrink-0" />
                      <span className="hidden sm:inline">Bearbeiten</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive hover:text-destructive border-destructive/30 hover:border-destructive"
                      onClick={() => setDeleteLeadTarget(selectedLead)}
                    >
                      <Trash2 size={14} className="shrink-0" />
                    </Button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  {selectedLead.fields.email && (
                    <a
                      href={`mailto:${selectedLead.fields.email}`}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Mail size={14} className="shrink-0 text-primary" />
                      <span className="truncate max-w-[200px]">{selectedLead.fields.email}</span>
                    </a>
                  )}
                  {selectedLead.fields.phone && (
                    <a
                      href={`tel:${selectedLead.fields.phone}`}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Phone size={14} className="shrink-0 text-primary" />
                      <span>{selectedLead.fields.phone}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Activities for selected lead */}
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Aktivitäten</h3>
                    <p className="text-xs text-muted-foreground">
                      {selectedLeadActivities.length} Einträge
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => { setEditActivity(null); setActivityDialogOpen(true); }}
                  >
                    <Plus size={14} className="mr-1 shrink-0" />
                    <span className="hidden sm:inline">Aktivität</span>
                    <span className="sm:hidden">Neu</span>
                  </Button>
                </div>

                {selectedLeadActivities.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-3 text-center px-4">
                    <Activity size={36} className="text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground">Noch keine Aktivitäten für diesen Lead</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { setEditActivity(null); setActivityDialogOpen(true); }}
                    >
                      <Plus size={14} className="mr-1" /> Erste Aktivität
                    </Button>
                  </div>
                ) : (
                  <ul className="divide-y divide-border max-h-[420px] overflow-y-auto">
                    {selectedLeadActivities.map(activity => (
                      <li key={activity.record_id} className="px-5 py-4 hover:bg-accent/30 transition-colors group">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                            <Activity size={14} className="text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {activity.fields.activity_type && (
                                <Badge variant="outline" className="text-xs font-medium shrink-0">
                                  {activity.fields.activity_type}
                                </Badge>
                              )}
                              {activity.fields.activity_datetime && (
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Clock size={11} className="shrink-0" />
                                  {activity.fields.activity_datetime.replace('T', ' ').slice(0, 16)}
                                </span>
                              )}
                            </div>
                            {activity.fields.activity_note && (
                              <p className="text-sm text-foreground/80 mt-1 line-clamp-2">
                                {activity.fields.activity_note}
                              </p>
                            )}
                            {(activity.fields.file_1 || activity.fields.file_2 || activity.fields.file_3) && (
                              <div className="flex gap-2 mt-1.5 flex-wrap">
                                {[activity.fields.file_1, activity.fields.file_2, activity.fields.file_3]
                                  .filter(Boolean)
                                  .map((url, i) => (
                                    <a
                                      key={i}
                                      href={url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                                    >
                                      <FileText size={11} className="shrink-0" />
                                      Datei {i + 1}
                                    </a>
                                  ))}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              onClick={() => { setEditActivity(activity); setActivityDialogOpen(true); }}
                            >
                              <Pencil size={12} />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => setDeleteActivityTarget(activity)}
                            >
                              <Trash2 size={12} />
                            </Button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Lead Dialog */}
      <LeadgenerierungDialog
        open={leadDialogOpen}
        onClose={() => { setLeadDialogOpen(false); setEditLead(null); }}
        onSubmit={async (fields) => {
          if (editLead) {
            await handleUpdateLead(fields);
          } else {
            await handleCreateLead(fields);
          }
        }}
        defaultValues={editLead?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Leadgenerierung']}
      />

      {/* Activity Dialog */}
      <VerkaufsaktivitaetenDialog
        open={activityDialogOpen}
        onClose={() => { setActivityDialogOpen(false); setEditActivity(null); }}
        onSubmit={async (fields) => {
          if (editActivity) {
            await handleUpdateActivity(fields);
          } else {
            // Pre-fill lead if one is selected
            const enrichedFields = selectedLeadId
              ? { ...fields, select_lead: createRecordUrl(APP_IDS.LEADGENERIERUNG, selectedLeadId) }
              : fields;
            await handleCreateActivity(enrichedFields);
          }
        }}
        defaultValues={
          editActivity
            ? editActivity.fields
            : selectedLeadId
              ? { select_lead: createRecordUrl(APP_IDS.LEADGENERIERUNG, selectedLeadId) }
              : undefined
        }
        leadgenerierungList={leadgenerierung}
        enablePhotoScan={AI_PHOTO_SCAN['Verkaufsaktivitaeten']}
      />

      {/* Delete Lead Confirm */}
      <ConfirmDialog
        open={!!deleteLeadTarget}
        title="Lead löschen"
        description={`Möchtest du "${[deleteLeadTarget?.fields.lead_firstname, deleteLeadTarget?.fields.lead_lastname].filter(Boolean).join(' ') || 'diesen Lead'}" wirklich löschen? Alle verknüpften Aktivitäten bleiben erhalten.`}
        onConfirm={handleDeleteLead}
        onClose={() => setDeleteLeadTarget(null)}
      />

      {/* Delete Activity Confirm */}
      <ConfirmDialog
        open={!!deleteActivityTarget}
        title="Aktivität löschen"
        description="Möchtest du diese Aktivität wirklich löschen?"
        onConfirm={handleDeleteActivity}
        onClose={() => setDeleteActivityTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Skeleton className="lg:col-span-2 h-80 rounded-2xl" />
        <Skeleton className="lg:col-span-3 h-80 rounded-2xl" />
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
