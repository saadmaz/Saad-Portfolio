import { buildStrip, type Strip, type StripSpec } from "./stride";

export interface StripJob {
  job: number;
  url: string;
  specs: { key: string; spec: StripSpec }[];
}
export type StripReply =
  { job: number; key: string; strip: Strip<ImageBitmap> } | { job: number; failed: true };

const post = self.postMessage as unknown as (reply: StripReply, transfer?: Transferable[]) => void;
let sheet: Promise<ImageBitmap> | null = null;
let latest = 0;

self.onmessage = async ({ data }: MessageEvent<StripJob>) => {
  const { job, url, specs } = data;
  latest = job;
  try {
    sheet ??= fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((blob) => createImageBitmap(blob));
    const source = await sheet;
    for (const { key, spec } of specs) {
      // The stage changed size again: that job replaces this one.
      if (job !== latest) return;
      const strip = buildStrip(source, spec, (w, h) => new OffscreenCanvas(w, h));
      const image = strip.image.transferToImageBitmap();
      post({ job, key, strip: { ...strip, image } }, [image]);
      // A breath between people, so new jobs get heard and the page is never flooded.
      await new Promise((r) => setTimeout(r));
    }
  } catch {
    sheet = null;
    post({ job, failed: true });
  }
};
