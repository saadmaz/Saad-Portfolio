import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Media } from "@/components/ui";
import { articlePath, coverOf } from "@/lib/article-core";
import { cn } from "@/lib/utils";
import type { BlogPost } from "@/types";

/** Enough sheets that one pass of the line is always wider than the screen half it crosses. */
const PER_LINE = 5;

/** The smallest upload, as a plain address: those go through Cloudflare's cache, assets come uncached from Storage. */
function thumbOf(post: BlogPost) {
  const cover = coverOf(post);
  const [smallest] = [...(cover?.variants ?? [])].filter((v) => v.url).sort((a, b) => a.width - b.width);
  return smallest?.url ?? cover?.url ?? post.image;
}

function fill(posts: BlogPost[]) {
  return Array.from({ length: PER_LINE }, (_, i) => posts[i % posts.length]);
}

function Sheet({ post, i, latest, copy }: { post: BlogPost; i: number; latest: boolean; copy: boolean }) {
  return (
    <li aria-hidden={copy || undefined} className="shrink-0 rotate-[5deg] px-[0.7rem]">
      <Link
        to={articlePath(post)}
        tabIndex={copy ? -1 : undefined}
        className="scene-loop group/sheet relative block w-[clamp(12rem,19vw,19rem)] origin-[50%_0] animate-sway"
        style={
          { animationDuration: `${4.2 + (i % 3) * 0.7}s`, animationDelay: `${-i * 1.3}s` } as CSSProperties
        }
      >
        <span
          aria-hidden
          className={cn(
            "absolute left-1/2 top-[-0.6rem] z-10 h-[1.9rem] w-[0.55rem] -translate-x-1/2 rounded-[2px] shadow-[inset_0_-0.6rem_0_rgb(0_0_0/0.18)]",
            latest ? "bg-[#ff5f00]" : "bg-[#d9c8ad]",
          )}
        />
        <span className="block bg-[#fbf7f0] p-[0.45rem] pb-[0.6rem] text-[#1c1a17] shadow-[0_1.6rem_2.6rem_-1.4rem_rgb(0_0_0/0.8)] transition-transform duration-300 ease-out group-hover/sheet:translate-y-[0.35rem]">
          <Media
            priority={!copy && i < 3}
            src={thumbOf(post)}
            alt=""
            sizes="(min-width: 1024px) 19vw, 12rem"
            className="aspect-video rounded-none border-0 bg-[#e6ddcc]"
          />
          <span className="mt-[0.5rem] flex items-center gap-2 px-1 text-[0.8125rem] font-medium leading-tight">
            {latest && (
              <span className="shrink-0 rounded-[3px] bg-[#ff5f00] px-1.5 py-0.5 font-mono text-[0.625rem] uppercase tracking-wide">
                Latest
              </span>
            )}
            <span className="truncate">{post.title}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}

function Cord({
  posts,
  latest,
  back,
  className,
}: {
  posts: BlogPost[];
  latest: BlogPost;
  back?: boolean;
  className?: string;
}) {
  const sheets = fill(posts);
  return (
    <div className={cn("group/cord absolute inset-x-[-6%] -rotate-[5deg]", className)}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-[#d9c8ad]/70" />
      <ul
        className={cn(
          "scene-loop flex w-max animate-marquee group-hover/cord:[animation-play-state:paused] group-focus-within/cord:[animation-play-state:paused]",
          back && "[animation-direction:reverse]",
        )}
        style={{ animationDuration: back ? "95s" : "75s" }}
      >
        {[0, 1].flatMap((set) =>
          sheets.map((p, i) => (
            <Sheet
              key={`${set}-${i}`}
              post={p}
              i={i}
              latest={p === latest}
              copy={set > 0 || i >= posts.length}
            />
          )),
        )}
      </ul>
    </div>
  );
}

/** Blog: articles fresh off the press, pegged out to dry. The newest one has the orange peg. */
export function DryingLine({ posts }: { posts: BlogPost[] }) {
  if (!posts.length) return null;
  const first = posts.slice(0, PER_LINE);
  // The newest hangs second, clear of the edge where the line fades out.
  const front = [...first.slice(-1), ...first.slice(0, -1)];
  const back = posts.slice(PER_LINE, PER_LINE * 2);
  return (
    <div className="absolute inset-0 overflow-hidden lg:[mask-image:linear-gradient(to_right,transparent,black_16%)]">
      <Cord posts={front} latest={posts[0]} className="top-[2.75rem] lg:top-[24%]" />
      <Cord
        posts={back.length ? back : front}
        latest={posts[0]}
        back
        className="top-[13.5rem] sm:top-[15rem] lg:top-[61%]"
      />
    </div>
  );
}
