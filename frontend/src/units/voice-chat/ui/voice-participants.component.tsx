import { MicOff } from 'lucide-react';
import type { VoiceParticipant } from '../service/use-voice-chat.hook';

interface Props {
  participants: VoiceParticipant[];
}

export function VoiceParticipants({ participants }: Props) {
  if (!participants.length) return null;

  return (
    <div className="bg-muted/30 space-y-2 rounded-lg p-2">
      <p className="text-muted-foreground text-xs font-medium">Участников: {participants.length}</p>
      {participants.map((participant) => (
        <div
          key={participant.userId}
          className="bg-background flex items-center gap-2 rounded-md p-2"
        >
          <span
            className={`size-2 rounded-full ${
              participant.isSpeaking ? 'animate-pulse bg-green-500' : 'bg-muted'
            }`}
          />
          <span className="flex-1 truncate text-sm">{participant.userName}</span>
          {participant.isMuted && <MicOff className="text-muted-foreground size-3" />}
        </div>
      ))}
    </div>
  );
}
