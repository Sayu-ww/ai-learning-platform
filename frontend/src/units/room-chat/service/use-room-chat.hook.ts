import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuthStore } from '@units/auth';
import { useRoomMessagesQuery, useSendRoomMessageMutation } from './query/room-messages.query';

export function useRoomChat(roomId: string) {
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState('');
  const userId = useAuthStore((state) => state.user?.id);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesQuery = useRoomMessagesQuery(roomId);
  const sendMutation = useSendRoomMessageMutation(roomId);
  const messages = messagesQuery.data ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const message = content.trim();
      if (message || files.length) {
        sendMutation.mutate(
          { content: message, files },
          {
            onSuccess: () => {
              setContent('');
              setFiles([]);
              setAttachmentError('');
            },
          },
        );
      }
    },
    [content, files, sendMutation],
  );

  const addFiles = (selectedFiles: FileList | null) => {
    if (!selectedFiles?.length) return;
    const selected = Array.from(selectedFiles);
    if (files.length + selected.length > 10) {
      setAttachmentError('Attach up to 10 files per message.');
      return;
    }
    if (selected.some((file) => file.size > 100 * 1024 * 1024)) {
      setAttachmentError('Each file must be 100 MB or smaller.');
      return;
    }
    setAttachmentError('');
    setFiles((current) => [...current, ...selected]);
  };

  const removeFile = (index: number) => {
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
  };

  return {
    content,
    setContent,
    files,
    addFiles,
    removeFile,
    attachmentError,
    userId,
    messages,
    messagesEndRef,
    isLoading: messagesQuery.isLoading,
    hasError: messagesQuery.isError,
    retry: messagesQuery.refetch,
    isSending: sendMutation.isPending,
    sendError: sendMutation.isError,
    handleSubmit,
  };
}
