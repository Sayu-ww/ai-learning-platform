import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { useActiveLearningSpace } from '@units/organizations';
import {
  useDeleteOrganizationFileMutation,
  useOrganizationFilesQuery,
  useUploadOrganizationFileMutation,
  FileAttachment,
  type StoredFile,
} from '@units/files';
import { useAuthStore } from '@units/auth';
import { Button, Card, CardContent, PageHeader } from '@shared/ui';

export function OrgFiles() {
  const { t } = useTranslation();
  const { activeSpace, isLoading: isLoadingSpace } = useActiveLearningSpace();
  const userId = useAuthStore((state) => state.user?.id);
  const isOrganization = activeSpace?.type === 'organization';
  const branchId = isOrganization ? activeSpace.branch?.id : undefined;
  const branchName = isOrganization ? activeSpace.branch?.name : undefined;
  const filesQuery = useOrganizationFilesQuery(branchId);
  const upload = useUploadOrganizationFileMutation(branchId ?? '');
  const remove = useDeleteOrganizationFileMutation(branchId ?? '');
  const [uploadError, setUploadError] = useState(false);
  const files = filesQuery.data ?? [];
  const canDelete = (file: StoredFile) =>
    file.uploadedBy === userId || (isOrganization && activeSpace.role === 'admin');

  const handleUpload = (file?: File) => {
    if (!file) return;
    setUploadError(false);
    upload.mutate(file, { onError: () => setUploadError(true) });
  };

  if (isLoadingSpace) {
    return (
      <div className="space-y-8">
        <PageHeader
          title={t('organizationFiles.title')}
          description={t('organizationFiles.description')}
        />
        <p role="status" className="text-muted-foreground text-sm">
          {t('organizationFiles.loadingOrganization')}
        </p>
      </div>
    );
  }
  if (!isOrganization || !branchId || !branchName) {
    return (
      <div className="space-y-8">
        <PageHeader
          title={t('organizationFiles.title')}
          description={t('organizationFiles.description')}
        />
        <Card>
          <CardContent className="text-muted-foreground p-6 text-sm">
            {t('organizationFiles.selectBranch')}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={t('organizationFiles.title')}
        description={`${activeSpace.organization.name} · ${t('organizationFiles.branchFiles', { branch: branchName })}`}
        actions={
          <label className="bg-primary text-primary-foreground inline-flex min-h-10 cursor-pointer items-center rounded-md px-4 text-sm font-semibold">
            {upload.isPending ? t('organizationFiles.uploading') : t('organizationFiles.upload')}
            <input
              type="file"
              className="sr-only"
              disabled={upload.isPending}
              onChange={(event) => {
                handleUpload(event.currentTarget.files?.[0]);
                event.currentTarget.value = '';
              }}
            />
          </label>
        }
      />
      {uploadError && (
        <p role="alert" className="text-destructive text-sm">
          {t('organizationFiles.uploadError')}
        </p>
      )}
      {filesQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('organizationFiles.loadError')}
        </p>
      )}
      {remove.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('organizationFiles.deleteError')}
        </p>
      )}
      {filesQuery.isLoading ? (
        <p role="status" className="text-muted-foreground text-sm">
          {t('organizationFiles.loading')}
        </p>
      ) : files.length ? (
        <div className="space-y-2">
          {files.map((file) => (
            <Card key={file.id}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <FileAttachment file={file} compact />
                {canDelete(file) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t('organizationFiles.deleteFile', { filename: file.filename })}
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(file.id)}
                  >
                    <Trash2 className="text-destructive size-4" />
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-muted-foreground p-8 text-center text-sm">
            {t('organizationFiles.empty')}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
