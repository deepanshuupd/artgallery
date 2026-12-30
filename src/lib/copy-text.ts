/** Copies at once, inside the tap, so it is done before another app opens. The older way also works in Instagram's and Facebook's own browsers. */
export function copyText(text: string): Promise<boolean> {
  const box = document.createElement("textarea");
  box.value = text; box.readOnly = true; box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  const before = document.activeElement;
  document.body.append(box); box.select(); box.setSelectionRange(0, text.length);
  let done = false;
  try { done = document.execCommand("copy"); } catch { /* the newer way below */ }
  box.remove();
  if (before instanceof HTMLElement) before.focus({ preventScroll: true });
  if (done || !navigator.clipboard) return Promise.resolve(done);
  return navigator.clipboard.writeText(text).then(() => true, () => false);
}
