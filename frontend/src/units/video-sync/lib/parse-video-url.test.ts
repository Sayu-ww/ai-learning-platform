import { describe, expect, it } from 'vitest';
import { parseVideoUrl } from './parse-video-url.util';

describe('parseVideoUrl', () => {
  it('accepts short YouTube links', () => {
    expect(parseVideoUrl('https://youtu.be/abc123')).toEqual({
      id: 'abc123',
      url: 'https://youtu.be/abc123',
    });
  });

  it('accepts regular and shorts YouTube links', () => {
    expect(parseVideoUrl('https://www.youtube.com/watch?v=abc123')?.id).toBe('abc123');
    expect(parseVideoUrl('https://youtube.com/shorts/abc123')?.id).toBe('abc123');
  });

  it('rejects unsupported hosts and malformed URLs', () => {
    expect(parseVideoUrl('https://notyoutube.com/watch?v=abc123')).toBeNull();
    expect(parseVideoUrl('not a url')).toBeNull();
  });
});
