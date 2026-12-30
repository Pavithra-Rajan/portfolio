import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import buildherPanel from "@/assets/doors/buildher-panel.jpeg";
import ieeeCassPoster from "@/assets/talks/ieee-cass-2024.jpg";
import opensearchSlides from "@/assets/talks/opensearch-slides.jpg";
import emrSlides from "@/assets/talks/emr-slides.jpg";

// Everything worth keeping lives here, not behind a link: if an event page
// disappears, the entry still makes sense and only its link needs removing.
interface Entry {
  title: string;
  venue: string;
  date?: string;
  /** ISO end time. The entry is tagged "Upcoming" until this passes. */
  endsAt?: string;
  details?: string; // time and place, shown only while upcoming
  description?: string;
  image?: { src: string; alt: string };
  slides?: { label: string; href: string; preview: string }[]; // preview: first slide
  links?: { label: string; href: string }[]; // "/..." for pages on this site
}

const talks: Entry[] = [
  {
    title: "Elasticsearch at Scale: Automating Snapshots for Long-Term Retention",
    venue: "Elastic New York City User Group",
    date: "Jan 27, 2027",
    endsAt: "2027-01-27T20:00:00-05:00",
    details: "Doors 5:30 PM ET, talk at 6:45 PM\nElastic NYC Office, 1250 Broadway, Floor 16",
    description:
      "How I automated Elasticsearch snapshots and moved them to offline storage using GPFS, drawing on my experience administering a large production ELK environment. Covers the trade-offs behind snapshot automation, storage efficiency, and balancing long-term retention and compliance with operational reliability.",
    links: [
      {
        label: "Event page",
        href: "https://www.meetup.com/elastic-new-york-city-user-group/events/317753336/",
      },
    ],
  },
  {
    title: "Navigating Your First Tech Role",
    venue: "Panelist, buildHER+ Summit",
    date: "Oct 30, 2026",
    description:
      "A panel on thriving in your first tech job: finding mentors, getting your work noticed, speaking up in meetings, and dealing with imposter syndrome.",
    image: {
      src: buildherPanel,
      alt: "buildHER+ Summit flyer for the Navigating Your First Tech Role panel on October 30, 2026, listing Pavithra Rajan as a speaker",
    },
    links: [
      { label: "My write-up", href: "/blogs/4" },
      {
        label: "Event page",
        href: "https://buildherplus.lovable.app/summit-agenda#navigating-your-first-tech-role",
      },
    ],
  },
  {
    title: "Career in Software Domain",
    venue: "Invited speaker, IEEE CASS SBC NITC",
    date: "Jul 13, 2024",
    description:
      "A session for students on software engineering roles and specializations, what the industry expects, and making the move into the workforce.",
    image: {
      src: ieeeCassPoster,
      alt: "IEEE CASS poster for Career Path in Software Domain on July 13, featuring Pavithra Rajan, Member Technical, SRE team at D. E. Shaw & Co.",
    },
    links: [
      { label: "Announcement", href: "https://www.instagram.com/p/C9SaIkCi2IC/" },
    ],
  },
];

const teaching: Entry[] = [
  {
    title: "CS-GY 9223: Cloud Computing and Big Data Systems",
    venue: "New York University, graduate course",
    description:
      "Live demos on setup and infrastructure details of Amazon OpenSearch Service, Amazon EMR, and Amazon Lex.",
    slides: [
      {
        label: "OpenSearch slides",
        href: "https://docs.google.com/presentation/d/1XVdl2Ll1t0dB99gtOz2tSbLcFU1kwepx/edit?usp=sharing&rtpof=true&sd=true",
        preview: opensearchSlides,
      },
      {
        label: "EMR slides",
        href: "https://drive.google.com/file/d/1bVG1wJl5VWpinxhqxt5VS8ingb56zkYI/view?usp=sharing",
        preview: emrSlides,
      },
    ],
  },
];

const isUpcoming = (entry: Entry) =>
  entry.endsAt !== undefined && new Date(entry.endsAt).getTime() > Date.now();

const linkClass = "text-sm font-mono underline underline-offset-4 hover:text-primary";

function Tag({ children }: { children: string }) {
  return (
    <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-mono text-muted-foreground">
      {children}
    </span>
  );
}

function EntryLink({ label, href }: { label: string; href: string }) {
  return href.startsWith("/") ? (
    <Link to={href} className={linkClass}>
      {label}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {label}
    </a>
  );
}

function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <div className="space-y-10">
      {entries.map((entry) => (
        <article key={`${entry.title}-${entry.date ?? ""}`}>
          <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6 mb-2">
            <div>
              <h2 className="font-mono font-medium text-lg">{entry.title}</h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-muted-foreground">{entry.venue}</p>
                {isUpcoming(entry) && <Tag>Upcoming</Tag>}
              </div>
            </div>
            {entry.date && (
              <time className="text-sm font-mono text-muted-foreground shrink-0 sm:pt-1">
                {entry.date}
              </time>
            )}
          </div>
          {entry.details && isUpcoming(entry) && (
            <p className="text-sm font-mono mb-2 whitespace-pre-line">{entry.details}</p>
          )}
          {entry.description && (
            <p className="text-sm leading-relaxed">{entry.description}</p>
          )}
          {entry.image && (
            <img
              src={entry.image.src}
              alt={entry.image.alt}
              loading="lazy"
              className="mt-4 w-full max-w-xs rounded-sm border border-border"
            />
          )}
          {entry.slides && (
            <div className="grid sm:grid-cols-2 gap-6 mt-4">
              {entry.slides.map((deck) => (
                <a
                  key={deck.href}
                  href={deck.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <img
                    src={deck.preview}
                    alt=""
                    loading="lazy"
                    className="w-full aspect-video object-cover rounded-sm border border-border group-hover:border-foreground transition-colors"
                  />
                  <span className="mt-2 inline-block text-sm font-mono underline underline-offset-4 group-hover:text-primary">
                    {deck.label}
                  </span>
                </a>
              ))}
            </div>
          )}
          {entry.links && (
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3">
              {entry.links.map((link) => (
                <EntryLink key={link.href} {...link} />
              ))}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

export default function Talks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("view") === "teaching" ? "teaching" : "talks";
  const setView = (next: "talks" | "teaching") =>
    setSearchParams(next === "teaching" ? { view: "teaching" } : {}, { replace: true });

  return (
    <Layout>
      <div className="max-w-2xl">
        <header
          className="mb-12 opacity-0 animate-fade-in-up"
          style={{ animationFillMode: "forwards" }}
        >
          <p className="text-sm text-muted-foreground font-mono tracking-wider uppercase mb-4">
            {"// Talks & Teaching"}
          </p>
          <h1 className="text-2xl md:text-3xl font-mono font-medium">
            Sharing what I learn
          </h1>
          <div className="mt-8 flex gap-3" role="tablist" aria-label="Talks and teaching view">
            {(["talks", "teaching"] as const).map((option) => (
              <button
                key={option}
                role="tab"
                aria-selected={view === option}
                className={`key ${view === option ? "active" : ""}`}
                onClick={() => setView(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </header>
        <div
          key={view}
          className="opacity-0 animate-fade-in-up"
          style={{ animationFillMode: "forwards" }}
        >
          <EntryList entries={view === "talks" ? talks : teaching} />
        </div>
      </div>
    </Layout>
  );
}
