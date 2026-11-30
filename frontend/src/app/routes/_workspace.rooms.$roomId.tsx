import { useParams } from 'react-router';
import { RoomSession } from '@widgets/room-session';

export default function RoomPage() {
  const { roomId } = useParams();

  return <RoomSession roomId={roomId} />;
}
