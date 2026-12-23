import { LoaderCircle } from "lucide-react";

export default function Chargement({ texte = "Chargement..." }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-texte-doux" role="status">
      <LoaderCircle size={18} className="animate-spin text-emeraude" aria-hidden="true" />
      {texte}
    </div>
  );
}