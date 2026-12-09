import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";

export default function ProjectCard({ project }: { project: Project }) {
  const cover = project.images[0];
  return (
    <article className="group relative flex min-h-[25rem] flex-col justify-between border border-border bg-card p-7 transition-colors hover:bg-ink hover:text-paper sm:p-9">
      {cover && (
        <div className="relative -mx-7 -mt-7 mb-8 aspect-[21/10] overflow-hidden border-b border-border bg-white sm:-mx-9 sm:-mt-9">
          <Image
            src={cover}
            alt={`${project.title} screenshot`}
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-accent group-hover:text-paper/65">
          {project.role.split("(")[0].trim()}
        </p>
        <h3 className="mt-5 font-display text-4xl font-medium leading-none tracking-tight sm:text-5xl">
          <Link
            href={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {project.title}
          </Link>
        </h3>
        <p className="mt-6 max-w-md text-sm leading-7 text-ink/80 group-hover:text-paper/80">
          {project.tagline}
        </p>
      </div>
      <div className="relative z-10 mt-10 flex items-end justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {project.stack.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="border border-border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[.09em] text-muted group-hover:border-paper/40 group-hover:text-paper/70"
            >
              {tech}
            </span>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {project.links.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 border border-border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-ink transition-colors hover:bg-paper hover:text-ink group-hover:border-paper/50 group-hover:text-paper group-hover:hover:border-paper group-hover:hover:bg-paper group-hover:hover:text-ink"
            >
              Live site
              <ArrowUpRight size={12} />
            </a>
          )}
          <ArrowUpRight
            size={20}
            aria-hidden="true"
            className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
          />
        </div>
      </div>
    </article>
  );
}
