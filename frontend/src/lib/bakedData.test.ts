import { describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { backWithBakedData, loadBaked } from "./bakedData";
import { pageDataPath } from "./pageData";

const copy = (data: unknown) =>
  vi.fn(async (_url: string) => ({ ok: true, json: async () => ({ builtAt: 1000, data }) }));

describe("pageDataPath", () => {
  it("names a file for each kind of content", () => {
    expect(pageDataPath(["events"])).toBe("/data/events.json");
    expect(pageDataPath(["blog", "detail", "my-post"])).toBe("/data/blog.detail.my-post.json");
  });
  it("has none for live-only or unsafe keys", () => {
    expect(pageDataPath(["blog", "preview", "id", "token"])).toBeNull();
    expect(pageDataPath(["blog", "reactions", "id"])).toBeNull();
    expect(pageDataPath(["projects", "detail", "../secret"])).toBeNull();
    expect(pageDataPath(["projects", "detail", ""])).toBeNull();
  });
});

describe("baked data", () => {
  it("shows the copy while the live request is running, then the live answer", async () => {
    const client = new QueryClient();
    const stop = backWithBakedData(client, copy(["copy"]));
    let answer: (v: string[]) => void = () => {};
    const live = client.fetchQuery({
      queryKey: ["events"],
      queryFn: () => new Promise<string[]>((r) => (answer = r)),
    });
    await vi.waitFor(() => expect(client.getQueryData(["events"])).toEqual(["copy"]));
    expect(client.getQueryState(["events"])?.fetchStatus).toBe("fetching");
    answer(["live"]);
    await live;
    expect(client.getQueryData(["events"])).toEqual(["live"]);
    stop();
  });
  it("never replaces what is already there", async () => {
    const client = new QueryClient();
    const get = copy(["copy"]);
    client.setQueryData(["events"], ["live"]);
    await loadBaked(client, ["events"], get);
    expect(get).not.toHaveBeenCalled();
    expect(client.getQueryData(["events"])).toEqual(["live"]);
  });
  it("shrugs off a missing copy", async () => {
    const client = new QueryClient();
    await loadBaked(client, ["events"], async () => ({ ok: false, json: async () => null }));
    expect(client.getQueryData(["events"])).toBeUndefined();
  });
});
