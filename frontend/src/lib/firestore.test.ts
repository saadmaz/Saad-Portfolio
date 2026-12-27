import { beforeEach, describe, expect, it, vi } from "vitest";

// Offline, the SDK's getDocs()/getDoc() resolve with an empty cached result;
// only the ...FromServer variants reject. The fakes behave the same way.
const offline = Object.assign(new Error("offline"), { code: "unavailable" });
vi.mock("@/lib/firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  doc: vi.fn(),
  limit: vi.fn(),
  orderBy: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  getDocs: vi.fn(async () => ({ docs: [], empty: true })),
  getDoc: vi.fn(async () => ({ exists: () => false })),
  getDocsFromServer: vi.fn(),
  getDocFromServer: vi.fn(),
}));

import * as sdk from "firebase/firestore";
import { fetchById, fetchCollection, fetchFirstWhere, fetchOrdered } from "./firestore";

beforeEach(() => {
  vi.mocked(sdk.getDocsFromServer).mockRejectedValue(offline);
  vi.mocked(sdk.getDocFromServer).mockRejectedValue(offline);
});

describe("reads when Firestore can't be reached", () => {
  it("fail instead of looking like an empty collection or a missing document", async () => {
    await expect(fetchCollection("projects")).rejects.toThrow("offline");
    await expect(fetchOrdered("projects", "order_index")).rejects.toThrow("offline");
    await expect(fetchFirstWhere("projects", "slug", "x")).rejects.toThrow("offline");
    await expect(fetchById("site_settings", "about")).rejects.toThrow("offline");
  });
});
