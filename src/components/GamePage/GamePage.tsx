"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BarChart3, Flower2, Pause, Play, RotateCcw, Share2, Trophy } from "lucide-react";
import styles from "./GamePage.module.css";
import {
  DIMENSIONS,
  ZENITH_M,
  ZONES,
  ZenithGame,
  type Dimension,
  type Phase,
  type RunStats,
} from "./zenithEngine";

const BEST_KEY = "iris27-zenith-best";

const RANKS = [
  { at: 0, title: "Base Camper" },
  { at: 250, title: "Ridge Runner" },
  { at: 600, title: "Cliff Dancer" },
  { at: 1000, title: "Summit Striker" },
  { at: 1500, title: "Star Walker" },
  { at: ZENITH_M, title: "Zenith Legend" },
];

const DIM_ICONS: Record<Dimension, typeof BarChart3> = {
  management: BarChart3,
  culture: Flower2,
  sports: Trophy,
};

function rankFor(metres: number) {
  let r = RANKS[0].title;
  for (const rank of RANKS) if (metres >= rank.at) r = rank.title;
  return r;
}

interface Best {
  score: number;
  altitude: number;
}

function readBest(): Best {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (!raw) return { score: 0, altitude: 0 };
    const parsed = JSON.parse(raw) as Partial<Best>;
    return { score: Number(parsed.score) || 0, altitude: Number(parsed.altitude) || 0 };
  } catch {
    return { score: 0, altitude: 0 };
  }
}

function writeBest(best: Best) {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(best));
  } catch {
    /* storage can be unavailable (private mode); the game still works */
  }
}

export default function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<ZenithGame | null>(null);

  const [phase, setPhase] = useState<Phase>("ready");
  const [result, setResult] = useState<RunStats | null>(null);
  const [best, setBest] = useState<Best>({ score: 0, altitude: 0 });
  const [newBest, setNewBest] = useState(false);
  const [shareMsg, setShareMsg] = useState("");

  // boot the engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBest(readBest());

    const game = new ZenithGame(canvas, {
      onPhaseChange: (p) => setPhase(p),
      onGameOver: (stats) => {
        setResult(stats);
        const prev = readBest();
        const isBest = stats.score > prev.score;
        setNewBest(isBest);
        if (isBest) {
          const next = { score: stats.score, altitude: Math.max(stats.altitude, prev.altitude) };
          writeBest(next);
          setBest(next);
        }
      },
    });
    gameRef.current = game;

    // canvas text uses the site fonts; make sure they are loaded
    document.fonts?.load("26px Saman").catch(() => undefined);

    return () => {
      game.destroy();
      gameRef.current = null;
    };
  }, []);

  const start = useCallback(() => {
    setResult(null);
    setNewBest(false);
    setShareMsg("");
    gameRef.current?.start();
    const stage = stageRef.current;
    stage?.focus({ preventScroll: true });
    // bring the whole playfield into view if part of it is off screen
    if (stage) {
      const r = stage.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) stage.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, []);

  const togglePause = useCallback(() => {
    const g = gameRef.current;
    if (!g) return;
    if (g.getPhase() === "playing") g.pause();
    else if (g.getPhase() === "paused") {
      g.resume();
      stageRef.current?.focus({ preventScroll: true });
    }
  }, []);

  // keyboard: Enter / Space to start, P / Esc / Space to pause
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g) return;
      const p = g.getPhase();
      const stageFocused = document.activeElement === stageRef.current;
      const k = e.key;
      if ((p === "playing" || p === "paused") && (k === "p" || k === "P" || k === "Escape" || (k === " " && stageFocused))) {
        e.preventDefault();
        togglePause();
      } else if ((p === "ready" || p === "over") && (k === "Enter" || (k === " " && stageFocused))) {
        e.preventDefault();
        start();
      } else if (p === "playing" && k === " ") {
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [start, togglePause]);

  const share = useCallback(async () => {
    if (!result) return;
    const text = result.reachedZenith
      ? `I reached the ZENITH (${result.altitude} m, score ${result.score}) in Ascent to Zenith at IRIS 2027, IIM Indore. Can you climb higher?`
      : `I climbed to ${result.altitude} m (score ${result.score}) in Ascent to Zenith at IRIS 2027, IIM Indore. Can you reach the Zenith?`;
    const url = `${window.location.origin}/game`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Ascent to Zenith · IRIS 2027", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareMsg("Copied to clipboard");
    } catch {
      setShareMsg("Could not share right now");
    }
  }, [result]);

  return (
    <div className={styles.wrapper}>
      {/* Same festival backdrop as the other pages */}
      <div aria-hidden="true" className={styles.backdrop}>
        <img src="/images/landing/27THEME.png" alt="" className={styles.backdropDesktop} />
        <img src="/images/landing/27THEME_PORTRAIT.png" alt="" className={styles.backdropMobile} />
        <div className={styles.veil} />
      </div>

      <main className={styles.container}>
        <header className={styles.header}>
          <span className={styles.pill}>
            <span className={styles.pillDot} /> IRIS 2027 · Arcade
          </span>
          <h1 className={styles.title}>
            Ascent to <span>Zenith</span>
          </h1>
          <p className={styles.tagline}>The point of maximum potential. Climb to it.</p>
        </header>

        <div className={styles.layout}>
          {/* ---------- the game ---------- */}
          <section className={styles.gameColumn} aria-label="Ascent to Zenith game">
            <div
              ref={stageRef}
              className={styles.stage}
              tabIndex={0}
              aria-label="Game area. Use the left and right arrow keys, or hold the left or right side of the screen, to steer."
            >
              <canvas ref={canvasRef} className={styles.canvas} />

              {phase === "ready" && (
                <div className={`${styles.overlay} ${styles.overlayHigh}`}>
                  <div className={styles.card}>
                    <p className={styles.kicker}>A climb to 2027 m</p>
                    <h2 className={styles.cardTitle}>Reach the Zenith</h2>
                    <p className={styles.cardText}>
                      Bounce up the glowing mountain, gather the three dimensions of IRIS and ride the prisms
                      skyward. Do not fall.
                    </p>
                    <button className={styles.primaryBtn} onClick={start} autoFocus>
                      <Play size={16} aria-hidden="true" /> Begin the Ascent
                    </button>
                    <p className={styles.hint}>
                      <span className={styles.desktopOnly}>← → or A D to steer · P to pause</span>
                      <span className={styles.mobileOnly}>Hold the left or right side to steer</span>
                    </p>
                  </div>
                </div>
              )}

              {phase === "paused" && (
                <div className={styles.overlay}>
                  <div className={styles.card}>
                    <h2 className={styles.cardTitle}>Paused</h2>
                    <p className={styles.cardText}>Catch your breath. The summit will wait.</p>
                    <div className={styles.btnRow}>
                      <button className={styles.primaryBtn} onClick={togglePause} autoFocus>
                        <Play size={16} aria-hidden="true" /> Resume
                      </button>
                      <button className={styles.ghostBtn} onClick={start}>
                        <RotateCcw size={16} aria-hidden="true" /> Restart
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {phase === "over" && result && (
                <div className={styles.overlay}>
                  <div className={`${styles.card} ${styles.resultCard}`} role="status">
                    {newBest && <span className={styles.newBest}>New personal best</span>}
                    <p className={styles.kicker}>{result.reachedZenith ? "You reached the Zenith" : "You climbed to"}</p>
                    <p className={styles.bigNumber}>
                      {result.altitude}
                      <span> m</span>
                    </p>
                    <p className={styles.rank}>{rankFor(result.altitude)}</p>

                    <dl className={styles.statGrid}>
                      <div>
                        <dt>Score</dt>
                        <dd>{result.score}</dd>
                      </div>
                      <div>
                        <dt>Best</dt>
                        <dd>{best.score}</dd>
                      </div>
                      <div>
                        <dt>Sparks</dt>
                        <dd>{result.sparks}</dd>
                      </div>
                    </dl>

                    <ul className={styles.orbTally}>
                      {(Object.keys(DIMENSIONS) as Dimension[]).map((d) => {
                        const Icon = DIM_ICONS[d];
                        return (
                          <li key={d} style={{ "--dim": DIMENSIONS[d].color } as React.CSSProperties}>
                            <Icon size={14} aria-hidden="true" />
                            <span>{DIMENSIONS[d].label}</span>
                            <strong>{result.orbs[d]}</strong>
                          </li>
                        );
                      })}
                    </ul>

                    <div className={styles.btnRow}>
                      <button className={styles.primaryBtn} onClick={start} autoFocus>
                        <RotateCcw size={16} aria-hidden="true" /> Climb Again
                      </button>
                      <button className={styles.ghostBtn} onClick={share}>
                        <Share2 size={16} aria-hidden="true" /> Share
                      </button>
                    </div>
                    {shareMsg && <p className={styles.hint}>{shareMsg}</p>}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.toolbar}>
              <span className={styles.bestChip}>
                Personal best <strong>{best.score}</strong>
                <span className={styles.bestSub}>· {best.altitude} m</span>
              </span>
              {(phase === "playing" || phase === "paused") && (
                <button className={styles.toolBtn} onClick={togglePause} aria-label={phase === "paused" ? "Resume" : "Pause"}>
                  {phase === "paused" ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
                  {phase === "paused" ? "Resume" : "Pause"}
                </button>
              )}
            </div>
          </section>

          {/* ---------- the field guide ---------- */}
          <aside className={styles.guide}>
            <section className={styles.panel}>
              <h3 className={styles.panelTitle}>How to play</h3>
              <ol className={styles.steps}>
                <li>
                  You bounce automatically. Steer left and right to land on the ledges above you. Leave one side of
                  the screen and you come back on the other.
                </li>
                <li>
                  Land on an <strong className={styles.prismWord}>IRIS prism</strong> to be launched high into the
                  sky.
                </li>
                <li>
                  Collect one orb of each dimension to light a <strong className={styles.gold}>Zenith Spark</strong>.
                  It saves you once from a fall or a meteor.
                </li>
                <li>Cracked ledges crumble after one bounce. Above 1000 m, watch the sky for falling meteors.</li>
              </ol>
            </section>

            <section className={styles.panel}>
              <h3 className={styles.panelTitle}>The three dimensions</h3>
              <ul className={styles.dims}>
                {(Object.keys(DIMENSIONS) as Dimension[]).map((d) => {
                  const Icon = DIM_ICONS[d];
                  return (
                    <li key={d} style={{ "--dim": DIMENSIONS[d].color } as React.CSSProperties}>
                      <span className={styles.dimOrb}>
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <span>
                        <strong>{DIMENSIONS[d].label}</strong>
                        <small>+50 per orb</small>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={styles.panel}>
              <h3 className={styles.panelTitle}>The route</h3>
              <ol className={styles.route}>
                {[...ZONES].reverse().map((z) => (
                  <li
                    key={z.name}
                    className={best.altitude >= z.at && best.altitude > 0 ? styles.routeDone : ""}
                    style={{ "--zone": z.accent } as React.CSSProperties}
                  >
                    <span className={styles.routeDot} />
                    <span className={styles.routeName}>{z.name}</span>
                    <span className={styles.routeAlt}>{z.at} m</span>
                  </li>
                ))}
              </ol>
              <p className={styles.note}>Reaching the Zenith earns a 1000 point bonus. The climb keeps going after it.</p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
