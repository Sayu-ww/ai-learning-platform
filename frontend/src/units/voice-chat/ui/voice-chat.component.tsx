import { Mic, MicOff, Phone, PhoneOff, Volume2 } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import { useVoiceChat } from '../service/use-voice-chat.hook';
import { VoiceParticipants } from './voice-participants.component';

interface Props {
  roomId: string;
}

export default function VoiceChat({ roomId }: Props) {
  const voice = useVoiceChat({ roomId });

  return (
    <Card className="rounded-2xl">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base">Голосовой чат</CardTitle>
        <Phone className="text-muted-foreground size-4" />
      </CardHeader>
      <CardContent className="space-y-3">
        {!voice.isConnected ? (
          <div className="space-y-3">
            <p className="text-muted-foreground text-sm">Присоединяйтесь к голосовому чату</p>
            <Button onClick={voice.startVoiceChat} className="w-full" size="sm">
              <Phone className="mr-2 size-4" />
              Присоединиться
            </Button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <Button
                onClick={voice.toggleMute}
                variant={voice.isMuted ? 'destructive' : 'default'}
                size="sm"
                className="flex-1"
              >
                {voice.isMuted ? (
                  <MicOff className="mr-2 size-4" />
                ) : (
                  <Mic className="mr-2 size-4" />
                )}
                {voice.isMuted ? 'Включить' : 'Выключить'}
              </Button>
              <Button
                onClick={() => voice.stopVoiceChat()}
                variant="destructive"
                size="sm"
                className="flex-1"
              >
                <PhoneOff className="mr-2 size-4" />
                Выход
              </Button>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Volume2 className="text-muted-foreground size-4" />
              <span className="text-muted-foreground">Громкость</span>
              <input
                type="range"
                min="0"
                max="100"
                value={voice.volume}
                onChange={(event) => voice.setVolume(Number(event.target.value))}
                className="flex-1"
                aria-label="Remote audio volume"
              />
              <span className="text-muted-foreground">{voice.volume}%</span>
            </label>
            <VoiceParticipants participants={voice.participants} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
