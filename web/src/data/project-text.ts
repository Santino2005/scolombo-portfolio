/** Translatable text of a project, in the same order as the fields of `Project`. */
export type ProjectText = {
  title?: string;
  subtitle: string;
  area: string;
  summary: string;
  features: string[];
  role?: string;
  privateNote?: string;
  /** Labels of `links`, same order. */
  links?: string[];
  /** Captions of `shots`, same order. */
  shots?: string[];
  videoCaption?: string;
  /** Labels of `metrics`, same order (values stay as they are). */
  metrics?: string[];
  milestones?: { when: string; text: string }[];
};
