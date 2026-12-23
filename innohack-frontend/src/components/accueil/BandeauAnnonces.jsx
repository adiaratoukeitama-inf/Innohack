import { Link } from "react-router-dom";
import { delaiCarte } from "../../utils/hackathon";
import { formatMontant } from "../../utils/montants";

function texteAnnonce(h) {
  const delai = delaiCarte(h);
  const morceaux = [
    h.statut === "OUVERT" ? "Inscriptions ouvertes" : "En cours",
    delai?.texte,
    h.cagnotte > 0 ? `${formatMontant(h.cagnotte)} à gagner` : null,
  ];
  return morceaux.filter(Boolean).join(" · ");
}

/** Fil d'actualite des hackathons ouverts et en cours, qui defile en continu. */
export default function BandeauAnnonces({ hackathons }) {
  const annonces = hackathons.filter((h) => h.statut !== "TERMINE");
  if (annonces.length === 0) return null;

  // La liste est affichee deux fois a la suite : quand la premiere sort a gauche,
  // la seconde a pris exactement sa place, et l'animation boucle sans coupure.
  const elements = [...annonces, ...annonces];

  return (
    <div
      className="group relative overflow-hidden border-b border-ligne bg-emeraude/10
        [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]
        motion-reduce:overflow-x-auto"
      aria-label="Annonces des hackathons"
    >
      <ul
        className="flex w-max animate-defile gap-12 py-2.5 group-hover:[animation-play-state:paused] motion-reduce:animate-none"
        style={{ animationDuration: `${Math.max(20, annonces.length * 10)}s` }}
      >
        {elements.map((h, index) => {
          const copie = index >= annonces.length;
          return (
            <li key={`${h.id}-${index}`} aria-hidden={copie} className="flex items-center whitespace-nowrap text-sm">
              <Link
                to={`/hackathons/${h.id}`}
                tabIndex={copie ? -1 : undefined}
                className="flex items-center gap-2 text-texte-doux transition-colors hover:text-texte"
              >
                <span
                  className={`h-2 w-2 rounded-full ${h.statut === "EN_COURS" ? "animate-pulse bg-emeraude" : "bg-ciel"}`}
                  aria-hidden="true"
                />
                <span className="titre text-[11px] font-bold text-texte">{h.titre}</span>
                <span>{texteAnnonce(h)}</span>
                <span className="text-ciel">↗</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}