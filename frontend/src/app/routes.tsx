import { Navigate, Route, createRoutesFromElements, matchRoutes } from "react-router-dom";
import { lazyPage, preloadPage } from "./lazyPage";

// scripts/page-code.mjs reads this file too: keep one page and one route to a line.
const Index = lazyPage(() => import("../pages/Index"));
const ProjectsPage = lazyPage(() => import("../pages/ProjectsPage"));
const ProjectDetailPage = lazyPage(() => import("../pages/ProjectDetailPage"));
const ExperiencePage = lazyPage(() => import("../pages/ExperiencePage"));
const ExperienceDetailPage = lazyPage(() => import("../pages/ExperienceDetailPage"));
const SkillsPage = lazyPage(() => import("../pages/SkillsPage"));
const CertificationsPage = lazyPage(() => import("../pages/CertificationsPage"));
const CertificateDetailPage = lazyPage(() => import("../pages/CertificateDetailPage"));
const AboutPage = lazyPage(() => import("../pages/AboutPage"));
const EducationPage = lazyPage(() => import("../pages/EducationPage"));
const SchoolPage = lazyPage(() => import("../pages/SchoolPage"));
const ContactPage = lazyPage(() => import("../pages/ContactPage"));
const BlogsPage = lazyPage(() => import("../pages/BlogsPage"));
const BlogDetailPage = lazyPage(() => import("../pages/BlogDetailPage"));
const SeriesPage = lazyPage(() => import("../pages/SeriesPage"));
const AuthorPage = lazyPage(() => import("../pages/AuthorPage"));
const PreviewPage = lazyPage(() => import("../pages/PreviewPage"));
const NewslettersPage = lazyPage(() => import("../pages/NewslettersPage"));
const PublicationsPage = lazyPage(() => import("../pages/PublicationsPage"));
const EventsPage = lazyPage(() => import("../pages/EventsPage"));
const EventDetailPage = lazyPage(() => import("../pages/EventDetailPage"));
const NotFound = lazyPage(() => import("../pages/NotFound"));

export const routes = createRoutesFromElements(
  <>
    <Route path="/" element={<Index />} />
    <Route path="/projects" element={<ProjectsPage />} />
    <Route path="/projects/:slug" element={<ProjectDetailPage />} />
    <Route path="/experience" element={<ExperiencePage />} />
    <Route path="/experience/:slug" element={<ExperienceDetailPage />} />
    <Route path="/skills" element={<SkillsPage />} />
    <Route path="/languages" element={<Navigate to="/about#languages" replace />} />
    <Route path="/certifications" element={<CertificationsPage />} />
    <Route path="/certifications/:id" element={<CertificateDetailPage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/education" element={<EducationPage />} />
    <Route path="/education/:slug" element={<SchoolPage />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/blog" element={<BlogsPage />} />
    <Route path="/blog/category/:category" element={<BlogsPage />} />
    <Route path="/blog/series/:slug" element={<SeriesPage />} />
    <Route path="/blog/:slug" element={<BlogDetailPage />} />
    <Route path="/authors/:slug" element={<AuthorPage />} />
    <Route path="/preview/:id" element={<PreviewPage />} />
    <Route path="/newsletters" element={<NewslettersPage />} />
    <Route path="/publications" element={<PublicationsPage />} />
    <Route path="/events" element={<EventsPage />} />
    <Route path="/events/:id" element={<EventDetailPage />} />
    <Route path="*" element={<NotFound />} />
  </>,
);

/** Fetches the code of the page at `path`, so the first render draws the page and not an empty screen. */
export function preloadRoute(path: string): Promise<void> {
  const matches = matchRoutes(routes, path) ?? [];
  return preloadPage(matches[matches.length - 1]?.route.element);
}
