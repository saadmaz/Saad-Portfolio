import { describe, expect, it } from "vitest";
import type { Event } from "@/types";
import { stagePhotos } from "./stagePhotos";

const event = (id: string, ...images: string[]) => ({ id, title: id, image: images[0], images }) as Event;

describe("stagePhotos", () => {
  const events = [event("new", "n1", "n2", "n3"), event("bare"), event("old", "o1", "o2")];

  it("shows every cover, newest event first, before any second photo", () => {
    expect(stagePhotos(events).map((p) => p.src)).toEqual(["n1", "o1", "n2", "o2", "n3"]);
  });
  it("stops at the limit and copes with no photos", () => {
    expect(stagePhotos(events, 3).map((p) => p.src)).toEqual(["n1", "o1", "n2"]);
    expect(stagePhotos([event("bare")])).toEqual([]);
    expect(stagePhotos([])).toEqual([]);
  });
});
