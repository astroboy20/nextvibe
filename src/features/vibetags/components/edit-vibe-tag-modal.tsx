"use client";

import { useState, useRef, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, X, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useUpdateVibeTagMutation } from "@/features/events/api/events-api";
import { apiErrorMessage } from "@/shared/lib/error-handler";
import type { VibeTag, GameActivityTiming } from "@/features/events/types";

const PHASE_LABELS: Record<GameActivityTiming, string> = {
  PRE_EVENT: "Pre-Event",
  DURING_EVENT: "Main Event",
};

interface EditVibeTagModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vibeTag: VibeTag;
  eventId: string;
  /** Whether the target phase (PRE_EVENT / DURING_EVENT) is locked by an existing
   *  *other* VibeTag.  Pass the timing that is already occupied so the selector
   *  can show an inline error if the user tries to switch to it. */
  occupiedTimings?: GameActivityTiming[];
}

export function EditVibeTagModal({
  open,
  onOpenChange,
  vibeTag,
  eventId,
  occupiedTimings = [],
}: EditVibeTagModalProps) {
  const [name, setName] = useState(vibeTag.name ?? "");
  const [activityTiming, setActivityTiming] = useState<GameActivityTiming>(
    vibeTag.activityTiming
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [phaseError, setPhaseError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [updateVibeTag, { isLoading }] = useUpdateVibeTagMutation();

  // Resets local state when the dialog closes
  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setName(vibeTag.name ?? "");
      setActivityTiming(vibeTag.activityTiming);
      setImageFile(null);
      setImagePreview(null);
      setPhaseError(null);
    }
    onOpenChange(next);
  };

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    },
    []
  );

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  }, []);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePhaseChange = (timing: GameActivityTiming) => {
    if (timing !== vibeTag.activityTiming && occupiedTimings.includes(timing)) {
      setPhaseError("A VibeTag already exists for this phase.");
    } else {
      setPhaseError(null);
    }
    setActivityTiming(timing);
  };

  const isDirty =
    name !== (vibeTag.name ?? "") ||
    activityTiming !== vibeTag.activityTiming ||
    imageFile !== null;

  const handleSave = async () => {
    if (phaseError) return;

    try {
      await updateVibeTag({
        vibeTagId: vibeTag.id,
        eventId,
        ...(name !== (vibeTag.name ?? "") ? { name } : {}),
        ...(activityTiming !== vibeTag.activityTiming ? { activityTiming } : {}),
        ...(imageFile ? { imageFile } : {}),
      }).unwrap();

      toast.success("VibeTag updated!");
      handleOpenChange(false);
    } catch (err: unknown) {
      const msg = apiErrorMessage(err);

      // 409 — phase already occupied
      if ((err as any)?.status === 409) {
        setPhaseError("A VibeTag already exists for this phase.");
        return;
      }

      // 400 — postcards already shared (should not normally reach here since
      // the Edit button is hidden when locked, but handle defensively)
      if ((err as any)?.status === 400 && msg?.toLowerCase().includes("postcard")) {
        toast.error("Locked — guests have already shared postcards with this VibeTag.");
        return;
      }

      toast.error(msg ?? "Failed to update VibeTag.");
    }
  };

  const currentImageSrc = imagePreview ?? vibeTag.imageUrl;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Edit VibeTag
            <Badge
              variant="outline"
              className="border-[#531342]/50 text-[#531342] text-[10px]"
            >
              {PHASE_LABELS[vibeTag.activityTiming]}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {/* Overlay image */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Overlay Image</Label>

            <div
              className="relative group rounded-xl border border-border overflow-hidden bg-muted flex items-center justify-center cursor-pointer"
              style={{ aspectRatio: "4/5", maxHeight: 220 }}
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              {currentImageSrc ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentImageSrc}
                    alt="VibeTag overlay"
                    className="h-full w-full object-contain"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                    <Upload className="h-5 w-5 text-white" />
                    <span className="text-xs text-white font-medium">
                      Replace image
                    </span>
                  </div>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearImage();
                      }}
                      className="absolute top-2 right-2 bg-black/60 rounded-full p-0.5 text-white hover:bg-black/80"
                      aria-label="Remove new image"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground p-6">
                  <ImageIcon className="h-8 w-8" />
                  <span className="text-xs">Drop or click to upload</span>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <p className="text-[11px] text-muted-foreground">
              Omit to keep the existing overlay.
            </p>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="vibe-tag-name" className="text-xs font-medium">
              Name{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Input
              id="vibe-tag-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Yaba Afterparty"
              className="h-9 text-sm"
            />
            <p className="text-[11px] text-muted-foreground">
              Leave empty to remove the label (image-only tag).
            </p>
          </div>

          {/* Phase selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Phase</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["PRE_EVENT", "DURING_EVENT"] as GameActivityTiming[]).map(
                (timing) => {
                  const isSelected = activityTiming === timing;
                  const isOccupied =
                    timing !== vibeTag.activityTiming &&
                    occupiedTimings.includes(timing);
                  return (
                    <button
                      key={timing}
                      type="button"
                      disabled={isOccupied}
                      onClick={() => handlePhaseChange(timing)}
                      className={[
                        "rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                        isSelected
                          ? "border-[#531342] bg-[#531342]/10 text-[#531342]"
                          : "border-border text-muted-foreground hover:border-[#531342]/40 hover:text-foreground",
                        isOccupied
                          ? "opacity-40 cursor-not-allowed"
                          : "cursor-pointer",
                      ].join(" ")}
                    >
                      {PHASE_LABELS[timing]}
                    </button>
                  );
                }
              )}
            </div>
            {phaseError && (
              <p className="text-[11px] text-destructive">{phaseError}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="flex-1 bg-[#531342] hover:bg-[#531342]/90 text-white"
              onClick={handleSave}
              disabled={!isDirty || isLoading || !!phaseError}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
