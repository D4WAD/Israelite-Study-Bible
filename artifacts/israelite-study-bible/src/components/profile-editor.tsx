import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useUser, useClerk } from "@clerk/react";
import { useToast } from "@/hooks/use-toast";
import { Camera, User, X, Trash2, AlertTriangle, LoaderCircle } from "lucide-react";
import { clearAccountState } from "@/lib/clear-account-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface ProfileEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileEditor({ open, onOpenChange }: ProfileEditorProps) {
  const { user } = useAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | undefined>(undefined);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const deletingRef = useRef(false);
  const [online, setOnline] = useState(navigator.onLine);
  const deleteAccount = useMutation({
    // Never queue a destructive confirmation to run later after reconnection.
    networkMode: "always",
    retry: false,
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/auth/account", { confirm: true });
      return response.json() as Promise<{ success: boolean; cleanupPending: boolean }>;
    },
    onSuccess: async (result) => {
      // A browser cleanup failure must not imply the committed deletion failed.
      try {
        await Promise.race([clearAccountState(user!.id), new Promise(resolve => setTimeout(resolve, 2500))]);
      } finally {
        await signOut().catch(() => {});
        window.location.replace(`/account-deleted${result.cleanupPending ? "?cleanup=pending" : ""}`);
      }
    },
    onError: () => { deletingRef.current = false; },
  });
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  useEffect(() => {
    if (!open) {
      setShowDeleteConfirm(false);
      deleteAccount.reset();
    }
  }, [open]);
  let deletionError = "";
  if (deleteAccount.error) {
    deletionError = "Deletion could not be confirmed. Check your connection and reload the app before trying again.";
    try {
      const raw = (deleteAccount.error as Error).message;
      const message = JSON.parse(raw.slice(raw.indexOf("{"))).message;
      if (/^(400|401|404|409|429):/.test(raw) && typeof message === "string") deletionError = message;
    } catch {}
  }

  const currentImage = previewUrl || user?.profileImageUrl;

  const updateProfile = useMutation({
    mutationFn: async () => {
      const body: any = { firstName, lastName };
      if (imageData !== undefined) body.profileImageUrl = imageData;
      return apiRequest("PATCH", "/api/auth/profile", body);
    },
    onSuccess: async () => {
      await clerkUser?.reload();
      queryClient.invalidateQueries({ queryKey: ["/api/account"] });
      onOpenChange(false);
      toast({ title: "Profile updated" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update profile",
        description: error.message.includes("too large") ? "Image is too large. Please use an image under 2MB." : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Please select an image file", variant: "destructive" });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "Image must be under 2MB", variant: "destructive" });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 200;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d")!;

        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;

        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        setPreviewUrl(dataUrl);
        setImageData(dataUrl);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveImage() {
    setPreviewUrl(null);
    setImageData("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleOpenChange(newOpen: boolean) {
    if (deletingRef.current) return;
    if (newOpen && user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setPreviewUrl(null);
      setImageData(undefined);
    }
    onOpenChange(newOpen);
  }

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={`w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-lg sm:max-w-md ${deleteAccount.isPending ? "[&>button]:hidden" : ""}`}
        onEscapeKeyDown={event => { if (deletingRef.current) event.preventDefault(); }}
        onInteractOutside={event => { if (deletingRef.current) event.preventDefault(); }}>
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Edit Profile</DialogTitle>
          <DialogDescription>Manage your profile and app account.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          <div className="flex flex-col items-center gap-3">
            <div className="relative group">
              {currentImage ? (
                <img
                  src={currentImage}
                  alt="Profile"
                  className="w-24 h-24 rounded-full border-2 border-border object-cover"
                  data-testid="img-profile-preview"
                />
              ) : (
                <div
                  className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border-2 border-border"
                  data-testid="img-profile-preview"
                >
                  <User className="w-10 h-10 text-primary/50" />
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                data-testid="button-change-photo"
              >
                <Camera className="w-6 h-6 text-white" />
              </button>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs"
                data-testid="button-upload-photo"
              >
                <Camera className="w-3.5 h-3.5 mr-1.5" />
                {currentImage ? "Change Photo" : "Add Photo"}
              </Button>
              {currentImage && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveImage}
                  className="text-xs text-muted-foreground"
                  data-testid="button-remove-photo"
                >
                  <X className="w-3.5 h-3.5 mr-1.5" />
                  Remove
                </Button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
              data-testid="input-photo-file"
            />
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="firstName" className="text-sm font-medium">
                First Name
              </Label>
              <Input
                id="firstName"
                data-testid="input-first-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Enter your first name"
                className="bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lastName" className="text-sm font-medium">
                Last Name
              </Label>
              <Input
                id="lastName"
                data-testid="input-last-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Enter your last name"
                className="bg-background"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              data-testid="button-save-profile"
              onClick={() => updateProfile.mutate()}
              disabled={updateProfile.isPending || deleteAccount.isPending}
              className="flex-1"
            >
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={updateProfile.isPending || deleteAccount.isPending}
              data-testid="button-cancel-profile"
            >
              Cancel
            </Button>
          </div>

          {!user?.isAdmin && (
            <div className="border-t border-border pt-4 mt-4">
              {showDeleteConfirm ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <div className="space-y-2 text-sm">
                      <p className="font-semibold">Permanently delete your app account?</p>
                      <p>This removes your profile, highlights, notes, bookmarks, posts, comments, AI chats, study progress, custom feasts, and notification subscriptions. All your app sessions will be signed out. This cannot be undone.</p>
                      <p>Your media will become inaccessible immediately. File removal may continue in the background with automatic retries. Shared scripture and editorial content remain without your account attribution.</p>
                      <p>This deletes your ISB account and its sign-in identity, not your independent social-provider accounts or provider-managed backups.</p>
                    </div>
                  </div>
                  {deletionError && <p className="text-sm text-destructive" role="alert">{deletionError}</p>}
                  {!online && <p className="text-sm text-muted-foreground">Reconnect to the internet before deleting your account.</p>}
                  <div className="flex flex-col sm:flex-row gap-2" aria-busy={deleteAccount.isPending}>
                    <Button
                      data-testid="button-confirm-delete-account"
                      variant="destructive"
                      size="sm"
                      disabled={deleteAccount.isPending || updateProfile.isPending || !online}
                      onClick={() => {
                        if (deletingRef.current) return;
                        deletingRef.current = true;
                        deleteAccount.mutate();
                      }}
                      className="gap-1.5"
                    >
                      {deleteAccount.isPending ? <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      {deleteAccount.isPending ? "Deleting your account…" : "Yes, Delete My Account"}
                    </Button>
                    <Button
                      data-testid="button-cancel-delete-account"
                      variant="outline"
                      size="sm"
                      disabled={deleteAccount.isPending}
                      onClick={() => { deleteAccount.reset(); setShowDeleteConfirm(false); }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  data-testid="button-delete-account"
                  variant="ghost"
                  size="sm"
                  disabled={updateProfile.isPending}
                  onClick={() => { deleteAccount.reset(); setShowDeleteConfirm(true); }}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5 w-full"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete My Account
                </Button>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
