// Sample data for the Photos section: the albums, the photos, and which three photos each album shows.
// The photo files live in client/public/landing.

export const albums = ['haldi', 'mehndi', 'pheras', 'guests', 'reception'] as const;
export type AlbumKey = (typeof albums)[number];

export const pictures = ['haldi', 'reception', 'pheras', 'mehndi', 'guests'] as const;
export type PictureKey = (typeof pictures)[number];

/** Number shown on each photo's heart chip. */
export const likes: Record<PictureKey, number> = {
  haldi: 24,
  reception: 31,
  pheras: 18,
  mehndi: 27,
  guests: 22,
};

/** The three photos in the stack for each album: top card first, front card last. */
export const albumPictures: Record<AlbumKey, readonly [PictureKey, PictureKey, PictureKey]> = {
  haldi: ['haldi', 'reception', 'pheras'],
  mehndi: ['mehndi', 'guests', 'haldi'],
  pheras: ['pheras', 'reception', 'guests'],
  guests: ['guests', 'mehndi', 'reception'],
  reception: ['reception', 'pheras', 'mehndi'],
};

export const pictureSrc = (key: PictureKey) => `/landing/${key}.jpg`;
