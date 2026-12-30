import { describe, expect, it } from "vitest";
import type { Event } from "@/types";
import { mainStageEvents, roomSize } from "./mainStage";

const event = (id: string, role: string, attendees: string, image = "x.jpg") =>
  ({ id, role, attendees, image }) as Event;

describe("mainStageEvents", () => {
  it("reads room sizes written in different ways", () => {
    expect([roomSize("1500+"), roomSize("2,000+"), roomSize(""), roomSize()]).toEqual([1500, 2000, 0, 0]);
  });

  it("only shows events he was on stage for, with a photo, biggest first", () => {
    const list = [
      event("seat", "Attendee", "5000"),
      event("small", "Speaker", "80"),
      event("big", "Host", "1,500+"),
      event("no-photo", "Host", "900", ""),
    ];
    expect(mainStageEvents(list).map((e) => e.id)).toEqual(["big", "small"]);
  });
});
