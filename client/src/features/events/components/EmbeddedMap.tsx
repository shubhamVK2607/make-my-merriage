// The real, interactive Google map (Maps Embed API, place mode) in the Venue card: zoom and drag work.
// The map-style picture sits behind the frame at the same fixed height. The frame stays mounted for good and is
// invisible until it has loaded, so the picture shows while the frame loads (however slowly) and the map appears
// the moment it is ready. There is no time limit: an iframe never reports an error event, so a page cannot tell a
// slow frame from a broken one, and removing a slow frame would only take the map away just before it showed.
// A bad key, or a frame the browser blocked, shows Google's or the browser's own message inside the frame (that
// still counts as loaded); a page cannot see that, and the picture does not replace it.
// `referrerPolicy` sends Google only our site address (not the page path), which the key's website restriction
// needs: the server's own policy is `no-referrer`.
import { useState } from 'react';
import { MapPicture } from './MapPicture';

export function EmbeddedMap({ src, title }: { src: string; title: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative h-44 w-full overflow-hidden rounded-lg">
      <MapPicture />
      <iframe
        src={src}
        title={title}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 size-full border-0 transition-opacity duration-200 motion-reduce:transition-none ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
