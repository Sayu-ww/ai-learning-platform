import { useState } from 'react';
import type { ReactNode } from 'react';
import { ContextMenu } from '@shared/ui';
import { SaveToProjectDialog } from './save-to-project-dialog.component';
import type { AddProjectItemInput } from '../type/project.type';

interface Props {
  item: AddProjectItemInput;
  children: ReactNode;
  label?: string;
  className?: string;
}

export function MessageContextMenu({
  item,
  children,
  label = 'Message actions',
  className,
}: Props) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <ContextMenu
        label={label}
        className={className}
        actions={[{ label: 'Save to project', onSelect: () => setDialogOpen(true) }]}
      >
        {children}
      </ContextMenu>
      {dialogOpen && (
        <SaveToProjectDialog open={dialogOpen} item={item} onOpenChange={setDialogOpen} />
      )}
    </>
  );
}
