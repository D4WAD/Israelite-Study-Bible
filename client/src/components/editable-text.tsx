import { useState, useEffect } from "react";
import { useEditMode, usePageContent } from "@/hooks/use-page-content";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { Check, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface EditableTextProps {
  pageId: string;
  sectionId: string;
  defaultValue: string;
  multiline?: boolean;
  className?: string;
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "td" | "li";
}

export function EditableText({
  pageId,
  sectionId,
  defaultValue,
  multiline = false,
  className = "",
  as: Tag = "span",
}: EditableTextProps) {
  const { editMode } = useEditMode();
  const { getContent, saveContent, resetContent, canEdit, overrides } = usePageContent(pageId);
  const { t } = useLanguage();
  const { toast } = useToast();
  const { sn } = useSacredNames();

  const currentValue = getContent(sectionId, defaultValue);
  const displayValue = sn(currentValue);
  const hasOverride = sectionId in overrides;

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(currentValue);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(currentValue);
  }, [currentValue]);

  useEffect(() => {
    if (!editMode) setEditing(false);
  }, [editMode]);

  if (!editMode || !canEdit) {
    return <Tag className={className} data-testid={`text-${sectionId}`}>{displayValue}</Tag>;
  }

  if (editing) {
    return (
      <span className="inline-flex items-start gap-1" data-testid={`editing-${sectionId}`}>
        {multiline ? (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="border border-blue-400 rounded px-1 py-0.5 text-sm bg-white dark:bg-gray-900 min-w-[120px] min-h-[60px]"
            data-testid={`input-${sectionId}`}
            autoFocus
          />
        ) : (
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="border border-blue-400 rounded px-1 py-0.5 text-sm bg-white dark:bg-gray-900 min-w-[80px]"
            data-testid={`input-${sectionId}`}
            autoFocus
          />
        )}
        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6 text-green-600"
          disabled={saving}
          data-testid={`save-${sectionId}`}
          onClick={async () => {
            setSaving(true);
            try {
              await saveContent({ sectionId, content: draft });
              toast({ title: (t as any).cms?.contentSaved || "Content saved" });
              setEditing(false);
            } catch {
              toast({ title: (t as any).cms?.error || "Error", variant: "destructive" });
            } finally {
              setSaving(false);
            }
          }}
        >
          <Check className="h-3 w-3" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6 text-red-500"
          data-testid={`cancel-${sectionId}`}
          onClick={() => { setDraft(currentValue); setEditing(false); }}
        >
          <X className="h-3 w-3" />
        </Button>
        {hasOverride && (
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 text-orange-500"
            data-testid={`reset-${sectionId}`}
            onClick={async () => {
              setSaving(true);
              try {
                await resetContent({ sectionId });
                toast({ title: (t as any).cms?.contentReset || "Reset to default" });
                setEditing(false);
              } catch {
                toast({ title: (t as any).cms?.error || "Error", variant: "destructive" });
              } finally {
                setSaving(false);
              }
            }}
          >
            <RotateCcw className="h-3 w-3" />
          </Button>
        )}
      </span>
    );
  }

  return (
    <Tag
      className={`${className} cursor-pointer hover:outline hover:outline-1 hover:outline-blue-400 rounded ${hasOverride ? "outline outline-1 outline-dashed outline-green-500" : ""}`}
      onClick={() => setEditing(true)}
      data-testid={`text-${sectionId}`}
      title={(t as any).cms?.editingField || "Click to edit"}
    >
      {displayValue}
    </Tag>
  );
}
