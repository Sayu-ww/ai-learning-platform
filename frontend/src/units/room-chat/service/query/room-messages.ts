import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../../api/chat.api';
import { filesApi, filesQueryKey } from '@units/files';

export const roomMessageQueryKey = (roomId: string) => ['room-messages', roomId] as const;

export function useRoomMessagesQuery(roomId: string) {
  return useQuery({
    queryKey: roomMessageQueryKey(roomId),
    queryFn: () => chatApi.getRoomMessages(roomId),
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export function useSendRoomMessageMutation(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ content, files }: { content: string; files: File[] }) => {
      const fileIds: string[] = [];
      for (const file of files) {
        const uploaded = await filesApi.upload(file);
        fileIds.push(uploaded.id);
      }
      return chatApi.sendRoomMessage(roomId, content, fileIds);
    },
    onSuccess: (message) => {
      queryClient.setQueryData(
        roomMessageQueryKey(roomId),
        (messages: Awaited<ReturnType<typeof chatApi.getRoomMessages>> | undefined) =>
          messages ? [...messages, message] : [message],
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: filesQueryKey }),
  });
}
