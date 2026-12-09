"use client";

import { useEffect, useState } from "react";
import styles from "./RegistrationToast.module.css";

const SHOW_DELAY_MS = 2200; // wait for the page loader animation to fade out
const VISIBLE_MS = 6000; // how long the message stays
const EXIT_MS = 400; // must match the exit animation in the CSS

type Phase = "wait" | "in" | "out" | "done";

export default function RegistrationToast() {
  const [phase, setPhase] = useState<Phase>("wait");

  useEffect(() => {
    const show = window.setTimeout(() => setPhase("in"), SHOW_DELAY_MS);
    const hide = window.setTimeout(
      () => setPhase((p) => (p === "in" ? "out" : p)),
      SHOW_DELAY_MS + VISIBLE_MS
    );
    const remove = window.setTimeout(
      () => setPhase("done"),
      SHOW_DELAY_MS + VISIBLE_MS + EXIT_MS
    );
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
      window.clearTimeout(remove);
    };
  }, []);

  const close = () => {
    setPhase((p) => (p === "in" ? "out" : p));
    window.setTimeout(() => setPhase("done"), EXIT_MS);
  };

  if (phase === "wait" || phase === "done") return null;

  return (
    <div
      className={`${styles.toast} ${phase === "out" ? styles.out : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.dot} aria-hidden="true" />
      <p className={styles.text}>Registrations are now open!</p>
      <button
        type="button"
        className={styles.close}
        onClick={close}
        aria-label="Dismiss message"
      >
        ×
      </button>
      <span
        className={styles.bar}
        style={{ animationDuration: `${VISIBLE_MS}ms` }}
        aria-hidden="true"
      />
    </div>
  );
}
