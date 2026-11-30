import type { FormEvent } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Input,
  Label,
} from '@shared/ui';

interface Props {
  open: boolean;
  videoUrl: string;
  videoError: string | null;
  isSaving: boolean;
  hasSaveError: boolean;
  onOpenChange: (open: boolean) => void;
  onVideoUrlChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function AddVideoDialog({
  open,
  videoUrl,
  videoError,
  isSaving,
  hasSaveError,
  onOpenChange,
  onVideoUrlChange,
  onSubmit,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-xl font-semibold">Add a video</DialogTitle>
        <DialogDescription>
          Paste a YouTube link to share it with your study group.
        </DialogDescription>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="video-url">Video link</Label>
            <Input
              id="video-url"
              type="url"
              required
              value={videoUrl}
              onChange={(event) => onVideoUrlChange(event.target.value)}
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>
          {(videoError || hasSaveError) && (
            <p role="alert" className="text-destructive text-sm">
              {videoError || 'Could not save the video. Please try again.'}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!videoUrl || isSaving} className="rounded-xl">
              {isSaving ? 'Saving...' : 'Add video'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
