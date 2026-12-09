"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

type Mode = "soar" | "followPath" | "approachPerch" | "perched" | "takeoff";

type Point = { x: number; y: number };

type PerchTarget = {
  el: HTMLElement;
  offsetRatio: number;
};

type DistantBird = {
  x: number;
  yRatio: number;
  speed: number;
  scale: number;
  phase: number;
  alpha: number;
};

const INK_COLOR = "#175a67";
const INK_DARK = "#0f424c";
const PLUMAGE_LIGHT = "#f6f2ed";
const PLUMAGE_MID = "#e4ddd6";

function subscribeMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMotionSnapshot() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

function findVisibleButtonPerches(): HTMLElement[] {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>("main a, main button, footer a"),
  );
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  return candidates.filter((el) => {
    const rect = el.getBoundingClientRect();
    if (
      rect.width < 72 ||
      rect.height < 26 ||
      rect.height > 72 ||
      rect.top < 96 ||
      rect.bottom > vh - 36 ||
      rect.left < 24 ||
      rect.right > vw - 24
    ) {
      return false;
    }
    const style = window.getComputedStyle(el);
    const hasBg =
      style.backgroundColor !== "rgba(0, 0, 0, 0)" &&
      style.backgroundColor !== "transparent";
    const hasBorder = parseFloat(style.borderTopWidth) > 0;
    return hasBg || hasBorder;
  });
}

function drawWing(
  ctx: CanvasRenderingContext2D,
  wingPhase: number,
  glideAmount: number,
  flareAmount: number,
  isFar: boolean,
) {
  // Multi-jointed avian wing kinematics (shoulder -> elbow -> wrist -> primary tips)
  const flapCycle = Math.sin(wingPhase);
  const upstrokeLag = Math.cos(wingPhase);

  // During glide, hold a shallow serene dihedral; during flap, sweep smoothly
  const amplitude = lerp(1.0, 0.16, glideAmount);
  const shoulderLift =
    (-0.22 + flapCycle * 0.78 * amplitude - flareAmount * 0.52) *
    (isFar ? 0.92 : 1);
  const elbowBend =
    (0.28 - upstrokeLag * 0.36 * amplitude + flareAmount * 0.15) *
    (isFar ? 0.94 : 1);
  const wristLag = -upstrokeLag * 0.42 * amplitude;

  const shoulderX = isFar ? 2 : 0;
  const shoulderY = isFar ? -3 : -1;

  const elbowX = shoulderX - 13 * Math.cos(shoulderLift * 0.6);
  const elbowY = shoulderY - 14 * Math.sin(shoulderLift + 0.35);

  const wristX = elbowX - 15 * Math.cos(shoulderLift * 0.4 + elbowBend * 0.4);
  const wristY = elbowY - 13 * Math.sin(shoulderLift + elbowBend);

  const tipX = wristX - 20 * Math.cos(wristLag * 0.4);
  const tipY = wristY - 9 * Math.sin(shoulderLift + elbowBend + wristLag);

  ctx.save();
  if (isFar) {
    ctx.globalAlpha = 0.72;
  }

  // Soft plumage fill across the wing membrane
  const grad = ctx.createLinearGradient(shoulderX, shoulderY, tipX, tipY);
  grad.addColorStop(0, isFar ? PLUMAGE_MID : PLUMAGE_LIGHT);
  grad.addColorStop(0.75, isFar ? "#d5cdc5" : "#ebe5de");
  grad.addColorStop(1, isFar ? "#9ab3b8" : "#c5d5d8");

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = isFar ? 0.95 : 1.15;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // Main sculpted wing silhouette with scalloped trailing primaries
  ctx.beginPath();
  ctx.moveTo(shoulderX + 6, shoulderY + 1);
  ctx.quadraticCurveTo(elbowX + 4, elbowY - 3, wristX + 2, wristY - 2);
  ctx.quadraticCurveTo((wristX + tipX) * 0.5, (wristY + tipY) * 0.5 - 2, tipX, tipY);

  // Scalloped primary feather tips
  const featherCount = 8;
  for (let i = 0; i < featherCount; i++) {
    const t = (i + 1) / featherCount;
    const fx = lerp(tipX, shoulderX - 14, t);
    const fy = lerp(tipY + 2, shoulderY + 11, t) + Math.sin(t * Math.PI) * 5;
    const prevT = i / featherCount;
    const px = lerp(tipX, shoulderX - 14, prevT);
    const py = lerp(tipY + 2, shoulderY + 11, prevT) + Math.sin(prevT * Math.PI) * 5;
    ctx.quadraticCurveTo((px + fx) * 0.5 - 2, (py + fy) * 0.5 + 2.5, fx, fy);
  }

  ctx.quadraticCurveTo(shoulderX - 6, shoulderY + 6, shoulderX + 6, shoulderY + 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark crane primary tips (authentic Japanese crane plumage contrast)
  ctx.fillStyle = isFar ? "rgba(23, 90, 103, 0.45)" : "rgba(23, 90, 103, 0.72)";
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(lerp(tipX, wristX, 0.55), lerp(tipY, wristY, 0.55));
  ctx.lineTo(lerp(tipX, shoulderX - 14, 0.34), lerp(tipY + 2, shoulderY + 11, 0.34) + 3.5);
  ctx.closePath();
  ctx.fill();

  // Delicate engraved feather shafts / secondary coverts
  ctx.strokeStyle = isFar ? "rgba(23, 90, 103, 0.42)" : "rgba(23, 90, 103, 0.58)";
  ctx.lineWidth = 0.65;
  for (let i = 1; i <= 6; i++) {
    const t = i / 7;
    const startX = lerp(wristX, shoulderX - 2, t);
    const startY = lerp(wristY, shoulderY + 2, t);
    const endX = lerp(tipX, shoulderX - 14, t * 0.92);
    const endY =
      lerp(tipY + 2, shoulderY + 11, t * 0.92) + Math.sin(t * 0.92 * Math.PI) * 4.5;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(
      (startX + endX) * 0.5,
      (startY + endY) * 0.5 + 1.5,
      endX,
      endY,
    );
    ctx.stroke();
  }

  ctx.restore();
}

function drawFlyingCrane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  pitch: number,
  wingPhase: number,
  glideAmount: number,
  flareAmount: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate(pitch);

  // Far wing behind body
  drawWing(ctx, wingPhase + 0.14, glideAmount, flareAmount, true);

  // Trailing slender legs (extend downward during landing flare)
  const legDrop = flareAmount * 14;
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-10, 3);
  ctx.lineTo(-27 + legDrop * 0.5, 8 + legDrop);
  ctx.moveTo(-9, 4.5);
  ctx.lineTo(-24 + legDrop * 0.55, 11 + legDrop);
  ctx.stroke();

  // Dark secondary tail-plume bustle (signature crane silhouette)
  ctx.fillStyle = "rgba(23, 90, 103, 0.78)";
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.quadraticCurveTo(-18, -1, -22, 3);
  ctx.quadraticCurveTo(-17, 6, -9, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleek feathered body + graceful S-curved neck + head + beak
  const bodyGrad = ctx.createLinearGradient(-12, -5, 18, 6);
  bodyGrad.addColorStop(0, PLUMAGE_MID);
  bodyGrad.addColorStop(0.5, PLUMAGE_LIGHT);
  bodyGrad.addColorStop(1, "#ffffff");

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 1.2;
  ctx.lineJoin = "round";

  const neckLift = flareAmount * 4;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(-2, -5, 10, -2.5);
  // Graceful forward crane neck
  ctx.bezierCurveTo(18, -1.5, 24, -5 - neckLift, 29, -5.5 - neckLift);
  // Head & pointed beak
  ctx.quadraticCurveTo(32, -6 - neckLift, 34, -4.5 - neckLift);
  ctx.lineTo(42, -3.5 - neckLift);
  ctx.lineTo(33.5, -2 - neckLift);
  // Throat curve back under chest
  ctx.bezierCurveTo(26, -1 - neckLift, 20, 3, 11, 4.5);
  ctx.quadraticCurveTo(-1, 6.5, -11, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle dark crane throat/neck stripe & eye
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(22, -2.2 - neckLift * 0.7);
  ctx.quadraticCurveTo(27, -3.8 - neckLift, 31, -4 - neckLift);
  ctx.stroke();

  ctx.fillStyle = INK_DARK;
  ctx.beginPath();
  ctx.arc(32.2, -4.4 - neckLift, 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Near wing in foreground
  drawWing(ctx, wingPhase, glideAmount, flareAmount, false);

  ctx.restore();
}

function drawPerchedCrane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  time: number,
) {
  // Subtle poised breathing and gentle head look while perched on top of a button
  const breathe = Math.sin(time * 2.1) * 0.7;
  const headLook = Math.sin(time * 0.9) > 0.65 ? Math.sin(time * 2.5) * 0.14 : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  // Slender standing legs resting cleanly on the button top edge (y = 0)
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";
  ctx.beginPath();
  // Back leg
  ctx.moveTo(-2, -16 + breathe);
  ctx.lineTo(-4, -8);
  ctx.lineTo(-3, 0);
  ctx.moveTo(-6, 0);
  ctx.lineTo(-1, 0);
  // Front leg
  ctx.moveTo(2, -16 + breathe);
  ctx.lineTo(1, -8);
  ctx.lineTo(3, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(6, 0);
  ctx.stroke();

  ctx.translate(0, breathe);

  // Folded dark tail-plume bustle
  ctx.fillStyle = "rgba(23, 90, 103, 0.78)";
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-7, -21);
  ctx.quadraticCurveTo(-15, -17, -16, -10);
  ctx.quadraticCurveTo(-11, -11, -6, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Standing torso
  const bodyGrad = ctx.createLinearGradient(-10, -28, 10, -14);
  bodyGrad.addColorStop(0, PLUMAGE_MID);
  bodyGrad.addColorStop(1, PLUMAGE_LIGHT);

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-8, -20);
  ctx.bezierCurveTo(-5, -28, 6, -29, 10, -24);
  ctx.bezierCurveTo(12, -18, 6, -14, -3, -15);
  ctx.quadraticCurveTo(-8, -16, -8, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Folded layered wing resting neatly along the back
  ctx.fillStyle = PLUMAGE_LIGHT;
  ctx.beginPath();
  ctx.moveTo(-6, -22);
  ctx.quadraticCurveTo(3, -27, 8, -22);
  ctx.quadraticCurveTo(2, -16, -9, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(23, 90, 103, 0.5)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-4, -21);
  ctx.lineTo(3, -20);
  ctx.moveTo(-5, -18.5);
  ctx.lineTo(1, -18);
  ctx.stroke();

  // Graceful upright S-curved neck & head
  ctx.save();
  ctx.translate(7, -24);
  ctx.rotate(headLook);

  ctx.fillStyle = PLUMAGE_LIGHT;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-2, 1);
  ctx.bezierCurveTo(-1, -7, 4, -12, 3, -17);
  ctx.quadraticCurveTo(3, -20, 6, -20);
  ctx.lineTo(13, -18.5);
  ctx.lineTo(6.5, -17.2);
  ctx.bezierCurveTo(7.5, -11, 2.5, -6, 2.5, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark crane neck accent & eye
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(4.2, -16.5);
  ctx.quadraticCurveTo(5.2, -12, 3.8, -8);
  ctx.stroke();

  ctx.fillStyle = INK_DARK;
  ctx.beginPath();
  ctx.arc(5.5, -18.6, 0.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawDistantSilhouette(
  ctx: CanvasRenderingContext2D,
  bird: DistantBird,
  y: number,
  time: number,
) {
  const flap = Math.sin(time * 2.6 + bird.phase) * 3.2;
  ctx.save();
  ctx.translate(bird.x, y);
  ctx.scale(bird.scale, bird.scale);
  ctx.globalAlpha = bird.alpha;
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-9, 1);
  ctx.quadraticCurveTo(-4.5, -4 + flap, 0, 0);
  ctx.quadraticCurveTo(4.5, -4 + flap, 9, 1);
  ctx.stroke();
  ctx.restore();
}

export default function AmbientCranes() {
  const enabled = useSyncExternalStore(
    subscribeMotion,
    getMotionSnapshot,
    getMotionServerSnapshot,
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    // Crane flight state
    let mode: Mode = "soar";
    let modeTimer = 0;
    let perchDuration = 5.5;
    let currentPerch: PerchTarget | null = null;
    let lastPerchEl: HTMLElement | null = null;

    // Position & smooth velocity (kept deliberately slow and serene)
    const pos: Point = { x: vw * 0.72, y: vh * 0.24 };
    const vel: Point = { x: 24, y: 4 };
    let facing = 1;
    let wingPhase = 0;
    let glideAmount = 0.7;
    let flareAmount = 0;

    // Cursor breadcrumb path: records the path moved, never snapping directly to the pointer
    const pathQueue: Point[] = [];
    let lastSampledCursor: Point | null = null;
    let lastPointer: Point | null = null;
    let lastCursorMoveAt = 0;

    // Autonomous soaring waypoint
    let soarTarget: Point = { x: vw * 0.35, y: vh * 0.28 };
    const pickNextSoarTarget = () => {
      soarTarget = {
        x: vw * (0.14 + Math.random() * 0.72),
        y: vh * (0.14 + Math.random() * 0.56),
      };
    };

    // Distant companion silhouettes matching the footer video sky
    const distantBirds: DistantBird[] = [
      { x: vw * 0.14, yRatio: 0.17, speed: 12, scale: 0.85, phase: 0.5, alpha: 0.22 },
      { x: vw * 0.52, yRatio: 0.31, speed: 9, scale: 0.68, phase: 2.2, alpha: 0.16 },
      { x: vw * 0.82, yRatio: 0.66, speed: 10.5, scale: 0.76, phase: 4.1, alpha: 0.18 },
    ];

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const now = performance.now();
      const pt = { x: e.clientX, y: e.clientY };
      lastPointer = pt;
      lastCursorMoveAt = now;

      if (!lastSampledCursor) {
        lastSampledCursor = pt;
        pathQueue.push({ x: pt.x, y: clamp(pt.y - 24, 52, vh - 40) });
      } else {
        const dist = Math.hypot(
          pt.x - lastSampledCursor.x,
          pt.y - lastSampledCursor.y,
        );
        // Sample breadcrumbs along the cursor's path every ~54px
        if (dist >= 54) {
          lastSampledCursor = pt;
          if (pathQueue.length >= 28) {
            pathQueue.shift();
          }
          pathQueue.push({ x: pt.x, y: clamp(pt.y - 24, 52, vh - 40) });
        }
      }

      if (mode === "perched") {
        // Gentle liftoff if the user starts tracing a path or hovers close to the perched crane
        const distToCrane = Math.hypot(pt.x - pos.x, pt.y - (pos.y - 14));
        if (pathQueue.length >= 2 || distToCrane < 68) {
          mode = "takeoff";
          modeTimer = 0;
          currentPerch = null;
        }
      } else if (mode === "approachPerch" && pathQueue.length >= 2) {
        mode = "followPath";
        modeTimer = 0;
        currentPerch = null;
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const t = now * 0.001;
      modeTimer += dt;

      // Update distant sky silhouettes
      for (const bird of distantBirds) {
        bird.x += bird.speed * dt;
        if (bird.x > vw + 40) bird.x = -40;
      }

      // Transition into followPath calmly whenever there are breadcrumbs waiting
      if (
        mode === "soar" &&
        pathQueue.length > 0 &&
        now - lastCursorMoveAt < 8000
      ) {
        mode = "followPath";
        modeTimer = 0;
      }

      // State machine
      if (mode === "perched" && currentPerch) {
        const rect = currentPerch.el.getBoundingClientRect();
        const isVisible =
          rect.width > 0 &&
          rect.top > 78 &&
          rect.bottom < vh - 20 &&
          rect.left >= 0 &&
          rect.right <= vw;

        if (!isVisible || modeTimer >= perchDuration) {
          mode = "takeoff";
          modeTimer = 0;
          currentPerch = null;
        } else {
          // Stay gently anchored to the button's top edge
          const targetX = rect.left + rect.width * currentPerch.offsetRatio;
          const targetY = rect.top + 1;
          pos.x = lerp(pos.x, targetX, 0.18);
          pos.y = lerp(pos.y, targetY, 0.18);
          vel.x = 0;
          vel.y = 0;
          flareAmount = lerp(flareAmount, 0, 0.15);
        }
      } else if (mode === "takeoff") {
        // Gentle upward wing-spread push-off from the button
        const desiredVx = facing * 34;
        const desiredVy = -34;
        vel.x = lerp(vel.x, desiredVx, dt * 3.5);
        vel.y = lerp(vel.y, desiredVy, dt * 3.5);
        pos.x += vel.x * dt;
        pos.y += vel.y * dt;
        glideAmount = lerp(glideAmount, 0, dt * 6);
        flareAmount = lerp(flareAmount, 0.35, dt * 4);
        wingPhase += dt * 5.6;

        if (modeTimer >= 0.95) {
          flareAmount = 0;
          mode = pathQueue.length > 0 ? "followPath" : "soar";
          modeTimer = 0;
          pickNextSoarTarget();
        }
      } else {
        // Flight steering target
        let targetPt: Point = soarTarget;
        let cruiseSpeed = 46; // Deliberately slow, serene speed (px/sec)

        if (mode === "followPath") {
          cruiseSpeed = 58; // Still unhurried and graceful when tracing cursor path
          if (pathQueue.length > 0) {
            targetPt = pathQueue[0];
            if (Math.hypot(targetPt.x - pos.x, targetPt.y - pos.y) < 28) {
              pathQueue.shift();
            }
          }
          if (pathQueue.length === 0) {
            mode = "soar";
            modeTimer = 0;
            pickNextSoarTarget();
          }
        } else if (mode === "approachPerch" && currentPerch) {
          const rect = currentPerch.el.getBoundingClientRect();
          if (
            rect.width === 0 ||
            rect.top <= 78 ||
            rect.bottom >= vh - 20
          ) {
            mode = "soar";
            modeTimer = 0;
            currentPerch = null;
          } else {
            const px = rect.left + rect.width * currentPerch.offsetRatio;
            const py = rect.top + 1;
            targetPt = { x: px, y: py };
            const dist = Math.hypot(px - pos.x, py - pos.y);
            cruiseSpeed = clamp(dist * 0.85, 22, 52);

            // Flare wings and extend legs smoothly just before touching down
            const targetFlare = dist < 64 ? clamp(1 - dist / 64, 0, 1) : 0;
            flareAmount = lerp(flareAmount, targetFlare, dt * 4.5);

            if (dist < 10) {
              mode = "perched";
              modeTimer = 0;
              perchDuration = 4.5 + Math.random() * 2.5;
              pos.x = px;
              pos.y = py;
              vel.x = 0;
              vel.y = 0;
            }
          }
        } else {
          // mode === "soar"
          flareAmount = lerp(flareAmount, 0, dt * 3);
          const dist = Math.hypot(soarTarget.x - pos.x, soarTarget.y - pos.y);
          if (dist < 42) {
            pickNextSoarTarget();
          }

          // After soaring calmly for 5–8s, look for a visible button to perch on
          if (modeTimer > 5.5) {
            const buttons = findVisibleButtonPerches().filter(
              (b) => b !== lastPerchEl || findVisibleButtonPerches().length === 1,
            );
            // Avoid perching right under the user's static cursor
            const safeButtons = buttons.filter((b) => {
              if (!lastPointer) return true;
              const r = b.getBoundingClientRect();
              return !(
                lastPointer.x >= r.left - 24 &&
                lastPointer.x <= r.right + 24 &&
                lastPointer.y >= r.top - 36 &&
                lastPointer.y <= r.bottom + 12
              );
            });
            const pool = safeButtons.length > 0 ? safeButtons : buttons;
            if (pool.length > 0) {
              const chosen = pool[Math.floor(Math.random() * pool.length)];
              lastPerchEl = chosen;
              currentPerch = {
                el: chosen,
                offsetRatio: 0.72 + Math.random() * 0.16,
              };
              mode = "approachPerch";
              modeTimer = 0;
            } else {
              modeTimer = 1.5;
            }
          }
        }

        if (mode !== "perched") {
          const dx = targetPt.x - pos.x;
          const dy = targetPt.y - pos.y;
          const dist = Math.hypot(dx, dy) || 1;

          // Smooth velocity steering with gentle turning inertia
          const desiredVx = (dx / dist) * cruiseSpeed;
          const desiredVy = (dy / dist) * cruiseSpeed;
          const steerRate = mode === "approachPerch" ? 2.4 : 1.35;

          vel.x = lerp(vel.x, desiredVx, dt * steerRate);
          vel.y = lerp(vel.y, desiredVy, dt * steerRate);

          // Subtle sinusoidal thermal lift while soaring
          const thermalY = mode === "approachPerch" ? 0 : Math.sin(t * 1.15) * 4;
          pos.x = clamp(pos.x + vel.x * dt, 36, vw - 36);
          pos.y = clamp(pos.y + (vel.y + thermalY) * dt, 48, vh - 40);

          if (Math.abs(vel.x) > 4) {
            facing = vel.x >= 0 ? 1 : -1;
          }

          // Natural flap-and-glide cadence (~1.4s wingbeat, interspersed with serene glides)
          const climbing = vel.y < -8;
          const wantGlide =
            mode === "approachPerch"
              ? 0.25
              : climbing
                ? 0.08
                : Math.sin(t * 0.55) > 0.15
                  ? 0.88
                  : 0.12;
          glideAmount = lerp(glideAmount, wantGlide, dt * 1.6);

          const flapSpeed = lerp(4.4, 2.2, glideAmount);
          wingPhase += dt * flapSpeed;
        }
      }

      // Render frame
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, vw, vh);

      // Distant background ink birds (desktop/tablet)
      if (vw >= 640) {
        for (const bird of distantBirds) {
          const by = bird.yRatio * vh + Math.sin(t * 0.65 + bird.phase) * 12;
          drawDistantSilhouette(ctx, bird, by, t);
        }
      }

      if (mode === "perched") {
        drawPerchedCrane(ctx, pos.x, pos.y, facing, t);
      } else {
        const speed = Math.hypot(vel.x, vel.y) || 1;
        const pitch =
          clamp((vel.y / speed) * 0.28, -0.26, 0.26) - flareAmount * 0.34;
        drawFlyingCrane(
          ctx,
          pos.x,
          pos.y,
          facing,
          pitch,
          wingPhase,
          glideAmount,
          flareAmount,
        );
      }

      ctx.restore();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 select-none"
    />
  );
}
