/*
 * ASCENT TO ZENITH — the IRIS 2027 arcade game.
 *
 * A vertical climber built on a plain <canvas>, with no game library. The theme
 * is ZENITH ("the point of maximum potential"): the player climbs the glowing
 * mountain from the theme artwork, collects orbs for the three IRIS dimensions
 * (Management, Culture, Sports) and tries to reach 2027 m, the Zenith.
 *
 * Everything is drawn in "world units": the playfield is always 400 units wide
 * and the canvas is scaled to fit its container, so the game plays the same on
 * a phone and on a laptop.
 */

export type Dimension = "management" | "culture" | "sports";
export type Phase = "ready" | "playing" | "paused" | "over";

export interface RunStats {
  score: number;
  altitude: number; // best altitude of the run, in metres
  orbs: Record<Dimension, number>;
  sparks: number; // how many times all three dimensions were collected
  zone: string;
  reachedZenith: boolean;
}

export interface GameCallbacks {
  onPhaseChange?: (phase: Phase) => void;
  onGameOver?: (stats: RunStats) => void;
}

/* ------------------------------------------------------------------ */
/*  Tunables                                                           */
/* ------------------------------------------------------------------ */

const W = 400; // playfield width in world units
const UNITS_PER_M = 4; // 4 world units = 1 metre of altitude
export const ZENITH_M = 2027; // the summit, named after the fest year

const GRAVITY = 1900;
const JUMP_V = 860; // ~194 units / ~48 m per jump
const PRISM_V = 1560; // the IRIS prism launches you ~640 units
const MOVE_ACC = 2700;
const MAX_VX = 340;
const MAX_FALL = 1500;

const PLAYER_W = 26;
const PLAYER_H = 36;

export const DIMENSIONS: Record<Dimension, { label: string; color: string }> = {
  management: { label: "Management", color: "#f2dd7c" },
  culture: { label: "Culture", color: "#ff4fb8" },
  sports: { label: "Sports", color: "#84B5FF" },
};
const DIM_KEYS: Dimension[] = ["management", "culture", "sports"];

export interface Zone {
  name: string;
  at: number; // metres
  top: string;
  bottom: string;
  accent: string;
}

export const ZONES: Zone[] = [
  { name: "Base Camp", at: 0, top: "#1b0b29", bottom: "#4a1a63", accent: "#c98cff" },
  { name: "Management Ridge", at: 250, top: "#140a2c", bottom: "#3a2160", accent: "#f2dd7c" },
  { name: "Cultural Cliffs", at: 600, top: "#1a0623", bottom: "#5a1456", accent: "#ff4fb8" },
  { name: "Sports Summit", at: 1000, top: "#0a0d2b", bottom: "#233470", accent: "#84B5FF" },
  { name: "The Cosmos", at: 1500, top: "#05030d", bottom: "#24103a", accent: "#c9a8ff" },
  { name: "Zenith", at: ZENITH_M, top: "#030108", bottom: "#3a1050", accent: "#ffffff" },
];

const SPECTRUM = ["#ff4f6d", "#ff9f43", "#f2dd7c", "#5be38a", "#84B5FF", "#8a4fb5", "#ff4fb8"];

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const mod = (a: number, n: number) => ((a % n) + n) % n;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function mixHex(a: string, b: string, t: number) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const c = ca.map((v, i) => Math.round(lerp(v, cb[i], t)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
function rgba(hex: string, a: number) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function zoneFor(metres: number): Zone {
  let z = ZONES[0];
  for (const zone of ZONES) if (metres >= zone.at) z = zone;
  return z;
}

/* ------------------------------------------------------------------ */
/*  World objects                                                      */
/* ------------------------------------------------------------------ */

type PlatKind = "ground" | "rock" | "moving" | "crumble" | "prism";

interface Platform {
  x: number;
  y: number; // top surface, world y (down is positive, so climbing = more negative)
  w: number;
  kind: PlatKind;
  vx: number;
  broken: boolean;
  fall: number; // how far a broken platform has dropped
  seed: number;
}

interface Orb {
  x: number;
  y: number;
  dim: Dimension;
  taken: boolean;
  phase: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  warn: number; // seconds of warning before it drops
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  gravity: number;
}

interface Floater {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface Star {
  x: number;
  y: number;
  s: number;
  f: number; // parallax factor
  tw: number;
}

interface Peak {
  x: number;
  h: number;
}

/* ------------------------------------------------------------------ */
/*  The game                                                           */
/* ------------------------------------------------------------------ */

export class ZenithGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: GameCallbacks;

  private phase: Phase = "ready";
  private raf = 0;
  private last = 0;
  private time = 0;

  // view
  private scale = 1;
  private dpr = 1;
  private viewH = 600;
  private camY = 0;
  private shake = 0;
  private reducedMotion = false;

  // player
  private px = W / 2;
  private py = 0;
  private vx = 0;
  private vy = 0;
  private facing = 1;
  private squash = 0;
  private boostT = 0;
  private shield = false;
  private shieldPulse = 0;
  private invuln = 0;
  private scarf: { x: number; y: number }[] = [];

  // run state
  private maxAlt = 0;
  private orbPoints = 0;
  private bonus = 0;
  private orbs: Record<Dimension, number> = { management: 0, culture: 0, sports: 0 };
  private sinceSpark = new Set<Dimension>();
  private sparks = 0;
  private zoneName = ZONES[0].name;
  private reachedZenith = false;
  private overSent = false;

  // world
  private platforms: Platform[] = [];
  private orbList: Orb[] = [];
  private meteors: Meteor[] = [];
  private particles: Particle[] = [];
  private floaters: Floater[] = [];
  private nextY = 0;
  private meteorTimer = 6;
  private stars: Star[] = [];
  private farPeaks: Peak[] = [];
  private nearPeaks: Peak[] = [];

  // banner
  private bannerTitle = "";
  private bannerSub = "";
  private bannerColor = "#ffffff";
  private bannerT = 0;

  // input
  private keys = { left: false, right: false };
  private pointerDir = 0;
  private pointerId: number | null = null;

  private resizeObs: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: GameCallbacks = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not supported");
    this.ctx = ctx;
    this.cb = callbacks;
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    this.makeScenery();
    this.resize();
    this.resetWorld();

    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    document.addEventListener("visibilitychange", this.onVisibility);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointercancel", this.onPointerUp);
    canvas.addEventListener("pointerleave", this.onPointerUp);

    if (typeof ResizeObserver !== "undefined") {
      this.resizeObs = new ResizeObserver(() => this.resize());
      this.resizeObs.observe(canvas);
    }

    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  /* ---------------- public API ---------------- */

  start() {
    this.resetWorld();
    this.setPhase("playing");
    this.showBanner("THE ASCENT BEGINS", ZONES[0].name, ZONES[0].accent);
  }

  pause() {
    if (this.phase === "playing") this.setPhase("paused");
  }

  resume() {
    if (this.phase === "paused") {
      this.last = performance.now();
      this.setPhase("playing");
    }
  }

  getPhase() {
    return this.phase;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointercancel", this.onPointerUp);
    this.canvas.removeEventListener("pointerleave", this.onPointerUp);
    this.resizeObs?.disconnect();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width);
    const cssH = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.scale = cssW / W;
    const newViewH = cssH / this.scale;
    // keep the player at the same place on screen when the view height changes
    this.camY += (this.viewH - newViewH) * 0.5;
    this.viewH = newViewH;
  }

  /* ---------------- setup ---------------- */

  private setPhase(p: Phase) {
    this.phase = p;
    this.cb.onPhaseChange?.(p);
  }

  private makeScenery() {
    this.stars = [];
    for (let i = 0; i < 170; i++) {
      const layer = Math.random();
      this.stars.push({
        x: Math.random() * W,
        y: Math.random(),
        s: layer > 0.85 ? rand(1.2, 2) : rand(0.4, 1.1),
        f: layer > 0.85 ? 0.22 : layer > 0.5 ? 0.11 : 0.05,
        tw: Math.random() * Math.PI * 2,
      });
    }
    const peaks = (n: number, minH: number, maxH: number) => {
      const arr: Peak[] = [];
      for (let i = 0; i <= n; i++) arr.push({ x: (i / n) * W, h: rand(minH, maxH) * (i % 2 ? 1 : 0.55) });
      return arr;
    };
    this.farPeaks = peaks(10, 120, 230);
    // the great central mountain from the ZENITH artwork
    this.farPeaks[5].h = 330;
    this.farPeaks[4].h = 150;
    this.farPeaks[6].h = 160;
    this.nearPeaks = peaks(7, 60, 140);
  }

  private resetWorld() {
    this.px = W / 2;
    this.py = 0;
    this.vx = 0;
    this.vy = -JUMP_V * 0.6;
    this.facing = 1;
    this.squash = 0;
    this.boostT = 0;
    this.shield = false;
    this.invuln = 0;
    this.scarf = [];

    this.maxAlt = 0;
    this.orbPoints = 0;
    this.bonus = 0;
    this.orbs = { management: 0, culture: 0, sports: 0 };
    this.sinceSpark = new Set();
    this.sparks = 0;
    this.zoneName = ZONES[0].name;
    this.reachedZenith = false;
    this.overSent = false;

    this.platforms = [];
    this.orbList = [];
    this.meteors = [];
    this.particles = [];
    this.floaters = [];
    this.meteorTimer = 6;
    this.bannerT = 0;

    this.camY = -this.viewH * 0.86;
    // base camp ledge: the full-width ground the climber starts on
    this.platforms.push({ x: -60, y: 0, w: W + 120, kind: "ground", vx: 0, broken: false, fall: 0, seed: 0 });
    this.nextY = -90;
    this.generate();
  }

  private difficulty() {
    return clamp(-this.nextY / (ZENITH_M * UNITS_PER_M), 0, 1.25);
  }

  private generate() {
    const limit = this.camY - this.viewH * 0.6;
    while (this.nextY > limit) {
      const d = this.difficulty();
      const metres = -this.nextY / UNITS_PER_M;
      const w = lerp(86, 56, Math.min(d, 1)) + rand(-6, 6);
      const x = rand(4, W - w - 4);

      let kind: PlatKind = "rock";
      const r = Math.random();
      const pMoving = 0.04 + 0.32 * Math.min(d, 1);
      const pCrumble = metres > 150 ? 0.08 + 0.18 * Math.min(d, 1) : 0;
      const pPrism = 0.055;
      if (r < pPrism) kind = "prism";
      else if (r < pPrism + pMoving) kind = "moving";
      else if (r < pPrism + pMoving + pCrumble) kind = "crumble";

      const plat: Platform = {
        x,
        y: this.nextY,
        w,
        kind,
        vx: kind === "moving" ? (Math.random() < 0.5 ? -1 : 1) * (55 + 120 * Math.min(d, 1.2)) : 0,
        broken: false,
        fall: 0,
        seed: Math.random() * 1000,
      };
      this.platforms.push(plat);

      // dimension orbs: mostly perched above a platform, sometimes floating in the gap
      if (kind !== "crumble" && Math.random() < 0.24) {
        this.orbList.push({ x: x + w / 2, y: this.nextY - 34, dim: this.pickDim(), taken: false, phase: Math.random() * 6 });
      } else if (Math.random() < 0.08) {
        this.orbList.push({ x: rand(30, W - 30), y: this.nextY - rand(60, 100), dim: this.pickDim(), taken: false, phase: Math.random() * 6 });
      }

      // gap to the next platform, always below the max jump height (~194)
      const gap = clamp(lerp(64, 148, Math.min(d, 1)) + rand(-18, 18), 48, 166);
      this.nextY -= gap;
    }
  }

  /** Favour dimensions the player still needs for the next Zenith Spark. */
  private pickDim(): Dimension {
    const missing = DIM_KEYS.filter((k) => !this.sinceSpark.has(k));
    if (missing.length && Math.random() < 0.55) return missing[Math.floor(Math.random() * missing.length)];
    return DIM_KEYS[Math.floor(Math.random() * 3)];
  }

  /* ---------------- input ---------------- */

  private onKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") this.keys.left = true;
    else if (k === "arrowright" || k === "d") this.keys.right = true;
    else return;
    if (this.phase === "playing") e.preventDefault();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") this.keys.left = false;
    if (k === "arrowright" || k === "d") this.keys.right = false;
  };

  private onBlur = () => {
    this.keys.left = this.keys.right = false;
    this.pointerDir = 0;
    this.pause();
  };

  private onVisibility = () => {
    if (document.hidden) this.onBlur();
  };

  private dirFromPointer(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    return e.clientX - rect.left < rect.width / 2 ? -1 : 1;
  }

  private onPointerDown = (e: PointerEvent) => {
    if (this.phase !== "playing") return;
    this.pointerId = e.pointerId;
    this.pointerDir = this.dirFromPointer(e);
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* not all browsers allow capture here */
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.pointerId === e.pointerId) this.pointerDir = this.dirFromPointer(e);
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.pointerId === e.pointerId) {
      this.pointerId = null;
      this.pointerDir = 0;
    }
  };

  private inputDir() {
    if (this.phase !== "playing") return 0;
    let d = this.pointerDir;
    if (this.keys.left) d -= 1;
    if (this.keys.right) d += 1;
    return clamp(d, -1, 1);
  }

  /* ---------------- loop ---------------- */

  private loop = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 1 / 30);
    this.last = now;
    if (this.phase !== "paused") {
      this.time += dt;
      this.update(dt);
    }
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.updateEffects(dt);
    if (this.phase === "over") return;

    const playing = this.phase === "playing";

    // horizontal movement
    const dir = this.inputDir();
    if (dir !== 0) {
      this.vx += dir * MOVE_ACC * dt;
      this.facing = dir;
    } else {
      this.vx *= Math.pow(0.002, dt);
    }
    if (!playing) {
      // attract mode: drift back to centre
      this.vx = (W / 2 - this.px) * 2;
    }
    this.vx = clamp(this.vx, -MAX_VX, MAX_VX);

    // vertical movement
    this.vy = Math.min(this.vy + GRAVITY * dt, MAX_FALL);
    const prevY = this.py;
    this.px += this.vx * dt;
    this.py += this.vy * dt;

    // wrap around the sides, like the trail circling the mountain
    if (this.px < -PLAYER_W / 2) this.px += W + PLAYER_W;
    if (this.px > W + PLAYER_W / 2) this.px -= W + PLAYER_W;

    // moving / crumbling platforms
    for (const p of this.platforms) {
      if (p.kind === "moving") {
        p.x += p.vx * dt;
        if (p.x < 0) {
          p.x = 0;
          p.vx = Math.abs(p.vx);
        } else if (p.x + p.w > W) {
          p.x = W - p.w;
          p.vx = -Math.abs(p.vx);
        }
      }
      if (p.broken) p.fall += 420 * dt;
    }

    // landing
    if (this.vy > 0) {
      for (const p of this.platforms) {
        if (p.broken) continue;
        if (!playing && p.kind !== "ground") continue; // attract mode: bounce on Base Camp only
        if (prevY <= p.y && this.py >= p.y && this.px + 11 > p.x && this.px - 11 < p.x + p.w) {
          this.land(p);
          break;
        }
      }
    }

    // camera only moves up
    const target = this.py - this.viewH * 0.45;
    if (target < this.camY) this.camY = target;

    this.boostT = Math.max(0, this.boostT - dt);
    this.squash = Math.max(0, this.squash - dt * 6);
    this.invuln = Math.max(0, this.invuln - dt);

    if (playing) this.updateRun(dt);

    this.generate();

    // tidy up everything that has fallen far below the view
    const floor = this.camY + this.viewH + 160;
    this.platforms = this.platforms.filter((p) => p.y + p.fall < floor);
    this.orbList = this.orbList.filter((o) => !o.taken && o.y < floor);
    this.meteors = this.meteors.filter((m) => m.y < floor + 200);
  }

  private land(p: Platform) {
    this.py = p.y;
    this.squash = 1;
    if (p.kind === "prism") {
      this.vy = -PRISM_V;
      this.boostT = 1.1;
      this.burst(this.px, p.y, 26, SPECTRUM, 260);
      if (this.phase === "playing") this.addFloater(this.px, p.y - 30, "IRIS PRISM!", "#ffffff");
    } else {
      this.vy = -JUMP_V;
      this.burst(this.px, p.y, 6, [p.kind === "moving" ? "#84B5FF" : "#c9a8ff"], 90);
    }
    if (p.kind === "crumble" && this.phase === "playing") {
      p.broken = true;
      this.burst(p.x + p.w / 2, p.y, 14, ["#9b7a8f", "#6d4a63"], 140);
    }
  }

  private updateRun(dt: number) {
    const metres = Math.max(0, -this.py / UNITS_PER_M);
    if (metres > this.maxAlt) this.maxAlt = metres;

    // zones
    const zone = zoneFor(this.maxAlt);
    if (zone.name !== this.zoneName) {
      this.zoneName = zone.name;
      if (zone.name === "Zenith") {
        this.reachedZenith = true;
        this.bonus += 1000;
        this.showBanner("ZENITH REACHED", "The point of maximum potential", "#f2dd7c");
        for (let i = 0; i < 4; i++) this.burst(rand(60, W - 60), this.camY + rand(80, 260), 40, SPECTRUM, 320);
        this.addFloater(this.px, this.py - 50, "+1000", "#f2dd7c");
      } else {
        this.showBanner("ENTERING", zone.name, zone.accent);
      }
    }

    // orbs
    for (const o of this.orbList) {
      if (o.taken) continue;
      const oy = o.y + Math.sin(this.time * 3 + o.phase) * 4;
      if (Math.hypot(o.x - this.px, oy - (this.py - PLAYER_H / 2)) < 26) {
        o.taken = true;
        this.collect(o, oy);
      }
    }

    // meteors start falling once you reach the Sports Summit
    if (this.maxAlt > 1000) {
      this.meteorTimer -= dt;
      if (this.meteorTimer <= 0) {
        const d = clamp((this.maxAlt - 1000) / 1200, 0, 1);
        this.meteorTimer = lerp(5.2, 2.1, d) + rand(-0.6, 0.6);
        this.meteors.push({
          x: rand(30, W - 30),
          y: this.camY - 30,
          vx: rand(-40, 40),
          vy: 0,
          r: rand(9, 13),
          warn: 1.1,
        });
      }
    }
    for (const m of this.meteors) {
      if (m.warn > 0) {
        m.warn -= dt;
        m.y = this.camY - 30; // stays just above the screen while the warning shows
        if (m.warn <= 0) m.vy = lerp(520, 680, Math.random());
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (Math.random() < 0.6) {
        this.particles.push({
          x: m.x + rand(-4, 4),
          y: m.y - m.r,
          vx: rand(-20, 20),
          vy: rand(-80, -20),
          life: 0.5,
          max: 0.5,
          size: rand(1.5, 3.5),
          color: Math.random() < 0.5 ? "#ff7a59" : "#ff4fb8",
          gravity: 0,
        });
      }
      if (this.invuln <= 0 && Math.hypot(m.x - this.px, m.y - (this.py - PLAYER_H / 2)) < m.r + 12) {
        m.y = 1e9; // remove
        this.hit();
        if (this.phase !== "playing") return;
      }
    }

    // falling off the bottom of the screen
    if (this.py - PLAYER_H > this.camY + this.viewH + 10) {
      if (this.shield) this.rescue();
      else this.gameOver();
    }
  }

  private collect(o: Orb, oy: number) {
    const info = DIMENSIONS[o.dim];
    this.orbs[o.dim] += 1;
    this.orbPoints += 50;
    this.burst(o.x, oy, 16, [info.color, "#ffffff"], 160);
    this.addFloater(o.x, oy - 16, `+50 ${info.label.toUpperCase()}`, info.color);
    this.sinceSpark.add(o.dim);
    if (this.sinceSpark.size === 3) {
      this.sinceSpark.clear();
      this.sparks += 1;
      this.bonus += 250;
      if (this.shield) {
        this.bonus += 250;
        this.addFloater(this.px, this.py - 70, "ZENITH SPARK +500", "#f2dd7c");
      } else {
        this.shield = true;
        this.addFloater(this.px, this.py - 70, "ZENITH SPARK! +250", "#f2dd7c");
      }
      this.burst(this.px, this.py - 18, 30, SPECTRUM, 220);
    }
  }

  private hit() {
    if (this.shield) {
      this.shield = false;
      this.invuln = 1.2;
      this.shake = 10;
      this.burst(this.px, this.py - 18, 30, ["#f2dd7c", "#ffffff"], 240);
      this.addFloater(this.px, this.py - 60, "SPARK SHIELDED YOU", "#f2dd7c");
      return;
    }
    this.shake = 14;
    this.burst(this.px, this.py - 18, 36, ["#ff7a59", "#ff4fb8", "#ffffff"], 260);
    this.vy = 300;
    this.gameOver();
  }

  private rescue() {
    this.shield = false;
    this.invuln = 1;
    this.py = this.camY + this.viewH;
    this.vy = -PRISM_V * 0.95;
    this.boostT = 1;
    this.shake = 8;
    this.burst(this.px, this.py, 34, SPECTRUM, 260);
    this.addFloater(this.px, this.py - 40, "SAVED BY THE SPARK", "#f2dd7c");
  }

  private gameOver() {
    this.setPhase("over");
    if (this.overSent) return;
    this.overSent = true;
    this.cb.onGameOver?.(this.stats());
  }

  private stats(): RunStats {
    return {
      score: Math.floor(this.maxAlt) + this.orbPoints + this.bonus,
      altitude: Math.floor(this.maxAlt),
      orbs: { ...this.orbs },
      sparks: this.sparks,
      zone: this.zoneName,
      reachedZenith: this.reachedZenith,
    };
  }

  /* ---------------- effects ---------------- */

  private updateEffects(dt: number) {
    for (const p of this.particles) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.3, dt);
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) {
      f.life -= dt;
      f.y -= 40 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    this.bannerT = Math.max(0, this.bannerT - dt);
    this.shake = Math.max(0, this.shake - dt * 30);
    this.shieldPulse += dt;

    // scarf trail
    this.scarf.unshift({ x: this.px, y: this.py - PLAYER_H + 12 });
    if (this.scarf.length > 9) this.scarf.pop();

    if (this.boostT > 0 && Math.random() < 0.9) {
      this.particles.push({
        x: this.px + rand(-8, 8),
        y: this.py - rand(0, 20),
        vx: rand(-30, 30),
        vy: rand(40, 120),
        life: 0.7,
        max: 0.7,
        size: rand(2, 4),
        color: SPECTRUM[Math.floor(Math.random() * SPECTRUM.length)],
        gravity: 0,
      });
    }
  }

  private burst(x: number, y: number, n: number, colors: string[], speed: number) {
    const count = this.reducedMotion ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rand(0.3, 1) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - speed * 0.3,
        life: rand(0.4, 0.9),
        max: 0.9,
        size: rand(1.5, 3.5),
        color: colors[i % colors.length],
        gravity: 500,
      });
    }
    if (this.particles.length > 500) this.particles.splice(0, this.particles.length - 500);
  }

  private addFloater(x: number, y: number, text: string, color: string) {
    this.floaters.push({ x: clamp(x, 70, W - 70), y, text, color, life: 1.3 });
  }

  private showBanner(title: string, sub: string, color: string) {
    this.bannerTitle = title;
    this.bannerSub = sub;
    this.bannerColor = color;
    this.bannerT = 2.8;
  }

  /* ---------------- rendering ---------------- */

  private render() {
    const ctx = this.ctx;
    const k = this.dpr * this.scale;
    ctx.setTransform(k, 0, 0, k, 0, 0);

    const shakeOn = !this.reducedMotion && this.shake > 0;
    const sx = shakeOn ? rand(-1, 1) * this.shake * 0.5 : 0;
    const sy = shakeOn ? rand(-1, 1) * this.shake * 0.5 : 0;

    const camAlt = Math.max(0, -(this.camY + this.viewH * 0.45) / UNITS_PER_M);

    this.drawSky(camAlt);
    ctx.save();
    ctx.translate(sx, sy);
    this.drawMountains();
    this.drawPlatforms();
    this.drawOrbs();
    this.drawMeteors();
    this.drawParticles();
    this.drawPlayer();
    this.drawFloaters();
    ctx.restore();
    if (this.phase !== "ready") this.drawHud();
    this.drawBanner();

    if (this.phase === "paused" || this.phase === "over") {
      ctx.fillStyle = "rgba(10,4,16,0.45)";
      ctx.fillRect(0, 0, W, this.viewH);
    }
  }

  private drawSky(alt: number) {
    const ctx = this.ctx;
    const H = this.viewH;

    // blend between zone palettes
    let i = 0;
    while (i < ZONES.length - 1 && alt >= ZONES[i + 1].at) i++;
    const a = ZONES[i];
    const b = ZONES[Math.min(i + 1, ZONES.length - 1)];
    const span = b.at - a.at || 1;
    const t = a === b ? 0 : clamp((alt - a.at) / span, 0, 1);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mixHex(a.top, b.top, t));
    g.addColorStop(1, mixHex(a.bottom, b.bottom, t));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // nebula clouds
    const neb = (x: number, y: number, r: number, color: string, f: number) => {
      const yy = mod(y - this.camY * f, H + r * 2) - r;
      const rg = ctx.createRadialGradient(x, yy, 0, x, yy, r);
      rg.addColorStop(0, color);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(x - r, yy - r, r * 2, r * 2);
    };
    neb(90, 120, 220, "rgba(183,21,132,0.20)", 0.03);
    neb(320, 420, 260, "rgba(138,79,181,0.22)", 0.02);
    neb(230, 40, 180, "rgba(132,181,255,0.12)", 0.04);

    // stars, more of them as you leave the earth behind
    const vis = 0.45 + 0.55 * clamp(alt / 1500, 0, 1);
    for (const s of this.stars) {
      const y = mod(s.y * H - this.camY * s.f, H);
      const tw = 0.55 + 0.45 * Math.sin(this.time * 2 + s.tw);
      ctx.fillStyle = `rgba(255,255,255,${(0.35 + 0.65 * tw) * vis})`;
      ctx.fillRect(s.x, y, s.s, s.s);
    }

    // two distant planets, as in the theme artwork
    this.drawPlanet(62, mod(140 - this.camY * 0.06, H + 200) - 100, 22, "#5a2d73", "#c9a8ff");
    this.drawPlanet(342, mod(60 - this.camY * 0.035, H + 160) - 80, 14, "#2a3a6a", "#84B5FF");

    // the beam of light rising from the summit, stronger near the Zenith
    const beam = 0.06 + 0.3 * clamp(alt / ZENITH_M, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const bg = ctx.createLinearGradient(W / 2 - 70, 0, W / 2 + 70, 0);
    bg.addColorStop(0, "rgba(255,255,255,0)");
    bg.addColorStop(0.5, `rgba(214,190,255,${beam})`);
    bg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = bg;
    ctx.fillRect(W / 2 - 70, 0, 140, H);
    ctx.restore();
  }

  private drawPlanet(x: number, y: number, r: number, base: string, rim: string) {
    const ctx = this.ctx;
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, rim);
    g.addColorStop(1, base);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(rim, 0.35);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.7, r * 0.45, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawMountains() {
    const ctx = this.ctx;
    const H = this.viewH;
    const climbed = -this.camY - H * 0.86;

    const layer = (peaks: Peak[], f: number, base: number, fill: [string, string], vein: string) => {
      const baseline = base + climbed * f;
      const top = Math.max(...peaks.map((p) => p.h));
      if (baseline - top > H + 20) return;
      ctx.beginPath();
      ctx.moveTo(0, baseline + 400);
      for (const p of peaks) ctx.lineTo(p.x, baseline - p.h);
      ctx.lineTo(W, baseline + 400);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, baseline - top, 0, baseline + 100);
      g.addColorStop(0, fill[0]);
      g.addColorStop(1, fill[1]);
      ctx.fillStyle = g;
      ctx.fill();
      // glowing ridgeline
      ctx.save();
      ctx.shadowColor = vein;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = vein;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      peaks.forEach((p, i) => (i ? ctx.lineTo(p.x, baseline - p.h) : ctx.moveTo(p.x, baseline - p.h)));
      ctx.stroke();
      ctx.restore();
      return baseline;
    };

    const farBase = layer(this.farPeaks, 0.25, H + 40, ["#3b1752", "#14081d"], "rgba(201,140,255,0.55)");
    // glowing veins running down the central mountain
    if (farBase !== undefined) {
      const peak = this.farPeaks[5];
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(220,120,255,0.35)";
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(peak.x, farBase - peak.h + 6);
        ctx.quadraticCurveTo(peak.x + i * 14, farBase - peak.h * 0.5, peak.x + i * 34, farBase + 20);
        ctx.stroke();
      }
      ctx.restore();
    }
    layer(this.nearPeaks, 0.5, H + 70, ["#26103a", "#0b0410"], "rgba(255,79,184,0.45)");
  }

  private drawPlatforms() {
    const ctx = this.ctx;
    for (const p of this.platforms) {
      const y = p.y - this.camY + p.fall;
      if (y < -40 || y > this.viewH + 40) continue;
      const alpha = p.broken ? clamp(1 - p.fall / 160, 0, 1) : 1;
      if (alpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = alpha;

      if (p.kind === "ground") {
        const g = ctx.createLinearGradient(0, y, 0, y + 80);
        g.addColorStop(0, "#3a1850");
        g.addColorStop(1, "#14081d");
        ctx.fillStyle = g;
        ctx.fillRect(0, y, W, 400);
        ctx.strokeStyle = "rgba(201,140,255,0.8)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
        ctx.fillStyle = "rgba(242,221,124,0.85)";
        ctx.font = "600 9px Poppins, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("BASE CAMP  ·  0 m", W / 2, y + 22);
        ctx.restore();
        continue;
      }

      const h = 11;
      const edge =
        p.kind === "moving" ? "#84B5FF" : p.kind === "crumble" ? "#b78aa5" : p.kind === "prism" ? "#ffffff" : "#c98cff";
      const body = p.kind === "crumble" ? "#4a2a40" : "#2c1340";

      // slab
      ctx.fillStyle = body;
      this.roundRect(p.x, y, p.w, h, 5);
      ctx.fill();
      // underside shading
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      this.roundRect(p.x + 2, y + h - 4, p.w - 4, 4, 2);
      ctx.fill();
      // glowing top edge
      ctx.save();
      ctx.shadowColor = edge;
      ctx.shadowBlur = 8;
      ctx.strokeStyle = edge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x + 4, y + 1);
      ctx.lineTo(p.x + p.w - 4, y + 1);
      ctx.stroke();
      ctx.restore();

      if (p.kind === "crumble") {
        ctx.strokeStyle = "rgba(20,8,29,0.9)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const s = p.seed;
        ctx.moveTo(p.x + p.w * 0.3, y + 1);
        ctx.lineTo(p.x + p.w * 0.36 + (s % 4), y + 6);
        ctx.lineTo(p.x + p.w * 0.3, y + h);
        ctx.moveTo(p.x + p.w * 0.68, y + 1);
        ctx.lineTo(p.x + p.w * 0.62 - (s % 3), y + 7);
        ctx.stroke();
      } else if (p.kind === "moving") {
        ctx.fillStyle = "rgba(132,181,255,0.9)";
        for (const side of [-1, 1]) {
          const ax = side < 0 ? p.x + 7 : p.x + p.w - 7;
          ctx.beginPath();
          ctx.moveTo(ax + side * 3, y + 5.5);
          ctx.lineTo(ax - side * 1, y + 3);
          ctx.lineTo(ax - side * 1, y + 8);
          ctx.fill();
        }
      } else {
        // carved rune dots, a nod to the patterned mountain in the artwork
        ctx.fillStyle = "rgba(201,140,255,0.5)";
        for (let i = 1; i < 4; i++) ctx.fillRect(p.x + (p.w * i) / 4 - 1, y + 5, 2, 2);
      }

      if (p.kind === "prism") this.drawPrism(p.x + p.w / 2, y);
      ctx.restore();
    }
  }

  /** The IRIS prism: a small crystal that splits light into a spectrum and launches you. */
  private drawPrism(cx: number, y: number) {
    const ctx = this.ctx;
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 6);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    // spectrum fan
    SPECTRUM.forEach((c, i) => {
      ctx.strokeStyle = rgba(c, 0.25 + 0.25 * pulse);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, y - 10);
      ctx.lineTo(cx - 18 + i * 6, y - 34 - pulse * 4);
      ctx.stroke();
    });
    ctx.restore();
    const g = ctx.createLinearGradient(cx - 9, y, cx + 9, y - 16);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.5, "#c9a8ff");
    g.addColorStop(1, "#84B5FF");
    ctx.fillStyle = g;
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(cx, y - 17);
    ctx.lineTo(cx + 9, y);
    ctx.lineTo(cx - 9, y);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  private drawOrbs() {
    for (const o of this.orbList) {
      if (o.taken) continue;
      const y = o.y - this.camY + Math.sin(this.time * 3 + o.phase) * 4;
      if (y < -30 || y > this.viewH + 30) continue;
      this.drawOrbIcon(o.x, y, o.dim, 10, true);
    }
  }

  private drawOrbIcon(x: number, y: number, dim: Dimension, r: number, glow: boolean, alpha = 1) {
    const ctx = this.ctx;
    const color = DIMENSIONS[dim].color;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (glow) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
      g.addColorStop(0, rgba(color, 0.55));
      g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#1a0b26";
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.2, r * 0.18);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    const u = r / 10;
    if (dim === "management") {
      // rising bar chart
      ctx.fillRect(x - 5 * u, y + 1 * u, 2.6 * u, 4 * u);
      ctx.fillRect(x - 1.3 * u, y - 2 * u, 2.6 * u, 7 * u);
      ctx.fillRect(x + 2.4 * u, y - 5 * u, 2.6 * u, 10 * u);
    } else if (dim === "culture") {
      // eight-petal mandala
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + this.time * 0.8;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 3.6 * u, y + Math.sin(a) * 3.6 * u, 2.4 * u, 1.2 * u, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#1a0b26";
      ctx.beginPath();
      ctx.arc(x, y, 1.4 * u, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // ball
      ctx.lineWidth = 1.3 * u;
      ctx.beginPath();
      ctx.arc(x, y, 5.5 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 5.5 * u, y);
      ctx.lineTo(x + 5.5 * u, y);
      ctx.moveTo(x, y - 5.5 * u);
      ctx.quadraticCurveTo(x + 4 * u, y, x, y + 5.5 * u);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMeteors() {
    const ctx = this.ctx;
    for (const m of this.meteors) {
      if (m.warn > 0) {
        // warning chevron at the top edge
        const blink = Math.sin(this.time * 18) > 0 ? 1 : 0.35;
        ctx.save();
        ctx.globalAlpha = blink;
        ctx.fillStyle = "#ff7a59";
        ctx.beginPath();
        ctx.moveTo(m.x, 34);
        ctx.lineTo(m.x - 9, 18);
        ctx.lineTo(m.x + 9, 18);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(m.x - 1.5, 6, 3, 9);
        ctx.restore();
        continue;
      }
      const y = m.y - this.camY;
      if (y < -40 || y > this.viewH + 40) continue;
      ctx.save();
      const g = ctx.createLinearGradient(m.x, y - 60, m.x, y);
      g.addColorStop(0, "rgba(255,79,184,0)");
      g.addColorStop(1, "rgba(255,122,89,0.75)");
      ctx.strokeStyle = g;
      ctx.lineWidth = m.r * 1.3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x - m.vx * 0.1, y - 60);
      ctx.lineTo(m.x, y);
      ctx.stroke();
      ctx.shadowColor = "#ff7a59";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#3a1a2a";
      ctx.strokeStyle = "#ff9f43";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const rr = m.r * (0.8 + 0.25 * Math.sin(i * 2.3));
        const px = m.x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawParticles() {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of this.particles) {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - this.camY - p.size / 2, p.size, p.size);
    }
    ctx.restore();
  }

  /** The climber: an original figure with a flowing magenta scarf and a violet pack. */
  private drawPlayer() {
    const ctx = this.ctx;
    const x = this.px;
    const y = this.py - this.camY;
    if (this.invuln > 0 && Math.floor(this.time * 20) % 2 === 0) return;

    const st = this.squash;
    const sw = 1 + st * 0.25;
    const sh = 1 - st * 0.22;
    const rising = this.vy < 0;

    // scarf trail (drawn behind)
    if (this.scarf.length > 2) {
      ctx.save();
      ctx.strokeStyle = "#ff4fb8";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < this.scarf.length; i++) {
        const a = this.scarf[i - 1];
        const b = this.scarf[i];
        if (Math.abs(a.x - b.x) > 60) continue; // skip the wrap-around jump
        ctx.globalAlpha = 1 - i / this.scarf.length;
        ctx.lineWidth = 5 - i * 0.4;
        ctx.beginPath();
        ctx.moveTo(a.x - this.facing * 4, a.y - this.camY + i * 1.2);
        ctx.lineTo(b.x - this.facing * 4, b.y - this.camY + i * 1.6);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sw * this.facing, sh);

    // shield aura
    if (this.shield) {
      const pr = 26 + Math.sin(this.shieldPulse * 5) * 2;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(0, -18, 8, 0, -18, pr);
      g.addColorStop(0, "rgba(242,221,124,0)");
      g.addColorStop(0.75, "rgba(242,221,124,0.18)");
      g.addColorStop(1, "rgba(242,221,124,0.55)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -18, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // legs
    ctx.strokeStyle = "#2a1238";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (rising) {
      ctx.moveTo(-4, -10);
      ctx.lineTo(-7, -3);
      ctx.moveTo(4, -10);
      ctx.lineTo(6, -5);
    } else {
      ctx.moveTo(-4, -10);
      ctx.lineTo(-5, 0);
      ctx.moveTo(4, -10);
      ctx.lineTo(5, 0);
    }
    ctx.stroke();

    // backpack
    ctx.fillStyle = "#8a4fb5";
    this.roundRect(-13, -27, 8, 14, 3);
    ctx.fill();
    ctx.fillStyle = "#f2dd7c";
    ctx.fillRect(-12, -22, 6, 1.6);

    // torso
    ctx.fillStyle = "#fcfcfc";
    this.roundRect(-7, -29, 14, 20, 6);
    ctx.fill();
    ctx.fillStyle = "#46205b";
    ctx.fillRect(-7, -15, 14, 3);

    // arm reaching up
    ctx.strokeStyle = "#fcfcfc";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(4, -25);
    if (rising) ctx.lineTo(9, -37);
    else ctx.lineTo(10, -20);
    ctx.stroke();

    // head + visor
    ctx.fillStyle = "#f0c9a6";
    ctx.beginPath();
    ctx.arc(0, -34, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#14081d";
    ctx.beginPath();
    ctx.arc(0, -36, 6.6, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#84B5FF";
    this.roundRect(1, -36, 5.5, 3, 1.5);
    ctx.fill();

    ctx.restore();
  }

  private drawFloaters() {
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "700 11px Poppins, sans-serif";
    for (const f of this.floaters) {
      ctx.globalAlpha = clamp(f.life / 0.5, 0, 1);
      ctx.fillStyle = "rgba(10,4,16,0.7)";
      ctx.fillText(f.text, f.x + 1, f.y - this.camY + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - this.camY);
    }
    ctx.restore();
  }

  private drawHud() {
    const ctx = this.ctx;
    const s = this.stats();
    const metres = Math.floor(Math.max(0, -this.py / UNITS_PER_M));

    // altitude + score panel
    ctx.save();
    const panel = ctx.createLinearGradient(0, 0, 0, 70);
    panel.addColorStop(0, "rgba(10,4,16,0.75)");
    panel.addColorStop(1, "rgba(10,4,16,0)");
    ctx.fillStyle = panel;
    ctx.fillRect(0, 0, W, 70);

    ctx.textAlign = "left";
    ctx.fillStyle = "#fcfcfc";
    ctx.font = "800 24px Poppins, sans-serif";
    ctx.fillText(`${metres}`, 14, 34);
    const numW = ctx.measureText(`${metres}`).width;
    ctx.font = "600 12px Poppins, sans-serif";
    ctx.fillStyle = "rgba(252,252,252,0.7)";
    ctx.fillText("m", 18 + numW, 34);
    ctx.font = "600 9px Poppins, sans-serif";
    ctx.fillStyle = "rgba(242,221,124,0.95)";
    ctx.fillText(`SCORE  ${s.score}`, 15, 50);
    ctx.fillStyle = rgba(zoneFor(this.maxAlt).accent === "#ffffff" ? "#f2dd7c" : zoneFor(this.maxAlt).accent, 0.9);
    ctx.fillText(this.zoneName.toUpperCase(), 15, 62);

    // the three dimension pips: light all three for a Zenith Spark
    DIM_KEYS.forEach((d, i) => {
      const lit = this.sinceSpark.has(d);
      this.drawOrbIcon(W - 80 + i * 26, 24, d, 9, lit, lit ? 1 : 0.3);
    });
    ctx.font = "600 7.5px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = this.shield ? "#f2dd7c" : "rgba(252,252,252,0.55)";
    ctx.fillText(this.shield ? "SPARK SHIELD READY" : "COLLECT ALL 3", W - 54, 46);

    // progress to the Zenith along the right edge
    const top = 70;
    const bottom = this.viewH - 40;
    const x = W - 9;
    ctx.strokeStyle = "rgba(252,252,252,0.18)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
    const prog = clamp(this.maxAlt / ZENITH_M, 0, 1);
    const pg = ctx.createLinearGradient(0, bottom, 0, top);
    pg.addColorStop(0, "#8a4fb5");
    pg.addColorStop(0.5, "#ff4fb8");
    pg.addColorStop(1, "#f2dd7c");
    ctx.strokeStyle = pg;
    ctx.beginPath();
    ctx.moveTo(x, bottom);
    ctx.lineTo(x, lerp(bottom, top, prog));
    ctx.stroke();
    for (const z of ZONES) {
      const zy = lerp(bottom, top, z.at / ZENITH_M);
      ctx.fillStyle = this.maxAlt >= z.at ? z.accent : "rgba(252,252,252,0.35)";
      ctx.beginPath();
      ctx.arc(x, zy, z.name === "Zenith" ? 3.5 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBanner() {
    if (this.bannerT <= 0) return;
    const ctx = this.ctx;
    const t = this.bannerT;
    const alpha = clamp(Math.min(t / 0.5, (2.8 - t) / 0.35), 0, 1);
    const y = this.viewH * 0.27;
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, "rgba(10,4,16,0)");
    g.addColorStop(0.5, "rgba(10,4,16,0.7)");
    g.addColorStop(1, "rgba(10,4,16,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, y - 34, W, 62);
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(252,252,252,0.8)";
    ctx.font = "600 9px Poppins, sans-serif";
    ctx.fillText(this.bannerTitle.split("").join(" "), W / 2, y - 14);
    ctx.fillStyle = this.bannerColor;
    ctx.shadowColor = this.bannerColor;
    ctx.shadowBlur = 14;
    ctx.font = `${this.bannerSub.length > 22 ? 17 : 26}px Saman, Georgia, serif`;
    ctx.fillText(this.bannerSub, W / 2, y + 16);
    ctx.restore();
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
