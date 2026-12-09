"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { ArrowUpRight, Grid2x2, Layers } from "lucide-react";
import type { Project } from "@/content/projects";
import { createProjectTexture, renderProjectPlate } from "@/lib/projectTexture";
import ProjectCard from "@/components/ProjectCard";

function subscribeMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getMotionServerSnapshot() {
  return false;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export default function ProjectsDepthGallery({
  projects,
  id,
  eyebrow,
  title,
  compact = false,
}: {
  projects: Project[];
  id?: string;
  eyebrow?: string;
  title?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const prefersReducedMotion = useSyncExternalStore(
    subscribeMotion,
    getMotionSnapshot,
    getMotionServerSnapshot,
  );

  const [viewMode, setViewMode] = useState<"depth" | "grid">("depth");
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const runwayRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeIdxRef = useRef(0);
  const hoveredIdxRef = useRef<number | null>(null);

  const effectiveMode =
    prefersReducedMotion || webglUnavailable ? "grid" : viewMode;

  const scrollToProjectIndex = useCallback(
    (idx: number) => {
      const el = runwayRef.current;
      if (!el) return;
      const clamped = clamp(idx, 0, projects.length - 1);
      const rect = el.getBoundingClientRect();
      const runwayTop = window.scrollY + rect.top;
      const maxTravel = Math.max(1, el.offsetHeight - window.innerHeight);
      const ratio = projects.length > 1 ? clamped / (projects.length - 1) : 0;
      window.scrollTo({
        top: runwayTop + ratio * maxTravel,
        behavior: "smooth",
      });
    },
    [projects.length],
  );

  useEffect(() => {
    if (effectiveMode !== "depth") return;
    const container = containerRef.current;
    const runway = runwayRef.current;
    if (!container || !runway) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const initW = Math.max(1, container.clientWidth);
    const initH = Math.max(1, container.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const paperColor = new THREE.Color("#eae3de");
    scene.background = paperColor;
    scene.fog = new THREE.FogExp2("#eae3de", 0.036);

    const camera = new THREE.PerspectiveCamera(50, initW / initH, 0.1, 90);

    const zSpacing = 3.5;
    const totalDepth = Math.max(0, (projects.length - 1) * zSpacing);
    const corridorLength = totalDepth + 32;

    // Unlit architectural surfaces strictly matched to --paper (#eae3de) so lighting never turns muddy gray
    const floorGeo = new THREE.PlaneGeometry(14, corridorLength);
    const floorMat = new THREE.MeshBasicMaterial({ color: "#e4dcd5" });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -2.15, -corridorLength / 2 + 6);
    scene.add(floor);

    const ceilingMat = new THREE.MeshBasicMaterial({ color: "#f0eae4" });
    const ceiling = new THREE.Mesh(floorGeo, ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 2.35, -corridorLength / 2 + 6);
    scene.add(ceiling);

    const wallGeo = new THREE.PlaneGeometry(corridorLength, 4.5);
    const wallMat = new THREE.MeshBasicMaterial({ color: "#ede7e1" });
    const leftWall = new THREE.Mesh(wallGeo, wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-3.2, 0.1, -corridorLength / 2 + 6);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeo, wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(3.2, 0.1, -corridorLength / 2 + 6);
    scene.add(rightWall);

    // Architectural doorway portals in matching --ink (#175a67)
    const archMat = new THREE.LineBasicMaterial({
      color: "#175a67",
      transparent: true,
      opacity: 0.16,
    });
    const portalGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(6.4, 4.5, 0.06));
    for (let z = 1.6; z > -corridorLength + 6; z -= zSpacing * 2) {
      const arch = new THREE.LineSegments(portalGeo, archMat);
      arch.position.set(Math.sin(z * 0.08) * 0.4, 0.1, z);
      scene.add(arch);
    }

    // Subtle floor perspective rails in --ink (#175a67)
    const railMat = new THREE.LineBasicMaterial({
      color: "#175a67",
      transparent: true,
      opacity: 0.2,
    });
    const railPointsL: THREE.Vector3[] = [];
    const railPointsR: THREE.Vector3[] = [];
    for (let z = 6; z >= -corridorLength + 6; z -= 1.2) {
      const curveX = Math.sin(z * 0.08) * 0.4;
      railPointsL.push(new THREE.Vector3(curveX - 1.55, -2.14, z));
      railPointsR.push(new THREE.Vector3(curveX + 1.55, -2.14, z));
    }
    const railGeoL = new THREE.BufferGeometry().setFromPoints(railPointsL);
    const railGeoR = new THREE.BufferGeometry().setFromPoints(railPointsR);
    scene.add(new THREE.Line(railGeoL, railMat));
    scene.add(new THREE.Line(railGeoR, railMat));

    // Framed project artworks along alternating corridor walls
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const frameGeo = new THREE.PlaneGeometry(2.25, 2.8125);
    const backingGeo = new THREE.BoxGeometry(2.34, 2.9, 0.06);
    const backingMat = new THREE.MeshBasicMaterial({ color: "#175a67" });

    type FrameEntry = {
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      texture: THREE.CanvasTexture;
      material: THREE.MeshBasicMaterial;
      baseX: number;
      baseY: number;
      baseZ: number;
      side: number;
      baseRotY: number;
      index: number;
      hoverLift: number;
    };

    let cancelled = false;
    const loadedScreenshots = new Map<number, HTMLImageElement>();

    const frames: FrameEntry[] = projects.map((project, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -i * zSpacing;
      const curveX = Math.sin(z * 0.08) * 0.4;
      const x = curveX + side * 2.15;
      const y = 0.05;
      const rotY = -side * 0.94;

      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = rotY;

      const backing = new THREE.Mesh(backingGeo, backingMat);
      backing.position.z = -0.04;
      group.add(backing);

      const texture = createProjectTexture(project, i, maxAniso);
      const material = new THREE.MeshBasicMaterial({ map: texture });
      const hitMesh = new THREE.Mesh(frameGeo, material);
      hitMesh.userData = { projectIndex: i };
      group.add(hitMesh);

      scene.add(group);

      const screenshotSrc = project.images[0];
      if (screenshotSrc) {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          if (cancelled) return;
          loadedScreenshots.set(i, img);
          const canvas = texture.image as HTMLCanvasElement;
          renderProjectPlate(canvas, project, i, img);
          texture.needsUpdate = true;
        };
        img.src = screenshotSrc;
      }

      return {
        group,
        hitMesh,
        texture,
        material,
        baseX: x,
        baseY: y,
        baseZ: z,
        side,
        baseRotY: rotY,
        index: i,
        hoverLift: 0,
      };
    });

    // Refresh textures once display & body Google Fonts are ready while preserving loaded screenshots
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (cancelled) return;
        for (const f of frames) {
          const canvas = f.texture.image as HTMLCanvasElement;
          renderProjectPlate(
            canvas,
            projects[f.index],
            f.index,
            loadedScreenshots.get(f.index) ?? null,
          );
          f.texture.needsUpdate = true;
        }
      });
    }

    const hitMeshes = frames.map((f) => f.hitMesh);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(99, 99);
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    let pointerInCanvas = false;

    const getTargetScrollProgress = () => {
      const rect = runway.getBoundingClientRect();
      const maxTravel = Math.max(1, runway.offsetHeight - window.innerHeight);
      const scrolled = clamp(-rect.top, 0, maxTravel);
      return scrolled / maxTravel;
    };

    let currentProgress = getTargetScrollProgress();
    let smoothVelocity = 0;

    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerInCanvas =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (!pointerInCanvas) {
        if (hoveredIdxRef.current !== null) {
          hoveredIdxRef.current = null;
          renderer.domElement.style.cursor = "default";
        }
        return;
      }

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.set(nx, ny);
      pointerTarget.x = nx;
      pointerTarget.y = ny;
    };

    const onPointerClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.projectIndex as number;
        const proj = projects[idx];
        if (proj) {
          router.push(`/projects/${proj.slug}`);
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    renderer.domElement.addEventListener("click", onPointerClick);

    const onKeyDown = (e: KeyboardEvent) => {
      const rect = runway.getBoundingClientRect();
      const runwayVisible = rect.top < window.innerHeight && rect.bottom > 0;
      if (!runwayVisible) return;

      if (e.key === "ArrowRight") {
        const next = clamp(activeIdxRef.current + 1, 0, projects.length - 1);
        if (next !== activeIdxRef.current) {
          e.preventDefault();
          scrollToProjectIndex(next);
        }
      } else if (e.key === "ArrowLeft") {
        const prev = clamp(activeIdxRef.current - 1, 0, projects.length - 1);
        if (prev !== activeIdxRef.current) {
          e.preventDefault();
          scrollToProjectIndex(prev);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);

    let rafId = 0;
    let lastNow = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      const targetProgress = getTargetScrollProgress();
      const prevProgress = currentProgress;
      currentProgress = lerp(
        currentProgress,
        targetProgress,
        1 - Math.exp(-dt * 7.5),
      );
      const vel = (currentProgress - prevProgress) / Math.max(dt, 0.001);
      smoothVelocity = lerp(smoothVelocity, vel, 1 - Math.exp(-dt * 8));

      pointerSmooth.x = lerp(
        pointerSmooth.x,
        pointerTarget.x,
        1 - Math.exp(-dt * 5),
      );
      pointerSmooth.y = lerp(
        pointerSmooth.y,
        pointerTarget.y,
        1 - Math.exp(-dt * 5),
      );

      const camZ = 3.0 - currentProgress * totalDepth;
      const curveCamX = Math.sin(camZ * 0.08) * 0.4;
      camera.position.set(
        curveCamX + pointerSmooth.x * 0.24,
        0.05 + pointerSmooth.y * 0.14,
        camZ,
      );
      camera.lookAt(
        Math.sin((camZ - 7) * 0.08) * 0.4 + pointerSmooth.x * 0.45,
        0.04 + pointerSmooth.y * 0.2,
        camZ - 7,
      );
      camera.rotation.z = clamp(-smoothVelocity * 0.08, -0.04, 0.04);

      const floatIndex = currentProgress * Math.max(0, projects.length - 1);
      activeIdxRef.current = clamp(Math.round(floatIndex), 0, projects.length - 1);

      let newHover: number | null = null;
      if (pointerInCanvas) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0 && hits[0].distance < 22) {
          newHover = hits[0].object.userData.projectIndex as number;
        }
      }
      if (newHover !== hoveredIdxRef.current) {
        hoveredIdxRef.current = newHover;
        renderer.domElement.style.cursor =
          newHover !== null ? "pointer" : "default";
      }

      for (const f of frames) {
        const isHovered = hoveredIdxRef.current === f.index;
        const isCurrent = activeIdxRef.current === f.index;
        const targetLift = isHovered ? 0.36 : isCurrent ? 0.14 : 0;
        f.hoverLift = lerp(f.hoverLift, targetLift, 1 - Math.exp(-dt * 10));

        const inward = -f.side * f.hoverLift;
        f.group.position.set(
          f.baseX + inward,
          f.baseY + (isHovered ? 0.05 : 0),
          f.baseZ + clamp(smoothVelocity * 0.22, -0.35, 0.35),
        );
        f.group.rotation.y = lerp(
          f.baseRotY,
          -f.side * 0.42,
          f.hoverLift / 0.36,
        );
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("keydown", onKeyDown);
      renderer.domElement.removeEventListener("click", onPointerClick);
      floorGeo.dispose();
      floorMat.dispose();
      ceilingMat.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      portalGeo.dispose();
      archMat.dispose();
      railGeoL.dispose();
      railGeoR.dispose();
      railMat.dispose();
      frameGeo.dispose();
      backingGeo.dispose();
      backingMat.dispose();
      for (const f of frames) {
        f.texture.dispose();
        f.material.dispose();
      }
      renderer.dispose();
    };
  }, [effectiveMode, projects, router, scrollToProjectIndex]);

  return (
    <section id={id} className="border-b border-border bg-paper">
      {/* Top Exhibition Control Bar */}
      <div className="border-b border-border bg-paper/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 sm:py-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">
              {eyebrow ?? `Projects Gallery · ${projects.length} Shipped Works`}
            </p>
            <h2 className="mt-2 font-display text-4xl font-medium leading-none tracking-tight sm:text-5xl">
              {title ??
                (effectiveMode === "depth"
                  ? "Scroll through the exhibition"
                  : "Everything I've shipped")}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {compact && (
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[.14em] text-ink transition-colors hover:text-accent"
              >
                Full gallery
                <ArrowUpRight size={15} />
              </Link>
            )}
            {!prefersReducedMotion && !webglUnavailable && (
              <button
                type="button"
                onClick={() =>
                  setViewMode((m) => (m === "depth" ? "grid" : "depth"))
                }
                className="inline-flex items-center gap-2 border border-ink px-4 py-2 text-xs font-semibold uppercase tracking-[.12em] text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                {effectiveMode === "depth" ? (
                  <>
                    <Grid2x2 size={14} />
                    Grid View
                  </>
                ) : (
                  <>
                    <Layers size={14} />
                    3D Depth Gallery
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {effectiveMode === "depth" ? (
        <div
          ref={runwayRef}
          className={`relative bg-paper ${compact ? "h-[320vh]" : "h-[420vh]"}`}
        >
          {/* Unobstructed Sticky 3D Viewport — interact directly by scrolling and clicking any wall project */}
          <div className="sticky top-[68px] h-[calc(100svh-68px)] w-full overflow-hidden">
            <div ref={containerRef} className="h-full w-full" />
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
          <div className="grid gap-px bg-border sm:grid-cols-2">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
