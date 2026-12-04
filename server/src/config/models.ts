// Builds the indexes of every model before the server takes requests (plan setup.md 4.4, step 5).
// A unique index that does not exist yet cannot stop a duplicate, and the wedding transaction needs its
// collections to exist. `init()` creates both and is safe to call again.
import { User } from '../modules/auth/auth.model.js';
import { Event } from '../modules/events/events.model.js';
import { WeddingMember } from '../modules/organizers/organizers.model.js';
import { Album } from '../modules/photos/photos.model.js';
import { Wedding } from '../modules/weddings/weddings.model.js';

export async function initModels(): Promise<void> {
  await Promise.all([
    User.init(),
    Wedding.init(),
    WeddingMember.init(),
    Album.init(),
    Event.init(),
  ]);
}
