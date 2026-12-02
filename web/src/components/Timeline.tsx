"use client";

import React from "react";
import { GraduationCap, Briefcase, Presentation, Trophy, Target, FolderGit2, BookOpen } from "lucide-react";

type Category = "Work" | "Teaching" | "University" | "Hackathon" | "Challenge" | "Project" | "Thesis project" | "Education";

type TimelineItem = {
  date: string;
  title: string;
  category: Category;
  description: string;
};

const ICONS: Record<Category, React.ReactNode> = {
  Work: <Briefcase className="text-white" size={16} />,
  Teaching: <Presentation className="text-white" size={16} />,
  University: <GraduationCap className="text-white" size={16} />,
  Hackathon: <Trophy className="text-white" size={16} />,
  Challenge: <Target className="text-white" size={16} />,
  Project: <FolderGit2 className="text-white" size={16} />,
  "Thesis project": <BookOpen className="text-white" size={16} />,
  Education: <GraduationCap className="text-white" size={16} />,
};

/** Most recent first, by start date. */
const timelineItems: TimelineItem[] = [
  {
    date: "Nov 2026",
    title: "QuantumJam 2026 · ITBA",
    category: "Hackathon",
    description:
      "Qiskit Fall Fest hackathon. With a team of four, computed the energy curve of a stretched H₄ chain with VQE and beat the classical CCSD method where it breaks down.",
  },
  {
    date: "Nov 2026",
    title: "HackAI 2026 · AUREA",
    category: "Hackathon",
    description:
      "Universidad Austral's AI hackathon. A layer over SIU Guaraní and Moodle that keeps campus access in sync with academic records and removes manual work from the Student Office.",
  },
  {
    date: "Aug – Dec 2026",
    title: "Computer Vision coursework",
    category: "University",
    description:
      "Five projects for the Computer Vision course: gaze tracking, shape classification, metric localization with a homography, a custom YOLOv8 detector, and reading a chess position from a photo.",
  },
  {
    date: "Aug – Nov 2026",
    title: "PrintScript & Snippet Searcher",
    category: "University",
    description:
      "Software Engineering course: an interpreter for a small typed language (lexer, parser, interpreter, formatter and linter) and the distributed platform of microservices that runs, formats and lints its snippets.",
  },
  {
    date: "Aug 2026",
    title: "Midnight Hackathon · Vinchi",
    category: "Hackathon",
    description:
      "Private payments with advanced yield on Midnight, a data-protection blockchain: Compact smart contracts and zero-knowledge proofs keep amounts and recipients off the public ledger.",
  },
  {
    date: "Jun 2026 – Present",
    title: "CityPooling · Full-Stack Developer",
    category: "Work",
    description:
      "Carpooling platform for daily commutes and company trips. Development of the Flutter web and mobile app and the Firebase backend for bookings, payments and notifications.",
  },
  {
    date: "May 2026",
    title: "Tu tiempo, tu Mundial · Segundos FC",
    category: "Hackathon",
    description:
      "Universidad Austral hackathon. A recommender that ranks every 2026 World Cup group-stage match for each person, with AI-adjusted weights.",
  },
  {
    date: "May 2026",
    title: "GenoPass PRO · Geno Insights",
    category: "Challenge",
    description:
      "Hiring challenge: a visitor access-control system with webcam check-in, QR badges, checkout scanning and Excel audit exports, backed by a tested Spring Boot API.",
  },
  {
    date: "Mar – Dec 2026",
    title: "Bravito · Full-Stack Developer",
    category: "Work",
    description:
      "Vocational guidance platform built with a team of six, co-leading the product. Decisions on infrastructure, architecture and team management, career and university search with real data, and LLM features with tool calling and grounding.",
  },
  {
    date: "Mar 2026 – Present",
    title: "Teaching Assistant · Calculus III (Análisis Matemático III)",
    category: "Teaching",
    description:
      "Universidad Austral. Practical classes, guiding students through advanced problem solving, and support with teaching activities and grading criteria.",
  },
  {
    date: "Oct 2025",
    title: "Email Service · Sirius",
    category: "Challenge",
    description:
      "Hiring challenge: a REST API that sends email through SparkPost and fails over to SendGrid, with Auth0 role-based security and Docker.",
  },
  {
    date: "Aug – Dec 2025",
    title: "ZeroDebt",
    category: "Project",
    description:
      "Android app for shared expenses: everyone logs what they paid and the app works out the fewest transfers that settle the group. Kotlin and Jetpack Compose.",
  },
  {
    date: "Aug – Dec 2025",
    title: "Tome",
    category: "Thesis project",
    description:
      "Built for Jorge López Bauer's thesis project: personal and public libraries, bulk CSV imports and book clubs, with a Kotlin + Spring Boot backend and a Next.js front end.",
  },
  {
    date: "May – Jun 2025",
    title: "Baby-IO",
    category: "University",
    description:
      "Digital Electronics project: an Arduino reads sound, movement and temperature and pushes the baby's state live to a phone app over MQTT and WebSockets.",
  },
  {
    date: "Mar – Jun 2025",
    title: "UberClocked",
    category: "University",
    description:
      "Custom PC builder and hardware store that checks part compatibility before checkout, with MercadoPago payments and Auth0 login.",
  },
  {
    date: "2024",
    title: "Chess engine & Algorithms",
    category: "University",
    description:
      "A chess engine in Java and Kotlin with the rules kept apart from the interface, and a library of data structures, sorting, search and compression algorithms.",
  },
  {
    date: "2023 – Present",
    title: "Computer Engineering · Universidad Austral",
    category: "Education",
    description:
      "Bachelor's degree in Computer Engineering in Pilar, Buenos Aires, focused on software architecture, agile methodologies, systems engineering and artificial intelligence.",
  },
];

export default function Timeline() {
  return (
    <section id="timeline" className="py-24 bg-background/50 grid-bg scroll-mt-10">
      <div className="max-w-4xl mx-auto px-6">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="font-sans text-xs font-semibold text-primary uppercase tracking-widest mb-3">Trajectory</h2>
          <p className="font-sans text-3xl sm:text-4xl font-extrabold text-foreground">Timeline</p>
          <div className="w-12 h-1 bg-primary mx-auto mt-4 rounded-full" />
        </div>

        {/* Vertical Timeline */}
        <div className="relative border-l border-primary/20 ml-4 md:ml-32 space-y-12 no-print">
          {timelineItems.map((item) => (
            <div key={`${item.date}-${item.title}`} className="relative timeline-item pl-8 md:pl-10">
              {/* Dot Icon Indicator */}
              <div className="absolute -left-[17px] top-0 bg-primary border-4 border-background w-8 h-8 rounded-full flex items-center justify-center shadow-sm">
                {ICONS[item.category]}
              </div>

              {/* Date Column for wide viewports */}
              <div className="hidden md:block absolute -left-36 top-1 text-right w-28">
                <span className="font-mono text-[11px] font-bold text-primary bg-primary/5 px-2 py-1 rounded border border-primary/10 inline-block leading-tight">
                  {item.date}
                </span>
              </div>

              {/* Main Content Card */}
              <div className="bg-white border border-border/40 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-primary/10 transition-all duration-300">
                {/* Date for Mobile */}
                <div className="md:hidden inline-block mb-2.5">
                  <span className="font-mono text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded border border-primary/10">
                    {item.date}
                  </span>
                </div>

                <p className="font-mono text-[10px] font-extrabold text-accent uppercase tracking-widest mb-1.5">
                  {item.category}
                </p>
                <h3 className="font-sans text-lg font-bold text-foreground mb-2">{item.title}</h3>
                <p className="font-sans text-sm text-muted leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Print-only layout */}
        <div className="hidden print-only print-section">
          <h2 className="text-lg font-bold uppercase tracking-wider text-primary border-b pb-1 mb-4">Key Experience &amp; Projects</h2>
          <div className="space-y-4">
            {timelineItems.map((item) => (
              <div key={`${item.date}-${item.title}`} className="timeline-item">
                <div className="flex justify-between font-bold text-sm">
                  <span>{item.title}</span>
                  <span className="text-xs text-muted font-normal">{item.date}</span>
                </div>
                <p className="text-xs text-muted mt-0.5">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
