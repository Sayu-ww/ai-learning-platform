import { useParams } from 'react-router-dom';
import { RoomSession } from '@widgets/room-session';

export default function RoomPage() {
  const { roomId } = useParams<{ roomId: string }>();

  return <RoomSession roomId={roomId} />;
}
