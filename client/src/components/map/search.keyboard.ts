/** Keep list selection in the input so arrow keys never move focus out of the combobox. */
export function moveSearchSelection(index: number, key: string, resultCount: number): number {
  if (key === 'ArrowDown') return Math.min(index + 1, resultCount - 1);
  if (key === 'ArrowUp') return Math.max(index - 1, -1);
  return index;
}
