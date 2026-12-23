import { useId } from "react";

const FORMES = {
  hexa: (a, b) => (
    <>
      <polygon points="50,4 92,28 92,72 50,96 8,72 8,28" fill={`url(#${a})`} opacity=".9" />
      <polygon points="50,24 74,38 74,62 50,76 26,62 26,38" fill="#03140F" opacity=".72" />
      <polygon points="50,4 92,28 74,38 50,24" fill="#fff" opacity=".45" />
      <polygon points="8,72 26,62 50,76 50,96" fill={`url(#${b})`} opacity=".75" />
      <polygon points="50,4 92,28 92,72 50,96 8,72 8,28" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".8" />
    </>
  ),
  tri: (a) => (
    <>
      <polygon points="50,6 96,90 4,90" fill={`url(#${a})`} opacity=".9" />
      <polygon points="50,34 74,78 26,78" fill="#03140F" opacity=".75" />
      <polygon points="50,6 96,90 74,78 50,34" fill="#fff" opacity=".4" />
      <polygon points="50,6 96,90 4,90" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".8" />
    </>
  ),
  cube: (a, b) => (
    <>
      <polygon points="50,6 92,28 50,50 8,28" fill="#fff" opacity=".75" />
      <polygon points="8,28 50,50 50,94 8,72" fill={`url(#${a})`} opacity=".9" />
      <polygon points="92,28 50,50 50,94 92,72" fill={`url(#${b})`} opacity=".9" />
      <polygon points="36,38 64,38 64,64 36,64" fill="#03140F" opacity=".55" />
    </>
  ),
};

/** Cristal irise decoratif. forme : "hexa", "tri" ou "cube". */
export default function Cristal({ forme = "hexa", taille = 120, rotation = 0, flotte = true, className = "" }) {
  const id = useId().replace(/:/g, "");
  const a = `${id}-a`;
  const b = `${id}-b`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${flotte ? "animate-flotte" : ""} ${className}`}
      style={{ "--r": `${rotation}deg`, transform: flotte ? undefined : `rotate(${rotation}deg)` }}
    >
      <svg width={taille} height={taille} viewBox="0 0 100 100" className="animate-irise">
        <defs>
          <linearGradient id={a} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".3" stopColor="#C2FFD0" />
            <stop offset=".6" stopColor="#F0FFF4" />
            <stop offset="1" stopColor="#A5D8FF" />
          </linearGradient>
          <linearGradient id={b} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#A5D8FF" />
            <stop offset=".5" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#7CF29A" />
          </linearGradient>
        </defs>
        {FORMES[forme](a, b)}
      </svg>
    </div>
  );
}