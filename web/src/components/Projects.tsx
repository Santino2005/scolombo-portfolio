"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Download,
  ExternalLink,
  Github,
  Lock,
  Maximize2,
  Minus,
  Play,
  Plus,
  X,
} from "lucide-react";
import { GROUPS, projects as source, type Access, type Project, type ProjectLink } from "@/data/projects";
import { localizeProject } from "@/data/localize";
import { useLang, useT } from "@/i18n/LanguageProvider";
import type { Dict } from "@/i18n/dict";

type T = Dict["projects"];

/** Old anchors still linked from the CV. */
const ALIASES: Record<string, string> = { hackai: "aurea", midnight: "vinchi" };

const ACCESS_ICON: Record<Access, React.ElementType> = { work: Briefcase, private: Lock, thesis: BookOpen };

const demoLink = (p: Project) => p.links.find((l) => l.kind === "demo");
const repoLink = (p: Project) => p.links.find((l) => l.kind === "repo");

export default function Projects() {
  const { lang } = useLang();
  const t = useT().projects;
  const projects = useMemo(() => source.map((p) => localizeProject(p, lang)), [lang]);

  const [open, setOpen] = useState<Set<string>>(() => new Set(["bravito"]));
  const [active, setActive] = useState<{ slug: string; autoplay: boolean } | null>(null);
  const activeProject = active ? projects.find((p) => p.slug === active.slug) : undefined;

  const toggle = useCallback(
    (slug: string) =>
      setOpen((prev) => {
        const next = new Set(prev);
        if (next.has(slug)) next.delete(slug);
        else next.add(slug);
        return next;
      }),
    [],
  );

  // Open (and scroll to) the project named in the URL hash, e.g. /#quantumjam.
  useEffect(() => {
    const fromHash = () => {
      const raw = decodeURIComponent(window.location.hash.slice(1));
      const slug = ALIASES[raw] ?? raw;
      if (!source.some((p) => p.slug === slug)) return;
      setOpen((prev) => new Set(prev).add(slug));
      requestAnimationFrame(() => document.getElementById(slug)?.scrollIntoView({ block: "start" }));
    };
    const frame = requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);

  const featured = projects.filter((p) => p.group === "work" || p.group === "featured");

  return (
    <section id="projects" className="bg-mist py-24 scroll-mt-10 text-ink">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 no-print">
        <header className="mb-14 lg:grid lg:grid-cols-[7.5rem_minmax(0,1fr)_14.5rem] lg:gap-x-12">
          <div className="lg:col-start-2">
            <h2 className="font-display text-4xl font-bold tracking-[-0.02em] sm:text-5xl">{t.title}</h2>
            <p className="mt-4 max-w-[38rem] font-serif text-lg leading-[1.7] text-graphite">{t.intro}</p>
          </div>
        </header>

        {GROUPS.map((g, i) => {
          const items = projects.filter((p) => p.group === g.id);
          if (items.length === 0) return null;
          const copy = t.groups[g.id] ?? { title: g.title, blurb: g.blurb };
          return (
            <div key={g.id} className={i === 0 ? "" : "mt-20"}>
              <div className="mb-3 lg:ml-[calc(7.5rem+3rem)]">
                {g.id === "work" ? (
                  <p className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 font-display text-[12px] font-semibold uppercase tracking-[0.12em] text-white">
                    <Briefcase size={12} /> {copy.title}
                  </p>
                ) : (
                  <h3 className="font-display text-2xl font-bold tracking-[-0.01em]">{copy.title}</h3>
                )}
                {copy.blurb ? <p className="mt-1.5 font-serif text-[1.0625rem] text-graphite">{copy.blurb}</p> : null}
              </div>
              <ul className="border-b border-rule">
                {items.map((p) => (
                  <ProjectRow
                    key={p.slug}
                    project={p}
                    t={t}
                    isOpen={open.has(p.slug)}
                    onToggle={() => toggle(p.slug)}
                    onDetails={(autoplay) => setActive({ slug: p.slug, autoplay })}
                    compact={g.compact}
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <ProjectDialog
        project={activeProject}
        autoplay={active?.autoplay ?? false}
        t={t}
        lang={lang}
        onClose={() => setActive(null)}
      />

      {/* Print-only layout for CV compilation */}
      <div className="hidden print-only print-section mx-auto max-w-5xl px-6">
        <h2 className="text-lg font-bold uppercase tracking-wider text-primary border-b pb-1 mb-4">{t.printTitle}</h2>
        <div className="space-y-6">
          {featured.slice(0, 5).map((project) => (
            <div key={project.slug} className="timeline-item">
              <div className="flex justify-between items-baseline font-bold">
                <span className="text-sm">
                  {project.title}: {project.subtitle}
                </span>
                <span className="text-xs text-muted font-normal">{project.year}</span>
              </div>
              <p className="text-xs text-muted mt-1">{project.summary}</p>
              <p className="text-xs font-semibold mt-1">
                {t.printStack}: <span className="font-normal text-muted">{project.stack.join(", ")}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectRow({
  project: p,
  t,
  isOpen,
  onToggle,
  onDetails,
  compact,
}: {
  project: Project;
  t: T;
  isOpen: boolean;
  onToggle: () => void;
  onDetails: (autoplay: boolean) => void;
  compact: boolean;
}) {
  const panelId = `project-${p.slug}`;

  return (
    <li id={p.slug} className="scroll-mt-24 border-t border-rule">
      {/* Header: the whole row is the toggle */}
      <div
        className={`group relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 ${compact ? "py-6" : "py-8"} lg:grid-cols-[7.5rem_minmax(0,1fr)_14.5rem] lg:gap-x-12`}
      >
        <div className="col-span-2 mb-2 flex justify-between font-display text-[15px] text-graphite lg:col-span-1 lg:mb-0 lg:block lg:pt-2.5">
          <span>{p.year}</span>
          <span className="lg:hidden">{p.area}</span>
        </div>

        <h3 className="min-w-0">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-controls={panelId}
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ink"
          >
            <span
              className={`block font-display font-bold leading-[1.08] tracking-[-0.025em] text-balance ${
                compact ? "text-[1.5rem] sm:text-[1.75rem]" : "text-[1.75rem] sm:text-[2.375rem]"
              }`}
            >
              {p.title}
            </span>
            <span
              className={`mt-2 block font-serif leading-snug text-graphite ${compact ? "text-[1.0625rem]" : "text-lg sm:text-xl"}`}
            >
              {p.subtitle}
            </span>
          </button>
        </h3>

        <div className="flex flex-col items-end gap-5 lg:pt-2.5">
          <span className="hidden text-right font-display text-[15px] text-graphite lg:block">{p.area}</span>
          <div className="flex items-center gap-2">
            {p.video || demoLink(p) ? (
              <span className="hidden rounded-full bg-white px-2.5 py-1 font-display text-[12px] font-semibold text-ink ring-1 ring-rule sm:inline-flex sm:items-center sm:gap-1">
                <Play size={11} className="fill-current" /> {t.demo}
              </span>
            ) : null}
            <span
              aria-hidden
              className={`grid size-9 place-items-center rounded-full border transition-colors duration-200 ${
                isOpen ? "border-ink bg-ink text-white" : "border-rule bg-white text-ink group-hover:border-ink"
              }`}
            >
              {isOpen ? <Minus size={16} strokeWidth={2.5} /> : <Plus size={16} strokeWidth={2.5} />}
            </span>
          </div>
        </div>
      </div>

      {/* Panel: grid-rows animates the height without measuring it; each row owns its own state */}
      <div
        id={panelId}
        role="region"
        aria-label={p.title}
        inert={!isOpen}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="grid gap-x-12 gap-y-10 pb-14 lg:grid-cols-[7.5rem_minmax(0,1fr)_14.5rem]">
            <div className="min-w-0 lg:col-start-2">
              <Metrics project={p} />
              <TextBlock title={t.system} text={p.summary} />
              {p.role ? <TextBlock title={t.myPart} text={p.role} /> : null}
              <DemoSpotlight project={p} t={t} onPlay={() => onDetails(true)} />
              <Milestones project={p} t={t} />
              <button
                type="button"
                onClick={() => onDetails(false)}
                className="mt-10 inline-flex items-center gap-2 rounded-full border border-ink px-5 py-2.5 font-display text-[15px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <Maximize2 size={15} /> {t.details}
              </button>
            </div>
            <ProjectAside project={p} t={t} />
          </div>
        </div>
      </div>
    </li>
  );
}

function Metrics({ project: p }: { project: Project }) {
  if (!p.metrics?.length) return null;
  return (
    <dl className="mb-10 grid grid-cols-2 gap-px [&>div:last-child:nth-child(odd)]:col-span-2 sm:[&>div:last-child:nth-child(odd)]:col-span-1 overflow-hidden rounded-xl border border-rule bg-rule sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
      {p.metrics.map((m) => (
        <div key={m.label} className="flex flex-col-reverse bg-white px-4 py-4">
          <dt className="mt-1 font-display text-[13px] leading-snug text-graphite">{m.label}</dt>
          <dd className="font-display text-[2rem] font-bold leading-none tracking-[-0.03em] sm:text-[2.375rem]">{m.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function TextBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-8 first:mt-0">
      <h4 className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-graphite">{title}</h4>
      <p className="mt-2.5 max-w-[44rem] font-serif text-[1.125rem] leading-[1.7] text-ink/90">{text}</p>
    </div>
  );
}

/** The centre of an open row: the video, the live demo, or why there's neither. */
function DemoSpotlight({ project: p, t, onPlay }: { project: Project; t: T; onPlay?: () => void }) {
  const demo = demoLink(p);
  const repo = repoLink(p);

  if (p.video && onPlay) {
    return (
      <div className="mx-auto mt-10 max-w-[40rem]">
        <button
          type="button"
          onClick={onPlay}
          className="group/play relative block w-full overflow-hidden rounded-2xl border border-rule bg-ink shadow-[0_1px_2px_rgba(20,24,38,0.06),0_18px_40px_-20px_rgba(20,24,38,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          aria-label={`${t.watchDemo}: ${p.title}`}
        >
          <Image
            src={p.video.poster}
            alt=""
            sizes="(min-width: 1024px) 640px, 92vw"
            className="h-auto w-full opacity-80 transition-opacity duration-300 group-hover/play:opacity-60"
          />
          <span className="absolute inset-0 grid place-items-center">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 font-display text-base font-bold text-ink shadow-lg transition-transform duration-200 group-hover/play:scale-105">
              <Play size={18} className="fill-current" /> {t.watchDemo}
            </span>
          </span>
        </button>
        <p className="mt-2.5 text-center font-display text-sm text-graphite">{p.video.caption}</p>
        {demo ? (
          <div className="mt-4 text-center">
            <DemoButton link={demo} label={t.openDemo} subtle />
          </div>
        ) : null}
      </div>
    );
  }

  if (demo) {
    return (
      <div className="mx-auto mt-10 flex max-w-[40rem] flex-col items-center rounded-2xl border border-rule bg-white px-6 py-8 text-center shadow-[0_1px_2px_rgba(20,24,38,0.06),0_18px_40px_-24px_rgba(20,24,38,0.35)]">
        <p className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-graphite">{t.demo}</p>
        <div className="mt-4">
          <DemoButton link={demo} label={t.openDemo} />
        </div>
        <p className="mt-3 font-mono text-[12px] text-graphite">{hostOf(demo.href)}</p>
      </div>
    );
  }

  const Icon = p.access ? ACCESS_ICON[p.access] : Github;
  const copy = p.access ? t.access[p.access] : t.noDemo;
  return (
    <div className="mx-auto mt-10 flex max-w-[40rem] flex-col items-center rounded-2xl border border-dashed border-graphite/40 bg-white/60 px-6 py-8 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-ink text-white">
        <Icon size={19} />
      </span>
      <p className="mt-3 font-display text-lg font-bold">{copy.title}</p>
      <p className="mt-1.5 max-w-[30rem] font-serif text-[1.0625rem] leading-relaxed text-graphite">
        {copy.text}
        {p.access && p.privateNote ? <span className="mt-1 block text-[0.95rem]">{p.privateNote}</span> : null}
      </p>
      {!p.access && repo ? (
        <a
          href={repo.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-display text-[15px] font-semibold text-white hover:bg-ink/90"
        >
          <Github size={16} /> {t.viewCode}
        </a>
      ) : null}
    </div>
  );
}

function DemoButton({ link, label, subtle = false }: { link: ProjectLink; label: string; subtle?: boolean }) {
  const external = link.href.startsWith("http");
  return (
    <a
      href={link.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={
        subtle
          ? "inline-flex items-center gap-1.5 font-display text-[15px] font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-ink"
          : "inline-flex items-center gap-2.5 rounded-full bg-ink px-7 py-3.5 font-display text-base font-bold text-white shadow-md transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      }
    >
      {label} <ArrowUpRight size={subtle ? 15 : 18} />
    </a>
  );
}

function hostOf(href: string) {
  if (href.startsWith("/")) return href.replace(/\/index\.html$/, "");
  try {
    return new URL(href).host;
  } catch {
    return href;
  }
}

function Milestones({ project: p, t }: { project: Project; t: T }) {
  if (!p.milestones?.length) return null;
  return (
    <div className="mt-10">
      <h4 className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-graphite">{t.milestones}</h4>
      <ol className="mt-4 max-w-[44rem] list-none border-l border-rule">
        {p.milestones.map((m) => (
          <li key={m.when + m.text} className="relative pb-5 pl-6 last:pb-0">
            <span className="absolute -left-[5px] top-[0.45em] size-[9px] rounded-full border-2 border-mist bg-ink" />
            <p className="font-display text-[14px] font-semibold">{m.when}</p>
            <p className="mt-0.5 font-serif text-[1.0625rem] leading-[1.6] text-ink/90">{m.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ProjectAside({ project: p, t, className = "lg:col-start-3" }: { project: Project; t: T; className?: string }) {
  return (
    <aside className={`flex flex-col gap-6 ${className}`}>
      <div>
        <h4 className="font-display text-[15px] font-semibold">{t.stack}</h4>
        <ul className="mt-3 flex flex-wrap gap-2">
          {p.stack.map((s) => (
            <li key={s} className="rounded-md bg-chip px-2.5 py-1.5 font-display text-[14px] leading-none text-ink/85">
              {s}
            </li>
          ))}
        </ul>
      </div>

      {/* With no demo, the spotlight already says why the code is private. */}
      {p.privateNote && !(p.access && !p.video && !demoLink(p)) ? (
        <div className="rounded-xl border border-rule bg-white px-4 py-4">
          <p className="flex items-center gap-1.5 font-display text-[15px] font-semibold">
            <Lock size={14} /> {p.access ? t.access[p.access].title : t.code}
          </p>
          <p className="mt-1.5 font-serif text-[15px] leading-relaxed text-graphite">{p.privateNote}</p>
        </div>
      ) : null}

      {p.links.length ? (
        <div>
          <h4 className="mb-3 font-display text-[15px] font-semibold">{t.links}</h4>
          <ul className="flex flex-col gap-1 rounded-xl border border-rule bg-white p-2">
            {p.links.map((l) => (
              <li key={l.href}>
                <ProjectLinkItem link={l} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  );
}

function ProjectLinkItem({ link }: { link: ProjectLink }) {
  const Icon = link.kind === "repo" ? Github : link.kind === "download" ? Download : ExternalLink;
  const external = link.kind !== "download" && link.href.startsWith("http");

  return (
    <a
      href={link.href}
      {...(link.kind === "download" ? { download: true } : external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-display text-[15px] font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-ink"
    >
      <Icon size={16} className="shrink-0 text-graphite" />
      {link.label}
    </a>
  );
}

/** Everything about one project, in a modal: video with subtitles or demo first, then the full story. */
function ProjectDialog({
  project: p,
  autoplay,
  t,
  lang,
  onClose,
}: {
  project: Project | undefined;
  autoplay: boolean;
  t: T;
  lang: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (p && !dialog.open) dialog.showModal();
    if (!p && dialog.open) dialog.close();
  }, [p]);

  const base = p?.video?.src.replace(/\.mp4$/, "");
  const demo = p ? demoLink(p) : undefined;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      aria-labelledby="project-dialog-title"
      className="m-auto max-h-[92vh] w-[min(64rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain rounded-2xl bg-mist p-0 text-ink shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
    >
      {p ? (
        <div>
          <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-rule bg-mist/95 px-5 py-4 backdrop-blur sm:px-8">
            <div className="min-w-0">
              <p className="font-display text-[13px] text-graphite">
                {p.year} · {p.area}
              </p>
              <h2 id="project-dialog-title" className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                {p.title}
              </h2>
              <p className="mt-1 font-serif text-[1.0625rem] text-graphite">{p.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-rule bg-white text-ink hover:border-ink"
              aria-label={t.close}
            >
              <X size={18} />
            </button>
          </header>

          <div className="grid gap-x-10 gap-y-8 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
            <div className="min-w-0">
              {p.video && base ? (
                <figure>
                  <video
                    key={`${p.slug}-${lang}`}
                    controls
                    playsInline
                    autoPlay={autoplay}
                    muted={autoplay}
                    preload="metadata"
                    poster={p.video.poster.src}
                    className="block w-full rounded-xl border border-rule bg-ink"
                  >
                    <source src={p.video.src} type="video/mp4" />
                    {p.video.subtitles ? (
                      <>
                        <track kind="subtitles" src={`${base}.es.vtt`} srcLang="es" label="Español" default={lang === "es"} />
                        <track kind="subtitles" src={`${base}.en.vtt`} srcLang="en" label="English" default={lang === "en"} />
                      </>
                    ) : null}
                    <a href={p.video.src}>{t.downloadVideo}</a>
                  </video>
                  <figcaption className="mt-2.5 font-display text-sm text-graphite">{p.video.caption}</figcaption>
                  {demo ? (
                    <div className="mt-5">
                      <DemoButton link={demo} label={t.openDemo} />
                    </div>
                  ) : null}
                </figure>
              ) : (
                <div className="-mt-10">
                  <DemoSpotlight project={p} t={t} />
                </div>
              )}

              <div className="mt-10">
                <Metrics project={p} />
              </div>
              <TextBlock title={t.system} text={p.summary} />

              <h4 className="mt-8 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-graphite">{t.whatItDoes}</h4>
              <ul className="mt-3 max-w-[44rem] space-y-3">
                {p.features.map((f) => (
                  <li
                    key={f}
                    className="relative pl-6 font-serif text-[1.0625rem] leading-[1.65] text-ink/90 before:absolute before:left-0 before:top-[0.6em] before:size-[9px] before:rounded-full before:border-[1.5px] before:border-graphite/70 before:content-['']"
                  >
                    {f}
                  </li>
                ))}
              </ul>

              {p.role ? <TextBlock title={t.myPart} text={p.role} /> : null}
              <Milestones project={p} t={t} />

              {p.shots?.length ? (
                <>
                  <h4 className="mt-10 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-graphite">{t.gallery}</h4>
                  <div className="mt-4 grid gap-6 sm:grid-cols-2">
                    {p.shots.map((s) => (
                      <figure key={s.caption}>
                        <a
                          href={s.src.src}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block overflow-hidden rounded-md border border-rule bg-white"
                        >
                          <Image src={s.src} alt={`${p.title}: ${s.caption}`} sizes="(min-width: 640px) 380px, 92vw" className="h-auto w-full" />
                        </a>
                        <figcaption className="mt-2 font-display text-sm text-graphite">{s.caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <ProjectAside project={p} t={t} className="" />
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
