"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";
import GithubIcon from "@/components/icons/GithubIcon";

function DepthSection({
  index,
  heading,
  body,
}: {
  index: string;
  heading: string;
  body: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.4,
  });

  const y = useTransform(smooth, [0, 1], [48, 0]);
  const scale = useTransform(smooth, [0, 1], [0.94, 1]);
  const opacity = useTransform(smooth, [0, 0.7, 1], [0.25, 0.85, 1]);

  return (
    <motion.section
      ref={ref}
      style={{ y, scale, opacity }}
      className="border border-border bg-card p-8 will-change-transform sm:p-10"
    >
      <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
        {index}
      </p>
      <h2 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">
        {heading}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-ink/85">{body}</p>
    </motion.section>
  );
}

function DepthScreenshot({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.4,
  });

  const y = useTransform(smooth, [0, 1], [40, 0]);
  const scale = useTransform(smooth, [0, 1], [0.95, 1]);
  const opacity = useTransform(smooth, [0, 0.65, 1], [0.35, 0.9, 1]);

  return (
    <motion.div
      ref={ref}
      style={{ y, scale, opacity }}
      className="overflow-hidden border border-border bg-white will-change-transform"
    >
      <Image
        src={src}
        alt={alt}
        width={1920}
        height={900}
        sizes="(max-width: 896px) 100vw, 896px"
        className="block h-auto w-full"
      />
    </motion.div>
  );
}

export default function ProjectDepthStory({
  project,
  projectIndex,
  totalProjects,
  prevProject,
  nextProject,
}: {
  project: Project;
  projectIndex: number;
  totalProjects: number;
  prevProject: Project;
  nextProject: Project;
}) {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pageProgress } = useScroll();
  const scaleX = useSpring(pageProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(heroScroll, [0, 1], [0, 56]);
  const heroScale = useTransform(heroScroll, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.35]);

  return (
    <article className="relative">
      {/* Scroll progress indicator along top edge */}
      <motion.div
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-[68px] z-40 h-[2px] bg-accent"
      />

      <div className="mx-auto max-w-4xl px-6 py-16 sm:py-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[.14em] text-muted transition-colors hover:text-accent"
          >
            <ArrowLeft size={15} />
            Back to 3D Gallery
          </Link>
          <span className="text-xs font-semibold uppercase tracking-[.18em] text-accent">
            Plate {String(projectIndex + 1).padStart(2, "0")} /{" "}
            {String(totalProjects).padStart(2, "0")}
          </span>
        </div>

        {/* Depth-receding Hero Header */}
        <motion.div
          ref={heroRef}
          style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
          className="mt-10 border-b border-border pb-12 will-change-transform"
        >
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
            {project.role}
          </p>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[0.96] tracking-tight sm:text-6xl">
            {project.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/80">
            {project.tagline}
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="border border-border bg-card px-3 py-1 text-xs font-medium uppercase tracking-[.08em] text-muted"
              >
                {tech}
              </span>
            ))}
          </div>

          {(project.links.live ||
            project.links.github ||
            project.links.repos?.length) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.links.live && (
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-xs font-semibold uppercase tracking-[.12em] text-paper transition-colors hover:bg-accent"
                >
                  Live site
                  <ArrowUpRight size={15} />
                </a>
              )}
              {project.links.github && (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-xs font-semibold uppercase tracking-[.12em] text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <GithubIcon size={15} />
                  Source
                </a>
              )}
              {project.links.repos?.map((repo) => (
                <a
                  key={repo.url}
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-xs font-semibold uppercase tracking-[.12em] text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <GithubIcon size={15} />
                  {repo.label}
                </a>
              ))}
            </div>
          )}
        </motion.div>

        {project.images.length > 0 && (
          <div className="mt-12 flex flex-col gap-6">
            {project.images.map((image) => (
              <DepthScreenshot
                key={image}
                src={image}
                alt={`${project.title} screenshot`}
              />
            ))}
          </div>
        )}

        {/* Scroll-driven depth narrative sections */}
        <div className="mt-12 flex flex-col gap-8">
          <DepthSection
            index="01 / Context"
            heading="The problem"
            body={project.problem}
          />
          <DepthSection
            index="02 / Architecture & Craft"
            heading="What I built"
            body={project.built}
          />
          <DepthSection
            index="03 / Result"
            heading="Outcome"
            body={project.outcome}
          />
        </div>

        {/* Continue through the exhibition */}
        <nav
          aria-label="Project gallery navigation"
          className="mt-16 grid gap-px border border-border bg-border sm:grid-cols-2"
        >
          <Link
            href={`/projects/${prevProject.slug}`}
            className="group flex flex-col justify-between bg-card p-6 transition-colors hover:bg-ink hover:text-paper"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[.16em] text-muted group-hover:text-paper/70">
              <ArrowLeft size={13} />
              Previous work
            </span>
            <span className="mt-3 font-display text-2xl font-medium">
              {prevProject.title}
            </span>
          </Link>
          <Link
            href={`/projects/${nextProject.slug}`}
            className="group flex flex-col justify-between bg-card p-6 text-right transition-colors hover:bg-ink hover:text-paper"
          >
            <span className="inline-flex items-center justify-end gap-1.5 text-[11px] font-semibold uppercase tracking-[.16em] text-muted group-hover:text-paper/70">
              Next work
              <ArrowRight size={13} />
            </span>
            <span className="mt-3 font-display text-2xl font-medium">
              {nextProject.title}
            </span>
          </Link>
        </nav>
      </div>
    </article>
  );
}
