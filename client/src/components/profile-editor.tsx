import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Camera, User, X, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProfileEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileEditor({ open, onOpenChange }: ProfileEditorProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | undefined>(undefined);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const currentImage = previewUrl || user?.profileImageUrl;

  const updateProfile = useMutation({
    mutationFn: async () => {
      const body: any = { firstName, lastName };
      if (imageData !== undefined) body.profileImageUrl = imageData;
      return apiRequest("PATCH", "/api/auth/profile", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Edit Profile</DialogTitle>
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
              disabled={updateProfile.isPending}
              className="flex-1"
            >
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateProfile.isPending}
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
                    <p className="text-sm">This will permanently delete your account and all your data (highlights, notes, bookmarks, posts, and comments). This cannot be undone.</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      data-testid="button-confirm-delete-account"
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        apiRequest("DELETE", "/api/auth/account").then(() => {
                          window.location.href = "/";
                        }).catch(() => {
                          toast({ title: "Failed to delete account", variant: "destructive" });
                          setShowDeleteConfirm(false);
                        });
                      }}
                      className="gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Yes, Delete My Account
                    </Button>
                    <Button
                      data-testid="button-cancel-delete-account"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDeleteConfirm(false)}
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
                  onClick={() => setShowDeleteConfirm(true)}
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
