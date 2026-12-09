"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import styles from "./PageLoader.module.css";

const MIN_VISIBLE_MS = 1200; // never flash: show the animation at least this long
const FADE_MS = 600; // must match the transition in PageLoader.module.css

export default function PageLoader() {
  const [hiding, setHiding] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const start = performance.now();
    let hideTimer: number | undefined;
    let removeTimer: number | undefined;

    const finish = () => {
      const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - start));
      hideTimer = window.setTimeout(() => {
        setHiding(true);
        removeTimer = window.setTimeout(() => setGone(true), FADE_MS);
      }, wait);
    };

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });

    return () => {
      window.removeEventListener("load", finish);
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      className={`${styles.loader} ${hiding ? styles.hide : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Loading IRIS 2027"
    >
      <div className={styles.stage}>
        <span className={`${styles.ring} ${styles.ringOuter}`} />
        <span className={`${styles.ring} ${styles.ringInner}`} />
        <span className={styles.orbit} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <Logo height={72} className={styles.logo} />
      </div>
      <p className={styles.caption}>IRIS 2027</p>
    </div>
  );
}
