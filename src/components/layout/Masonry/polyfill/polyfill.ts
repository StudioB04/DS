const POLYFILLED_CLASS = "ds-masonry--polyfilled";

export function masonryPolyfill(element: HTMLElement) {
  if (CSS.supports("display", "grid-lanes")) return;

  let isCancelled = false;
  let cleanup: (() => void) | undefined;

  void import("grid-lanes-polyfill").then(({ apply }) => {
    if (isCancelled) return;

    const layout = apply(element, { force: true });
    element.classList.add(POLYFILLED_CLASS);

    const observer = new MutationObserver(() => {
      if (!element.classList.contains(POLYFILLED_CLASS)) {
        element.classList.add(POLYFILLED_CLASS);
        observer.takeRecords();
      }
      layout.refresh();
    });
    observer.observe(element, { attributes: true, attributeFilter: ["class"] });

    cleanup = () => {
      observer.disconnect();
      layout.destroy();
      element.classList.remove(POLYFILLED_CLASS);
    };
  });

  return () => {
    isCancelled = true;
    cleanup?.();
  };
}
