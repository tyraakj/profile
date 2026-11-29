export const HEATMAP_COLORS = [
  "#EEECE5", // 0: Inactive warm cream tile
  "#BAE6FD", // 1: Soft Sky Mist
  "#60A5FA", // 2: Crisp Cobalt Sky
  "#818CF8", // 3: Electric Indigo
  "#FBBF24", // 4: Warm Radiant Amber
  "#EA580C", // 5: Vivid Flame Orange
] as const;

export interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
}

export interface SkidPoint {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
}

export interface Waypoint {
  x: number;
  y: number;
}

export interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SplinePose {
  x: number;
  y: number;
  angle: number;
  speedVal: number;
  curvature: number;
  isDrifting: boolean;
  slipStrength: number;
}

export interface DrawCarOptions {
  headlightBeamAlpha?: number;
  brakeGlow?: number;
  scale?: number;
}

/**
 * Interpolates between two angles (in radians) along the shortest angular path.
 */
export function lerpAngle(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export const ASCII_WAVE_COLORS = [
  "#2563EB", // Cobalt Blue
  "#0EA5E9", // Sky Blue
  "#F59E0B", // Radiant Amber
  "#EA580C", // Flame Orange
] as const;

const ASCII_GLYPHS = [".", ":", "+", "*", "%", "#", "@", "x", "0"] as const;

export interface AsciiWaveSample {
  glyph: string;
  colorIdx: number;
  alpha: number;
}

/**
 * Evaluates sweeping diagonal ASCII wave bands at world coordinate (x, y) and time t.
 * Returns null outside active wave ribbons to preserve clean editorial whitespace.
 */
export function evaluateAsciiWaveCell(
  x: number,
  y: number,
  time: number
): AsciiWaveSample | null {
  const w1 = Math.sin(x * 0.0042 + y * 0.0029 + time);
  const w2 = Math.cos(x * 0.0026 - y * 0.0038 - time * 0.72);
  const band = Math.abs(w1 + w2 * 0.75);
  const threshold = 0.74;
  if (band >= threshold) return null;

  const density = 1 - band / threshold;
  const glyphIdx = Math.min(ASCII_GLYPHS.length - 1, Math.floor(density * ASCII_GLYPHS.length));
  const colorSignal = Math.sin(x * 0.0024 - y * 0.0018 + time * 0.35);
  let colorIdx = 0;
  if (colorSignal > 0.35) colorIdx = 3;
  else if (colorSignal > -0.05) colorIdx = 2;
  else if (colorSignal > -0.45) colorIdx = 1;

  return {
    glyph: ASCII_GLYPHS[glyphIdx],
    colorIdx,
    alpha: 0.28 + density * 0.44,
  };
}

/**
 * Hermite smoothstep interpolation clamped to [0, 1].
 */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export interface CarPose {
  x: number;
  y: number;
  angle: number;
}

/**
 * Smoothly blends position and shortest-arc heading between two car poses.
 */
export function blendCarPose(orbit: CarPose, drive: CarPose, blend: number): CarPose {
  const t = Math.max(0, Math.min(1, blend));
  return {
    x: orbit.x + (drive.x - orbit.x) * t,
    y: orbit.y + (drive.y - orbit.y) * t,
    angle: lerpAngle(orbit.angle, drive.angle, t),
  };
}

/**
 * Generates 12 closed-loop orbital waypoints around an obstacle box within safe viewport margins.
 */
export function buildOrbitalWaypoints(
  width: number,
  height: number,
  obstacle: RectBox | null,
  isMobile: boolean
): Waypoint[] {
  const safeEdge = isMobile ? 16 : 28;
  const padX = isMobile ? 36 : 76;
  const padY = isMobile ? 48 : 68;

  const box: RectBox = obstacle ?? {
    left: width * 0.28,
    top: height * 0.28,
    right: width * 0.72,
    bottom: height * 0.72,
  };

  const left = Math.max(safeEdge, box.left - padX);
  const right = Math.min(width - safeEdge, box.right + padX);
  const top = Math.max(safeEdge, box.top - padY);
  const bottom = Math.min(height - safeEdge, box.bottom + padY);
  const midX = (left + right) / 2;
  const midY = (top + bottom) / 2;
  const spanX = right - left;
  const spanY = bottom - top;

  return [
    { x: left + spanX * 0.22, y: top },
    { x: midX, y: Math.max(safeEdge, top - (isMobile ? 10 : 18)) },
    { x: right - spanX * 0.22, y: top },
    { x: Math.min(width - safeEdge, right + (isMobile ? 6 : 22)), y: top + spanY * 0.24 },
    { x: Math.min(width - safeEdge, right + (isMobile ? 8 : 28)), y: midY },
    { x: Math.min(width - safeEdge, right + (isMobile ? 6 : 20)), y: bottom - spanY * 0.22 },
    { x: right - spanX * 0.22, y: bottom },
    { x: midX, y: Math.min(height - safeEdge, bottom + (isMobile ? 12 : 20)) },
    { x: left + spanX * 0.22, y: bottom },
    { x: Math.max(safeEdge, left - (isMobile ? 6 : 22)), y: bottom - spanY * 0.22 },
    { x: Math.max(safeEdge, left - (isMobile ? 8 : 28)), y: midY },
    { x: Math.max(safeEdge, left - (isMobile ? 6 : 20)), y: top + spanY * 0.24 },
  ];
}

/**
 * Evaluates a closed Catmull-Rom spline segment and computes vehicle pose, curvature, and drift slip.
 */
export function evaluateCatmullRom(
  waypoints: Waypoint[],
  segIdx: number,
  u: number,
  slipMultiplier = 26
): SplinePose {
  const n = waypoints.length;
  if (n === 0) {
    throw new Error("evaluateCatmullRom requires at least one waypoint");
  }

  const wrap = (idx: number) => ((idx % n) + n) % n;
  const p0 = waypoints[wrap(segIdx - 1)];
  const p1 = waypoints[wrap(segIdx)];
  const p2 = waypoints[wrap(segIdx + 1)];
  const p3 = waypoints[wrap(segIdx + 2)];

  const u2 = u * u;
  const u3 = u2 * u;

  const x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * u +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3);

  const y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * u +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3);

  const dx =
    0.5 *
    (-p0.x +
      p2.x +
      2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u +
      3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u2);

  const dy =
    0.5 *
    (-p0.y +
      p2.y +
      2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u +
      3 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u2);

  const ddx =
    0.5 *
    (2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) +
      6 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u);

  const ddy =
    0.5 *
    (2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) +
      6 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u);

  const heading = Math.atan2(dy, dx);
  const speedSq = dx * dx + dy * dy;
  const speedVal = Math.sqrt(speedSq);
  // Floor denominator to keep curvature bounded near stationary or cusp control points
  const curvature = (dx * ddy - dy * ddx) / Math.max(10, speedSq * speedVal);

  const maxSlip = 0.52;
  const slipAngle = Math.max(-maxSlip, Math.min(maxSlip, curvature * speedVal * slipMultiplier));

  return {
    x,
    y,
    angle: heading + slipAngle,
    speedVal,
    curvature: Math.abs(curvature),
    isDrifting: Math.abs(slipAngle) > 0.12,
    slipStrength: Math.abs(slipAngle) / maxSlip,
  };
}

/**
 * Computes world-space coordinates for the left and right rear tires given car center and heading.
 */
export function getCarRearTirePositions(
  x: number,
  y: number,
  angle: number,
  length = 80,
  width = 38
): { left: Waypoint; right: Waypoint } {
  const rearX = x - Math.cos(angle) * (length * 0.42);
  const rearY = y - Math.sin(angle) * (length * 0.42);
  const normalX = -Math.sin(angle);
  const normalY = Math.cos(angle);

  return {
    left: {
      x: rearX + normalX * (width * 0.38),
      y: rearY + normalY * (width * 0.38),
    },
    right: {
      x: rearX - normalX * (width * 0.38),
      y: rearY - normalY * (width * 0.38),
    },
  };
}

/**
 * Advances active smoke particles in-place, prunes expired ones, and renders radial gradients.
 */
export function updateAndRenderSmoke(
  ctx: CanvasRenderingContext2D,
  particles: SmokeParticle[],
  tint: "cool" | "dense" = "cool"
): void {
  ctx.save();
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life++;
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.rotation += p.vRot;

    const progress = p.life / p.maxLife;
    if (progress >= 1.0) {
      particles.splice(i, 1);
      continue;
    }

    const currentRadius = p.radius + (p.maxRadius - p.radius) * Math.sin(progress * Math.PI * 0.5);
    const currentAlpha = p.alpha * (1 - progress);

    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, currentRadius);
    if (tint === "dense") {
      grad.addColorStop(0, `rgba(100, 116, 139, ${Math.min(1, currentAlpha * 0.85)})`);
      grad.addColorStop(0.45, `rgba(148, 163, 184, ${Math.min(1, currentAlpha * 0.55)})`);
      grad.addColorStop(1, "rgba(203, 213, 225, 0)");
    } else {
      grad.addColorStop(0, `rgba(100, 116, 139, ${Math.min(1, currentAlpha * 0.52)})`);
      grad.addColorStop(0.38, `rgba(148, 163, 184, ${Math.min(1, currentAlpha * 0.28)})`);
      grad.addColorStop(1, "rgba(226, 232, 240, 0)");
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Renders the top-down telemetry supercar sprite with optional headlight beam, brake glow, and scale.
 */
export function drawCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  options: DrawCarOptions = {}
): void {
  const { headlightBeamAlpha = 0, brakeGlow = 0, scale = 1 } = options;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (scale !== 1) ctx.scale(scale, scale);

  const length = 82;
  const width = 38;
  const halfL = length / 2;
  const halfW = width / 2;

  if (headlightBeamAlpha > 0) {
    // Twin overlapping motorsport headlight cones illuminating roadside cards and signs
    const offsets = [-halfW * 0.48, halfW * 0.48];
    for (const offsetY of offsets) {
      const beamGrad = ctx.createLinearGradient(halfL * 0.78, offsetY, halfL + 235, offsetY);
      beamGrad.addColorStop(0, `rgba(250, 204, 21, ${0.42 * headlightBeamAlpha})`);
      beamGrad.addColorStop(0.32, `rgba(56, 189, 248, ${0.22 * headlightBeamAlpha})`);
      beamGrad.addColorStop(0.72, `rgba(56, 189, 248, ${0.08 * headlightBeamAlpha})`);
      beamGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(halfL * 0.82, offsetY - 4);
      ctx.lineTo(halfL + 235, offsetY - halfW * 2.5);
      ctx.lineTo(halfL + 235, offsetY + halfW * 2.5);
      ctx.lineTo(halfL * 0.82, offsetY + 4);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "rgba(10, 8, 20, 0.7)";
  ctx.beginPath();
  ctx.roundRect(-halfL - 3, -halfW - 2, length + 6, width + 4, 10);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#09090b";
  ctx.beginPath();
  ctx.roundRect(halfL * 0.35, -halfW - 3, 16, 6, 2.5);
  ctx.roundRect(halfL * 0.35, halfW - 3, 16, 6, 2.5);
  ctx.roundRect(-halfL * 0.65, -halfW - 3.5, 18, 7, 2.5);
  ctx.roundRect(-halfL * 0.65, halfW - 3.5, 18, 7, 2.5);
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(-halfL, 0, halfL, 0);
  bodyGrad.addColorStop(0, "#1d4ed8");
  bodyGrad.addColorStop(0.2, "#2563eb");
  bodyGrad.addColorStop(0.5, "#3b82f6");
  bodyGrad.addColorStop(0.8, "#60a5fa");
  bodyGrad.addColorStop(1, "#38bdf8");

  ctx.beginPath();
  ctx.moveTo(halfL, -halfW * 0.38);
  ctx.bezierCurveTo(halfL + 3, -halfW * 0.18, halfL + 3, halfW * 0.18, halfL, halfW * 0.38);
  ctx.bezierCurveTo(halfL * 0.7, halfW * 0.95, halfL * 0.4, halfW * 0.98, halfL * 0.2, halfW * 0.85);
  ctx.bezierCurveTo(0, halfW * 0.72, -halfL * 0.2, halfW * 0.72, -halfL * 0.4, halfW * 0.96);
  ctx.bezierCurveTo(-halfL * 0.7, halfW * 0.98, -halfL * 0.95, halfW * 0.85, -halfL, halfW * 0.55);
  ctx.lineTo(-halfL, -halfW * 0.55);
  ctx.bezierCurveTo(-halfL * 0.95, -halfW * 0.85, -halfL * 0.7, -halfW * 0.98, -halfL * 0.4, -halfW * 0.96);
  ctx.bezierCurveTo(-halfL * 0.2, -halfW * 0.72, 0, -halfW * 0.72, halfL * 0.2, -halfW * 0.85);
  ctx.bezierCurveTo(halfL * 0.4, -halfW * 0.98, halfL * 0.7, -halfW * 0.95, halfL, -halfW * 0.38);
  ctx.closePath();

  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(halfL - 2, -halfW * 0.5, 5, width * 0.5, 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(halfL * 0.3, -halfW * 0.45);
  ctx.bezierCurveTo(halfL * 0.4, 0, halfL * 0.4, 0, halfL * 0.3, halfW * 0.45);
  ctx.bezierCurveTo(halfL * 0.1, halfW * 0.52, -halfL * 0.3, halfW * 0.5, -halfL * 0.4, halfW * 0.4);
  ctx.bezierCurveTo(-halfL * 0.45, 0, -halfL * 0.45, 0, -halfL * 0.4, -halfW * 0.4);
  ctx.bezierCurveTo(-halfL * 0.3, -halfW * 0.5, halfL * 0.1, -halfW * 0.52, halfL * 0.3, -halfW * 0.45);
  ctx.closePath();
  const glassGrad = ctx.createLinearGradient(0, -halfW * 0.5, 0, halfW * 0.5);
  glassGrad.addColorStop(0, "#080c14");
  glassGrad.addColorStop(0.5, "#172554");
  glassGrad.addColorStop(1, "#080c14");
  ctx.fillStyle = glassGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(147, 197, 253, 0.5)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-halfL * 0.05, -2.5, halfL * 0.24, 5);

  ctx.strokeStyle = "rgba(15, 23, 42, 0.95)";
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 4; i++) {
    const lx = -halfL * 0.45 - i * 4.2;
    ctx.beginPath();
    ctx.moveTo(lx, -halfW * 0.32 + i * 0.6);
    ctx.lineTo(lx, halfW * 0.32 - i * 0.6);
    ctx.stroke();
  }

  ctx.fillStyle = "#020617";
  ctx.beginPath();
  ctx.roundRect(-halfL - 5, -halfW * 0.85, 6, width * 0.85, 2.5);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-halfL - 6, -halfW * 0.88, 8, 3.5);
  ctx.fillRect(-halfL - 6, halfW * 0.88 - 3.5, 8, 3.5);

  ctx.save();
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#e0f2fe";
  ctx.beginPath();
  ctx.moveTo(halfL * 0.72, -halfW * 0.72);
  ctx.lineTo(halfL * 0.88, -halfW * 0.52);
  ctx.lineTo(halfL * 0.78, -halfW * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(halfL * 0.72, halfW * 0.72);
  ctx.lineTo(halfL * 0.88, halfW * 0.52);
  ctx.lineTo(halfL * 0.78, halfW * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = "#ef4444";
  ctx.shadowBlur = 10 + brakeGlow * 14;
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(-halfL - 1, -halfW * 0.58, 2.5, halfW * 0.35);
  ctx.fillRect(-halfL - 1, halfW * 0.23, 2.5, halfW * 0.35);
  ctx.restore();

  ctx.restore();
}
