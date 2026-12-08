import { sponsors } from "@/data/sponsors";
import styles from "./SponsorsPage.module.css";

export default function SponsorsPage() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.backgroundContainer} aria-hidden="true">
        <div className={styles.desktopBackground}>
          <img
            src="/images/landing/27THEME.png"
            alt=""
            className={styles.backgroundImage}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </div>

        <div className={styles.mobileBackground}>
          <img
            src="/images/landing/27THEME_PORTRAIT.png"
            alt=""
            className={styles.backgroundImage}
            loading="eager"
            decoding="async"
          />
        </div>

        <div className={styles.backgroundOverlay} />
      </div>

      <main className={styles.content}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>IRIS 2027 · PARTNERSHIPS</p>

          <h1 className={styles.title}>Sponsors &amp; Partners</h1>

          <p className={styles.description}>
            We are grateful to the organisations whose support and partnership
            help bring the IRIS experience to life.
          </p>
        </header>

        <section className={styles.grid} aria-label="IRIS sponsors and partners">
          {sponsors.map((sponsor) => {
            const cardContent = (
              <>
                <div className={styles.logoContainer}>
                  <img
                    src={sponsor.src}
                    alt={`${sponsor.alt} logo`}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className={styles.cardContent}>
                  <h2 className={styles.sponsorName}>{sponsor.alt}</h2>
                  <p className={styles.sponsorRole}>{sponsor.title}</p>
                </div>
              </>
            );

            return sponsor.link ? (
              <a
                key={sponsor.alt}
                href={sponsor.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.card} ${styles.clickableCard}`}
                aria-label={`Visit ${sponsor.alt} website`}
              >
                {cardContent}
              </a>
            ) : (
              <article key={sponsor.alt} className={styles.card}>
                {cardContent}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}