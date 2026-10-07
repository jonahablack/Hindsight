/** Keep map gestures local while leaving the rest of the page scrollable. */
export function containMapWheel(event: WheelEvent, viewport: HTMLElement) {
  event.preventDefault();
  const target = event.target;
  const view = viewport.ownerDocument.defaultView;
  if (!view || !(target instanceof view.Element)) return;

  // Native overlay lists need to scroll without handing their remaining wheel
  // movement to the page at either end of the list.
  for (let element: Element | null = target; element && element !== viewport; element = element.parentElement) {
    if (!(element instanceof view.HTMLElement)) continue;
    const style = view.getComputedStyle(element);
    if (/(auto|scroll)/.test(style.overflowY) && element.scrollHeight > element.clientHeight) {
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1;
      element.scrollTop = Math.max(0, Math.min(element.scrollHeight - element.clientHeight, element.scrollTop + event.deltaY * scale));
      return;
    }
  }
  if (target.closest('[role="dialog"]')) return;

  // OrbitControls listens on the canvas. Forward gestures over marker buttons
  // to that same canvas so hovering a marker does not interrupt zooming.
  const canvas = viewport.querySelector('canvas');
  if (canvas && target !== canvas) {
    canvas.dispatchEvent(new view.WheelEvent('wheel', {
      bubbles: false,
      cancelable: true,
      deltaX: event.deltaX, deltaY: event.deltaY, deltaZ: event.deltaZ,
      deltaMode: event.deltaMode,
      clientX: event.clientX, clientY: event.clientY,
      ctrlKey: event.ctrlKey, shiftKey: event.shiftKey, altKey: event.altKey, metaKey: event.metaKey,
    }));
  }
}
