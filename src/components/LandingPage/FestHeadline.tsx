import styles from "./FestHeadline.module.css";

export default function FestHeadline() {
  return (
    <section className={styles.section} aria-labelledby="fest-headline">
      <h2 id="fest-headline" className={styles.headline}>
        <span className={styles.lead}>Your beloved fest</span>{" "}
        <span className={styles.accent}>is here</span>
      </h2>
    </section>
  );
}
