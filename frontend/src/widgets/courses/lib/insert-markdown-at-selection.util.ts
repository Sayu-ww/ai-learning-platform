export interface MarkdownInsertion {
  value: string;
  cursor: number;
}

export function insertMarkdownAtSelection(
  content: string,
  markdown: string,
  selectionStart: number,
  selectionEnd: number,
): MarkdownInsertion {
  const before = content.slice(0, selectionStart);
  const after = content.slice(selectionEnd);
  const prefix = before && !before.endsWith('\n') ? '\n' : '';
  const suffix = after && !after.startsWith('\n') ? '\n' : '';
  const insertion = `${prefix}${markdown}${suffix}`;

  return {
    value: `${before}${insertion}${after}`,
    cursor: selectionStart + prefix.length + markdown.length,
  };
}
