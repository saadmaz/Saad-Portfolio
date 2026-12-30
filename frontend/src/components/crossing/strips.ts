import { buildStrip, type Strip } from "./stride";
import type { StripJob, StripReply } from "./strips.worker";

type Specs = StripJob["specs"];

/** Prepares walking figures off the main thread, or a few at a time on it in browsers that can't. */
export class StripMaker {
  private worker: Worker | null = null;
  private job = 0;
  private specs: Specs = [];
  private timer = 0;
  private sheet: HTMLImageElement | null = null;

  constructor(
    private url: string,
    private onStrip: (key: string, strip: Strip) => void,
  ) {
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return;
    this.worker = new Worker(new URL("./strips.worker.ts", import.meta.url), { type: "module" });
    this.worker.onmessage = ({ data }: MessageEvent<StripReply>) => {
      if (data.job !== this.job) return;
      if ("failed" in data) this.fallBack();
      else this.onStrip(data.key, data.strip);
    };
    this.worker.onerror = () => this.fallBack();
  }

  make(specs: Specs) {
    this.job++;
    this.specs = specs;
    if (this.worker) {
      const message: StripJob = { job: this.job, url: new URL(this.url, location.href).href, specs };
      this.worker.postMessage(message);
    } else this.makeHere();
  }

  private fallBack() {
    this.worker?.terminate();
    this.worker = null;
    this.makeHere();
  }

  private makeHere() {
    window.clearTimeout(this.timer);
    if (!this.sheet) {
      const img = (this.sheet = new Image());
      img.onload = () => this.makeHere();
      img.src = this.url;
    }
    const { sheet } = this;
    if (!sheet.naturalWidth) return;
    const queue = [...this.specs];
    const next = () => {
      const item = queue.shift();
      if (!item) return;
      this.onStrip(item.key, buildStrip(sheet, item.spec, makeCanvas));
      this.timer = window.setTimeout(next, 30);
    };
    next();
  }

  stop() {
    this.job++;
    window.clearTimeout(this.timer);
    this.worker?.terminate();
    if (this.sheet) this.sheet.onload = null;
  }
}

export function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}
