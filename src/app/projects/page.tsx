import type { Metadata } from "next";
import { projects } from "@/content/projects";
import ProjectsDepthGallery from "@/components/ProjectsDepthGallery";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Real, shipped products by Simon Mwangi Waweru — explore the interactive 3D exhibition gallery from USSD marketplaces to AI tools.",
};

export default function ProjectsPage() {
  return <ProjectsDepthGallery projects={projects} />;
}
