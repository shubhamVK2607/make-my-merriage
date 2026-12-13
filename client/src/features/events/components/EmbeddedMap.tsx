// The real, interactive Google map (Maps Embed API, place mode) in the Venue card: zoom and drag work.
// The map-style picture sits behind the frame at the same fixed height, so it shows while the frame loads and
// stays when the frame cannot be used: it has not loaded within `TIMING.mapFrameLoadMs` after it came into view
// (the frame is lazy, so the clock starts only when it is visible; without IntersectionObserver it starts at
// once). An iframe never reports an error event, so this wait is the only signal a page gets.
// A bad key, or a frame the browser blocked, shows Google's or the browser's own message inside the frame; a
// page cannot see that, and the picture does not replace it.
// `referrerPolicy` sends Google only our site address (not the page path), which the key's website restriction
// needs: the server's own policy is `no-referrer`.
import { useEffect, useRef, useState } from 'react';
import { TIMING } from '@mmm/shared';
import { MapPicture } from './MapPicture';

export function EmbeddedMap({ src, title }: { src: string; title: string }) {
  const [loadState, setLoadState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    if (loadState !== 'loading' || !element) return;
    let timer: number | undefined;
    const startClock = () => {
      timer ??= window.setTimeout(() => setLoadState('failed'), TIMING.mapFrameLoadMs);
    };
    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === 'undefined') {
      startClock();
    } else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startClock();
          observer?.disconnect();
        }
      });
      observer.observe(element);
    }
    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [loadState]);

  return (
    <div ref={box} className="relative h-44 w-full overflow-hidden rounded-lg">
      <MapPicture />
      {loadState !== 'failed' && (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setLoadState('loaded')}
          className="absolute inset-0 size-full border-0"
        />
      )}
    </div>
  );
}
