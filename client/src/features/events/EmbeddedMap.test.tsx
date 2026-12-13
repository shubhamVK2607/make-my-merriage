// The Google map frame: it is lazy and titled, the picture sits behind it, the frame is hidden until it has loaded,
// and it is never removed, even when it is very slow.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EmbeddedMap } from './components/EmbeddedMap';

const SRC = 'https://www.google.com/maps/embed/v1/place?key=FAKE_key&q=Patna';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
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

  it('hides the frame and shows the picture while the frame has not loaded', () => {
    const { container } = render(<EmbeddedMap src={SRC} title="Map of Patna" />);
    expect(screen.getByTitle('Map of Patna').className).toContain('opacity-0');
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('shows the frame once it has loaded, and keeps it', () => {
    render(<EmbeddedMap src={SRC} title="Map of Patna" />);
    fireEvent.load(screen.getByTitle('Map of Patna'));
    const frame = screen.getByTitle('Map of Patna');
    expect(frame.className).toContain('opacity-100');
    expect(frame.className).not.toContain('opacity-0');
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.queryByTitle('Map of Patna')).not.toBeNull();
  });

  it('never removes a slow frame, and shows it when it finally loads', () => {
    const { container } = render(<EmbeddedMap src={SRC} title="Map of Patna" />);
    // Far longer than any wait the page used to allow: the frame is still there, still hidden, the picture behind it.
    act(() => void vi.advanceTimersByTime(60_000));
    const frame = screen.getByTitle('Map of Patna');
    expect(frame.className).toContain('opacity-0');
    expect(container.querySelector('svg')).not.toBeNull();

    // It loads late (a slow connection): it is the same frame, and now it is visible.
    fireEvent.load(frame);
    expect(screen.getByTitle('Map of Patna')).toBe(frame);
    expect(frame.className).toContain('opacity-100');
  });
});
