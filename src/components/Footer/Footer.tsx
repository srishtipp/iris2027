import Logo from "@/components/Logo";
import { socials, contactEmail } from "@/lib/socials";
import styles from "./Footer.module.css";
import Link from "next/link";

interface Contact {
  name: string;
  email: string;
  phone: string;
}

interface ContactGroup {
  title: string;
  people: Contact[];
}

const contactGroups: ContactGroup[] = [
  {
    title: "OVERALL COORDINATORS",
    people: [
      { name: "Aditya Singh", email: "p25adityasingh@iimidr.ac.in", phone: "+91 9695003151" },
      { name: "Nikhil Tayade", email: "p25nikhilt@iimidr.ac.in", phone: "+91 7218082560" },
      { name: "Rohini Pal", email: "ph25rohinip@iimidr.ac.in", phone: "+91 8170841618" },
    ],
  },
  {
    title: "CORPORATE RELATIONS",
    people: [
      { name: "G Sharmada", email: "p25gsharmada@iimidr.ac.in", phone: "+91 7708617246" },
      { name: "Nihar Ranjan Parida", email: "p25niharp@iimidr.ac.in", phone: "+91 9893619544" },
    ],
  },
  {
    title: "PARTICIPATION",
    people: [
      { name: "Antra Diksha Khalkho", email: "p25antrak@iimidr.ac.in", phone: "+91 7608000795" },
      { name: "Anushka Mitra", email: "p25anushkam@iimidr.ac.in", phone: "+91 9199562454" },
      { name: "Prem Kumar Udaypuria", email: "p25premu@iimidr.ac.in", phone: "+91 6306179572" },
    ],
  },
];

const quickLinks = [
  { label: "Sponsors", href: "/sponsors" },
  { label: "Campus Map", href: "/about#campus-map" },
  { label: "Past Stars", href: "/past#past-stars" },
  // TODO: confirm the FAQ link (assumed to be the FAQ section on the About page)
  { label: "FAQ", href: "/about#faq" },
  // TODO: confirm the correct link for IRIS Highlights
  { label: "IRIS Highlights", href: "/past#highlights" },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.brand}>
          <Logo height={64} className={styles.logo} />
          <p>
            India&rsquo;s premier student-run management and cultural festival at
            IIM Indore.
          </p>
          <div className={styles.socials}>
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialIcon}
                aria-label={s.name}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={s.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className={styles.contacts}>
          {contactGroups.map((group) => (
            <div key={group.title} className={styles.contactCol}>
              <h4 className={styles.contactTitle}>{group.title}</h4>
              {group.people.map((p) => (
                <div key={p.email} className={styles.person}>
                  <h5>{p.name}</h5>
                  <a href={`mailto:${p.email}`}>{p.email}</a>
                  <a href={`tel:${p.phone.replace(/\s/g, "")}`}>{p.phone}</a>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.ask}>
        <span className={styles.askTitle}>Have any questions?</span>
        <a href={`mailto:${contactEmail}`} className={styles.askEmail}>
          {contactEmail}
        </a>
        <div className={styles.askButtons}>
          <a
            href="mailto:corporaterelations-iris@iimidr.ac.in"
            className={styles.askBtn}
          >
            For Corporates
          </a>
          <a
            href="mailto:participation-iris@iimidr.ac.in"
            className={styles.askBtn}
          >
            For Participants
          </a>
        </div>
      </div>

      <nav className={styles.quickLinks} aria-label="Quick links">
        <h4 className={styles.quickLinksTitle}>QUICK LINKS</h4>
        <div className={styles.quickLinksList}>
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.quickLink}
              scroll
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>

      <div className={styles.legal}>
        <p>© IRIS 2027. All Rights Reserved. Made by Systems &amp; IT team, IRIS</p>
      </div>
    </footer>
  );
}