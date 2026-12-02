// Small stand-ins for browser features that jsdom does not have: `matchMedia` and `IntersectionObserver`.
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

export function installBrowserStandIns() {
  window.matchMedia = ((query: string) =>
    new FakeMediaQueryList(query)) as unknown as typeof window.matchMedia;
  globalThis.IntersectionObserver =
    FakeIntersectionObserver as unknown as typeof IntersectionObserver;
}
