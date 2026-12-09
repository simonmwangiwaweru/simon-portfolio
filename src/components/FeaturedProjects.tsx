import { projects } from "@/content/projects";
import ProjectsDepthGallery from "@/components/ProjectsDepthGallery";

export default function FeaturedProjects() {
  return (
    <ProjectsDepthGallery
      id="projects"
      projects={projects}
      eyebrow={`Projects · ${projects.length} Shipped Works`}
      title="Real products, shipped"
      compact
    />
  );
}
