import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { cn } from "@/lib/utils";
import { SEO } from "@/components/SEO";
import { Button, Eyebrow, Reveal, SectionHeader, Skeleton } from "@/components/ui";
import { ProjectTile } from "@/components/cards";
import { Toolbox } from "@/components/toolbox/Toolbox";
import { DriftRow } from "@/components/DriftRow";
import { PhotoCall } from "@/components/photocall/PhotoCall";
import { WaveRide } from "@/components/car/WaveRide";
import { Crossing } from "@/components/crossing/Crossing";
import { CertificationsShowcase } from "@/components/CertificationsShowcase";
import { useFeaturedProjects, useProjects } from "@/hooks/useProjects";
import { useBlogPosts, useBlogSettings } from "@/hooks/useBlog";
import { BUNDLED_TOOLS } from "@/lib/bundledTools";
import { mainStageEvents } from "@/lib/mainStage";
import { BlogCarousel, CarouselArrows } from "@/components/article/BlogCarousel";
import { useAfterFirstPaint } from "@/hooks/useAfterFirstPaint";
import { useCarousel } from "@/hooks/useCarousel";
import { useCertificates, useEvents, useExperience, useSkills } from "@/hooks/useContent";
import { normalizeExperience, companyPeriod } from "@/lib/experience";
import { articleTypeLabel, featuredPosts } from "@/lib/article-core";
import { CONTACT } from "@/lib/site";
import { SocialLinks } from "@/components/brand/SocialLinks";
import { PAGE_SEO, BASE_URL, homeSchemas } from "@/lib/seo-content";
import portrait from "@/assets/hero-side.webp";
import portraitSmall from "@/assets/hero-side-720.webp";

function Hero({
  projects,
  events,
  certificates,
}: {
  projects?: number;
  events?: number;
  certificates?: number;
}) {
  const stats = [
    { value: "5+", label: "Years building", short: "Years" },
    // Every project, prototypes and coursework included, so "built" rather than "shipped".
    { value: projects ? `${projects}` : "20+", label: "Projects built", short: "Built" },
    { value: events ? `${events}` : "40+", label: "Stages & events", short: "Stages" },
    { value: certificates ? `${certificates}` : "99", label: "Certifications", short: "Certs" },
  ];
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative -mt-[4.5rem] flex h-[100svh] flex-col overflow-hidden lg:-mt-[5.5rem]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_78%_35%,rgb(255_95_0/0.16),transparent_70%)]"
      />

      {/* Everything above the stats band; the portrait and copy share it so nothing spills below the fold. */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="wrap relative flex min-h-0 flex-1 flex-col justify-end pb-[clamp(16px,4svh,56px)] pt-[4.5rem] lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-x-12 lg:pb-0 lg:pt-[5.5rem]">
          <img
            src={portrait}
            // Keep in step with homePortraitPreload() in scripts/prerender.mjs.
            srcSet={`${portraitSmall} 720w, ${portrait} 1200w`}
            sizes="(min-width: 1024px) 50vw, 60vw"
            alt=""
            aria-hidden
            fetchPriority="high"
            className="pointer-events-none absolute right-[-17%] top-[2.75rem] aspect-square h-[min(52%,104vw)] short:right-[-27%] short:top-[6.75rem] w-auto max-w-none [mask-image:linear-gradient(to_bottom,black_45%,transparent_82%)] sm:right-[-8%] sm:h-[min(70%,80vw)] sm:opacity-90 sm:[mask-image:linear-gradient(to_bottom,black_50%,transparent_92%)] lg:static lg:col-start-2 lg:row-start-1 lg:h-full lg:min-h-0 lg:w-full lg:max-w-full lg:self-end lg:origin-bottom lg:scale-[1.32] lg:object-contain lg:object-bottom lg:[mask-image:linear-gradient(to_bottom,black_62%,transparent_98%)]"
          />
          <div className="relative lg:col-start-1 lg:row-start-1 lg:self-center lg:pb-[clamp(16px,3svh,40px)]">
            <span className="mb-[clamp(12px,2.6svh,24px)] hidden w-fit items-center gap-2.5 rounded-full border border-line-2 bg-surface px-3 py-2 font-mono text-meta text-fg-2 sm:inline-flex [@media(max-height:719px)]:!hidden">
              <span className="size-2 rounded-full bg-live shadow-[0_0_8px_rgb(74_222_128/0.6)]" />
              Currently building TankSudda & Stopwash
            </span>
            <h1 id="hero-heading" className="text-hero font-medium lg:text-hero-lg">
              {/* The name leads the H1: it's the query this page has to win. */}
              <span className="mb-[clamp(8px,1.8svh,16px)] block font-mono tracking-normal text-meta font-normal text-fg-2">
                Saad Mazhar
              </span>
              Building
              <br />
              products that
              <br />
              solve <span className="font-light text-accent">real</span>
              <br />
              problems.
            </h1>
            <p className="mt-[clamp(12px,3svh,32px)] max-w-[32.5rem] text-[clamp(15px,2.2svh,19px)] leading-[1.55] text-fg-2 [@media(max-height:620px)]:hidden">
              Founder, full-stack engineer and tech speaker from Colombo. I turn rough ideas into products
              people pay for, then go on stage and explain how.
            </p>
            <div className="mt-[clamp(14px,3.4svh,36px)] flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button to="/projects" size="lg" className="h-[clamp(44px,6svh,52px)] px-5 sm:px-6">
                <span className="sm:hidden">See my work</span>
                <span className="hidden sm:inline">See selected work</span>
              </Button>
              <SocialLinks size="sm" className="gap-2" />
            </div>
          </div>
        </div>
      </div>

      <div className="relative shrink-0 border-t border-line bg-base/60 backdrop-blur-sm">
        <dl className="wrap grid grid-cols-4 gap-x-3 py-[clamp(12px,3svh,36px)] sm:gap-x-6">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col-reverse items-center gap-[clamp(4px,1svh,10px)] text-center"
            >
              <dt className="label text-fg-3">
                <span className="sm:hidden">{s.short}</span>
                <span className="hidden sm:inline">{s.label}</span>
              </dt>
              <dd className="text-[clamp(1.375rem,min(6.4vw,5.2svh),4rem)] font-medium leading-none tracking-[-0.035em]">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Statement() {
  // One idea, one accent: "what if?" gets a highlighter swipe that sweeps in on view.
  return (
    <section className="section screen theme-orange border-t-0" aria-label="About">
      <Reveal className="wrap flex flex-col items-center text-center">
        <Eyebrow counted>About</Eyebrow>
        <p className="mt-[clamp(20px,4svh,40px)] max-w-[65rem] text-balance text-[clamp(2rem,min(4.6vw,7svh),4.25rem)] font-medium leading-[1.1] tracking-[-0.04em] text-fg">
          Hey, I’m Saad. I have a habit of turning random{" "}
          <span className="relative inline-block whitespace-nowrap px-[0.18em]">
            <span
              aria-hidden
              className="highlight-swipe absolute inset-x-0 inset-y-[0.08em] -rotate-1 rounded-[0.18em] bg-[#FFF4E0]"
            />
            <span className="relative">what if?</span>
          </span>{" "}
          ideas into actual projects.
        </p>
        <p className="mt-[clamp(18px,3.6svh,36px)] max-w-[38.75rem] text-pretty text-[clamp(1rem,min(1.5vw,2.6svh),1.25rem)] leading-[1.6] text-fg-2">
          I’m into tech, business, AI and building things that probably started as a late-night idea. I’ve
          started businesses, built products, written plenty of code and chased more ideas than I can count.
          Always curious, always experimenting, and probably already thinking about the next thing.
        </p>
        <div className="mt-[clamp(22px,4.4svh,48px)]">
          <Button to="/about" size="lg">
            Get to know me a little more
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

function SelectedWork() {
  const { data: featured = [], isLoading: loadingFeatured } = useFeaturedProjects();
  const { data: all = [], isLoading: loadingAll } = useProjects();
  const isLoading = loadingFeatured && loadingAll;
  // Featured first, then the rest by order, so the strip has enough to keep moving.
  const projects = useMemo(() => {
    const byOrder = (a: { order_index?: number }, b: { order_index?: number }) =>
      (a.order_index ?? 999) - (b.order_index ?? 999);
    const lead = [...featured].sort(byOrder);
    const seen = new Set(lead.map((p) => p.slug));
    const rest = [...all].sort(byOrder).filter((p) => !seen.has(p.slug));
    // A blank tile in a showcase reads as broken, so only projects with an image make the strip.
    return [...lead, ...rest].filter((p) => p.cardImage || p.heroImage || p.image).slice(0, 10);
  }, [featured, all]);
  if (!isLoading && projects.length === 0) return null;
  const tile =
    "w-[min(76vw,20rem)] sm:w-[clamp(240px,min(40vw,calc(100svh-370px)),400px)] lg:w-[clamp(240px,min(28vw,calc(100svh-370px)),400px)]";
  return (
    // White section; tiles stay square and are capped to what fits one screen.
    <section className="section screen theme-light border-t-0" aria-labelledby="work-heading">
      <div className="wrap">
        <Reveal>
          <SectionHeader
            counted
            id="work-heading"
            label="Selected work"
            title="Things I’ve"
            soft="built"
            action={<Button to="/projects">All projects</Button>}
          />
        </Reveal>
      </div>
      {isLoading ? (
        <div className="wrap flex gap-6 overflow-hidden">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className={cn("aspect-square shrink-0 rounded-[24px] bg-surface", tile)} />
          ))}
        </div>
      ) : (
        <Reveal>
          <DriftRow
            label="Selected projects"
            items={projects}
            keyOf={(p) => p.id}
            itemClassName={cn("pr-6", tile)}
            render={(p, copy) => <ProjectTile project={p} tabIndex={copy ? -1 : undefined} />}
          />
        </Reveal>
      )}
    </section>
  );
}

const WAVE_HI = 20; // node height as % of the stage
const WAVE_LO = 42;
const WAVE_TEXT_H = 150;

function ExperienceList() {
  const { data = [], isLoading } = useExperience();
  const companies = useMemo(() => normalizeExperience(data).slice(0, 6), [data]);
  const scroller = useRef<HTMLDivElement>(null);
  // Where the car is heading (null until the section is seen), and where it has pulled up.
  const [stop, setStop] = useState<number | null>(null);
  const [parked, setParked] = useState<number | null>(null);
  const n = Math.max(companies.length, 1);
  const total = n * 100;
  // Curve drawn in a unit box (100 wide per company, 100 tall); the SVG stretches to the stage.
  const wave = useMemo(() => {
    const midY = (WAVE_HI + WAVE_LO) / 2;
    return [
      { x: 0, y: midY + 4 },
      ...companies.map((_, i) => ({ x: i * 100 + 50, y: i % 2 === 0 ? WAVE_HI : WAVE_LO })),
      { x: total, y: midY },
    ];
  }, [companies, total]);
  const ready = companies.length > 0;
  useEffect(() => {
    const el = scroller.current;
    if (!el || !ready) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setStop((s) => s ?? 0);
        seen.disconnect();
      },
      { threshold: 0.45 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [ready]);
  if (!isLoading && companies.length === 0) return null;
  const d = wave.slice(1).reduce((path, p, i) => {
    const cx = (wave[i].x + p.x) / 2;
    return `${path} C ${cx} ${wave[i].y} ${cx} ${p.y} ${p.x} ${p.y}`;
  }, `M 0 ${wave[0].y}`);
  const initials = (name: string) =>
    name
      .split(/\s+/)
      .filter((w) => /^[A-Z0-9]/.test(w))
      .map((w) => w[0])
      .join("")
      .slice(0, 2);
  const goTo = (i: number) => {
    const next = Math.min(n - 1, Math.max(0, i));
    setStop(next);
    const el = scroller.current;
    if (!el) return;
    const col = el.scrollWidth / n;
    el.scrollTo({ left: (next + 0.5) * col - el.clientWidth / 2, behavior: "smooth" });
  };
  /** When the row is wider than the screen, the car keeps up with whoever is in the middle. */
  const follow = () => {
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const share = el.scrollLeft / (el.scrollWidth - el.clientWidth);
    setStop(Math.round(share * (n - 1)));
  };
  return (
    <section className="blade border-t-0 !px-0" aria-labelledby="experience-heading">
      <div className="gutter">
        <Reveal>
          <SectionHeader
            counted
            id="experience-heading"
            label="Experience"
            title="Where I’ve"
            soft="worked"
            action={
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => goTo((stop ?? 0) - 1)}
                  disabled={(stop ?? 0) === 0}
                  aria-label="Previous company"
                  className="flex size-11 items-center justify-center rounded-full border border-line-2 text-fg-2 transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo((stop ?? -1) + 1)}
                  disabled={stop === n - 1}
                  aria-label="Next company"
                  className="flex size-11 items-center justify-center rounded-full border border-line-2 text-fg-2 transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronRight className="size-5" />
                </button>
                <Button to="/experience" variant="ghost">
                  Full timeline
                </Button>
              </div>
            }
          />
        </Reveal>
      </div>
      <div
        ref={scroller}
        onScroll={follow}
        className="mt-[clamp(0.5rem,2svh,1.5rem)] w-full snap-x snap-mandatory overflow-x-auto md:snap-none overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* One screen wide: columns share the viewport equally and only scroll when they'd drop under the minimum. */}
        <div
          className="relative h-[clamp(400px,50svh,470px)] md:h-[clamp(420px,56svh,620px)] [--col:300px] md:[--col:250px]"
          style={{ width: `max(100%, ${n} * var(--col))` }}
        >
          <svg
            aria-hidden
            viewBox={`0 0 ${total} 100`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            <defs>
              <linearGradient id="exp-wave" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="rgb(255 95 0)" stopOpacity="0.15" />
                <stop offset="0.2" stopColor="rgb(255 95 0)" />
                <stop offset="1" stopColor="rgb(255 122 38)" />
              </linearGradient>
            </defs>
            <path
              d={d}
              fill="none"
              stroke="rgb(255 95 0 / 0.16)"
              strokeWidth="16"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ filter: "blur(10px)" }}
            />
            <path
              d={d}
              fill="none"
              stroke="url(#exp-wave)"
              strokeWidth="3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {ready && <WaveRide points={wave} total={total} stop={stop} onArrive={setParked} />}
          {companies.map((c, i) => {
            const low = i % 2 === 1;
            const y = low ? WAVE_LO : WAVE_HI;
            const current = c.roles.some((r) => r.isCurrent);
            return (
              <div
                key={c.key}
                className="absolute inset-y-0 snap-center"
                style={{ left: `${(i / n) * 100}%`, width: `${100 / n}%` }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setStop(i)}
              >
                <Link
                  to={`/experience/${c.slug}`}
                  aria-label={c.name}
                  className="group/node absolute left-1/2 block size-[104px] -translate-x-1/2 -translate-y-1/2"
                  style={{ top: `${y}%` }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-accent/40 blur-2xl transition-opacity duration-300 group-hover/node:bg-accent/70"
                  />
                  <span
                    className={cn(
                      "relative flex size-full items-center justify-center overflow-hidden rounded-full bg-white p-5 shadow-[0_0_0_6px_rgb(255_255_255/0.08)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.8,0.5,1)] group-hover/node:scale-110",
                      parked === i && stop === i && "-translate-y-2 scale-105",
                    )}
                  >
                    {c.logo ? (
                      <img src={c.logo} alt="" loading="lazy" className="size-full object-contain" />
                    ) : (
                      <span className="label text-lg text-[rgb(17_17_19)]">{initials(c.name)}</span>
                    )}
                  </span>
                </Link>
                <span
                  aria-hidden
                  className="absolute left-1/2 w-px bg-gradient-to-b from-accent/50 to-transparent"
                  style={{ top: `calc(${y}% + 56px)`, bottom: WAVE_TEXT_H + 6 }}
                />
                {/* Every label hangs from the same baseline under its node. */}
                <div
                  className="absolute inset-x-4 bottom-0 flex flex-col items-center justify-start gap-1.5 text-center [&>*]:shrink-0"
                  style={{ height: WAVE_TEXT_H }}
                >
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="font-mono text-meta text-fg-3">{companyPeriod(c)}</span>
                    {current && (
                      <span className="label inline-flex h-6 items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 text-accent">
                        <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent" />
                        Current
                      </span>
                    )}
                  </div>
                  <h3 className="line-clamp-2 text-[1.3rem] font-medium leading-tight tracking-[-0.025em]">
                    <Link to={`/experience/${c.slug}`} className="transition-colors hover:text-accent">
                      {c.name}
                    </Link>
                  </h3>
                  <p className="line-clamp-1 text-sm text-fg-2">{c.roles[0]?.title}</p>
                  <p className="font-mono text-meta text-fg-3">
                    {[c.employmentType, c.locationType].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Speaking() {
  const { data = [] } = useEvents();
  const events = useMemo(() => mainStageEvents(data), [data]);
  return events.length ? <PhotoCall events={events} /> : null;
}

const MIN_CMS_TOOLS = 8;

function Capabilities() {
  const { data: skillSets, isLoading } = useSkills();
  // Logos come from the CMS (skills with an icon and "In tools strip" on).
  const tools = useMemo(() => {
    const seen = new Set<string>();
    const fromCms = (skillSets ?? [])
      .flatMap((g) => (g.skills ?? []).map((s) => ({ ...s, group: g.category })))
      .filter((s) => s.showInTools && s.icon && !seen.has(s.name) && seen.add(s.name))
      .map((s) => ({ id: s.name, src: s.icon!, label: s.name, group: s.group }))
      .sort((a, b) => a.label.localeCompare(b.label));
    // A toolbox with one or two things in it looks broken; use the bundled set until the CMS has a real one.
    return fromCms.length >= MIN_CMS_TOOLS ? fromCms : BUNDLED_TOOLS;
  }, [skillSets]);
  return (
    <section
      className="section screen theme-light overflow-hidden border-t-0"
      aria-labelledby="capabilities-heading"
    >
      <div className="wrap">
        <Reveal className="mb-12 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between md:gap-7 [@media(min-width:768px)_and_(max-height:799px)]:mb-8">
          <div className="flex flex-col gap-6 md:gap-7">
            <Eyebrow counted>Capabilities</Eyebrow>
            <h2 id="capabilities-heading" className="text-display-m font-medium">
              Tools I <span className="soft">build with</span>
            </h2>
          </div>
          <Button to="/skills" className="self-start md:self-auto">
            All skills
          </Button>
        </Reveal>
      </div>
      <Reveal>
        {isLoading ? <div className="h-[calc(clamp(20rem,48svh,34rem)+4rem)]" /> : <Toolbox tools={tools} />}
      </Reveal>
    </section>
  );
}

function Certifications() {
  const { data: certs = [] } = useCertificates();
  if (certs.length === 0) return null;
  return (
    <section className="section screen" aria-labelledby="certifications-heading">
      <div className="wrap">
        <Reveal>
          <SectionHeader
            id="certifications-heading"
            counted
            label="Credentials"
            title={`${certs.length}`}
            soft="certifications"
            action={
              <Button to="/certifications" variant="secondary">
                View all credentials
              </Button>
            }
          />
        </Reveal>
        <CertificationsShowcase certs={certs} />
      </div>
    </section>
  );
}

function Writing() {
  const { data = [] } = useBlogPosts();
  const { settings } = useBlogSettings();
  const carousel = useCarousel();
  // Featured picks (CMS order) lead, then every other post, newest first.
  const featured = featuredPosts(data);
  const posts = [...featured, ...data.filter((p) => !featured.includes(p))];
  if (posts.length === 0) return null;
  return (
    <section className="section screen theme-orange border-t-0" aria-labelledby="writing-heading">
      <div className="wrap">
        <Reveal>
          <SectionHeader
            counted
            id="writing-heading"
            label="Writing"
            title="Notes from"
            soft="the build"
            action={
              <div className="flex items-center gap-5">
                <Button to="/blog" variant="ghost">
                  All writing
                </Button>
                <CarouselArrows carousel={carousel} label="articles" />
              </div>
            }
          />
        </Reveal>
      </div>
      <BlogCarousel
        carousel={carousel}
        flushLeft
        posts={posts}
        wpm={settings.readingWpm}
        typeOf={(p) => articleTypeLabel(p.articleType, settings.articleTypes)}
      />
    </section>
  );
}

/** Pulls its child a few pixels toward the cursor while the pointer is over it. */
function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) * strength;
    const dy = (e.clientY - r.top - r.height / 2) * strength;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <span
      ref={ref}
      onPointerMove={move}
      onPointerLeave={reset}
      className="inline-flex transition-transform duration-300 ease-out motion-reduce:transform-none"
    >
      {children}
    </span>
  );
}

const CONTACT_WORDS = ["a conversation.", "what’s next.", "something real.", "something good."];

/** Cycles the second headline line; each word slides up through a mask. Static under reduced motion. */
function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % CONTACT_WORDS.length), 2800);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="relative -mb-[0.22em] block overflow-hidden pb-[0.22em]">
      <span key={i} className="soft block animate-word-in">
        {CONTACT_WORDS[i]}
      </span>
      {/* Every option for screen readers, once, instead of a changing announcement. */}
      <span className="sr-only">{CONTACT_WORDS.join(" ")}</span>
    </span>
  );
}

/** Email link that also copies the address, with a brief "Copied" badge. The mailto still opens. */
function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    navigator.clipboard
      ?.writeText(CONTACT.email)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };
  return (
    <div className="flex items-center gap-3">
      <a
        href={`mailto:${CONTACT.email}`}
        onClick={copy}
        className="group relative w-fit break-all text-h2 font-medium text-fg"
        title="Click to email (address is copied too)"
      >
        {CONTACT.email}
        <span
          aria-hidden
          className="absolute -bottom-1 left-0 h-[0.1875rem] w-full origin-left scale-x-0 rounded-full bg-fg transition-transform duration-500 ease-out group-hover:scale-x-100"
        />
      </a>
      <span
        role="status"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full bg-fg px-2.5 py-1 font-mono text-[0.75rem] text-white transition-all duration-300",
          copied ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0",
        )}
      >
        <Check aria-hidden className="size-3.5" />
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}

/** Local time in Colombo with a status dot (green during waking hours). Client-only, so prerender stays stable. */
function ColomboTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    now ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", ...o }).format(now) : "";
  const hour = now ? Number(fmt({ hour: "numeric", hour12: false })) : 12;
  const awake = hour >= 8 && hour < 23;
  return (
    <p className="flex items-center gap-2.5 font-mono text-meta text-fg-2">
      <span className="relative flex size-2">
        {awake && <span className="absolute inset-0 animate-ping rounded-full bg-[#1f7a3a] opacity-60" />}
        <span className={cn("relative size-2 rounded-full", awake ? "bg-[#1f7a3a]" : "bg-fg/40")} />
      </span>
      Colombo, Sri Lanka
      {now && (
        <>
          <span aria-hidden>·</span>
          <span>{fmt({ hour: "numeric", minute: "2-digit", hour12: true })} local</span>
        </>
      )}
    </p>
  );
}

const CHAT_TOPICS = [
  "AI & product craft",
  "Founder & builder notes",
  "Student & community initiatives",
  "Random rabbit holes",
];

/**
 * Contact as an open door rather than a client pitch: a headline whose second
 * line cycles, a human line, copy-on-click email, low-stakes actions, what I'm
 * happy to talk about, and local time. Lines rise in when the section enters view.
 */
function ContactCTA() {
  return (
    <section className="section screen theme-orange border-t-0" aria-labelledby="contact-heading">
      <Reveal className="wrap contact-stagger">
        <Eyebrow counted>Contact</Eyebrow>
        <h2
          id="contact-heading"
          // The rotating word would otherwise read as every option in a row.
          aria-label="Let’s build what’s next"
          className="mt-[clamp(16px,3svh,36px)] text-[clamp(3.25rem,min(8.6vw,13.5svh),8.5rem)] font-medium leading-[0.95] tracking-[-0.05em]"
        >
          <span className="rise block">Let’s build</span>
          <span className="block">
            <span className="rise block" style={{ animationDelay: "110ms" }}>
              <RotatingWord />
            </span>
          </span>
        </h2>
        <p
          className="rise mt-[clamp(16px,3svh,32px)] max-w-[35rem] text-body-l text-fg-2"
          style={{ animationDelay: "220ms" }}
        >
          Whether you have a rough idea, a question, or just want to compare notes, my inbox is open.
        </p>

        <div
          className="rise mt-[clamp(20px,4svh,44px)] flex flex-col gap-6 md:flex-row md:items-center md:justify-between"
          style={{ animationDelay: "330ms" }}
        >
          <CopyEmail />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Magnetic>
              <Button href={CONTACT.bookingUrl} variant="secondary" size="lg">
                Quick chat
              </Button>
            </Magnetic>
            <Magnetic>
              <Button to="/contact" size="lg">
                Say hello
              </Button>
            </Magnetic>
          </div>
        </div>

        <div
          className="rise mt-[clamp(24px,4.4svh,52px)] flex flex-col gap-4 border-t border-line-3 pt-[clamp(16px,3svh,28px)] md:flex-row md:items-center md:justify-between"
          style={{ animationDelay: "440ms" }}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            <span className="label shrink-0 text-fg-2">Open to chatting about</span>
            <ul className="flex flex-wrap gap-2">
              {CHAT_TOPICS.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-line-3 px-3 py-1.5 text-[0.8125rem] text-fg"
                >
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <ColomboTime />
        </div>

        <SocialLinks className="rise mt-[clamp(16px,3svh,28px)]" />
      </Reveal>
    </section>
  );
}

const Index = () => {
  const { data: projects } = useProjects();
  const { data: events } = useEvents();
  const { data: certs } = useCertificates();
  const showRest = useAfterFirstPaint();
  return (
    <Layout>
      <SEO
        fullTitle={PAGE_SEO["/"].fullTitle}
        description={PAGE_SEO["/"].description}
        url={BASE_URL}
        structuredData={homeSchemas()}
      />
      <Hero projects={projects?.length} events={events?.length} certificates={certs?.length} />
      {/* Sections hide when their data is empty; the counter keeps the numbering gapless. */}
      {showRest && (
        <div className="counted">
          <Statement />
          <SelectedWork />
          <ExperienceList />
          <Speaking />
          <Writing />
          <Capabilities />
          <Certifications />
          <ContactCTA />
          <Crossing />
        </div>
      )}
    </Layout>
  );
};

export default Index;
