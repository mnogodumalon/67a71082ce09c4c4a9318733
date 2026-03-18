import type { Vertriebsteam } from '@/types/app';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';

interface VertriebsteamViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Vertriebsteam | null;
  onEdit: (record: Vertriebsteam) => void;
}

export function VertriebsteamViewDialog({ open, onClose, record, onEdit }: VertriebsteamViewDialogProps) {
  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Vertriebsteam anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Vorname des Teammitglieds</Label>
            <p className="text-sm">{record.fields.team_firstname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nachname des Teammitglieds</Label>
            <p className="text-sm">{record.fields.team_lastname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Rolle im Team</Label>
            <p className="text-sm">{record.fields.team_role ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}