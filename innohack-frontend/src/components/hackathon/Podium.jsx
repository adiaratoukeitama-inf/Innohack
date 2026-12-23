import { Trophy } from "lucide-react";
import { formatMontant } from "../../utils/montants";

// Ordre d'affichage classique d'un podium : 2e, 1er, 3e
const MARCHES = [
  { rang: 2, hauteur: "h-24", classes: "bg-ciel text-nuit", ordre: "order-1" },
  { rang: 1, hauteur: "h-36", classes: "bg-white text-nuit", ordre: "order-2" },
  { rang: 3, hauteur: "h-16", classes: "bg-menthe text-nuit", ordre: "order-3" },
];

function enFrancais(nombre) {
  return nombre.toFixed(2).replace(".", ",");
}

/** lignes : le classement ; prix : les prix du hackathon (facultatif). */
export default function Podium({ lignes, prix = [] }) {
  return (
    <ol className="grid grid-cols-3 items-end gap-3" aria-label="Podium">
      {MARCHES.map(({ rang, hauteur, classes, ordre }) => {
        const ligne = lignes.find((l) => l.rang === rang);
        const recompense = prix.find((p) => p.rang === rang);
        return (
          <li key={rang} className={`flex flex-col items-center gap-2 text-center ${ordre}`}>
            {ligne ? (
              <>
                {rang === 1 && <Trophy size={24} className="text-emeraude" aria-hidden="true" />}
                <p className="titre line-clamp-2 text-xs font-bold leading-tight">{ligne.projetTitre}</p>
                <p className="line-clamp-1 text-xs text-texte-doux">{ligne.equipeNom}</p>
                {recompense?.montant != null && (
                  <p className="text-xs font-semibold text-emeraude">{formatMontant(recompense.montant)}</p>
                )}
              </>
            ) : (
              <p className="text-xs text-texte-pale">—</p>
            )}
            <div className={`flex w-full flex-col items-center justify-center rounded-t-xl ${hauteur} ${classes}`}>
              <span className="titre text-2xl font-extrabold">{rang}</span>
              {ligne && <span className="text-[11px] font-medium tabular-nums">{enFrancais(ligne.moyenne)} / 20</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}