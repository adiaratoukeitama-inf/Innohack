const COULEURS = [
  "bg-emeraude text-nuit",
  "bg-ciel text-nuit",
  "bg-menthe text-nuit",
  "bg-white/15 text-texte",
];

export default function Avatar({ prenom, nom, index = 0, taille = "h-9 w-9" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex ${taille} shrink-0 items-center justify-center rounded-full text-xs font-medium ring-2 ring-nuit ${
        COULEURS[Math.abs(index) % COULEURS.length]
      }`}
    >
      {prenom[0]}
      {nom[0]}
    </span>
  );
}