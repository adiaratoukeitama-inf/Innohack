export default function BarreProgression({ valeur, total, libelle }) {
  const pourcentage = total === 0 ? 0 : Math.round((valeur / total) * 100);
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-white/10"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={valeur}
      aria-label={libelle}
    >
      <div
        className="h-full rounded-full bg-emeraude transition-[width] duration-700 ease-out"
        style={{ width: `${pourcentage}%` }}
      />
    </div>
  );
}