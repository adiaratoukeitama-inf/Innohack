import { BrainCircuit, Bus, Coins, GraduationCap, HeartPulse, Leaf, Lightbulb, Sprout } from "lucide-react";

// Mots-cles (sans accents) -> icone
const CORRESPONDANCES = [
  [["sante", "medec", "medical", "patient"], HeartPulse],
  [["ia", "intelligence", "data", "donnee"], BrainCircuit],
  [["agri", "recolte", "ferme"], Sprout],
  [["environnement", "durable", "climat", "energie", "vert"], Leaf],
  [["finance", "fintech", "banque", "budget"], Coins],
  [["education", "edtech", "apprent", "ecole"], GraduationCap],
  [["mobilite", "transport", "ville", "urbain"], Bus],
];

function sansAccents(texte) {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function iconeDuTheme(theme, titre) {
  const texte = sansAccents(`${theme ?? ""} ${titre ?? ""}`);
  const trouve = CORRESPONDANCES.find(([motsCles]) =>
    motsCles.some((mot) => new RegExp(`\\b${mot}`).test(texte))
  );
  return trouve ? trouve[1] : Lightbulb;
}

/** Grande icone discrete, a la place d'une photo absente. */
export default function IconeTheme({ theme, titre, taille = 72 }) {
  const Icone = iconeDuTheme(theme, titre);
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <span className="flex items-center justify-center rounded-full bg-foret-fonce/40 p-6 ring-1 ring-sauge/20">
        <Icone size={taille} strokeWidth={1.25} className="text-sauge-clair/80" />
      </span>
    </div>
  );
}