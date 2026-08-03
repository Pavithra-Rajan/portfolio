import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { spreads, SPREAD_ASPECT, type Spread } from "@/data/scrapbook";

/**
 * A book you can actually turn the pages of.
 *
 * Each image is a photographed two-page spread, so a page turn is really the
 * right half of the current spread folding over to become the left half of the
 * next one. That leaf is `.sb-flap`: a 50%-wide box rotated 180deg about the
 * spine, with the outgoing half on its front face and the incoming half on its
 * back face. Everything underneath is painted by two static halves so the leaf
 * always lifts off something that is already correct.
 */

type Direction = "next" | "prev";
type Side = "left" | "right";

interface Turn {
  dir: Direction;
  from: number;
  to: number;
  k: number;
}

const TURN_MS = 850;
const RIFFLE_MS = 220;
const RIFFLE_GAP = 25;
// Give up waiting on images rather than never playing the intro at all.
const PRELOAD_TIMEOUT_MS = 6000;

interface ScrapbookProps {
  pages?: Spread[];
  aspect?: string;
}

export function Scrapbook({ pages = spreads, aspect = SPREAD_ASPECT }: ScrapbookProps) {
  // The book opens at the back and the intro thumbs its way to the front, so
  // the starting spread is the last one.
  const last = pages.length - 1;
  const [index, setIndex] = useState(last);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [caption, setCaption] = useState({ cur: last, prev: -1, k: 0 });
  const [riffling, setRiffling] = useState(false);
  const [blur, setBlur] = useState(0);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(last);
  const busyRef = useRef(false);
  const turnKeyRef = useRef(0);
  const commitTimer = useRef<number>();
  const riffleTimer = useRef<number>();
  const introPlayed = useRef(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const turnTo = useCallback(
    (dir: Direction) => {
      if (busyRef.current) return false;
      const from = indexRef.current;
      const to = dir === "next" ? from + 1 : from - 1;
      if (to < 0 || to >= pages.length) return false;

      indexRef.current = to;
      setCaption((c) => ({ cur: to, prev: from, k: c.k + 1 }));

      if (reduced) {
        setIndex(to);
        return true;
      }

      busyRef.current = true;
      turnKeyRef.current += 1;
      setTurn({ dir, from, to, k: turnKeyRef.current });

      // The CSS animation length is driven by --sb-dur, which the riffle class
      // overrides; keep the commit in step with whichever one is in play.
      const ms = riffleTimer.current ? RIFFLE_MS : TURN_MS;
      commitTimer.current = window.setTimeout(() => {
        busyRef.current = false;
        setTurn(null);
        setIndex(to);
      }, ms);
      return true;
    },
    [pages.length, reduced]
  );

  const stopRiffle = useCallback(() => {
    if (!riffleTimer.current) return;
    window.clearTimeout(riffleTimer.current);
    riffleTimer.current = undefined;
    setRiffling(false);
    setBlur(0);
  }, []);

  const nudge = useCallback(
    (dir: Direction) => {
      // Taking control retires the intro, including one that has not begun.
      introPlayed.current = true;
      stopRiffle();
      turnTo(dir);
    },
    [stopRiffle, turnTo]
  );

  // The intro turns every page in the book, so every image has to be decoded
  // before it starts or the riffle flips through blank leaves.
  useEffect(() => {
    let cancelled = false;
    const finish = () => {
      if (!cancelled) setReady(true);
    };
    const timer = window.setTimeout(finish, PRELOAD_TIMEOUT_MS);
    Promise.all(
      pages.map(
        (page) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = img.onerror = () => resolve();
            img.src = page.src;
          })
      )
    ).then(finish);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [pages]);

  // Start the riffle the first time the book scrolls into view.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (introPlayed.current || pages.length < 2) return;

    // Nothing to riffle with reduced motion: just open at the first spread.
    if (reduced) {
      introPlayed.current = true;
      indexRef.current = 0;
      setIndex(0);
      setCaption({ cur: 0, prev: -1, k: 0 });
      return;
    }

    if (!inView || !ready) return;
    introPlayed.current = true;

    setRiffling(true);
    let remaining = last;
    const run = () => {
      if (remaining <= 0) {
        riffleTimer.current = undefined;
        setRiffling(false);
        setBlur(0);
        return;
      }
      // Ease the smear in and out so the riffle starts and stops cleanly.
      setBlur(remaining === last || remaining === 1 ? 1 : 2);
      turnTo("prev");
      remaining -= 1;
      riffleTimer.current = window.setTimeout(run, RIFFLE_MS + RIFFLE_GAP);
    };
    // Mark the riffle as running before the first turn so turnTo picks the
    // shorter commit window.
    riffleTimer.current = window.setTimeout(run, 0);
  }, [inView, ready, last, pages.length, reduced, turnTo]);

  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        nudge("next");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        nudge("prev");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, nudge]);

  useEffect(
    () => () => {
      window.clearTimeout(commitTimer.current);
      window.clearTimeout(riffleTimer.current);
    },
    []
  );

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy)) return;
    nudge(dx < 0 ? "next" : "prev");
  };

  const current = pages[index];
  const atStart = caption.cur === 0;
  const atEnd = caption.cur === pages.length - 1;

  return (
    <div
      ref={wrapRef}
      className={cn(
        "sb-wrap",
        riffling && "sb-riffle",
        blur === 1 && "sb-blur-1",
        blur === 2 && "sb-blur-2"
      )}
    >
      <svg width="0" height="0" className="sb-defs" aria-hidden="true">
        <filter id="sb-mblur-1">
          <feGaussianBlur stdDeviation="4 0" />
        </filter>
        <filter id="sb-mblur-2">
          <feGaussianBlur stdDeviation="11 0" />
        </filter>
      </svg>

      <div className="sb-stage">
        <button
          type="button"
          className="sb-arrow left"
          aria-label="Previous spread"
          disabled={atStart}
          onClick={() => nudge("prev")}
        >
          <Chevron dir="left" />
        </button>

        <div
          className="sb-book"
          style={{ aspectRatio: aspect }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className={cn("sb-full", reduced && "sb-cross")} key={`full-${index}`}>
            <img src={current.src} alt={`Scrapbook spread: ${current.title}`} draggable={false} />
          </div>

          {turn && <TurnLayers turn={turn} pages={pages} />}

          {/* Keep the neighbours warm so a turn never shows a blank leaf. */}
          <div className="sb-preload" aria-hidden="true">
            {[index - 2, index - 1, index + 1, index + 2].map(
              (i) => pages[i] && <img key={i} src={pages[i].src} alt="" />
            )}
          </div>

          <button
            type="button"
            className="sb-zone sb-prev"
            tabIndex={-1}
            aria-hidden="true"
            disabled={atStart}
            onClick={() => nudge("prev")}
          />
          <button
            type="button"
            className="sb-zone sb-next"
            tabIndex={-1}
            aria-hidden="true"
            disabled={atEnd}
            onClick={() => nudge("next")}
          />
        </div>

        <button
          type="button"
          className="sb-arrow right"
          aria-label="Next spread"
          disabled={atEnd}
          onClick={() => nudge("next")}
        >
          <Chevron dir="right" />
        </button>
      </div>

      <div className="sb-meta">
        <div className="sb-captions">
          {caption.prev >= 0 && caption.prev !== caption.cur && (
            <p className="sb-caption cap-out" key={`cap-out-${caption.k}`} aria-hidden="true">
              {pages[caption.prev].title}
            </p>
          )}
          <p className="sb-caption" key={`cap-in-${caption.k}`} aria-live="polite">
            {pages[caption.cur].title}
          </p>
        </div>
        <p className="sb-count">
          {String(caption.cur + 1).padStart(2, "0")} / {String(pages.length).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
}

/**
 * The moving parts of a single turn.
 *
 * next: the right half folds left, so the left half is the side that gets
 * covered at the end and the right half is revealed straight away.
 * prev: the mirror image of that.
 */
function TurnLayers({ turn, pages }: { turn: Turn; pages: Spread[] }) {
  const from = pages[turn.from];
  const to = pages[turn.to];
  const covered: Side = turn.dir === "next" ? "left" : "right";
  const revealed: Side = turn.dir === "next" ? "right" : "left";
  const frontSide: Side = turn.dir === "next" ? "right" : "left";
  const backSide: Side = turn.dir === "next" ? "left" : "right";

  return (
    <>
      <Half key={`rev-${turn.k}`} side={revealed} page={to} />
      <Half key={`cov-${turn.k}`} side={covered} page={to} />
      <Half key={`out-${turn.k}`} side={covered} page={from} fading />

      <div className={cn("sb-flap", turn.dir)} key={`flap-${turn.k}`}>
        <div className="sb-face front">
          <img className={cn("sb-half-img", frontSide)} src={from.src} alt="" draggable={false} />
        </div>
        <div className="sb-face back">
          <img className={cn("sb-half-img", backSide)} src={to.src} alt="" draggable={false} />
        </div>
      </div>
    </>
  );
}

function Half({
  side,
  page,
  fading = false,
}: {
  side: Side;
  page: Spread;
  fading?: boolean;
}) {
  return (
    <div className={cn("sb-half", side, fading && "sb-out")} aria-hidden="true">
      <img className={cn("sb-half-img", side)} src={page.src} alt="" draggable={false} />
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 14 44" width="12" height="38" fill="none" aria-hidden="true">
      <polyline
        points={dir === "left" ? "11,3 3,22 11,41" : "3,3 11,22 3,41"}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
