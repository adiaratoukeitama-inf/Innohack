import { useState } from "react";
import { Sparkles } from "lucide-react";
import { resumeIa } from "../../api/jugeApi";
import { messageErreur } from "../../api/client";
import Bouton from "../ui/Bouton";
import TexteIa from "./TexteIa";

export default function ResumeIaJuge({ soumissionId }) {
  const [resume, setResume] = useState(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  async function generer() {
    setChargement(true);
    setErreur("");
    try {
      setResume(await resumeIa(soumissionId));
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border-[1.5px] border-emeraude/40 bg-emeraude/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles size={17} className="text-emeraude" aria-hidden="true" />
          Résumé par l'IA
        </h3>
        {!resume && (
          <Bouton variante="secondaire" onClick={generer} disabled={chargement}>
            {chargement ? "Analyse en cours..." : "Générer le résumé"}
          </Bouton>
        )}
      </div>

      {!resume && !chargement && !erreur && (
        <p className="text-sm text-texte-doux">
          Un aperçu du projet en quelques secondes : points forts, points à vérifier, questions à poser à l'équipe.
        </p>
      )}

      {chargement && (
        <div className="flex flex-col gap-2" aria-label="Génération du résumé">
          <div className="h-3 w-3/4 animate-pulse rounded bg-white/10" />
          <div className="h-3 w-full animate-pulse rounded bg-white/10" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-white/10" />
        </div>
      )}

      {erreur && (
        <p role="alert" className="text-sm text-alerte">
          {erreur}
        </p>
      )}

      {resume && (
        <>
          <TexteIa texte={resume} />
          <p className="border-t border-ligne pt-3 text-[11px] text-texte-pale">
            Aide à la lecture générée par IA. Elle ne remplace pas votre évaluation : la note reste votre décision.
          </p>
        </>
      )}
    </div>
  );
}