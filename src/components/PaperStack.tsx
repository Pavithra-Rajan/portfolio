import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { PaperPile } from "@/components/PaperPile";
import { paperDisplay, paperSections, type Paper, type PaperSection } from "@/data/papers";

export type StackItem =
  | { kind: "divider"; section: PaperSection; key: string }
  | { kind: "paper"; section: PaperSection; paper: Paper; key: string };

// Divider first, then its papers, for every section — the order of the file.
const items: StackItem[] = paperSections.flatMap((section) => [
  { kind: "divider" as const, section, key: `${section.id}-divider` },
  ...section.papers.map((paper, i) => ({
    kind: "paper" as const,
    section,
    paper,
    key: `${section.id}-${i}`,
  })),
]);

const totalPapers = paperSections.reduce((n, s) => n + s.papers.length, 0);

// ---- 3D accordion geometry (px, at scale 1) ----
const SCENE_W = 600; // includes side room so a pulled-out end sheet is not clipped
const SCENE_H = 365;
const PIVOT_Y = 268; // pivot height from the top of the scene
const DEPTH = 150; // how deep (front to back) each sheet is
const CARD_R = 215; // how far a sheet reaches from the pivot
const DIVIDER_R = 236;
const INSET = 36; // sheets start this far out, hidden behind the pleats
const PLEAT_R = 62; // small pleated gusset holding the sheets at the pivot
const PLEAT_THICKNESS = 8;
const SWEEP = 146; // degrees the fan opens
const COVER_R = 246; // stiff covers, a little taller than the dividers
const COVER_ANGLE = SWEEP / 2 + 5;
const COVER_LAYERS = 5; // stacked planes give the board its thickness

// Leave an empty slot between sections so each divider reads as its own block
const slotOf: number[] = [];
{
  let slot = 0;
  items.forEach((it, i) => {
    if (it.kind === "divider" && i > 0) slot += 1;
    slotOf.push(slot);
    slot += 1;
  });
}
const SLOTS = slotOf[slotOf.length - 1] + 1;
const STEP = SWEEP / (SLOTS - 1);
const angleOf = (i: number) => -SWEEP / 2 + slotOf[i] * STEP;

// Same spine colours, in the same order, as the books on the shelf
const sheetColors = [1, 4, 2, 6, 3, 5].map((n) => `hsl(var(--spine-${n}))`);
const tilt = (i: number) => ((i * 37) % 7) - 3; // -3..3

const face: CSSProperties = { position: "absolute", backfaceVisibility: "visible" };

// Fan-shaped outline of the gusset, with one scallop point per pleat
const gussetClip = (() => {
  const points = [`${PLEAT_R}px ${PLEAT_R}px`];
  const steps = SLOTS * 2;
  for (let k = 0; k <= steps; k++) {
    const a = ((-COVER_ANGLE + (2 * COVER_ANGLE * k) / steps) * Math.PI) / 180;
    const radius = k % 2 ? PLEAT_R : PLEAT_R - 3;
    points.push(`${(PLEAT_R + radius * Math.sin(a)).toFixed(2)}px ${(PLEAT_R - radius * Math.cos(a)).toFixed(2)}px`);
  }
  return `polygon(${points.join(", ")})`;
})();

// The case: a stiff board at each end of the fan, hinged at the pivot
function Covers() {
  return (
    <>
      {[-1, 1].flatMap((side) =>
        Array.from({ length: COVER_LAYERS }, (_, k) => {
          const outer = k === COVER_LAYERS - 1;
          return (
            <div
              key={`${side}-${k}`}
              aria-hidden
              style={{
                ...face,
                width: DEPTH + 2,
                height: COVER_R,
                left: -(DEPTH + 2) / 2,
                top: -COVER_R,
                transformOrigin: "50% 100%",
                transform: `rotateZ(${side * COVER_ANGLE}deg) translateX(${side * k}px) rotateY(90deg)`,
                borderRadius: "6px 6px 0 0",
                background: k === 0 || outer ? "hsl(var(--case))" : "hsl(var(--case-edge))",
                boxShadow: k === 0 || outer ? "inset 0 0 0 1.5px hsl(var(--case-edge))" : undefined,
                pointerEvents: "none",
              }}
            />
          );
        }),
      )}
    </>
  );
}

function AccordionFan({
  current,
  onPick,
}: {
  current: number;
  onPick: (i: number) => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [tiltX, setTiltX] = useState(0);
  const [tiltY, setTiltY] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / SCENE_W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Gentle parallax: the file turns a little toward the pointer
  const onMove = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTiltY(((e.clientX - r.left) / r.width - 0.5) * 16);
    setTiltX(((e.clientY - r.top) / r.height - 0.5) * -8);
  };

  // Shared by the sheets and the gusset so both turn together
  const pivotStyle: CSSProperties = {
    left: SCENE_W / 2 + 10,
    top: PIVOT_Y,
    width: 0,
    height: 0,
    transformStyle: "preserve-3d",
    transform: `rotateX(${-14 + tiltX * 0.6}deg) rotateY(${-28 + tiltY * 0.6}deg)`,
  };

  return (
    <div ref={wrapRef} className="w-full select-none overflow-x-clip" style={{ height: SCENE_H * scale }}>
      <div
        className="relative mx-auto origin-top-left"
        style={{ width: SCENE_W, height: SCENE_H, transform: `scale(${scale})`, perspective: 1100 }}
        onPointerMove={onMove}
        onPointerLeave={() => {
          setTiltX(0);
          setTiltY(0);
        }}
      >
        {/* Soft shadow on the table */}
        <div
          aria-hidden
          className="absolute rounded-[50%] bg-black/30 blur-xl"
          style={{ left: 90, right: 90, top: PIVOT_Y + 6, height: 44 }}
        />

        {/* The 3D object. Origin = the pivot, centred in depth. */}
        <div
          className="absolute transition-transform duration-500 ease-out"
          style={pivotStyle}
        >
          <Covers />

          {/* Sheets, each a plane through the front-to-back axis */}
          {items.map((item, i) => {
            const isDivider = item.kind === "divider";
            const active = i === current;
            const a = angleOf(i);
            const lift = active ? 46 : hovered === i ? 16 : 0;
            const len = (isDivider ? DIVIDER_R : CARD_R) - INSET;
            const bg = isDivider ? "hsl(var(--paper))" : sheetColors[i % sheetColors.length];
            // Light from the upper left: sheets leaning right fall into shade
            const shade = 0.02 + 0.14 * ((a + SWEEP / 2) / SWEEP);
            const label = item.kind === "divider" ? `${item.section.label} divider` : item.paper.title;
            return (
              <button
                key={item.key}
                onClick={() => onPick(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                aria-label={label}
                aria-current={active}
                title={label}
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-annotate"
                style={{
                  ...face,
                  width: DEPTH,
                  height: len,
                  left: -DEPTH / 2,
                  top: -INSET - len,
                  transformOrigin: `50% ${len + INSET}px`,
                  transform: `rotateZ(${a}deg) translateY(${-lift}px) rotateY(90deg)`,
                  transition: "transform 380ms cubic-bezier(.2,.8,.2,1)",
                  background: bg,
                  borderRadius: "2px 2px 0 0",
                  boxShadow: active
                    ? "inset 0 0 0 2.5px hsl(var(--annotate))"
                    : "inset 0 0 0 2px hsl(var(--ink-light))",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                {/* Printed cover detail */}
                {!isDivider && (
                  <span aria-hidden className="absolute inset-x-3 top-3 block space-y-1.5" style={{ opacity: 0.7 }}>
                    <span className="block h-[5px] w-3/5" style={{ background: "hsl(var(--ink-faded))" }} />
                    <span className="block h-[2px] w-4/5" style={{ background: "hsl(var(--ink-faded))", opacity: 0.6 }} />
                    <span className="block h-[2px] w-2/5" style={{ background: "hsl(var(--ink-faded))", opacity: 0.6 }} />
                  </span>
                )}
                {/* Index tab on dividers */}
                {isDivider && (
                  <span
                    className={`absolute -top-6 h-6 px-2 rounded-t-md border border-b-0 border-black/20 ${item.section.color}
                      flex items-center font-mono text-[10px] font-semibold tracking-wider uppercase text-ink whitespace-nowrap`}
                    style={{ left: item.section.id === paperSections[0].id ? 12 : 70 }}
                  >
                    {item.section.tab}
                  </span>
                )}
                {/* Shading */}
                <span
                  aria-hidden
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `linear-gradient(0deg, rgba(0,0,0,${shade + 0.15}), rgba(0,0,0,${shade}))`,
                  }}
                />
              </button>
            );
          })}

        </div>

        {/* Pleated gusset: stacked layers give it thickness. It is always frontmost, so it
            gets its own 3D context; sharing one lets edge-on sheets bleed through it. */}
        <div
          aria-hidden
          className="absolute pointer-events-none transition-transform duration-500 ease-out"
          style={pivotStyle}
        >
          {Array.from({ length: PLEAT_THICKNESS }, (_, k) => {
            const z = DEPTH / 2 + 6 + k;
            const front = k === PLEAT_THICKNESS - 1;
            return (
              <div
                key={`pleat-${k}`}
                aria-hidden
                style={{
                  ...face,
                  width: PLEAT_R * 2,
                  height: PLEAT_R,
                  left: -PLEAT_R,
                  top: -PLEAT_R,
                  clipPath: gussetClip,
                  transform: `translateZ(${z}px)`,
                  pointerEvents: "none",
                  background: front
                    ? `repeating-conic-gradient(from ${-COVER_ANGLE}deg at 50% 100%,
                        hsl(var(--pleat)) 0deg ${COVER_ANGLE / SLOTS}deg,
                        hsl(var(--pleat-fold)) ${COVER_ANGLE / SLOTS}deg ${(2 * COVER_ANGLE) / SLOTS}deg)`
                    : "hsl(var(--pleat-edge))",
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SheetBody({ item, index }: { item: StackItem; index: number }) {
  if (item.kind === "divider") {
    return (
      <div className="h-full flex flex-col justify-between p-5">
        <p className="font-mono text-[10px] tracking-widest uppercase text-ink-light">// divider</p>
        <div>
          <h3 className="font-mono text-xl sm:text-2xl font-medium text-ink leading-tight">{item.section.label}</h3>
          <p className="font-mono text-xs text-ink-light mt-1.5">{item.section.course}</p>
        </div>
        <p className="flex items-center gap-1.5 font-mono text-xs text-ink-light">
          {item.section.papers.length} papers behind this tab <ArrowRight aria-hidden className="w-3.5 h-3.5" />
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 font-mono text-[10px] tracking-widest uppercase text-ink-faded">
          // {item.section.label}
        </p>
        {/* Sticky note, now a small tab on the label line */}
        <span
          className="flex-shrink-0 bg-spine-2 shadow-sm px-2 py-1 font-mono italic text-[11px] text-ink whitespace-nowrap"
          style={{ transform: `rotate(${tilt(index) + 2}deg)` }}
        >
          {item.paper.note}
        </span>
      </div>
      <h3 className="mt-2.5 font-mono text-sm sm:text-base font-medium text-ink leading-snug line-clamp-6">
        <span className="paper-highlight">{item.paper.title}</span>
      </h3>
    </div>
  );
}

export function PaperStack() {
  const [current, setCurrent] = useState(0);

  const goTo = useCallback((next: number) => {
    setCurrent(((next % items.length) + items.length) % items.length);
  }, []);

  // Arrow keys walk through the file
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        goTo(current + 1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        goTo(current - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, goTo]);

  const currentItem = items[current];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 lg:sticky lg:top-24 self-start">
        {paperDisplay === "pile" ? (
          <PaperPile items={items} current={current} onPick={goTo} />
        ) : (
          <AccordionFan current={current} onPick={goTo} />
        )}

        {/* The sheet pulled out of the file */}
        <div
          key={currentItem.key}
          className={`mt-2 h-[192px] sm:h-[148px] overflow-hidden rounded-sm border shadow-lg animate-fade-in-up
            ${currentItem.kind === "divider" ? `${currentItem.section.color} border-ink-light` : "bg-paper border-ink-faded/40"}`}
        >
          <SheetBody item={currentItem} index={current} />
        </div>

        {/* Controls */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button className="key" onClick={() => goTo(current - 1)} aria-label="Previous sheet">
            <ArrowLeft aria-hidden className="w-4 h-4" />
          </button>
          <span className="font-mono text-xs text-muted-foreground w-20 text-center">
            {current + 1} / {items.length}
          </span>
          <button className="key" onClick={() => goTo(current + 1)} aria-label="Next sheet">
            <ArrowRight aria-hidden className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* The list */}
      <aside className="space-y-10">
        {paperSections.map((section) => {
          const dividerIndex = items.findIndex(
            (it) => it.kind === "divider" && it.section.id === section.id,
          );
          return (
            <section key={section.id}>
              <button onClick={() => goTo(dividerIndex)} className="flex items-center gap-3 mb-4 group">
                <span className={`w-3 h-5 ${section.color} border border-ink-light rounded-r-sm`} />
                <span className="text-sm text-muted-foreground font-mono tracking-wider uppercase group-hover:text-foreground transition-colors">
                  // {section.label}
                </span>
              </button>
              <ol className="space-y-1.5">
                {section.papers.map((paper, i) => {
                  const itemIndex = dividerIndex + 1 + i;
                  const active = itemIndex === current;
                  return (
                    <li key={paper.title}>
                      <button
                        onClick={() => goTo(itemIndex)}
                        className={`w-full flex gap-3 text-left font-mono text-sm leading-relaxed transition-colors
                          ${active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        <span className="flex-shrink-0 w-6 text-ink-faded">
                          {active ? <ChevronRight aria-hidden className="w-4 h-4 mt-[0.2rem] text-annotate" /> : String(i + 1).padStart(2, "0")}
                        </span>
                        {/* Inline inner span so the highlighter stroke runs under every wrapped line */}
                        <span>
                          <span className={active ? "paper-highlight" : ""}>{paper.title}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
        <p className="flex items-center gap-1.5 pt-6 border-t border-border text-sm text-muted-foreground font-mono">
          // {totalPapers} papers in the file.
          <ArrowLeft aria-hidden className="w-3.5 h-3.5" />
          <ArrowRight aria-hidden className="w-3.5 h-3.5" /> to flip.
        </p>
      </aside>
    </div>
  );
}
