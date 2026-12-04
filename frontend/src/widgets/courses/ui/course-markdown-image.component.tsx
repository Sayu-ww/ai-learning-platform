import { useEffect, useState } from 'react';
import { useFileBlobQuery } from '@units/files';

interface Props {
  src?: string;
  alt?: string;
}

export function CourseMarkdownImage({ src, alt = '' }: Props) {
  const fileId = src?.startsWith('learning-file:') ? src.slice('learning-file:'.length) : '';
  const isTopicAsset = /^[\da-f-]{36}$/i.test(fileId);
  const fileQuery = useFileBlobQuery(fileId, isTopicAsset);
  const [imageUrl, setImageUrl] = useState<string>();

  useEffect(() => {
    if (!fileQuery.data || !isTopicAsset) {
      setImageUrl(undefined);
      return;
    }

    const objectUrl = URL.createObjectURL(fileQuery.data);
    setImageUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [fileQuery.data, isTopicAsset]);

  if (!src?.startsWith('learning-file:')) {
    return <img className="max-h-96 rounded-xl" src={src} alt={alt} loading="lazy" />;
  }
  if (!isTopicAsset || fileQuery.isError) {
    return <span>{alt || 'Image unavailable'}</span>;
  }
  if (!imageUrl) return <span role="status">Loading image…</span>;

  return <img className="max-h-96 rounded-xl" src={imageUrl} alt={alt} loading="lazy" />;
}
