import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getFeaturedProjects } from "@/content/projects";
import ProjectCard from "@/components/ProjectCard";
import Reveal from "@/components/Reveal";

export default function FeaturedProjects() {
  const featured = getFeaturedProjects();
  return <section id="projects" className="mx-auto max-w-7xl px-6 py-24 sm:py-32"><Reveal><div className="flex flex-col gap-5 border-b border-border pb-9 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">Featured Work</p><h2 className="mt-4 font-display text-5xl font-medium leading-none tracking-tight sm:text-6xl">Real products, shipped</h2></div><Link href="/projects" className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[.14em] transition-colors hover:text-accent">All projects <ArrowUpRight size={17} /></Link></div><div className="mt-10 grid gap-px bg-border sm:grid-cols-2">{featured.map((project) => <ProjectCard key={project.slug} project={project} />)}</div></Reveal></section>;
}
