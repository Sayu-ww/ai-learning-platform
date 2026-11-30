import { describe, expect, it } from 'vitest';
import { formatRoomAIContext } from './format-room-ai-context.util';

describe('formatRoomAIContext', () => {
  it('includes room, video, and shared code in one context block', () => {
    const context = formatRoomAIContext({
      roomName: 'Algebra study',
      video: {
        source: 'youtube',
        videoId: 'lesson-42',
        url: 'https://youtu.be/lesson-42',
      },
      code: 'const answer = 42;',
    });

    expect(context).toContain('Room: Algebra study');
    expect(context).toContain('Source: youtube');
    expect(context).toContain('ID: lesson-42');
    expect(context).toContain('https://youtu.be/lesson-42');
    expect(context).toContain('```javascript\nconst answer = 42;\n```');
  });

  it('handles a missing video and empty code', () => {
    const context = formatRoomAIContext({ roomName: 'Study room', video: null, code: '  ' });

    expect(context).toContain('No video is currently selected.');
    expect(context).toContain('The editor is currently empty.');
  });

  it('caps code context at 100,000 characters', () => {
    const code = 'x'.repeat(100_001);
    const context = formatRoomAIContext({ roomName: 'Study room', video: null, code });

    expect(context).not.toContain('x'.repeat(100_001));
    expect(context).toContain('x'.repeat(100_000));
  });
});