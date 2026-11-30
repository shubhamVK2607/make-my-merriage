// Three overlapping photo cards for the chosen album. The whole stack floats up and down by 4 px.
import { PhotoCard } from './PhotoCard';
import { albumPictures, type AlbumKey } from './photoAlbums';

export function PhotoStack({ album }: { album: AlbumKey }) {
  const [top, middle, front] = albumPictures[album];

  return (
    <div className="relative h-[510px] w-full max-w-[500px] motion-safe:animate-float-slow tablet:h-[580px]">
      <PhotoCard slot={0} picture={top} />
      <PhotoCard slot={1} picture={middle} />
      <PhotoCard slot={2} picture={front} />
    </div>
  );
}
