import { Input } from '@shared/ui';
import { useUploadFileMutation } from '@units/files';
import { ProjectReferencePicker } from './project-reference-picker.component';

interface Props {
  fileId: string;
  onFileChange: (id: string) => void;
  onUploaded: (id: string, filename: string) => void;
}

export function ProjectFileInput({ fileId, onFileChange, onUploaded }: Props) {
  const uploadFile = useUploadFileMutation();

  const handleUpload = async (file?: File) => {
    if (!file) return;
    try {
      const uploaded = await uploadFile.mutateAsync(file);
      onUploaded(uploaded.id, uploaded.filename);
    } catch {
      return;
    }
  };

  return (
    <>
      <ProjectReferencePicker
        mode="file"
        fileId={fileId}
        courseId=""
        lessonId=""
        onFileChange={onFileChange}
        onCourseChange={() => undefined}
        onLessonChange={() => undefined}
      />
      <Input
        type="file"
        aria-label="Upload a file to this project"
        disabled={uploadFile.isPending}
        onChange={(event) => {
          void handleUpload(event.currentTarget.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      {uploadFile.isPending && (
        <p role="status" className="text-muted-foreground text-xs">
          Uploading file…
        </p>
      )}
      {uploadFile.isError && (
        <p role="alert" className="text-destructive text-xs">
          Could not upload this file. Check the 100 MB size limit and try again.
        </p>
      )}
    </>
  );
}
