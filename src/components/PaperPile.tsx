import { useLayoutEffect, useRef, useState } from "react";
import type { StackItem } from "@/components/PaperStack";

// ---- Pile geometry (px, at scale 1) ----
// Cropped tight around the pile plus one pulled-out sheet, so it fills the column
const SCENE_W = 440;
const SCENE_H = 352;
const SHEET_W = 200;
const SHEET_H = 258;
const GAP = 3.6; // height between sheets
const PULL = 112; // how far the current sheet slides out
const NUDGE = 20; // hover

// ---- Falling in on load (ms) ----
const FALL = 520; // one sheet's drop
const FALL_SPREAD = 1100; // from the first sheet let go to the last

const sheetColors = [1, 4, 2, 6, 3, 5].map((n) => `hsl(var(--spine-${n}))`);

// Deterministic mess, so the pile looks hand-stacked but never reshuffles
const jitter = (i: number, seed: number, range: number) => {
  const n = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return (n - Math.floor(n) - 0.5) * 2 * range;
};

export function PaperPile({
  items,
  current,
  onPick,
}: {
  items: StackItem[];
  current: number;
  onPick: (i: number) => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  // The top sheet waits for the pile to land before it slides out
  const [reduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [landed, setLanded] = useState(reduceMotion);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1.25, entry.contentRect.width / SCENE_W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="-mx-4 sm:mx-0 select-none" style={{ height: SCENE_H * scale }}>
      <div
        className="relative left-1/2 origin-top-left"
        style={{ width: SCENE_W, height: SCENE_H, transform: `scale(${scale}) translateX(-50%)`, perspective: 1600, perspectiveOrigin: "230px 156px" }}
      >
        <div
          className="absolute"
          style={{
            left: 265,
            top: 196,
            width: 0,
            height: 0,
            transformStyle: "preserve-3d",
            transform: "rotateX(54deg) rotateZ(-28deg)",
          }}
        >
          {/* Shadow on the table */}
          <div
            aria-hidden
            className="absolute bg-black/15 blur-lg"
            style={{ width: SHEET_W + 8, height: SHEET_H + 8, left: -SHEET_W / 2 - 12, top: -SHEET_H / 2 + 4 }}
          />

          {items.map((item, i) => {
            const isDivider = item.kind === "divider";
            const active = i === current;
            const slide = i === 0 && !landed ? 0 : active ? PULL : hovered === i ? NUDGE : 0;
            const label = item.kind === "divider" ? `${item.section.label} divider` : item.paper.title;
            const x = isDivider ? 0 : jitter(i, 1, 6);
            const y = isDivider ? 0 : jitter(i, 2, 6);
            const turn = isDivider ? 0 : jitter(i, 3, 3.5);
            // Bottom sheet lands first
            const delay = ((items.length - 1 - i) / Math.max(1, items.length - 1)) * FALL_SPREAD;
            return (
              <button
                key={item.key}
                onAnimationEnd={i === 0 ? () => setLanded(true) : undefined}
                onClick={() => onPick(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                aria-label={label}
                aria-current={active}
                title={label}
                className={`absolute block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ink
                  ${isDivider ? item.section.color : ""}`}
                style={{
                  width: SHEET_W,
                  height: SHEET_H,
                  left: -SHEET_W / 2,
                  top: -SHEET_H / 2,
                  padding: 0,
                  // First item on top, like the order of the list
                  transform: `translate3d(${x - slide}px, ${y}px, ${(items.length - i) * GAP}px) rotateZ(${turn}deg)`,
                  transition: "transform 420ms cubic-bezier(.2,.8,.2,1)",
                  // Animates `translate`/`rotate`, so it stacks with the transform above
                  animation: reduceMotion ? undefined : `paper-fall ${FALL}ms ${delay}ms backwards`,
                  ["--fall-x" as string]: `${jitter(i, 4, 50)}px`,
                  ["--fall-turn" as string]: `${jitter(i, 5, 22)}deg`,
                  backgroundColor: isDivider ? undefined : sheetColors[i % sheetColors.length],
                  boxShadow: active
                    ? "inset 0 0 0 1.75px hsl(var(--ink))"
                    : "inset 0 0 0 1px hsl(var(--ink-light))",
                }}
              >
                {item.kind === "divider" ? (
                  <>
                    {/* Dividers inside the pile only half slide out, so their label is set smaller */}
                    <span
                      className={`absolute font-mono font-medium leading-tight text-ink
                        ${i === 0 ? "left-5 right-5 top-6 text-xl" : "left-4 top-4 w-[92px] text-[13px]"}`}
                    >
                      {item.section.label}
                    </span>
                    {/* Index tab, sticking out of the front of the pile */}
                    <span
                      aria-hidden
                      className={`absolute top-full h-7 px-3 rounded-b-md border border-t-0 border-ink-light ${item.section.color}
                        flex items-center font-mono text-[12px] font-semibold tracking-wider uppercase text-ink whitespace-nowrap`}
                      style={{ left: i === 0 ? 14 : 96 }}
                    >
                      {item.section.tab}
                    </span>
                  </>
                ) : (
                  <span aria-hidden className="absolute inset-4 block overflow-hidden">
                    {/* Narrow title so it stays readable on the part that slides out */}
                    <span className="block w-[86px] font-mono text-[10px] font-medium leading-tight text-ink line-clamp-6">
                      {item.paper.title}
                    </span>
                    <span
                      className="mt-3 block h-full opacity-40"
                      style={{
                        background:
                          "repeating-linear-gradient(hsl(var(--ink-faded)) 0 2px, transparent 2px 8px)",
                      }}
                    />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
