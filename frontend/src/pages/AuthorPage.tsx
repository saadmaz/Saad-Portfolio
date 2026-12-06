import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, Globe, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { SocialIcon } from "@/components/brand/SocialLinks";
import type { BrandId } from "@/lib/brand-icons";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import {
  Button,
  CountUp,
  Empty,
  Eyebrow,
  PageHero,
  Reveal,
  RisingWords,
  SectionHeader,
  Skeleton,
  Tag,
} from "@/components/ui";
import { BlogCard } from "@/components/article/BlogCard";
import { authorLinks } from "@/lib/authors";
import { authorFaq, authorTopics } from "@/lib/authorFaq";
import { useAuthors, useBlogPosts, useBlogSettings } from "@/hooks/useBlog";
import { useCertificates, useEducation, useEvents, useExperience } from "@/hooks/useContent";
import { useProjects } from "@/hooks/useProjects";
import { articleTypeLabel, personSchema, slugify } from "@/lib/article-core";
import { normalizeExperience } from "@/lib/experience";
import { certificatePath, eventPath } from "@/lib/paths";
import { monthYear } from "@/lib/format";
import { projectStatusOf, projectGroupOf } from "@/lib/projectGroups";
import { BASE_URL, PERSON_ID, fitDescription } from "@/lib/seo-content";
import type { Certificate, Event } from "@/types";
import NotFound from "./NotFound";
import { resizedUrl } from "@/lib/images";

/** Brand mark for a profile link, matched on its label or host; null falls back to a globe. */
const BRANDS: BrandId[] = ["linkedin", "github", "instagram", "facebook", "whatsapp"];
function brandOf(label: string, url: string): BrandId | null {
  const l = label.toLowerCase();
  const host = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  })();
  if (l === "x" || l === "twitter" || host === "x.com" || host === "twitter.com") return "x";
  return BRANDS.find((b) => l === b || host.startsWith(`${b}.`)) ?? null;
}

/** Newest first; dates are stored as text such as "Aug 24, 2023" or "2026-02-01". */
const time = (s?: string | null) => Date.parse(String(s ?? "")) || 0;
const byDateDesc = (a?: string | null, b?: string | null) => time(b) - time(a);

/** One credentials card: a label and up to three linked lines. Swipe item on phones. */
function Credentials({
  label,
  items,
  more,
}: {
  label: string;
  items: { key: string; title: string; meta?: string; to?: string; href?: string }[];
  more?: { to: string; label: string };
}) {
  if (!items.length) return null;
  return (
    <div className="card-frame swipe-item flex flex-col gap-4 p-5 lg:gap-5 lg:p-7">
      <span className="label text-accent">{label}</span>
      <ul className="flex flex-1 flex-col gap-[clamp(0.75rem,2svh,1.25rem)]">
        {items.map((i) => {
          const body = (
            <>
              <span className="line-clamp-2 font-medium leading-snug text-fg transition-colors group-hover:text-accent">
                {i.title}
              </span>
              {i.meta && <span className="line-clamp-1 text-sm text-fg-3">{i.meta}</span>}
            </>
          );
          return (
            <li key={i.key}>
              {i.to ? (
                <Link to={i.to} className="group flex flex-col gap-0.5">
                  {body}
                </Link>
              ) : i.href ? (
                <a
                  href={i.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-0.5"
                >
                  {body}
                </a>
              ) : (
                <div className="flex flex-col gap-0.5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      {more && (
        <Link
          to={more.to}
          className="tap inline-flex items-center gap-1.5 border-t border-line-2 pt-4 text-sm text-fg-2 hover:text-fg"
        >
          {more.label} <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  );
}

/** Sideways rail of article cards; cards are sized from the viewport height so the
    whole section fits one screen. `header` receives the prev/next controls. */
function ArticleRail({
  header,
  children,
}: {
  header: (controls: ReactNode) => ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const step = (dir: 1 | -1) => {
    const el = ref.current;
    const card = el?.firstElementChild as HTMLElement | null;
    el?.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 24), behavior: "smooth" });
  };
  const btn =
    "flex size-11 items-center justify-center rounded-full border border-line-2 text-fg transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-30";
  const controls = (
    <div className="hidden items-center gap-2 md:flex">
      <button
        type="button"
        className={btn}
        onClick={() => step(-1)}
        disabled={edge.start}
        aria-label="Previous articles"
      >
        <ChevronLeft aria-hidden className="size-5" />
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => step(1)}
        disabled={edge.end}
        aria-label="Next articles"
      >
        <ChevronRight aria-hidden className="size-5" />
      </button>
    </div>
  );
  return (
    <>
      {header(controls)}
      <div
        ref={ref}
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-3 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 md:gap-6 lg:-mx-12 lg:scroll-px-12 lg:px-12 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </>
  );
}

/** /authors/:slug - profile, proof, topics, every listed article and credentials. */
const AuthorPage = () => {
  const { slug = "" } = useParams();
  const { data: authors = [], isLoading } = useAuthors();
  const { data: posts = [] } = useBlogPosts();
  const { settings } = useBlogSettings();
  const { data: projects = [] } = useProjects();
  const { data: events = [] } = useEvents();
  const { data: certificates = [] } = useCertificates();
  const { data: experience = [] } = useExperience();
  const { data: education = [] } = useEducation();
  const author = authors.find((a) => a.slug === slug);

  const isDefault = !!author && (author.isDefault || author.id === settings.defaultAuthorId);
  const articles = useMemo(
    () => (author ? posts.filter((p) => p.authorId === author.id || (!p.authorId && isDefault)) : []),
    [author, posts, isDefault],
  );
  const topics = useMemo(() => authorTopics(articles, 10), [articles]);
  const categories = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of articles) if (p.category) count.set(p.category, (count.get(p.category) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  }, [articles]);
  const tags = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of articles) for (const t of p.tags ?? []) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 14);
  }, [articles]);

  // Proof and credentials describe the site owner, so only the default author gets them.
  const companies = useMemo(
    () => (isDefault ? normalizeExperience(experience) : []),
    [isDefault, experience],
  );
  const current = companies.filter((c) => c.roles.some((r) => r.isCurrent));
  const talks = isDefault ? [...events].sort((a: Event, b: Event) => byDateDesc(a.date, b.date)) : [];
  const certs = isDefault
    ? [...certificates].sort(
        (a: Certificate, b: Certificate) =>
          Number(!!b.is_featured) - Number(!!a.is_featured) || byDateDesc(a.issue_date, b.issue_date),
      )
    : [];
  const live = projects.filter((p) => projectStatusOf(p) === "live").length;
  const ventures = new Set(
    projects.filter((p) => projectGroupOf(p) === "venture").map((p) => p.client || p.title),
  ).size;

  if (isLoading)
    return (
      <Layout>
        <div className="wrap py-24">
          <Skeleton className="h-40 w-full" />
        </div>
      </Layout>
    );
  if (!author) return <NotFound />;

  const url = `${BASE_URL}/authors/${author.slug}`;
  const links = authorLinks(author);
  const expertise = author.expertise?.filter(Boolean) ?? [];
  const faq = authorFaq(author, articles, { expertise });
  const stats = [
    { value: articles.length, label: "Articles", to: "#articles" },
    ...(isDefault
      ? [
          { value: projects.length, label: "Projects", to: "/projects" },
          { value: live, label: "Live products", to: "/projects?status=live" },
          { value: ventures, label: "Ventures", to: "/projects#venture" },
          { value: events.length, label: "Talks & events", to: "/events" },
          { value: certificates.length, label: "Certifications", to: "/certifications" },
        ]
      : []),
  ].filter((s) => s.value > 0);

  const person = {
    ...personSchema(author, BASE_URL),
    ...(isDefault ? { "@id": PERSON_ID } : {}),
    ...(expertise.length || topics.length ? { knowsAbout: expertise.length ? expertise : topics } : {}),
    ...(current.length
      ? {
          worksFor: current.map((c) => ({
            "@type": "Organization",
            name: c.name,
            ...(c.url ? { url: c.url } : {}),
          })),
        }
      : {}),
    ...(isDefault && education.length
      ? {
          alumniOf: education.map((e) => ({
            "@type": "EducationalOrganization",
            name: e.school_name,
            ...(e.school_website_url ? { url: e.school_website_url } : {}),
          })),
        }
      : {}),
  };

  return (
    <Layout>
      <SEO
        title={`${author.name}${author.title ? `, ${author.title}` : ""}`}
        description={fitDescription(author.bio || `Articles by ${author.name}.`)}
        url={url}
        type="profile"
        {...(author.avatar
          ? { image: author.avatar, imageWidth: 400, imageHeight: 400, imageAlt: author.name }
          : {})}
        structuredData={[
          { "@context": "https://schema.org", "@type": "ProfilePage", url, mainEntity: person },
          ...(faq.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: faq.map((f) => ({
                    "@type": "Question",
                    name: f.question,
                    acceptedAnswer: { "@type": "Answer", text: f.answer },
                  })),
                },
              ]
            : []),
        ]}
        breadcrumbs={[
          { name: "Blog", url: `${BASE_URL}/blog` },
          { name: author.name, url },
        ]}
      />

      <PageHero ambient className="mb-0" band={<span className="truncate">Saad Mazhar · Author</span>}>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
          <div className="min-w-0 max-w-[46rem]">
            <div className="flex animate-rise items-center gap-4">
              {author.avatar && (
                <img
                  src={resizedUrl(author.avatar, 480)}
                  alt=""
                  className="size-11 rounded-full border border-line-2 object-cover sm:size-14 lg:hidden"
                />
              )}
              <Eyebrow>Author</Eyebrow>
            </div>
            <h1 className="mt-[clamp(0.75rem,2.6svh,2.5rem)] text-[clamp(3rem,min(8.6vw,12svh),8.5rem)] short:text-[2.5rem] font-medium leading-[0.92] tracking-[-0.05em]">
              <RisingWords text={author.name} />
            </h1>
            {author.title && (
              <p className="mt-[clamp(0.75rem,2.4svh,1.5rem)] animate-rise text-[clamp(1.0625rem,2.8svh,1.375rem)] font-light leading-snug text-fg [animation-delay:300ms]">
                {author.title.split(/\s*\|\s*/).join(" · ")}
              </p>
            )}
            {author.bio && (
              <div className="mt-[clamp(0.5rem,1.6svh,1rem)] max-w-[38rem] animate-rise [animation-delay:350ms]">
                <p className="line-clamp-2 text-[clamp(0.9375rem,2.1svh,1.0625rem)] leading-relaxed text-fg-2 sm:line-clamp-3 md:line-clamp-4 short:line-clamp-1">
                  {author.bio}
                </p>
                {faq.length > 0 && (
                  <a
                    href="#author-faq"
                    className="tap mt-1.5 inline-flex text-sm text-fg short:hidden underline-offset-4 hover:text-accent hover:underline"
                  >
                    Full bio
                  </a>
                )}
              </div>
            )}
            <div className="mt-[clamp(0.75rem,3svh,2rem)] flex animate-rise flex-wrap items-center gap-3 [animation-delay:400ms]">
              <Button to="/newsletters" icon={false}>
                <Mail aria-hidden className="size-4" /> Follow the writing
              </Button>
              <Button to="/contact" variant="secondary">
                Contact
              </Button>
              {links.length > 0 && (
                <ul className="flex flex-wrap items-center gap-2.5" aria-label="Profiles">
                  {links.map((l) => {
                    const brand = brandOf(l.label, l.url);
                    return (
                      <li key={l.url}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer me"
                          aria-label={`${l.label} (opens in a new tab)`}
                          title={l.label}
                          className="flex size-10 items-center justify-center rounded-full border border-line-2 text-fg-2 sm:size-11 transition-[color,background-color,border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-line-3 hover:bg-surface-2 hover:text-fg active:translate-y-0"
                        >
                          {brand ? (
                            <SocialIcon id={brand} />
                          ) : (
                            <Globe aria-hidden className="size-[1.125rem]" />
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {stats.length > 0 && (
              <dl className="mt-[clamp(1rem,3svh,3rem)] grid animate-rise grid-cols-3 gap-x-4 gap-y-[clamp(0.5rem,2svh,1.25rem)] [animation-delay:450ms] lg:grid-cols-6">
                {stats.map((s) => (
                  <div key={s.label} className="min-w-0 border-l border-line-2 pl-3 md:pl-4">
                    <Link
                      to={s.to.startsWith("#") ? { hash: s.to } : s.to}
                      className="group flex flex-col-reverse gap-[clamp(0.25rem,1svh,0.5rem)]"
                    >
                      <dt className="label text-[0.6875rem] leading-tight text-fg-3 transition-colors group-hover:text-fg">
                        {s.label}
                      </dt>
                      <dd className="text-[clamp(1.5rem,min(4.4vw,6svh),3.5rem)] font-medium leading-none tracking-[-0.035em]">
                        <CountUp value={s.value} />
                      </dd>
                    </Link>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {author.avatar && (
            <div className="relative hidden animate-rise [animation-delay:500ms] lg:block">
              <div aria-hidden className="absolute -inset-[7%] rounded-full border border-accent/30" />
              <div aria-hidden className="absolute -inset-[15%] rounded-full border border-line" />
              <img
                src={resizedUrl(author.avatar, 480)}
                alt={author.name}
                className="relative size-[clamp(14rem,40svh,22rem)] rounded-full border border-line-2 object-cover shadow-[0_40px_90px_-30px_rgb(255_95_0/0.5)]"
              />
              {articles.length > 0 && (
                <span className="label absolute -left-6 bottom-[10%] flex items-center gap-2 rounded-full border border-line-2 bg-base/80 px-3.5 py-2 text-fg-2 backdrop-blur-md">
                  <span aria-hidden className="size-2 rounded-full bg-live" />
                  {articles.length} articles published
                </span>
              )}
            </div>
          )}
        </div>
      </PageHero>

      {(categories.length > 0 || tags.length > 0 || expertise.length > 0) && (
        <section className="blade theme-light" aria-labelledby="topics">
          <div className="wrap grid grid-cols-1 gap-[clamp(1.5rem,5svh,4rem)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-20">
            <Reveal>
              <Eyebrow>Expertise</Eyebrow>
              <h2 id="topics" className="mt-6 text-display-m font-medium">
                Writes <span className="soft">about</span>
              </h2>
              <p className="mt-5 max-w-[30rem] text-fg-2">
                {articles.length} {articles.length === 1 ? "article" : "articles"}
                {categories.length > 0 &&
                  ` across ${categories.length} ${categories.length === 1 ? "category" : "categories"}`}
                , each from hands-on work.
              </p>
              <div className="mt-[clamp(1.25rem,4svh,2.5rem)] flex flex-wrap gap-2">
                {expertise.map((e) => (
                  <Tag key={e} active>
                    {e}
                  </Tag>
                ))}
                {tags.slice(0, 10).map(([t, n], i) => (
                  <Link
                    key={t}
                    to={`/blog?tag=${encodeURIComponent(t)}`}
                    className={cn("transition-opacity hover:opacity-70", i >= 6 && "hidden sm:inline-flex")}
                  >
                    <Tag>
                      {t.replace(/-/g, " ")} · {n}
                    </Tag>
                  </Link>
                ))}
              </div>
            </Reveal>
            {categories.length > 0 && (
              <Reveal delay={120}>
                <ol className="border-t border-line-2">
                  {categories.slice(0, 6).map(([c, n], i) => (
                    <li key={c} className={cn("border-b border-line-2", i >= 4 && "hidden sm:block")}>
                      <Link
                        to={`/blog/category/${slugify(c)}`}
                        className="group grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-4 py-[clamp(0.75rem,2.4svh,1.25rem)]"
                      >
                        <span className="label text-fg-3">{String(i + 1).padStart(2, "0")}</span>
                        <span className="min-w-0">
                          <span className="block truncate text-[clamp(1.125rem,2.8svh,1.5rem)] font-medium tracking-[-0.015em] transition-colors group-hover:text-accent">
                            {c}
                          </span>
                          <span aria-hidden className="mt-2 block h-1 overflow-hidden rounded-full bg-line-2">
                            <span
                              className="block h-full rounded-full bg-accent"
                              style={{ width: `${Math.max(6, (n / categories[0][1]) * 100)}%` }}
                            />
                          </span>
                        </span>
                        <span className="flex items-center gap-2 font-mono text-meta text-fg-2">
                          {n}
                          <ArrowUpRight
                            aria-hidden
                            className="size-4 text-fg-3 transition-colors group-hover:text-accent"
                          />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}
          </div>
        </section>
      )}

      <section id="articles" className="blade" aria-labelledby="articles-title">
        <div className="wrap">
          {articles.length === 0 ? (
            <>
              <SectionHeader id="articles-title" label="0 articles" title="Latest" soft="writing" />
              <Empty>No published articles yet.</Empty>
            </>
          ) : (
            <ArticleRail
              header={(controls) => (
                <Reveal>
                  <SectionHeader
                    id="articles-title"
                    label={`${articles.length} ${articles.length === 1 ? "article" : "articles"}`}
                    title="Latest"
                    soft="writing"
                    action={
                      <div className="flex items-center gap-3">
                        {controls}
                        <Button to="/blog" variant="secondary">
                          All articles
                        </Button>
                      </div>
                    }
                  />
                </Reveal>
              )}
            >
              {articles.map((p) => (
                <div
                  key={p.id}
                  className="w-[min(80vw,max(15rem,calc((100svh_-_23rem)*0.75)),23rem)] shrink-0 snap-start"
                >
                  <BlogCard
                    post={p}
                    wpm={settings.readingWpm}
                    typeLabel={articleTypeLabel(p.articleType, settings.articleTypes)}
                    className="w-full"
                  />
                </div>
              ))}
            </ArticleRail>
          )}
        </div>
      </section>

      {isDefault && (current.length > 0 || education.length > 0 || certs.length > 0 || talks.length > 0) && (
        <section className="blade theme-light" aria-labelledby="credentials">
          <div className="wrap">
            <Reveal>
              <SectionHeader id="credentials" label="Credentials" title="Why trust" soft="this author" />
            </Reveal>
            <div className="swipe-row gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              <Credentials
                label="Currently"
                items={current.slice(0, 3).map((c) => ({
                  key: c.key,
                  title: c.name,
                  meta: c.roles.find((r) => r.isCurrent)?.title,
                  to: `/experience/${c.slug}`,
                }))}
                more={{ to: "/experience", label: "Full experience" }}
              />
              <Credentials
                label="Education"
                items={education.slice(0, 3).map((e) => ({
                  key: e.id,
                  title: e.school_name,
                  meta: [e.degree, e.field_of_study].filter(Boolean).join(", "),
                }))}
                more={{ to: "/education", label: "Education" }}
              />
              <Credentials
                label="Certifications"
                items={certs.slice(0, 3).map((c) => ({
                  key: String(c.id),
                  title: c.title,
                  meta: [c.issuer, monthYear(c.issue_date)].filter(Boolean).join(" · "),
                  to: certificatePath(c),
                }))}
                more={{ to: "/certifications", label: `All ${certificates.length}` }}
              />
              <Credentials
                label="Recent talks & events"
                items={talks.slice(0, 3).map((e) => ({
                  key: String(e.id),
                  title: e.title,
                  meta: [e.role, monthYear(e.date)].filter(Boolean).join(" · "),
                  to: eventPath(e),
                }))}
                more={{ to: "/events", label: "All events" }}
              />
            </div>
          </div>
        </section>
      )}

      {faq.length > 0 && (
        <section aria-labelledby="author-faq" className="blade">
          <div className="wrap grid grid-cols-1 gap-[clamp(1.5rem,5svh,4rem)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-20">
            <div>
              <Eyebrow>About the author</Eyebrow>
              <h2 id="author-faq" className="mt-4 text-display-m font-medium sm:mt-6">
                Quick <span className="soft">answers</span>
              </h2>
              <div className="card-frame mt-10 hidden p-7 lg:block">
                <p className="text-h4 font-medium">Have a project, talk or article idea?</p>
                <p className="mt-2 text-sm text-fg-2">Product builds, AI work, speaking and hosting.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button to="/contact">Get in touch</Button>
                  <Button to="/newsletters" variant="secondary">
                    Follow the writing
                  </Button>
                </div>
              </div>
            </div>
            <div className="border-b border-line-2">
              {faq.map(({ question, answer }, i) => (
                <details
                  key={question}
                  open={i === 0}
                  className="group border-t border-line-2 py-[clamp(0.75rem,2.4svh,1.5rem)]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[clamp(1.0625rem,2.6svh,1.1875rem)] font-medium [&::-webkit-details-marker]:hidden">
                    {question}
                    <span
                      aria-hidden
                      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line-2 text-fg-3 transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-[42.5rem] overflow-y-auto overscroll-contain pr-2 text-[clamp(0.9375rem,2.1svh,1rem)] text-fg-2 max-lg:max-h-[max(6rem,calc(100svh_-_33rem))]">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
};

export default AuthorPage;
