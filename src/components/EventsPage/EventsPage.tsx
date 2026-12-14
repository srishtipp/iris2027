"use client";

import { useState, useEffect } from "react";
import styles from "./EventsPage.module.css";
import SearchBar from "./SearchBar";
import EventsList from "./EventsList";
import EventCategorySidebar from "./EventCategorySidebar";
import { events2027 as eventsData, type EventCategory } from "@/data/events2027";

export default function EventsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | "All">(
    "All",
  );
  const [sortOrder, setSortOrder] = useState<"category" | "name">("category");
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const filteredEvents = eventsData
    .filter((event) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        event.title.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All" ||
        event.category === selectedCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortOrder === "name") {
        return a.title.localeCompare(b.title);
      }

      const categoryOrder: Record<EventCategory, number> = {
        Flagship: 0,
        Management: 1,
        Cultural: 2,
        Activity: 3,
        Sports: 4,
      };
      return categoryOrder[a.category] - categoryOrder[b.category];
    });

  return (
    <div className={styles.wrapper}>
      {/* FIXED BACKGROUND (your existing BG images) */}
      <div className={styles.backgroundContainer}>
        <div className={styles.desktopBackground}>
          <img
            src="/images/landing/bg.webp"
            alt="IRIS background"
            className={styles.landingImage}
            style={{ transform: `translateY(${scrollY * 0.5}px)` }}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </div>

        <div className={styles.mobileBackgroundContainer}>
          <img
            src="/images/landing/bg.webp"
            alt="IRIS background mobile"
            className={styles.mobileMountains}
            loading="eager"
            decoding="async"
          />
        </div>

        {/* 👇 Grey blur over the whole background – like Team page */}
        <div className={styles.backgroundBlur} />
      </div>

      <div className={styles.eventsSubContainer}>
        <section className={styles.hero} aria-labelledby="events-title">
          <div>
            <p className={styles.eyebrow}>IRIS 2027 · EVENT DIRECTORY</p>
            <div className={styles.titleGroup}>
              <h1 className={styles.eventsTitle} id="events-title">
                Events
              </h1>
            </div>
            <p className={styles.heroText}>
              Festival dates: 22–24 January 2027
            </p>
          </div>
          <div className={styles.eventCount} aria-label={`${eventsData.length} events`}>
            <span>{eventsData.length}</span>
            <small>events</small>
          </div>
        </section>

        {/* <EventsDecorativeBorder /> */}

        <section className={styles.toolbar} aria-label="Find an event">
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          <EventCategorySidebar
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            events={eventsData}
          />
          <label className={styles.sortControl}>
            <span>Sort by</span>
            <select
              aria-label="Sort events"
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.target.value as "category" | "name")
              }
            >
              <option value="category">Category order</option>
              <option value="name">Name</option>
            </select>
          </label>
        </section>

        <div className={styles.resultsHeader} aria-live="polite">
          <span>
            Showing <strong>{filteredEvents.length}</strong>{" "}
            {filteredEvents.length === 1 ? "event" : "events"}
            {selectedCategory !== "All" && <> · {selectedCategory}</>}
          </span>
          <span className={styles.registerHint}>
            <strong>View event</strong> opens the Unstop listing
          </span>
        </div>

        <EventsList events={filteredEvents} />

        {filteredEvents.length === 0 && (
          <div className={styles.noResults}>
            <p>No events found matching your criteria.</p>
            <p className={styles.noResultsHint}>
              Try adjusting your search or category filter.
            </p>
          </div>
        )}

        {/* <EventsDecorativeBorder /> */}
      </div>
    </div>
  );
}
