import type { Event } from "@/types";
import { eventPhotos } from "./imageAlt";

export interface StagePhoto {
  id: string;
  src: string;
  event: Event;
}

/**
 * The homepage's roll of film. Every event's cover comes first, newest event first, then every event's
 * second photo and so on, so a new event leads the roll and no single event fills it. `events` arrive
 * newest first from the service.
 */
export function stagePhotos(events: Event[], limit = 24): StagePhoto[] {
  const rolls = events.map((event) => ({ event, photos: eventPhotos(event) }));
  const longest = Math.max(0, ...rolls.map((r) => r.photos.length));
  const film: StagePhoto[] = [];
  for (let i = 0; i < longest && film.length < limit; i++)
    for (const { event, photos } of rolls)
      if (photos[i] && film.length < limit) film.push({ id: `${event.id}-${i}`, src: photos[i], event });
  return film;
}
