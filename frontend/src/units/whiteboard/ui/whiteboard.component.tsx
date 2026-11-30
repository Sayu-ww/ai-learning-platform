import { useTranslation } from 'react-i18next';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import { useWhiteboard } from '../service/use-whiteboard.hook';

interface Props {
  roomId: string;
}

export default function Whiteboard({ roomId }: Props) {
  const board = useWhiteboard({ roomId });
  const { i18n } = useTranslation();

  return (
    <div className="h-[min(72vh,850px)] min-h-[480px] w-full overflow-hidden rounded-lg border">
      <Excalidraw
        excalidrawAPI={board.handleAPI}
        onChange={board.handleChange}
        isCollaborating
        langCode={i18n.language.startsWith('ru') ? 'ru' : 'en'}
        UIOptions={{
          canvasActions: {
            saveToActiveFile: false,
          },
        }}
      />
    </div>
  );
}
