"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { site } from "@/lib/site";
import Reveal from "@/components/Reveal";

export default function Hero() {
  return <section className="relative overflow-hidden border-b border-border"><div className="mx-auto flex min-h-[calc(100svh-77px)] max-w-7xl flex-col justify-center px-6 py-20 sm:py-28"><Reveal className="max-w-5xl"><p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">Full-stack developer &amp; designer &middot; {site.location}</p><h1 className="mt-5 max-w-4xl font-display text-6xl font-medium leading-[.9] tracking-tight sm:text-7xl md:text-8xl">{site.name}</h1><p className="mt-8 max-w-2xl text-base leading-8 text-ink/80 sm:text-lg">{site.pitch}</p><div className="flex flex-wrap items-center gap-4 pt-9"><Link href="/#projects" className="inline-flex items-center gap-2 bg-ink px-6 py-3.5 text-xs font-semibold uppercase tracking-[.12em] text-paper transition-colors hover:bg-[#0f454f]">View Projects <ArrowRight size={16} /></Link><motion.a href={site.cvPath} download="simon-mwangi-cv.pdf" whileTap={{ scale: 0.96 }} className="inline-flex items-center gap-2 border border-ink px-6 py-3.5 text-xs font-semibold uppercase tracking-[.12em] text-ink transition-colors hover:border-accent hover:text-accent">Download CV <Download size={16} /></motion.a></div></Reveal></div></section>;
}
