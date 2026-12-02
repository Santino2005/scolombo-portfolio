"use client";

import React from "react";
import { BookOpen, GraduationCap, MapPin, Award, User, Calendar } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";

/** Renders **bold** spans inside a plain string. */
function rich(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

const ICONS = [User, GraduationCap, Award, MapPin, BookOpen, Calendar];

export default function About() {
  const t = useT().about;
  const profileDetails = t.details.map((d, i) => {
    const Icon = ICONS[i];
    return { ...d, icon: <Icon className="text-primary" size={20} /> };
  });

  return (
    <section id="about-me" className="py-24 bg-white border-y border-border/40 scroll-mt-10">
      <div className="max-w-5xl mx-auto px-6">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="font-sans text-xs font-semibold text-primary uppercase tracking-widest mb-3">{t.eyebrow}</h2>
          <p className="font-sans text-3xl sm:text-4xl font-extrabold text-foreground">{t.title}</p>
          <div className="w-12 h-1 bg-primary mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          {/* Detailed Narrative */}
          <div className="md:col-span-7 space-y-6">
            <h3 className="font-sans text-xl font-bold text-foreground">
              {t.heading}
            </h3>
            {t.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="font-sans text-muted leading-relaxed">
                {rich(p)}
              </p>
            ))}
          </div>

          {/* Quick Profile Cards */}
          <div className="md:col-span-5 grid grid-cols-1 gap-4">
            <h3 className="font-sans text-lg font-bold text-foreground mb-2">
              {t.keyDetails}
            </h3>
            <div className="grid grid-cols-1 gap-3.5">
              {profileDetails.map((detail, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-4 bg-background border border-border/50 rounded-xl hover:border-primary/20 transition-all duration-300 shadow-sm"
                >
                  <div className="p-2.5 bg-primary/5 rounded-lg">
                    {detail.icon}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted tracking-wider uppercase">
                      {detail.label}
                    </p>
                    <p className="text-sm font-bold text-foreground mt-0.5">
                      {detail.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Print-only section mapping CV presentation */}
        <div className="hidden print-only print-section mt-8">
          <h2 className="text-lg font-bold uppercase tracking-wider text-primary border-b pb-1 mb-3">{t.print.education}</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between font-bold">
                <span>{t.print.degree}</span>
                <span>{t.print.present}</span>
              </div>
              <div className="flex justify-between text-muted text-sm">
                <span>Universidad Austral, Pilar</span>
                <span>{t.print.gpa}</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between font-bold">
                <span>{t.print.secondary}</span>
                <span>{t.print.graduated}</span>
              </div>
              <div className="flex justify-between text-muted text-sm">
                <span>Instituto Verbo Divino</span>
                <span>{t.print.catholic}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
