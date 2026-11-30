import { useAuth } from "@/hooks/use-auth";
import { useEditMode } from "@/hooks/use-page-content";
import { useLanguage } from "@/lib/i18n";
import { Pencil, PencilOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EditModeToggle() {
  const { user } = useAuth();
  const { editMode, setEditMode } = useEditMode();
  const { t } = useLanguage();

  if (!user?.isAdmin && !user?.isPremium) return null;

  const cms = (t as any).cms || {};
  const label = user.isAdmin
    ? (cms.editModeAdmin || "Admin editing (default for all)")
    : (cms.editModePremium || "Premium editing (personal)");

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2" data-testid="edit-mode-toggle-container">
      {editMode && (
        <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded shadow" data-testid="text-edit-mode-label">
          {label}
        </span>
      )}
      <Button
        size="icon"
        variant={editMode ? "default" : "outline"}
        className="rounded-full shadow-lg"
        onClick={() => setEditMode(!editMode)}
        data-testid="button-edit-mode-toggle"
        title={cms.editMode || "Toggle edit mode"}
      >
        {editMode ? <PencilOff className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
      </Button>
    </div>
  );
}
