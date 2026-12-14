import { ArrowUpRight, Trophy, Users } from "lucide-react";
import styles from "./EventItem.module.css";
import type { Event } from "@/data/events2027";

interface EventItemProps {
  event: Event;
}

const prizeFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function EventItem({ event }: EventItemProps) {
  const categoryClass = styles[event.category.toLowerCase()];

  return (
    <article className={styles.eventCard}>
      <div className={styles.imageWrapper}>
        <img
          src={event.image || "/images/irislogo_white.webp"}
          alt={event.image ? `${event.title} event poster` : ""}
          className={event.image ? styles.eventImage : `${styles.eventImage} ${styles.fallbackImage}`}
          loading="lazy"
          decoding="async"
        />
        <span className={`${styles.category} ${categoryClass}`}>
          {event.category}
        </span>
      </div>
      <div className={styles.cardBody}>
        <h2 className={styles.title}>{event.title}</h2>
        {event.link ? (
          <a
            className={styles.eventLink}
            href={event.link}
            target="_blank"
            rel="noreferrer"
            aria-label={`View ${event.title} details`}
          >
            View event <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        ) : (
          <span className={styles.registrationStatus}>
            Registration link unavailable
          </span>
        )}
        {(event.prizePool !== undefined || event.teamSize) && (
          <div className={styles.eventDetails}>
            {event.prizePool !== undefined && (
              <span className={styles.detail}>
                <Trophy size={15} aria-hidden="true" />
                <span>{prizeFormat.format(event.prizePool)} prize pool</span>
              </span>
            )}
            {event.teamSize && (
              <span className={styles.detail}>
                <Users size={15} aria-hidden="true" />
                <span>{event.teamSize}</span>
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
