/** True when a keydown is a plain single-key press that isn't meant for a field, dialog or browser shortcut. */
export function isPlainKeyPress(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.repeat || e.isComposing) return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const target = e.target;
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.closest("input, textarea, select"))
  ) {
    return false;
  }
  return !document.querySelector('[role="dialog"], [aria-modal="true"]');
}
