import type { Event } from "@/types";

const ON_STAGE = /host|speaker|compere|emcee|moderator|panel|organi[sz]er/i;

/** "1,500+" → 1500; unknown sizes count as 0. */
export const roomSize = (attendees?: string) =>
  Number(/\d+/.exec((attendees ?? "").replace(/,/g, ""))?.[0] ?? 0);

/** The events for the homepage's big screen: Saad on stage, with a photo, biggest rooms first. */
export function mainStageEvents(events: Event[], limit = 6): Event[] {
  return events
    .filter((e) => (e.image || e.images?.[0]) && ON_STAGE.test(e.role ?? ""))
    .sort((a, b) => roomSize(b.attendees) - roomSize(a.attendees))
    .slice(0, limit);
}
