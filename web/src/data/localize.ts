import type { Lang } from "@/i18n/dict";
import type { Project } from "./projects";
import { projectsEs } from "./projects.es";

/** "4th" → "4.º", "0.979" → "0,979": numbers written the Spanish way. */
function spanishValue(value: string): string {
  return value.replace(/^(\d+)(st|nd|rd|th)$/, "$1.º").replace(/(\d)\.(\d)/g, "$1,$2");
}

/** The project with its text in `lang`; English is the source, Spanish comes from `projects.es.ts`. */
export function localizeProject(p: Project, lang: Lang): Project {
  const t = lang === "es" ? projectsEs[p.slug] : undefined;
  if (!t) return p;
  const pick = <T,>(list: T[] | undefined, i: number, fallback: T) => list?.[i] ?? fallback;
  return {
    ...p,
    title: t.title ?? p.title,
    subtitle: t.subtitle,
    area: t.area,
    summary: t.summary,
    features: t.features.length === p.features.length ? t.features : p.features,
    role: t.role ?? p.role,
    privateNote: t.privateNote ?? p.privateNote,
    links: p.links.map((l, i) => ({ ...l, label: pick(t.links, i, l.label) })),
    shots: p.shots?.map((s, i) => ({ ...s, caption: pick(t.shots, i, s.caption) })),
    video: p.video ? { ...p.video, caption: t.videoCaption ?? p.video.caption } : undefined,
    metrics: p.metrics?.map((m, i) => ({ value: spanishValue(m.value), label: pick(t.metrics, i, m.label) })),
    milestones: p.milestones?.map((m, i) => pick(t.milestones, i, m)),
  };
}
