import styles from "./ThemeSection.module.css";

// Save the theme image here (change the extension if it is not a .webp)
const THEME_IMAGE = "/images/landing/zenith.webp";

const REGISTER_URL =
  "https://unstop.com/college-fests/iris-2027-iim-indores-flagship-fest-indian-institute-of-management-iim-indore-548813";

export default function ThemeSection() {
  return (
    <section id="theme" className={styles.section} aria-labelledby="theme-title">
      <div className={styles.wrapper}>
        <h2 id="theme-title" className={styles.title}>
          IRIS&apos;27
        </h2>

        <div className={styles.grid}>
          <div className={styles.imageSide}>
            <img
              src={THEME_IMAGE}
              alt="IRIS 2027 theme reveal: Zenith, the highest point of a journey. 22 to 24 January 2027."
              className={styles.image}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className={styles.contentSide}>
            {/* Placeholder copy: replace with the final theme text when the team shares it */}
            <p className={styles.text}>
              Step into Zenith, the official theme of IRIS&apos;27! The highest
              point of a journey is where ambition, ideas and possibilities come
              together. Join us at IIM Indore from 22 to 24 January 2027 for a
              celebration that brings students from every discipline together to
              reach for their peak.
            </p>

            <div className={styles.buttonGroup}>
              <a
                href={REGISTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.registerBtn}
              >
                Register Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
