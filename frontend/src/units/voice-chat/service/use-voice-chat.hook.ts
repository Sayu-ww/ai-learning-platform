import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuthStore } from '@units/auth';
import { socketService } from '@shared/service/socket';

export interface VoiceParticipant {
  userId: string;
  userName: string;
  isSpeaking: boolean;
  isMuted: boolean;
}

interface Props {
  roomId: string;
}

export function useVoiceChat({ roomId }: Props) {
  const user = useAuthStore((state) => state.user);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [participants, setParticipants] = useState<VoiceParticipant[]>([]);
  const [volume, setVolume] = useState(100);
  const isConnectedRef = useRef(false);
  const isMutedRef = useRef(false);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const remoteAudioRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const vadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRoomIdRef = useRef(roomId);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const stopRemoteAudio = useCallback((userId: string) => {
    const audio = remoteAudioRef.current.get(userId);
    if (!audio) return;
    audio.pause();
    audio.srcObject = null;
    remoteAudioRef.current.delete(userId);
  }, []);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket || !isConnected) return;

    const createPeerConnection = (userId: string) => {
      const peer = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });
      peerConnectionsRef.current.set(userId, peer);

      const stream = localStreamRef.current;
      stream?.getTracks().forEach((track) => peer.addTrack(track, stream));
      peer.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('voice:ice-candidate', {
            roomId,
            to: userId,
            candidate: event.candidate.toJSON(),
          });
        }
      };
      peer.ontrack = (event) => {
        const audio = remoteAudioRef.current.get(userId) ?? new Audio();
        audio.srcObject = event.streams[0];
        audio.autoplay = true;
        audio.volume = volumeRef.current / 100;
        remoteAudioRef.current.set(userId, audio);
        void audio.play().catch((error: unknown) => {
          console.warn('Remote audio playback was blocked:', error);
        });
      };
      return peer;
    };

    const handleUserJoined = async ({ userId, userName }: { userId: string; userName: string }) => {
      setParticipants((current) => [
        ...current.filter((participant) => participant.userId !== userId),
        { userId, userName, isSpeaking: false, isMuted: false },
      ]);

      try {
        const peer = createPeerConnection(userId);
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);
        socket.emit('voice:offer', { roomId, to: userId, offer });
      } catch (error) {
        console.error('Error creating peer connection:', error);
      }
    };

    const handleOffer = async ({
      from,
      offer,
    }: {
      from: string;
      offer: RTCSessionDescriptionInit;
    }) => {
      try {
        const peer = peerConnectionsRef.current.get(from) ?? createPeerConnection(from);
        await peer.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        socket.emit('voice:answer', { roomId, to: from, answer });
      } catch (error) {
        console.error('Error handling offer:', error);
      }
    };

    const handleAnswer = async ({
      from,
      answer,
    }: {
      from: string;
      answer: RTCSessionDescriptionInit;
    }) => {
      try {
        const peer = peerConnectionsRef.current.get(from);
        if (peer) await peer.setRemoteDescription(new RTCSessionDescription(answer));
      } catch (error) {
        console.error('Error handling answer:', error);
      }
    };

    const handleIceCandidate = async ({
      from,
      candidate,
    }: {
      from: string;
      candidate: RTCIceCandidateInit;
    }) => {
      try {
        const peer = peerConnectionsRef.current.get(from);
        if (peer && candidate) await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error('Error adding ICE candidate:', error);
      }
    };

    const handleUserLeft = ({ userId }: { userId: string }) => {
      peerConnectionsRef.current.get(userId)?.close();
      peerConnectionsRef.current.delete(userId);
      stopRemoteAudio(userId);
      setParticipants((current) => current.filter((participant) => participant.userId !== userId));
    };

    const handleSpeaking = ({ userId, isSpeaking }: { userId: string; isSpeaking: boolean }) => {
      setParticipants((current) =>
        current.map((participant) =>
          participant.userId === userId ? { ...participant, isSpeaking } : participant,
        ),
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
  }, [isConnected, roomId, stopRemoteAudio]);

  const stopVoiceChat = useCallback(
    (updateUi = true) => {
      const wasConnected = isConnectedRef.current;
      if (vadTimeoutRef.current) clearTimeout(vadTimeoutRef.current);
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      peerConnectionsRef.current.forEach((peer) => peer.close());
      peerConnectionsRef.current.clear();
      remoteAudioRef.current.forEach((audio) => {
        audio.pause();
        audio.srcObject = null;
      });
      remoteAudioRef.current.clear();
      void audioContextRef.current?.close();
      audioContextRef.current = null;
      isConnectedRef.current = false;
      isMutedRef.current = false;
      if (updateUi) {
        setIsConnected(false);
        setIsMuted(false);
        setParticipants([]);
      }
      if (wasConnected) {
        socketService.getSocket()?.emit('voice:leave', { roomId });
      }
    },
    [roomId],
  );

  const startVoiceChat = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      audioContextRef.current.createMediaStreamSource(stream).connect(analyserRef.current);
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      let wasSpeaking = false;

      const checkVoiceActivity = () => {
        const analyser = analyserRef.current;
        if (!analyser) return;
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
        const isSpeaking = average > 30 && !isMutedRef.current;
        if (isSpeaking !== wasSpeaking) {
          wasSpeaking = isSpeaking;
          socketService.getSocket()?.emit('voice:speaking', { roomId, isSpeaking });
        }
        if (isConnectedRef.current) {
          vadTimeoutRef.current = setTimeout(checkVoiceActivity, 100);
        }
      };

      isConnectedRef.current = true;
      setIsConnected(true);
      checkVoiceActivity();
      socketService.getSocket()?.emit('voice:join', {
        roomId,
        userName: user?.email || 'Anonymous',
      });
    } catch (error) {
      console.error('Microphone access error:', error);
      alert('Не удалось получить доступ к микрофону');
    }
  };

  const toggleMute = () => {
    const stream = localStreamRef.current;
    if (!stream) return;

    const muted = !isMutedRef.current;
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !muted;
    });
    isMutedRef.current = muted;
    setIsMuted(muted);
    socketService.getSocket()?.emit('voice:mute', { roomId, isMuted: muted });
  };

  useEffect(() => {
    if (activeRoomIdRef.current === roomId) return;
    activeRoomIdRef.current = roomId;
    stopVoiceChat();
  }, [roomId, stopVoiceChat]);

  useEffect(() => () => stopVoiceChat(false), [stopVoiceChat]);

  useEffect(() => {
    remoteAudioRef.current.forEach((audio) => {
      audio.volume = volume / 100;
    });
  }, [volume]);

  return {
    isConnected,
    isMuted,
    participants,
    volume,
    setVolume,
    startVoiceChat,
    stopVoiceChat,
    toggleMute,
  };
}
