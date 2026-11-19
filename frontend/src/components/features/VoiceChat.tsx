import { useEffect, useState, useRef } from 'react';
import { socketService } from '@lib/socket/socket.service';
import { Button } from '@components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Mic, MicOff, Phone, PhoneOff, Volume2 } from 'lucide-react';
import { useAuthStore } from '@stores/auth.store';

interface Participant {
  userId: string;
  userName: string;
  isSpeaking: boolean;
  isMuted: boolean;
}

interface VoiceChatProps {
  roomId: string;
}

export default function VoiceChat({ roomId }: VoiceChatProps) {
  const user = useAuthStore((state) => state.user);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [volume, setVolume] = useState(100);

  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const vadIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Socket события
  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket || !isConnected) return;

    const handleUserJoined = async ({ userId, userName }: { userId: string; userName: string }) => {
      console.log('User joined voice:', userId);
      setParticipants((prev) => [
        ...prev.filter((p) => p.userId !== userId),
        { userId, userName, isSpeaking: false, isMuted: false },
      ]);

      // Создаём peer connection для нового пользователя
      try {
        const pc = new RTCPeerConnection({
          iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
        });

        peerConnectionsRef.current.set(userId, pc);

        // Добавляем наш стрим
        if (localStreamRef.current) {
          localStreamRef.current.getTracks().forEach((track) => {
            pc.addTrack(track, localStreamRef.current!);
          });
        }

        // Обработка ICE кандидатов
        pc.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit('voice:ice-candidate', {
              roomId,
              to: userId,
              candidate: event.candidate.toJSON(),
            });
          }
        };

        // Обработка удалённого стрима
        pc.ontrack = (event) => {
          const audio = new Audio();
          audio.srcObject = event.streams[0];
          audio.autoplay = true;
          audio.volume = volume / 100;
          audio.play().catch(() => {});
        };

        // Создаём offer
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('voice:offer', { roomId, to: userId, offer });
      } catch (error) {
        console.error('Error creating peer connection:', error);
      }
    };

    const handleOffer = async ({ from, offer }: { from: string; offer: RTCSessionDescriptionInit }) => {
      try {
        let pc = peerConnectionsRef.current.get(from);
        if (!pc) {
          pc = new RTCPeerConnection({
            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
          });
          peerConnectionsRef.current.set(from, pc);

          if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach((track) => {
              pc!.addTrack(track, localStreamRef.current!);
            });
          }

          pc.onicecandidate = (event) => {
            if (event.candidate) {
              socket.emit('voice:ice-candidate', {
                roomId,
                to: from,
                candidate: event.candidate.toJSON(),
              });
            }
          };

          pc.ontrack = (event) => {
            const audio = new Audio();
            audio.srcObject = event.streams[0];
            audio.autoplay = true;
            audio.volume = volume / 100;
            audio.play().catch(() => {});
          };
        }

        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('voice:answer', { roomId, to: from, answer });
      } catch (error) {
        console.error('Error handling offer:', error);
      }
    };

    const handleAnswer = async ({ from, answer }: { from: string; answer: RTCSessionDescriptionInit }) => {
      try {
        const pc = peerConnectionsRef.current.get(from);
        if (pc) {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));
        }
      } catch (error) {
        console.error('Error handling answer:', error);
      }
    };

    const handleIceCandidate = async ({ from, candidate }: { from: string; candidate: RTCIceCandidateInit }) => {
      try {
        const pc = peerConnectionsRef.current.get(from);
        if (pc && candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch (error) {
        console.error('Error adding ICE candidate:', error);
      }
    };

    const handleUserLeft = ({ userId }: { userId: string }) => {
      const pc = peerConnectionsRef.current.get(userId);
      if (pc) {
        pc.close();
        peerConnectionsRef.current.delete(userId);
      }
      setParticipants((prev) => prev.filter((p) => p.userId !== userId));
    };

    const handleSpeaking = ({ userId, isSpeaking }: { userId: string; isSpeaking: boolean }) => {
      setParticipants((prev) =>
        prev.map((p) => (p.userId === userId ? { ...p, isSpeaking } : p))
      );
    };

    socket.on('voice:user-joined', handleUserJoined);
    socket.on('voice:offer', handleOffer);
    socket.on('voice:answer', handleAnswer);
    socket.on('voice:ice-candidate', handleIceCandidate);
    socket.on('voice:user-left', handleUserLeft);
    socket.on('voice:speaking', handleSpeaking);

    return () => {
      socket.off('voice:user-joined', handleUserJoined);
      socket.off('voice:offer', handleOffer);
      socket.off('voice:answer', handleAnswer);
      socket.off('voice:ice-candidate', handleIceCandidate);
      socket.off('voice:user-left', handleUserLeft);
      socket.off('voice:speaking', handleSpeaking);
    };
  }, [isConnected, roomId, volume]);

  const startVoiceChat = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;

      // Voice Activity Detection
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);

      // Запускаем VAD
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      let wasSpeaking = false;

      const checkVAD = () => {
        if (!analyserRef.current) return;

        analyserRef.current.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b) / dataArray.length;
        const isSpeaking = avg > 30 && !isMuted;

        if (isSpeaking !== wasSpeaking) {
          wasSpeaking = isSpeaking;
          const socket = socketService.getSocket();
          if (socket) {
            socket.emit('voice:speaking', { roomId, isSpeaking });
          }
        }

        if (isConnected) {
          vadIntervalRef.current = setTimeout(checkVAD, 100);
        }
      };

      checkVAD();
      setIsConnected(true);

      const socket = socketService.getSocket();
      if (socket) {
        socket.emit('voice:join', { roomId, userName: user?.email || 'Anonymous' });
      }
    } catch (error) {
      console.error('Microphone access error:', error);
      alert('Не удалось получить доступ к микрофону');
    }
  };

  const stopVoiceChat = () => {
    if (vadIntervalRef.current) {
      clearTimeout(vadIntervalRef.current);
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    setIsConnected(false);
    setParticipants([]);

    const socket = socketService.getSocket();
    if (socket) {
      socket.emit('voice:leave', { roomId });
    }
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
      const newMuted = !isMuted;
      setIsMuted(newMuted);

      const socket = socketService.getSocket();
      if (socket) {
        socket.emit('voice:mute', { roomId, isMuted: newMuted });
      }
    }
  };

  return (
    <Card className="rounded-2xl">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base">Голосовой чат</CardTitle>
        <Phone className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-3">
        {!isConnected ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Присоединяйтесь к голосовому чату
            </p>
            <Button onClick={startVoiceChat} className="w-full" size="sm">
              <Phone className="mr-2 size-4" />
              Присоединиться
            </Button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <Button
                onClick={toggleMute}
                variant={isMuted ? 'destructive' : 'default'}
                size="sm"
                className="flex-1"
              >
                {isMuted ? (
                  <>
                    <MicOff className="mr-2 size-4" />
                    Включить
                  </>
                ) : (
                  <>
                    <Mic className="mr-2 size-4" />
                    Выключить
                  </>
                )}
              </Button>
              <Button onClick={stopVoiceChat} variant="destructive" size="sm" className="flex-1">
                <PhoneOff className="mr-2 size-4" />
                Выход
              </Button>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Громкость</span>
                <span className="text-muted-foreground">{volume}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Volume2 className="size-4 text-muted-foreground" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="flex-1"
                />
              </div>
            </div>

            {participants.length > 0 && (
              <div className="space-y-2 rounded-lg bg-muted/30 p-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Участников: {participants.length}
                </p>
                {participants.map((p) => (
                  <div key={p.userId} className="flex items-center gap-2 rounded-md bg-background p-2">
                    <span
                      className={`size-2 rounded-full ${
                        p.isSpeaking ? 'animate-pulse bg-green-500' : 'bg-muted'
                      }`}
                    />
                    <span className="text-sm flex-1 truncate">{p.userName}</span>
                    {p.isMuted && <MicOff className="size-3 text-muted-foreground" />}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
