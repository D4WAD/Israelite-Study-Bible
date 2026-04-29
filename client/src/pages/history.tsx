import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Hourglass, Plus, Pencil, Trash2, BookOpen, Search, Calendar, MapPin } from "lucide-react";
import { ScriptureLink } from "@/components/scripture-link";
import { cn } from "@/lib/utils";
import type { HistoryEntry, InsertHistoryEntry } from "@shared/schema";

type FormData = {
  title: string;
  year: string;
  sortYear: string;
  period: string;
  description: string;
  references: string;
  imageUrl: string;
};

const EMPTY_FORM: FormData = {
  title: "",
  year: "",
  sortYear: "",
  period: "",
  description: "",
  references: "",
  imageUrl: "",
};

function formToPayload(form: FormData): InsertHistoryEntry | null {
  const sortYear = parseInt(form.sortYear, 10);
  if (!form.title.trim() || !form.year.trim() || !form.description.trim() || isNaN(sortYear)) {
    return null;
  }
  return {
    title: form.title.trim(),
    year: form.year.trim(),
    sortYear,
    period: form.period.trim() || null,
    description: form.description.trim(),
    references: form.references.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
  };
}

function entryToForm(entry: HistoryEntry): FormData {
  return {
    title: entry.title,
    year: entry.year,
    sortYear: String(entry.sortYear),
    period: entry.period || "",
    description: entry.description,
    references: entry.references || "",
    imageUrl: entry.imageUrl || "",
  };
}

function HistoryEntryCard({
  entry,
  isAdmin,
  onEdit,
  onDelete,
}: {
  entry: HistoryEntry;
  isAdmin: boolean;
  onEdit: (entry: HistoryEntry) => void;
  onDelete: (entry: HistoryEntry) => void;
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const refs = useMemo(() => {
    if (!entry.references) return [] as string[];
    return entry.references.split(/[;\n]+/).map((s) => s.trim()).filter(Boolean);
  }, [entry.references]);

  return (
    <Card
      data-testid={`history-card-${entry.id}`}
      className="overflow-hidden border-l-4 border-l-amber-500/70 hover:shadow-md transition-shadow"
    >
      {entry.imageUrl && (
        <>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`View full image: ${entry.title}`}
            className="group relative block w-full h-40 sm:h-48 overflow-hidden bg-muted cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-amber-500/60"
            data-testid={`button-history-image-${entry.id}`}
          >
            <img
              src={entry.imageUrl}
              alt={entry.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              loading="lazy"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-end justify-end p-2"
            >
              <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white text-[10px] font-sans uppercase tracking-wider px-2 py-1 rounded">
                Tap to enlarge
              </span>
            </div>
          </button>
          <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
            <DialogContent
              className="max-w-4xl p-0 sm:p-0 bg-background border-border overflow-hidden"
              data-testid={`dialog-history-image-${entry.id}`}
            >
              <DialogHeader className="px-4 pt-4 pb-2">
                <DialogTitle className="font-serif text-lg pr-6">
                  {entry.title}
                </DialogTitle>
              </DialogHeader>
              <div className="bg-black/95 flex items-center justify-center p-2 sm:p-4">
                <img
                  src={entry.imageUrl}
                  alt={entry.title}
                  className="max-w-full max-h-[75vh] w-auto h-auto object-contain rounded"
                  data-testid={`img-history-fullsize-${entry.id}`}
                />
              </div>
              {entry.year && (
                <div className="px-4 py-3 text-xs font-sans text-muted-foreground border-t border-border/40">
                  {entry.year}
                  {entry.period ? ` · ${entry.period}` : ""}
                </div>
              )}
            </DialogContent>
          </Dialog>
        </>
      )}
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 font-sans font-bold text-xs"
                data-testid={`history-year-${entry.id}`}
              >
                <Calendar className="w-3 h-3 mr-1" />
                {entry.year}
              </Badge>
              {entry.period && (
                <Badge variant="outline" className="text-xs font-sans text-muted-foreground border-border/60">
                  <MapPin className="w-3 h-3 mr-1" />
                  {entry.period}
                </Badge>
              )}
            </div>
            <h3
              className="font-serif text-xl font-bold text-foreground leading-tight"
              data-testid={`history-title-${entry.id}`}
            >
              {entry.title}
            </h3>
          </div>
          {isAdmin && (
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onEdit(entry)}
                data-testid={`button-edit-history-${entry.id}`}
              >
                <Pencil className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => onDelete(entry)}
                data-testid={`button-delete-history-${entry.id}`}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        <p
          className="font-serif text-[15px] text-foreground/85 leading-relaxed whitespace-pre-line"
          data-testid={`history-description-${entry.id}`}
        >
          {entry.description}
        </p>

        {refs.length > 0 && (
          <div className="pt-2 border-t border-border/40">
            <div className="flex items-center gap-1.5 mb-1.5">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="font-sans text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                References
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {refs.map((ref, i) => (
                <ScriptureLink
                  key={i}
                  reference={ref}
                  className="inline-flex items-center px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-sans hover:bg-primary/20 transition-colors"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function HistoryEditDialog({
  open,
  onOpenChange,
  initialEntry,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialEntry: HistoryEntry | null;
  onSubmit: (form: FormData) => void;
  isSubmitting: boolean;
}) {
  const { t } = useLanguage();
  const [form, setForm] = useState<FormData>(EMPTY_FORM);

  // Reset form when dialog opens
  useMemo(() => {
    if (open) {
      setForm(initialEntry ? entryToForm(initialEntry) : EMPTY_FORM);
    }
  }, [open, initialEntry]);

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const canSubmit =
    form.title.trim() &&
    form.year.trim() &&
    form.description.trim() &&
    form.sortYear.trim() &&
    !isNaN(parseInt(form.sortYear, 10));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {initialEntry ? t.history.editEntry : t.history.addEntry}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label htmlFor="hf-title" className="font-sans text-sm">
              {t.history.eventTitle}
            </Label>
            <Input
              id="hf-title"
              data-testid="input-history-title"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder={t.history.titlePlaceholder}
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="hf-year" className="font-sans text-sm">
                {t.history.year}
              </Label>
              <Input
                id="hf-year"
                data-testid="input-history-year"
                value={form.year}
                onChange={(e) => update("year", e.target.value)}
                placeholder={t.history.yearPlaceholder}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="hf-sort" className="font-sans text-sm">
                {t.history.sortYear}
              </Label>
              <Input
                id="hf-sort"
                data-testid="input-history-sortyear"
                type="number"
                value={form.sortYear}
                onChange={(e) => update("sortYear", e.target.value)}
                placeholder="-1446"
                className="mt-1"
              />
              <p className="text-[11px] font-sans text-muted-foreground mt-1">
                {t.history.sortYearHelp}
              </p>
            </div>
          </div>

          <div>
            <Label htmlFor="hf-period" className="font-sans text-sm">
              {t.history.period}
            </Label>
            <Input
              id="hf-period"
              data-testid="input-history-period"
              value={form.period}
              onChange={(e) => update("period", e.target.value)}
              placeholder={t.history.periodPlaceholder}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="hf-desc" className="font-sans text-sm">
              {t.history.description}
            </Label>
            <Textarea
              id="hf-desc"
              data-testid="input-history-description"
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder={t.history.descriptionPlaceholder}
              rows={6}
              className="mt-1 font-serif"
            />
          </div>

          <div>
            <Label htmlFor="hf-refs" className="font-sans text-sm">
              {t.history.references}
            </Label>
            <Input
              id="hf-refs"
              data-testid="input-history-refs"
              value={form.references}
              onChange={(e) => update("references", e.target.value)}
              placeholder={t.history.referencesPlaceholder}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="hf-img" className="font-sans text-sm">
              {t.history.imageUrl}
            </Label>
            <Input
              id="hf-img"
              data-testid="input-history-image"
              value={form.imageUrl}
              onChange={(e) => update("imageUrl", e.target.value)}
              placeholder={t.history.imageUrlPlaceholder}
              className="mt-1"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-history-cancel"
          >
            {t.history.cancel}
          </Button>
          <Button
            onClick={() => onSubmit(form)}
            disabled={!canSubmit || isSubmitting}
            data-testid="button-history-save"
          >
            {t.history.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function HistoryPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const isAdmin = !!user?.isAdmin;

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<HistoryEntry | null>(null);

  const { data: entries, isLoading } = useQuery<HistoryEntry[]>({
    queryKey: ["/api/history"],
  });

  const filtered = useMemo(() => {
    if (!entries) return [];
    if (!search.trim()) return entries;
    const q = search.toLowerCase();
    return entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        (e.period?.toLowerCase().includes(q) ?? false) ||
        e.year.toLowerCase().includes(q),
    );
  }, [entries, search]);

  const createMutation = useMutation({
    mutationFn: async (data: InsertHistoryEntry) => {
      const res = await apiRequest("POST", "/api/history", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
      toast({ description: t.history.saved });
      setDialogOpen(false);
    },
    onError: () => {
      toast({ variant: "destructive", description: t.history.saveFailed });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: InsertHistoryEntry }) => {
      const res = await apiRequest("PATCH", `/api/history/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
      toast({ description: t.history.saved });
      setDialogOpen(false);
    },
    onError: () => {
      toast({ variant: "destructive", description: t.history.saveFailed });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/history/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
      toast({ description: t.history.deleted });
    },
    onError: () => {
      toast({ variant: "destructive", description: t.history.deleteFailed });
    },
  });

  const handleSave = (form: FormData) => {
    const payload = formToPayload(form);
    if (!payload) return;
    if (editingEntry) {
      updateMutation.mutate({ id: editingEntry.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (entry: HistoryEntry) => {
    if (window.confirm(`${t.history.confirmDelete}\n\n${entry.title}`)) {
      deleteMutation.mutate(entry.id);
    }
  };

  const openCreate = () => {
    setEditingEntry(null);
    setDialogOpen(true);
  };

  const openEdit = (entry: HistoryEntry) => {
    setEditingEntry(entry);
    setDialogOpen(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 flex items-center justify-center">
              <Hourglass className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h1
                className="font-serif text-2xl sm:text-3xl font-bold text-foreground leading-tight"
                data-testid="text-history-page-title"
              >
                {t.history.title}
              </h1>
              <p className="font-sans text-sm text-muted-foreground mt-0.5">
                {t.history.subtitle}
              </p>
            </div>
          </div>
          {isAdmin && (
            <Button
              onClick={openCreate}
              size="sm"
              className="flex-shrink-0"
              data-testid="button-add-history"
            >
              <Plus className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">{t.history.addEntry}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.common.search ?? "Search..."}
          className="pl-9"
          data-testid="input-history-search"
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-5 space-y-3">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <Hourglass className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
          <p className="font-sans text-muted-foreground">
            {isAdmin ? t.history.emptyAdmin : t.history.empty}
          </p>
          {isAdmin && entries?.length === 0 && (
            <Button
              onClick={openCreate}
              variant="outline"
              size="sm"
              className="mt-4"
              data-testid="button-add-first-history"
            >
              <Plus className="w-4 h-4 mr-1" />
              {t.history.addEntry}
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-4" data-testid="list-history-entries">
          {filtered.map((entry) => (
            <HistoryEntryCard
              key={entry.id}
              entry={entry}
              isAdmin={isAdmin}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <HistoryEditDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialEntry={editingEntry}
        onSubmit={handleSave}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
