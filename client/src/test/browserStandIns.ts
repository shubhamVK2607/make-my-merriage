// Small stand-ins for browser features that jsdom does not have: `matchMedia`, `IntersectionObserver` and
// the `<dialog>` methods `showModal` and `close`.
// `setReducedMotion(true)` makes "prefers-reduced-motion: reduce" match, so counters and bars show their final values.

let reducedMotion = false;

export function setReducedMotion(on: boolean) {
  reducedMotion = on;
}

class FakeMediaQueryList implements Partial<MediaQueryList> {
  readonly media: string;

  constructor(media: string) {
    this.media = media;
  }

  get matches() {
    return this.media.includes('prefers-reduced-motion') && reducedMotion;
  }

  addEventListener() {}
  removeEventListener() {}
}

class FakeIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

/** `<dialog>` methods jsdom lacks: open and close it by the `open` attribute, and fire `close` like a browser. */
function installDialogStandIns() {
  const proto = HTMLDialogElement.prototype;
  if (typeof proto.showModal !== 'function') {
    proto.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
  }
  if (typeof proto.close !== 'function') {
    proto.close = function close(this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}

export function installBrowserStandIns() {
  window.matchMedia = ((query: string) =>
    new FakeMediaQueryList(query)) as unknown as typeof window.matchMedia;
  globalThis.IntersectionObserver =
    FakeIntersectionObserver as unknown as typeof IntersectionObserver;
  installDialogStandIns();
}
