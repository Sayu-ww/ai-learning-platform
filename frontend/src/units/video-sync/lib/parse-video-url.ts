export interface ParsedVideoUrl {
  id: string;
  url: string;
}

export function parseVideoUrl(value: string): ParsedVideoUrl | null {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    const segments = url.pathname.split('/').filter(Boolean);

    if (host === 'youtu.be') {
      const id = segments[0];
      return id ? { id, url: url.toString() } : null;
    }

    if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
      const id = url.searchParams.get('v') || segments[1];
      return id ? { id, url: url.toString() } : null;
    }

    return null;
  } catch {
    return null;
  }
}
