import { useState } from 'react';
import type { ReactNode } from 'react';
import { ContextMenu } from '@shared/ui';
import { useSaveFileToLibraryMutation } from '../service/files.query';
import type { ProjectFile } from '../type/file.type';
import { SaveToProjectDialog } from '@units/projects';
import type { AddProjectItemInput } from '@units/projects';

interface Props {
  file: ProjectFile;
  roomId?: string;
  children: ReactNode;
}

export function FileContextMenu({ file, roomId, children }: Props) {
  const saveToLibrary = useSaveFileToLibraryMutation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [projectPreparationFailed, setProjectPreparationFailed] = useState(false);
  const [projectItem, setProjectItem] = useState<AddProjectItemInput>({
    type: 'file',
    fileId: file.id,
    roomId,
  });

  const handleSaveToProject = async () => {
    setProjectPreparationFailed(false);
    try {
      const savedFile = await saveToLibrary.mutateAsync(file.id);
      setDialogOpen(true);
      setProjectItem({
        type: 'file',
        fileId: savedFile.id,
        roomId,
      });
    } catch {
      setProjectPreparationFailed(true);
    }
  };

  return (
    <>
      <ContextMenu
        label="File actions"
        actions={[
          {
            label: 'Keep for projects',
            disabled: saveToLibrary.isPending,
            onSelect: () => saveToLibrary.mutate(file.id),
          },
          {
            label: 'Save to project',
            disabled: saveToLibrary.isPending,
            onSelect: () => void handleSaveToProject(),
          },
        ]}
      >
        {children}
      </ContextMenu>
      {(saveToLibrary.isError || projectPreparationFailed) && (
        <p role="alert" className="text-destructive text-xs">
          Could not save this file.
        </p>
      )}
      {saveToLibrary.isSuccess && !dialogOpen && (
        <p role="status" className="text-muted-foreground text-xs">
          File is available in projects.
        </p>
      )}
      {dialogOpen && (
        <SaveToProjectDialog open={dialogOpen} item={projectItem} onOpenChange={setDialogOpen} />
      )}
    </>
  );
}
