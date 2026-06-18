// Animated brand mark for "מנוע תהודה" (Resonance Engine): three concentric
// half-rings that rotate — adjacent layers spin in opposite directions — around
// a softly pulsing core, set in the brand gradient tile. Reused by the header
// and login screen. Honors prefers-reduced-motion (static fallback).
//
// Radii stay well inside the 100x100 viewBox (max ~34 + stroke) so nothing is
// clipped by the rounded tile, and the SVG uses overflow-visible for the round
// stroke caps. dasharray "C/2 C/2" (C = 2πr) draws a clean semicircle per ring.
export default function BrandMark({ size = 42, className = "" }) {
  // fill-box + center keeps each group spinning around the icon's middle.
  const groupStyle = { transformBox: "fill-box", transformOrigin: "center" };

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-xl shadow-[0_10px_28px_-8px_rgba(124,58,237,0.75)] ${className}`}
      style={{ width: size, height: size, background: "linear-gradient(135deg,#6366f1,#a855f7)" }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        className="h-[66%] w-[66%] overflow-visible"
        fill="none"
        stroke="white"
        strokeLinecap="round"
      >
        {/* outer ring — clockwise */}
        <g className="animate-spin-slow motion-reduce:animate-none" style={groupStyle}>
          <circle cx="50" cy="50" r="34" strokeWidth="4" strokeOpacity="0.4" strokeDasharray="107 107" />
        </g>
        {/* middle ring — counter-clockwise */}
        <g className="animate-spin-slow-reverse motion-reduce:animate-none" style={groupStyle}>
          <circle cx="50" cy="50" r="23" strokeWidth="4" strokeOpacity="0.7" strokeDasharray="72 72" />
        </g>
        {/* inner ring — clockwise */}
        <g className="animate-spin-slow motion-reduce:animate-none" style={groupStyle}>
          <circle cx="50" cy="50" r="13" strokeWidth="4" strokeOpacity="0.95" strokeDasharray="41 41" />
        </g>
        {/* pulsing core */}
        <circle cx="50" cy="50" r="5" fill="white" stroke="none" className="animate-pulse motion-reduce:animate-none" />
      </svg>
    </div>
  );
}
