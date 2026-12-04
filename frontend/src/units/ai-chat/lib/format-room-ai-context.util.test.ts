import { describe, expect, it } from 'vitest';
import { formatRoomAIContext } from './format-room-ai-context.util';

describe('formatRoomAIContext', () => {
  it('does not send room, video, or code context unless selected', () => {
    const context = formatRoomAIContext({
      roomName: 'Algebra study',
      video: {
        source: 'youtube',
        videoId: 'lesson-42',
        url: 'https://youtu.be/lesson-42',
      },
      code: 'const answer = 42;',
    });

    expect(context).toBe('');
  });

  it('includes only the selected room, video, and code context', () => {
    const context = formatRoomAIContext(
      {
        roomName: 'Algebra study',
        video: {
          source: 'youtube',
          videoId: 'lesson-42',
          url: 'https://youtu.be/lesson-42',
        },
        code: 'const answer = 42;',
      },
      { includeRoom: true, includeVideo: true, includeCode: true },
    );

    expect(context).toContain('Room: Algebra study');
    expect(context).toContain('Source: youtube');
    expect(context).toContain('ID: lesson-42');
    expect(context).toContain('https://youtu.be/lesson-42');
    expect(context).toContain('video content is not included');
    expect(context).toContain('```javascript\nconst answer = 42;\n```');
  });

  it('does not include empty or unselected code context', () => {
    const context = formatRoomAIContext(
      { roomName: 'Study room', video: null, code: '  ' },
      { includeRoom: true, includeVideo: true, includeCode: true },
    );
    expect(context).toContain('Room: Study room');
    expect(context).not.toContain('Shared code editor');
    expect(context).not.toContain('Current video');
  });

  it('caps explicitly selected code context at 100,000 characters', () => {
    const code = 'x'.repeat(100_001);
    const context = formatRoomAIContext(
      { roomName: 'Study room', video: null, code },
      { includeCode: true },
    );

    expect(context).not.toContain('x'.repeat(100_001));
    expect(context).toContain('x'.repeat(100_000));
  });
});