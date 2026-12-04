import { isAxiosError } from 'axios';

function isMessageResponse(value: unknown): value is { message: unknown } {
  return typeof value === 'object' && value !== null && 'message' in value;
}

export function getOrganizationErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error) && isMessageResponse(error.response?.data)) {
    const message = error.response.data.message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) {
      const details = message.filter((item): item is string => typeof item === 'string');
      if (details.length) return details.join(' ');
    }
  }

  return fallback;
}
