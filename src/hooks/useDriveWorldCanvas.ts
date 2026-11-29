import type { RefObject } from "react";
import { useEffect, useRef } from "react";
import {
  ASCII_WAVE_COLORS,
  blendCarPose,
  buildOrbitalWaypoints,
  drawCar,
  evaluateAsciiWaveCell,
  evaluateCatmullRom,
  getCarRearTirePositions,
  HEATMAP_COLORS,
  lerpAngle,
  type RectBox,
  type SkidPoint,
  smoothstep,
  type SmokeParticle,
  updateAndRenderSmoke,
  type Waypoint,
} from "../lib/carRenderer";
import { selectActiveStopId } from "../lib/highwayData";

const cellDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

interface GridCell {
  row: number;
  col: number;
  x: number;
  worldY: number;
  w: number;
  h: number;
  level: number;
  activated: boolean;
  activateProgress: number;
  contributions: number;
  timestamp: number;
}

interface UseDriveWorldCanvasOptions {
  worldRef: RefObject<HTMLElement | null>;
  heroRef: RefObject<HTMLElement | null>;
  cardRef: RefObject<HTMLDivElement | null>;
  timelineRef: RefObject<HTMLElement | null>;
  endRef?: RefObject<HTMLElement | null>;
  cardRefs: RefObject<Map<string, HTMLElement>>;
  stops: ReadonlyArray<{ id: string; side: "left" | "right" }>;
  onActiveStopChange: (id: string | null) => void;
}

/**
 * Coordinates the single continuous supercar and world-locked GitHub contribution grid
 * across the Hero orbital circuit, vertical timeline, Tech Stack lane, and Contact terminus.
 */
export function useDriveWorldCanvas({
  worldRef,
  heroRef,
  cardRef,
  timelineRef,
  endRef,
  cardRefs,
  stops,
  onActiveStopChange,
}: UseDriveWorldCanvasOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const worldEl = worldRef.current;
    if (!canvas || !worldEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let animId = 0;
    let rows = 0;
    let cols = 0;
    const cellSize = 15;
    const cellGap = 4;
    const cellRadius = 3;
    const step = cellSize + cellGap;

    let gridLeft = 0;
    const gridTop = 0;

    let cells: GridCell[] = [];
    const flashingSet = new Set<GridCell>();
    let smokeParticles: SmokeParticle[] = [];
    let skidMarks: SkidPoint[] = [];
    let waypoints: Waypoint[] = [];
    let currentSegment = 0;
    let segmentU = 0;
    let boostFrames = 0;

    let driveX = 0;
    let prevCarWorldX = 0;
    let prevCarWorldY = 0;
    let hasPrevWorldPos = false;
    let currentCarAngle = 0;
    let lastActiveId: string | null = null;

    let hoveredCell: GridCell | null = null;
    let prevWidth = 0;
    let waveTime = 0;

    function createColumnCells(colStart: number, colEnd: number, rowStart: number, rowEnd: number): GridCell[] {
      const yearStart2026 = Date.UTC(2026, 0, 1);

      const clusterCenters: { col: number; row: number; strength: number }[] = [];
      const rowSpan = Math.max(1, rowEnd - rowStart);
      const clusterCount = Math.max(10, Math.floor((cols * rowSpan) / 160));
      for (let i = 0; i < clusterCount; i++) {
        clusterCenters.push({
          col: colStart + Math.floor(Math.random() * Math.max(1, colEnd - colStart)),
          row: rowStart + Math.floor(Math.random() * rowSpan),
          strength: 1.2 + Math.random() * 1.5,
        });
      }

      const created: GridCell[] = [];
      for (let r = rowStart; r < rowEnd; r++) {
        for (let c = colStart; c < colEnd; c++) {
          const dayOffset = (r * cols + c) % 365;
          const timestamp = yearStart2026 + dayOffset * 24 * 60 * 60 * 1000;

          let weight = 0;
          for (const center of clusterCenters) {
            const dc = Math.abs(c - center.col);
            const dr = Math.abs(r - center.row);
            const dist = Math.sqrt(dc * dc + dr * dr);
            if (dist < 6) {
              weight += (6 - dist) * 0.28 * center.strength;
            }
          }

          const score = Math.random() + weight;
          let level: number;
          if (score > 2.2) level = 5;
          else if (score > 1.6) level = 4;
          else if (score > 1.1) level = 3;
          else if (score > 0.6) level = 2;
          else level = 1;

          const contributions =
            level === 1
              ? Math.floor(Math.random() * 2) + 1
              : level === 2
                ? Math.floor(Math.random() * 3) + 3
                : level === 3
                  ? Math.floor(Math.random() * 4) + 6
                  : level === 4
                    ? Math.floor(Math.random() * 5) + 10
                    : Math.floor(Math.random() * 7) + 15;

          created.push({
            row: r,
            col: c,
            x: gridLeft + c * step,
            worldY: gridTop + r * step,
            w: cellSize,
            h: cellSize,
            level,
            activated: false,
            activateProgress: 0,
            contributions,
            timestamp,
          });
        }
      }
      return created;
    }

    function measureHeroObstacle(): RectBox | null {
      const heroEl = heroRef.current;
      const cardEl = cardRef.current;
      if (!heroEl || !cardEl) return null;
      const heroRect = heroEl.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();
      if (cardRect.width === 0 || cardRect.height === 0) return null;
      return {
        left: cardRect.left - heroRect.left,
        top: cardRect.top - heroRect.top,
        right: cardRect.right - heroRect.left,
        bottom: cardRect.bottom - heroRect.top,
      };
    }

    function syncDimensions(forceGridReset: boolean) {
      if (!canvas || !ctx || !worldEl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = worldEl.clientWidth || window.innerWidth;
      H = window.innerHeight;

      const targetW = Math.floor(W * dpr);
      const targetH = Math.floor(H * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${W}px`;
        canvas.style.height = `${H}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const heroH = heroRef.current?.clientHeight || H;
      waypoints = buildOrbitalWaypoints(W, heroH, measureHeroObstacle(), W < 768);

      const worldH = Math.max(H, worldEl.scrollHeight);
      const nextCols = Math.ceil(W / step) + 1;
      const nextRows = Math.ceil(worldH / step) + 1;

      if (forceGridReset || prevWidth !== W || cells.length === 0) {
        prevWidth = W;
        cols = nextCols;
        rows = nextRows;
        const totalGridW = cols * step - cellGap;
        gridLeft = Math.floor((W - totalGridW) / 2);
        cells = createColumnCells(0, cols, 0, rows);
        flashingSet.clear();
        smokeParticles = [];
        skidMarks = [];
        hasPrevWorldPos = false;
        driveX = W < 768 ? 42 : W / 2;
      } else if (nextRows > rows) {
        const extra = createColumnCells(0, cols, rows, nextRows);
        cells.push(...extra);
        rows = nextRows;
      }
    }

    function activateCell(cell: GridCell | undefined) {
      if (!cell || cell.activated) return;
      cell.activated = true;
      cell.activateProgress = 1.0;
      flashingSet.add(cell);
    }

    function igniteAtWorldPoint(
      wx: number,
      wy: number,
      radius: number,
      laneLockCenterX: number,
      laneMaxHalfW: number,
      clampMinWorldY: number
    ) {
      const rSq = radius * radius;
      const cMin = Math.max(0, Math.floor((wx - radius - gridLeft) / step));
      const cMax = Math.min(cols - 1, Math.floor((wx + radius - gridLeft) / step));
      const rMin = Math.max(0, Math.floor((wy - radius - gridTop) / step));
      const rMax = Math.min(rows - 1, Math.floor((wy + radius - gridTop) / step));

      for (let r = rMin; r <= rMax; r++) {
        const rowOffset = r * cols;
        for (let c = cMin; c <= cMax; c++) {
          const cell = cells[rowOffset + c];
          if (!cell || cell.activated) continue;
          const cellCx = cell.x + cell.w / 2;
          if (cell.worldY >= clampMinWorldY && Math.abs(cellCx - laneLockCenterX) > laneMaxHalfW) {
            continue;
          }
          const dx = cellCx - wx;
          const dy = cell.worldY + cell.h / 2 - wy;
          if (dx * dx + dy * dy <= rSq) {
            activateCell(cell);
          }
        }
      }
    }

    function spawnWorldSmoke(
      wx: number,
      wy: number,
      angle: number,
      isDrifting: boolean,
      slipStrength: number,
      speedMag: number,
      isMobile: boolean
    ) {
      const { left, right } = getCarRearTirePositions(
        wx,
        wy,
        angle,
        isMobile ? 54 : 80,
        isMobile ? 25 : 38
      );

      if ((isDrifting || speedMag > 2.6) && Math.random() > 0.15) {
        skidMarks.push({
          x1: left.x,
          y1: left.y,
          x2: right.x,
          y2: right.y,
          alpha: isDrifting ? 0.55 * slipStrength : Math.min(0.45, speedMag * 0.05),
        });
        if (skidMarks.length > 360) skidMarks.shift();
      }

      const count = isDrifting
        ? Math.floor(3 + slipStrength * 4)
        : speedMag > 3
          ? 3
          : speedMag > 0.6
            ? 2
            : 1;

      for (let i = 0; i < count; i++) {
        const tire = Math.random() > 0.5 ? left : right;
        const puffSpeed = 0.7 + Math.random() * 2.2;
        const driftPush = isDrifting ? 1.6 * slipStrength : 0.4;

        smokeParticles.push({
          x: tire.x + (Math.random() - 0.5) * 8,
          y: tire.y + (Math.random() - 0.5) * 8,
          vx: -Math.cos(angle) * puffSpeed * 0.85 + (Math.random() - 0.5) * 1.1,
          vy: -Math.sin(angle) * puffSpeed * 0.85 - Math.random() * driftPush,
          radius: (isMobile ? 5 : 8) + Math.random() * 6,
          maxRadius: isDrifting ? (isMobile ? 34 : 52) + Math.random() * 24 : (isMobile ? 20 : 30) + Math.random() * 12,
          alpha: isDrifting ? 0.48 + Math.random() * 0.2 : 0.26,
          life: 0,
          maxLife: 40 + Math.random() * 32,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.05,
        });
      }
    }

    function loop() {
      animId = requestAnimationFrame(loop);
      if (!ctx || !canvas || !worldEl || waypoints.length === 0) return;

      ctx.clearRect(0, 0, W, H);
      const isMobile = W < 768;

      const worldRect = worldEl.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const heroRect = heroRef.current?.getBoundingClientRect() ?? worldRect;
      const timelineRect = timelineRef.current?.getBoundingClientRect() ?? worldRect;
      const viewWorldTop = canvasRect.top - worldRect.top;

      // 1. Advance Hero Orbital Pose
      const pose = evaluateCatmullRom(waypoints, currentSegment, segmentU);
      const cornerLoad = Math.min(1.0, pose.curvature * 4000);
      let stepSpeed = (0.022 + (1 - cornerLoad) * 0.036) / Math.max(0.35, pose.speedVal / 380);
      if (boostFrames > 0) {
        stepSpeed *= 1.7;
        boostFrames--;
      }

      segmentU += stepSpeed;
      if (segmentU >= 1.0) {
        segmentU -= 1.0;
        currentSegment = (currentSegment + 1) % waypoints.length;
      }

      const orbitWorldX = pose.x;
      const orbitWorldY = (heroRect.top - worldRect.top) + pose.y;
      const orbitCanvasX = orbitWorldX;
      const orbitCanvasY = orbitWorldY - viewWorldTop;

      // 2. Compute Continuous Transition Blend (Hero Orbit -> Vertical Highway)
      const heroScroll = Math.max(0, -heroRect.top);
      const blend = smoothstep(0, Math.max(120, heroRect.height * 0.72), heroScroll);

      // 3. Compute Vertical Drive Pose in Canvas Coordinates
      const roadX = isMobile ? 42 : W / 2;
      const startDriveY = (timelineRect.top - canvasRect.top) + 125;
      const endRect = endRef?.current?.getBoundingClientRect();
      const rawEndDriveY = endRect
        ? (endRect.top - canvasRect.top) + 145
        : (timelineRect.bottom - canvasRect.top) - 135;
      const endDriveY = Math.max(startDriveY + 40, rawEndDriveY);
      const cruiseY = H * 0.44;
      const driveCanvasY = Math.max(startDriveY, Math.min(endDriveY, cruiseY));

      // Active Milestone Detection based on blended Y once entering timeline
      const approxCarY = orbitCanvasY + (driveCanvasY - orbitCanvasY) * blend;
      let nextActiveId: string | null = null;
      if (blend > 0.65) {
        const centers: { id: string; y: number }[] = [];
        for (const stop of stops) {
          const el = cardRefs.current.get(stop.id);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          centers.push({ id: stop.id, y: r.top + r.height / 2 - canvasRect.top });
        }
        nextActiveId = selectActiveStopId(centers, approxCarY, 240);
      }
      if (nextActiveId !== lastActiveId) {
        lastActiveId = nextActiveId;
        onActiveStopChange(nextActiveId);
      }

      const activeStop = nextActiveId ? stops.find((s) => s.id === nextActiveId) : undefined;
      const lateralSway = !isMobile && activeStop ? (activeStop.side === "left" ? -16 : 16) : 0;
      const targetDriveX = roadX + lateralSway;
      driveX += (targetDriveX - driveX) * 0.1;

      const preliminaryWorldY = driveCanvasY + viewWorldTop;
      const scrollVelY = hasPrevWorldPos ? preliminaryWorldY - prevCarWorldY : 0;
      const baseDriveHeading = blend > 0.85 && scrollVelY < -3.5 ? -Math.PI / 2 : Math.PI / 2;
      const yawOffset = (targetDriveX - driveX) * (baseDriveHeading > 0 ? -0.024 : 0.024);
      const driveAngle = baseDriveHeading + yawOffset;

      // 4. Blend Single Car Seamlessly Between Orbit & Vertical Drive
      const blended = blendCarPose(
        { x: orbitCanvasX, y: orbitCanvasY, angle: pose.angle },
        { x: driveX, y: driveCanvasY, angle: driveAngle },
        blend
      );

      currentCarAngle = blend === 0
        ? pose.angle
        : lerpAngle(currentCarAngle, blended.angle, 0.28);

      const carWorldX = blended.x;
      const carWorldY = blended.y + viewWorldTop;
      const carTravelSpeed = hasPrevWorldPos
        ? Math.hypot(carWorldX - prevCarWorldX, carWorldY - prevCarWorldY)
        : 0;

      // 5. Ignite GitHub Heatmap Cells Along Trajectory (clamped to thicker corridor below Hero)
      const timelineStartWorldY = timelineRect.top - worldRect.top;
      const trackHalfW = isMobile ? 34 : 86;
      const isInTimelineZone = carWorldY >= timelineStartWorldY;
      const activationRadius = isMobile ? (isInTimelineZone ? 40 : 85) : isInTimelineZone ? 90 : 115;
      const clampMinWorldY = timelineStartWorldY - step * 2;

      if (hasPrevWorldPos && carTravelSpeed > 40) {
        const stepsCount = Math.min(20, Math.ceil(carTravelSpeed / 40));
        for (let s = 1; s <= stepsCount; s++) {
          const frac = s / stepsCount;
          igniteAtWorldPoint(
            prevCarWorldX + (carWorldX - prevCarWorldX) * frac,
            prevCarWorldY + (carWorldY - prevCarWorldY) * frac,
            activationRadius,
            roadX,
            trackHalfW,
            clampMinWorldY
          );
        }
      } else {
        igniteAtWorldPoint(carWorldX, carWorldY, activationRadius, roadX, trackHalfW, clampMinWorldY);
      }

      prevCarWorldX = carWorldX;
      prevCarWorldY = carWorldY;
      hasPrevWorldPos = true;

      // Spawn world-space tire smoke & skid marks
      const isOrbitDrifting = blend < 0.7 && pose.isDrifting;
      spawnWorldSmoke(
        carWorldX,
        carWorldY,
        currentCarAngle,
        isOrbitDrifting,
        pose.slipStrength,
        carTravelSpeed,
        isMobile
      );

      // Smoke particle grid ignition in O(1)
      for (let j = 0; j < smokeParticles.length; j += 3) {
        const p = smokeParticles[j];
        if (p.alpha > 0.2) {
          const pCol = Math.floor((p.x - gridLeft) / step);
          const pRow = Math.floor((p.y - gridTop) / step);
          if (pCol >= 0 && pCol < cols && pRow >= 0 && pRow < rows) {
            const smokeCell = cells[pRow * cols + pCol];
            if (
              smokeCell &&
              (smokeCell.worldY < clampMinWorldY ||
                Math.abs(smokeCell.x + smokeCell.w * 0.5 - roadX) <= trackHalfW)
            ) {
              activateCell(smokeCell);
            }
          }
        }
      }

      // Update ignition flashes
      for (const cell of flashingSet) {
        cell.activateProgress = Math.max(0, cell.activateProgress - 0.035);
        if (cell.activateProgress === 0) {
          flashingSet.delete(cell);
        }
      }

      // 6. Batched Visible GitHub Grid & Timeline-Only ASCII Wave Rendering
      const rStart = Math.max(0, Math.floor((viewWorldTop - gridTop) / step) - 1);
      const rEnd = Math.min(rows - 1, Math.ceil((viewWorldTop + H - gridTop) / step) + 1);

      const emptyGridCells: GridCell[] = [];
      const asciiCells: GridCell[] = [];
      const levelBuckets: GridCell[][] = [[], [], [], [], [], []];
      const visibleFlashes: GridCell[] = [];

      for (let r = rStart; r <= rEnd; r++) {
        const rowOffset = r * cols;
        for (let c = 0; c < cols; c++) {
          const cell = cells[rowOffset + c];
          if (!cell) continue;
          const inTimeline = cell.worldY >= timelineStartWorldY;
          const inCenterTrack = Math.abs(cell.x + cell.w * 0.5 - roadX) <= trackHalfW;

          if (!cell.activated) {
            if (!inTimeline || inCenterTrack) {
              emptyGridCells.push(cell);
            } else {
              asciiCells.push(cell);
            }
          } else {
            levelBuckets[cell.level].push(cell);
            if (cell.activateProgress > 0) {
              visibleFlashes.push(cell);
            }
          }
        }
      }

      waveTime += 0.015;

      // Colorful ASCII wave bands exclusively behind the timeline cards (outside Hero & center track)
      if (asciiCells.length > 0) {
        const asciiBuckets: { x: number; y: number; glyph: string; alpha: number }[][] = [[], [], [], []];
        for (const c of asciiCells) {
          const sample = evaluateAsciiWaveCell(c.x, c.worldY, waveTime);
          if (sample) {
            asciiBuckets[sample.colorIdx].push({
              x: c.x + c.w * 0.5,
              y: c.worldY - viewWorldTop + c.h * 0.55,
              glyph: sample.glyph,
              alpha: sample.alpha,
            });
          }
        }

        ctx.save();
        ctx.font = "700 11px 'Geist Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (let b = 0; b < ASCII_WAVE_COLORS.length; b++) {
          const items = asciiBuckets[b];
          if (items.length === 0) continue;
          ctx.fillStyle = ASCII_WAVE_COLORS[b];
          for (const item of items) {
            ctx.globalAlpha = item.alpha;
            ctx.fillText(item.glyph, item.x, item.y);
          }
        }
        ctx.restore();
      }

      if (emptyGridCells.length > 0) {
        ctx.fillStyle = HEATMAP_COLORS[0];
        ctx.strokeStyle = "rgba(17, 17, 17, 0.045)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const c of emptyGridCells) {
          ctx.roundRect(c.x, c.worldY - viewWorldTop, c.w, c.h, cellRadius);
        }
        ctx.fill();
        ctx.stroke();
      }

      for (let lvl = 1; lvl <= 5; lvl++) {
        const bucket = levelBuckets[lvl];
        if (bucket.length === 0) continue;
        ctx.fillStyle = HEATMAP_COLORS[lvl];
        ctx.strokeStyle = "rgba(17, 17, 17, 0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const c of bucket) {
          ctx.roundRect(c.x, c.worldY - viewWorldTop, c.w, c.h, cellRadius);
        }
        ctx.fill();
        ctx.stroke();
      }

      if (visibleFlashes.length > 0) {
        ctx.save();
        for (const c of visibleFlashes) {
          ctx.shadowColor = HEATMAP_COLORS[c.level];
          ctx.shadowBlur = 12 * c.activateProgress;
          ctx.fillStyle = `rgba(255, 255, 255, ${0.55 * c.activateProgress})`;
          ctx.beginPath();
          ctx.roundRect(c.x, c.worldY - viewWorldTop, c.w, c.h, cellRadius);
          ctx.fill();
        }
        ctx.restore();
      }

      if (hoveredCell && hoveredCell.activated) {
        const hY = hoveredCell.worldY - viewWorldTop;
        if (hY >= -step && hY <= H + step) {
          ctx.save();
          ctx.shadowColor = "#2563eb";
          ctx.shadowBlur = 12;
          ctx.fillStyle = HEATMAP_COLORS[hoveredCell.level];
          ctx.strokeStyle = "#111111";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(hoveredCell.x, hY, hoveredCell.w, hoveredCell.h, cellRadius);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // 7. Render World-Locked Skid Marks & Smoke Translated into Canvas Viewport
      if (skidMarks.length > 0) {
        ctx.save();
        ctx.translate(0, -viewWorldTop);
        for (let i = skidMarks.length - 1; i >= 0; i--) {
          const mark = skidMarks[i];
          if (blend > 0.7) mark.alpha *= 0.985;
          if (mark.alpha < 0.02) {
            skidMarks.splice(i, 1);
            continue;
          }
          ctx.fillStyle = `rgba(30, 41, 59, ${mark.alpha * 0.45})`;
          ctx.beginPath();
          ctx.arc(mark.x1, mark.y1, 2.1, 0, Math.PI * 2);
          ctx.arc(mark.x2, mark.y2, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(0, -viewWorldTop);
      updateAndRenderSmoke(ctx, smokeParticles, "cool");
      ctx.restore();

      // 8. Draw Continuous Supercar
      drawCar(ctx, blended.x, blended.y, currentCarAngle, {
        headlightBeamAlpha: 0.35 + blend * 0.45,
        brakeGlow: blend > 0.9 && carTravelSpeed < 0.3 ? 0.5 : 0,
        scale: isMobile ? 0.68 : 1,
      });

      // 9. Contribution Hover Tooltip
      if (hoveredCell && hoveredCell.activated) {
        const hY = hoveredCell.worldY - viewWorldTop;
        if (hY >= 0 && hY <= H) {
          ctx.save();
          const tipText = `${hoveredCell.contributions} contributions on ${cellDateFormatter.format(hoveredCell.timestamp)}`;
          ctx.font = "12px 'Geist Mono', monospace";
          const tipW = ctx.measureText(tipText).width + 24;
          const tipH = 28;
          const tipX = Math.max(12, Math.min(W - tipW - 12, hoveredCell.x + hoveredCell.w / 2 - tipW / 2));
          const tipY = Math.max(10, hY - tipH - 8);

          ctx.fillStyle = "rgba(17, 17, 17, 0.94)";
          ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
          ctx.lineWidth = 1;
          ctx.shadowColor = "rgba(17, 17, 17, 0.18)";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.roundRect(tipX, tipY, tipW, tipH, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#FAF9F6";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tipText, tipX + tipW / 2, tipY + tipH / 2);
          ctx.restore();
        }
      }
    }

    function isInteractiveTarget(target: EventTarget | null): boolean {
      return (
        target instanceof Element &&
        Boolean(target.closest(".hero-editorial, .drive-entry, button, a, iframe"))
      );
    }

    function onMouseMove(e: MouseEvent) {
      if (!canvas || !worldEl) return;
      if (isInteractiveTarget(e.target)) {
        hoveredCell = null;
        return;
      }
      const canvasRect = canvas.getBoundingClientRect();
      const worldRect = worldEl.getBoundingClientRect();
      const cx = e.clientX - canvasRect.left;
      const cy = e.clientY - canvasRect.top;
      const wy = cy + (canvasRect.top - worldRect.top);

      const c = Math.floor((cx - gridLeft) / step);
      const r = Math.floor((wy - gridTop) / step);
      if (c >= 0 && c < cols && r >= 0 && r < rows) {
        const candidate = cells[r * cols + c];
        if (
          candidate &&
          cx >= candidate.x &&
          cx <= candidate.x + candidate.w &&
          wy >= candidate.worldY &&
          wy <= candidate.worldY + candidate.h
        ) {
          hoveredCell = candidate;
          return;
        }
      }
      hoveredCell = null;
    }

    function onMouseLeave() {
      hoveredCell = null;
    }

    function onClick(e: MouseEvent) {
      if (isInteractiveTarget(e.target)) return;
      boostFrames = 75;
    }

    function onResize() {
      syncDimensions(false);
    }

    const resizeObserver = new ResizeObserver(() => {
      syncDimensions(false);
    });
    resizeObserver.observe(worldEl);

    worldEl.addEventListener("mousemove", onMouseMove);
    worldEl.addEventListener("mouseleave", onMouseLeave);
    worldEl.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);

    syncDimensions(true);
    loop();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      worldEl.removeEventListener("mousemove", onMouseMove);
      worldEl.removeEventListener("mouseleave", onMouseLeave);
      worldEl.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
    };
  }, [worldRef, heroRef, cardRef, timelineRef, endRef, cardRefs, stops, onActiveStopChange]);

  return canvasRef;
}
