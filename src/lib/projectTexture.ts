import * as THREE from "three";
import type { Project } from "@/content/projects";

const PAPER_TOP = "#f5f0eb";
const PAPER_BOTTOM = "#e7dfd7";
const INK = "#175a67";
const INK_SOFT = "rgba(23, 90, 103, 0.72)";
const INK_FAINT = "rgba(23, 90, 103, 0.14)";
const ACCENT = "#2a707c";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (
    lines.length === maxLines &&
    words.join(" ").length > lines.join(" ").length
  ) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, "") + "…";
  }
  return lines;
}

function drawArtworkMotif(
  ctx: CanvasRenderingContext2D,
  index: number,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.strokeStyle = "rgba(23, 90, 103, 0.14)";
  ctx.fillStyle = "rgba(23, 90, 103, 0.06)";
  ctx.lineWidth = 1.6;

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const variant = index % 5;

  if (variant === 0) {
    for (let r = 36; r <= Math.min(w, h) * 0.44; r += 34) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.32, h * 0.14, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  } else if (variant === 1) {
    const step = 44;
    for (let gx = x + 24; gx <= x + w - 24; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, y + 18);
      ctx.lineTo(gx, y + h - 18);
      ctx.stroke();
    }
    for (let gy = y + 24; gy <= y + h - 24; gy += step) {
      ctx.beginPath();
      ctx.moveTo(x + 18, gy);
      ctx.lineTo(x + w - 18, gy);
      ctx.stroke();
    }
    ctx.fillRect(x + w * 0.2, y + h * 0.28, w * 0.6, h * 0.44);
  } else if (variant === 2) {
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      const baseY = cy + i * 26;
      ctx.moveTo(x + 20, baseY);
      ctx.bezierCurveTo(
        x + w * 0.35,
        baseY - 38,
        x + w * 0.65,
        baseY + 38,
        x + w - 20,
        baseY,
      );
      ctx.stroke();
    }
  } else if (variant === 3) {
    for (let i = 0; i < 4; i++) {
      const pad = 28 + i * 26;
      ctx.strokeRect(x + pad, y + pad * 0.8, w - pad * 2, h - pad * 1.6);
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const offset = i * 38;
      ctx.beginPath();
      ctx.moveTo(x + 24 + offset, y + h - 20);
      ctx.lineTo(x + w - 24 - offset * 0.4, y + 20);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawScreenshotInPanel(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  panelX: number,
  panelY: number,
  panelW: number,
  panelH: number,
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(panelX, panelY, panelW, panelH);
  ctx.clip();

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(panelX, panelY, panelW, panelH);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const imgRatio = iw / ih;
  const panelRatio = panelW / panelH;

  if (imgRatio > panelRatio * 1.45) {
    // Ultra-wide capture (e.g., banner dashboard): contain so left/right controls stay readable
    const drawW = panelW;
    const drawH = panelW / imgRatio;
    const drawX = panelX;
    const drawY = panelY + (panelH - drawH) * 0.5;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    // Standard widescreen desktop screenshot: clean full-bleed cover fit
    const scale = Math.max(panelW / iw, panelH / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const drawX = panelX + (panelW - drawW) * 0.5;
    const drawY = panelY + (panelH - drawH) * 0.35;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }

  ctx.restore();
}

export function renderProjectPlate(
  canvas: HTMLCanvasElement,
  project: Project,
  index: number,
  screenshotImg?: HTMLImageElement | null,
) {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Warm museum mat background
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, PAPER_TOP);
  bg.addColorStop(1, PAPER_BOTTOM);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Outer gallery frame & inner hairline mat
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  ctx.strokeStyle = INK_FAINT;
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Top metadata row: index + role
  const num = String(index + 1).padStart(2, "0");
  const roleLabel = project.role.split("(")[0].trim().toUpperCase();

  ctx.fillStyle = ACCENT;
  ctx.font = '600 22px "Poppins", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(`${num}  /  ${roleLabel}`, 76, 108);

  if (project.links.live) {
    ctx.fillStyle = INK;
    ctx.fillRect(width - 196, 80, 120, 40);
    ctx.fillStyle = PAPER_TOP;
    ctx.font = '600 18px "Poppins", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText("LIVE ↗", width - 168, 106);
  }

  // Visual exhibition artwork / live project screenshot panel
  const panelX = 76;
  const panelY = 148;
  const panelW = width - 152;
  const panelH = 342;

  if (screenshotImg && screenshotImg.complete && screenshotImg.naturalWidth > 0) {
    drawScreenshotInPanel(ctx, screenshotImg, panelX, panelY, panelW, panelH);
  } else {
    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    ctx.fillRect(panelX, panelY, panelW, panelH);
    drawArtworkMotif(ctx, index, panelX, panelY, panelW, panelH);
  }

  ctx.strokeStyle = "rgba(23, 90, 103, 0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(panelX, panelY, panelW, panelH);

  // Project Title
  ctx.fillStyle = INK;
  ctx.font = '600 62px "Cormorant Garamond", Georgia, serif';
  const titleLines = wrapText(ctx, project.title, width - 152, 2);
  let cursorY = 574;
  for (const line of titleLines) {
    ctx.fillText(line, 76, cursorY);
    cursorY += 68;
  }

  // Editorial tagline
  cursorY += 10;
  ctx.fillStyle = INK_SOFT;
  ctx.font = '400 26px "Poppins", "Helvetica Neue", Arial, sans-serif';
  const taglineLines = wrapText(ctx, project.tagline, width - 152, 3);
  for (const line of taglineLines) {
    ctx.fillText(line, 76, cursorY);
    cursorY += 38;
  }

  // Stack pills near bottom
  let pillX = 76;
  const pillY = height - 196;
  ctx.font = '500 19px "Poppins", "Helvetica Neue", Arial, sans-serif';
  for (const tech of project.stack.slice(0, 4)) {
    const label = tech.toUpperCase();
    const tw = ctx.measureText(label).width + 32;
    if (pillX + tw > width - 76) break;
    ctx.strokeStyle = "rgba(23, 90, 103, 0.34)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pillX, pillY, tw, 44);
    ctx.fillStyle = INK;
    ctx.fillText(label, pillX + 16, pillY + 29);
    pillX += tw + 12;
  }

  // Bottom callout line
  ctx.strokeStyle = "rgba(23, 90, 103, 0.25)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(76, height - 116);
  ctx.lineTo(width - 76, height - 116);
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = '600 21px "Poppins", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText("ENTER EXHIBITION CASE STUDY →", 76, height - 74);
}

export function createProjectTexture(
  project: Project,
  index: number,
  maxAnisotropy = 4,
  screenshotImg?: HTMLImageElement | null,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1125;

  renderProjectPlate(canvas, project, index, screenshotImg);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}
