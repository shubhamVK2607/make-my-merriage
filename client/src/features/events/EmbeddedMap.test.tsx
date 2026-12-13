// The Google map frame and its fallback: the frame is lazy and titled, the picture stays behind it, and when the
// frame has not loaded in time (counted from when it comes into view) the frame is removed and the picture stays.
import { TIMING } from '@mmm/shared';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EmbeddedMap } from './components/EmbeddedMap';

const SRC = 'https://www.google.com/maps/embed/v1/place?key=FAKE_key&q=Patna';

/** An IntersectionObserver the test controls: `show()` tells every watcher the box is on screen. */
let watchers: Array<() => void> = [];
class ControlledObserver {
  constructor(private readonly callback: IntersectionObserverCallback) {}
  observe() {
    watchers.push(() =>
      this.callback([{ isIntersecting: true } as IntersectionObserverEntry], this as never),
    );
  }
  disconnect() {}
  unobserve() {}
  takeRecords() {
    return [];
  }
}
const show = () => act(() => watchers.forEach((watcher) => watcher()));

beforeEach(() => {
  watchers = [];
  vi.useFakeTimers();
  vi.stubGlobal('IntersectionObserver', ControlledObserver);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('EmbeddedMap', () => {
  it('shows a lazy, titled frame that sends Google only our site address', () => {
    render(<EmbeddedMap src={SRC} title="Map of Patna" />);
    const frame = screen.getByTitle('Map of Patna');
    expect(frame.tagName).toBe('IFRAME');
    expect(frame.getAttribute('src')).toBe(SRC);
    expect(frame.getAttribute('loading')).toBe('lazy');
    expect(frame.getAttribute('referrerpolicy')).toBe('strict-origin-when-cross-origin');
  });

  it('keeps the frame once it has loaded, even after the wait', () => {
    render(<EmbeddedMap src={SRC} title="Map of Patna" />);
    show();
    fireEvent.load(screen.getByTitle('Map of Patna'));
    act(() => void vi.advanceTimersByTime(TIMING.mapFrameLoadMs * 2));
    expect(screen.queryByTitle('Map of Patna')).not.toBeNull();
  });

  it('removes the frame when it has not loaded in time, so the picture stays', () => {
    const { container } = render(<EmbeddedMap src={SRC} title="Map of Patna" />);
    show();
    act(() => void vi.advanceTimersByTime(TIMING.mapFrameLoadMs - 1));
    expect(screen.queryByTitle('Map of Patna')).not.toBeNull();
    act(() => void vi.advanceTimersByTime(1));
    expect(screen.queryByTitle('Map of Patna')).toBeNull();
    // The map-style picture is still there.
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('does not start the wait while the frame is out of view (it is lazy)', () => {
    render(<EmbeddedMap src={SRC} title="Map of Patna" />);
    act(() => void vi.advanceTimersByTime(TIMING.mapFrameLoadMs * 3));
    expect(screen.queryByTitle('Map of Patna')).not.toBeNull();
  });
});
