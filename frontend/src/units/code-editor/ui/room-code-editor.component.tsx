import { useEffect, useRef } from 'react';
import { basicSetup, EditorView } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { EditorState } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { yCollab } from 'y-codemirror.next';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui';
import { useTheme } from '@shared/service/theme';
import { useRoomCodeDocument } from '../service/use-room-code-document.hook';

interface Props {
  roomId: string;
  onCodeChange: (code: string) => void;
  onReady: () => void;
}

export function RoomCodeEditor({ roomId, onCodeChange, onReady }: Props) {
  const editorHostRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const { codeText } = useRoomCodeDocument(roomId, onCodeChange, onReady);

  useEffect(() => {
    const editorHost = editorHostRef.current;
    if (!editorHost) return;

    const view = new EditorView({
      parent: editorHost,
      state: EditorState.create({
        doc: codeText.toString(),
        extensions: [
          basicSetup,
          javascript(),
          EditorView.lineWrapping,
          ...(theme === 'dark' ? [oneDark] : []),
          yCollab(codeText, null),
        ],
      }),
    });

    return () => view.destroy();
  }, [codeText, theme]);

  return (
    <Card className="overflow-hidden rounded-xl">
      <CardHeader className="flex-row items-center justify-between border-b px-4 py-3">
        <CardTitle className="text-sm">Shared code</CardTitle>
        <span className="text-muted-foreground text-xs">JavaScript</span>
      </CardHeader>
      <CardContent className="p-0">
        <div
          ref={editorHostRef}
          className="bg-background min-h-128 text-sm [&_.cm-editor]:min-h-128 [&_.cm-editor]:outline-none [&_.cm-gutters]:border-r [&_.cm-gutters]:border-border [&_.cm-scroller]:font-mono"
          aria-label="Collaborative code editor"
        />
      </CardContent>
    </Card>
  );
}