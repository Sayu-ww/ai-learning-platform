import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
  onClick: () => void;
}

export function AddMaterialTile({ onClick }: Props) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-border bg-card hover:border-primary/50 hover:bg-accent/30 focus-visible:ring-ring flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-5 text-center outline-none transition-colors focus-visible:ring-2"
    >
      <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
        <Plus className="size-5" />
      </span>
      <span className="font-semibold">{t('projectsPage.addMaterial')}</span>
      <span className="text-muted-foreground text-sm">{t('projectsPage.materialKinds')}</span>
    </button>
  );
}
