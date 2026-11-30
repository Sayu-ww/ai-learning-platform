import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button, Input } from '@shared/ui';
import { useAddVideoToQueueMutation } from '../service/mutation/video.mutation';
import { parseVideoUrl } from '../lib/parse-video-url.util';

interface Props {
  roomId: string;
}

export function VideoQueueForm({ roomId }: Props) {
  const [videoUrl, setVideoUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const addMutation = useAddVideoToQueueMutation(roomId);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedVideo = parseVideoUrl(videoUrl);
    if (!parsedVideo) {
      setUrlError('Enter a valid YouTube video link.');
      return;
    }
    setUrlError('');
    addMutation.mutate(parsedVideo.url, { onSuccess: () => setVideoUrl('') });
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          type="url"
          value={videoUrl}
          onChange={(event) => {
            setVideoUrl(event.target.value);
            setUrlError('');
            addMutation.reset();
          }}
          placeholder="Paste a YouTube link"
          aria-label="Video URL to add to queue"
          required
        />
        <Button type="submit" disabled={addMutation.isPending}>
          Add
        </Button>
      </form>
      {(urlError || addMutation.isError) && (
        <p role="alert" className="text-destructive text-xs">
          {urlError || 'Could not add this video. It may already be playing or queued.'}
        </p>
      )}
    </>
  );
}
