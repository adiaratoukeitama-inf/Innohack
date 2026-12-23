import { Trophy } from "lucide-react";
import { STATUTS } from "../../utils/hackathon";

export default function BadgeStatut({ statut, className = "" }) {
  const { libelle, classes, point } = STATUTS[statut];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-titre text-[10px] font-bold uppercase tracking-wide ${classes} ${className}`}
    >
      {point ? (
        <span className={`h-1.5 w-1.5 rounded-full ${point}`} aria-hidden="true" />
      ) : (
        <Trophy size={12} aria-hidden="true" />
      )}
      {libelle}
    </span>
  );
}