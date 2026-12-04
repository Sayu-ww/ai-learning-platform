import { describe, expect, it } from 'vitest';
import { insertMarkdownAtSelection } from './insert-markdown-at-selection.util';

describe('insertMarkdownAtSelection', () => {
  it('inserts an image at the cursor and keeps surrounding Markdown intact', () => {
    const markdown = '![diagram](learning-file:image-id)';
    expect(insertMarkdownAtSelection('Intro text', markdown, 5, 5)).toEqual({
      value: `Intro\n${markdown}\n text`,
      cursor: 6 + markdown.length,
    });
  });

  it('replaces a selected range without adding unnecessary line breaks', () => {
    const markdown = '![photo](learning-file:id)';
    expect(insertMarkdownAtSelection('Before\nold\nAfter', markdown, 7, 10)).toEqual({
      value: `Before\n${markdown}\nAfter`,
      cursor: 7 + markdown.length,
    });
  });
});
