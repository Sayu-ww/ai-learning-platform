import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/ui';
import { useCourseActions, type MaterialType } from '@units/courses';
import { CourseMarkdownEditor } from './course-markdown-editor.component';
import { CourseLessonMaterialField } from './course-lesson-material-field.component';

interface Props {
  courseId: string;
  topicId: string;
}

const MATERIAL_OPTIONS: MaterialType[] = ['text', 'video', 'link', 'file'];

export function CourseLessonForm({ courseId, topicId }: Props) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [materialType, setMaterialType] = useState<MaterialType>('text');
  const [content, setContent] = useState('');
  const [fileId, setFileId] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const actions = useCourseActions(courseId);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUploadingImage) return;
    actions.createLesson.mutate(
      {
        title,
        topicId,
        materialType,
        ...(materialType === 'text'
          ? { content }
          : materialType === 'file'
            ? { fileId }
            : { url: content }),
      },
      {
        onSuccess: () => {
          setTitle('');
          setContent('');
          setFileId('');
        },
      },
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border p-4">
      <h3 className="font-semibold">{t('courseEditor.addMaterialTitle')}</h3>
      <Input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder={t('courseEditor.materialTitle')}
        maxLength={255}
        required
      />
      <Select
        value={materialType}
        onValueChange={(nextValue) => {
          const option = MATERIAL_OPTIONS.find((value) => value === nextValue);
          if (option) setMaterialType(option);
        }}
      >
        <SelectTrigger aria-label={t('courseEditor.materialTypeLabel')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MATERIAL_OPTIONS.map((value) => (
            <SelectItem key={value} value={value}>
              {t(`courseEditor.materialType.${value}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {materialType === 'text' ? (
        <CourseMarkdownEditor
          courseId={courseId}
          topicId={topicId}
          value={content}
          onChange={setContent}
          onUploadingChange={setIsUploadingImage}
        />
      ) : (
        <CourseLessonMaterialField
          materialType={materialType}
          content={content}
          fileId={fileId}
          onContentChange={setContent}
          onFileIdChange={setFileId}
        />
      )}
      {actions.createLesson.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('courseEditor.addError')}
        </p>
      )}
      <Button
        type="submit"
        disabled={
          !title.trim() ||
          (materialType === 'file' ? !fileId : !content.trim()) ||
          actions.createLesson.isPending ||
          isUploadingImage
        }
      >
        {actions.createLesson.isPending ? t('courseEditor.adding') : t('courseEditor.addMaterial')}
      </Button>
    </form>
  );
}
