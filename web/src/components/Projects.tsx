"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Download, ExternalLink, Github, Minus, Plus } from "lucide-react";
import { GROUPS, projects, type Project, type ProjectLink } from "@/data/projects";

const featured = projects.filter((p) => p.group === "featured");

export default function Projects() {
  const [open, setOpen] = useState<Set<string>>(() => new Set([featured[0]?.slug]));

  const toggle = (slug: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  return (
    <section id="projects" className="bg-mist py-24 scroll-mt-10 text-ink">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 no-print">
        <header className="mb-14 lg:grid lg:grid-cols-[7.5rem_minmax(0,1fr)_14.5rem] lg:gap-x-12">
          <div className="lg:col-start-2">
            <h2 className="font-display text-4xl font-bold tracking-[-0.02em] sm:text-5xl">Projects</h2>
            <p className="mt-4 max-w-[38rem] font-serif text-lg leading-[1.7] text-graphite">
              What I&apos;ve built at university, at work and on my own. Open a project to see what it does,
              what I did and the stack behind it.
            </p>
          </div>
        </header>

        {GROUPS.map((g, i) => {
          const items = projects.filter((p) => p.group === g.id);
          if (items.length === 0) return null;
          return (
            <div key={g.id} className={i === 0 ? "" : "mt-20"}>
              {i === 0 ? null : (
                <div className="mb-3 lg:ml-[calc(7.5rem+3rem)]">
                  <h3 className="font-display text-2xl font-bold tracking-[-0.01em]">{g.title}</h3>
                  {g.blurb ? <p className="mt-1.5 font-serif text-[1.0625rem] text-graphite">{g.blurb}</p> : null}
                </div>
              )}
              <ProjectList items={items} open={open} onToggle={toggle} compact={g.compact} />
            </div>
          );
        })}
      </div>

      {/* Print-only layout for CV compilation */}
      <div className="hidden print-only print-section mx-auto max-w-5xl px-6">
        <h2 className="text-lg font-bold uppercase tracking-wider text-primary border-b pb-1 mb-4">Featured Projects</h2>
        <div className="space-y-6">
          {featured.slice(0, 5).map((project) => (
            <div key={project.slug} className="timeline-item">
              <div className="flex justify-between items-baseline font-bold">
                <span className="text-sm">{project.title}: {project.subtitle}</span>
                <span className="text-xs text-muted font-normal">{project.year}</span>
              </div>
              <p className="text-xs text-muted mt-1">{project.summary}</p>
              <p className="text-xs font-semibold mt-1">
                Tech Stack: <span className="font-normal text-muted">{project.stack.join(", ")}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectList({
  items,
  open,
  onToggle,
  compact = false,
}: {
  items: Project[];
  open: Set<string>;
  onToggle: (slug: string) => void;
  compact?: boolean;
}) {
  return (
    <ul className="border-b border-rule">
      {items.map((p) => (
        <ProjectRow
          key={p.slug}
          project={p}
          isOpen={open.has(p.slug)}
          onToggle={() => onToggle(p.slug)}
          compact={compact}
        />
      ))}
    </ul>
  );
}

function ProjectRow({
  project: p,
  isOpen,
  onToggle,
  compact,
}: {
  project: Project;
  isOpen: boolean;
  onToggle: () => void;
  compact: boolean;
}) {
  const panelId = `project-${p.slug}`;

  return (
    <li className="border-t border-rule">
      {/* Header: the whole row is the toggle */}
      <div className={`group relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 ${compact ? "py-6" : "py-8"} lg:grid-cols-[7.5rem_minmax(0,1fr)_14.5rem] lg:gap-x-12`}>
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

        <div
          className={`flex items-end lg:pt-2.5 ${compact ? "lg:flex-row lg:items-center lg:justify-end lg:gap-4 flex-col gap-5" : "flex-col gap-5"}`}
        >
          <span className="hidden text-right font-display text-[15px] text-graphite lg:block">{p.area}</span>
          <span
            aria-hidden
            className={`grid size-9 place-items-center rounded-full border transition-colors duration-200 ${
              isOpen
                ? "border-ink bg-ink text-white"
                : "border-rule bg-white text-ink group-hover:border-ink"
            }`}
          >
            {isOpen ? <Minus size={16} strokeWidth={2.5} /> : <Plus size={16} strokeWidth={2.5} />}
          </span>
        </div>
      </div>

      {/* Panel: grid-rows animates the height without measuring it */}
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
            <ProjectBody project={p} />
            <ProjectAside project={p} />
          </div>
        </div>
      </div>
    </li>
  );
}

function ProjectBody({ project: p }: { project: Project }) {
  return (
    <div className="min-w-0 lg:col-start-2">
      <p className="max-w-[44rem] font-serif text-[1.1875rem] leading-[1.75] text-ink/90">{p.summary}</p>

      <h4 className="mt-9 font-display text-[17px] font-semibold">What it does</h4>
      <ul className="mt-4 max-w-[44rem] space-y-3.5">
        {p.features.map((f) => (
          <li
            key={f}
            className="relative pl-6 font-serif text-[1.125rem] leading-[1.7] text-ink/90 before:absolute before:left-0 before:top-[0.62em] before:size-[9px] before:rounded-full before:border-[1.5px] before:border-graphite/70 before:content-['']"
          >
            {f}
          </li>
        ))}
      </ul>

      {p.role ? (
        <>
          <h4 className="mt-9 font-display text-[17px] font-semibold">My part</h4>
          <p className="mt-3 max-w-[44rem] font-serif text-[1.125rem] leading-[1.7] text-ink/90">{p.role}</p>
        </>
      ) : null}

      {p.video ? (
        <figure className="mt-10">
          <video
            controls
            muted
            playsInline
            preload="none"
            poster={p.video.poster.src}
            className="block w-full rounded-md border border-rule bg-ink shadow-[0_1px_2px_rgba(20,24,38,0.06),0_12px_28px_-16px_rgba(20,24,38,0.35)]"
          >
            <source src={p.video.src} type="video/mp4" />
            <a href={p.video.src}>Download the video</a>
          </video>
          <figcaption className="mt-2.5 font-display text-sm text-graphite">{p.video.caption}</figcaption>
        </figure>
      ) : null}

      {p.shots?.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {p.shots.map((s) => (
            <figure key={s.caption}>
              <a
                href={s.src.src}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-md border border-rule bg-white shadow-[0_1px_2px_rgba(20,24,38,0.06),0_12px_28px_-16px_rgba(20,24,38,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <Image
                  src={s.src}
                  alt={`${p.title}: ${s.caption}`}
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
                  className="h-auto w-full"
                />
              </a>
              <figcaption className="mt-2.5 font-display text-sm text-graphite">{s.caption}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ProjectAside({ project: p }: { project: Project }) {
  return (
    <aside className="flex flex-col gap-6 lg:col-start-3">
      <div>
        <h4 className="font-display text-[15px] font-semibold">Stack</h4>
        <ul className="mt-3 flex flex-wrap gap-2">
          {p.stack.map((t) => (
            <li key={t} className="rounded-md bg-chip px-2.5 py-1.5 font-display text-[14px] leading-none text-ink/85">
              {t}
            </li>
          ))}
        </ul>
      </div>

      {p.privateNote ? (
        <div className="rounded-xl border border-rule bg-white px-4 py-4">
          <p className="font-display text-[15px] font-semibold">Private repository</p>
          <p className="mt-1.5 font-serif text-[15px] leading-relaxed text-graphite">{p.privateNote}</p>
        </div>
      ) : null}

      {p.links.length ? (
        <ul className="flex flex-col gap-1 rounded-xl border border-rule bg-white p-2">
          {p.links.map((l) => (
            <li key={l.href}>
              <ProjectLinkItem link={l} />
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}

function ProjectLinkItem({ link }: { link: ProjectLink }) {
  const Icon = link.kind === "repo" ? Github : link.kind === "download" ? Download : ExternalLink;
  const external = link.kind !== "download";

  return (
    <a
      href={link.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : { download: true })}
      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-display text-[15px] font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-ink"
    >
      <Icon size={16} className="shrink-0 text-graphite" />
      {link.label}
    </a>
  );
}
