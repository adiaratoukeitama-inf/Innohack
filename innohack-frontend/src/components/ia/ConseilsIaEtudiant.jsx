import { useState } from "react";
import { Sparkles } from "lucide-react";
import { conseilsIa } from "../../api/inscriptionApi";
import { messageErreur } from "../../api/client";
import Bouton from "../ui/Bouton";
import TexteIa from "./TexteIa";

const LONGUEUR_MIN = 50;

/** titre et description : le brouillon en cours de saisie dans le formulaire de depot. */
export default function ConseilsIaEtudiant({ inscriptionId, titre, description }) {
  const [conseils, setConseils] = useState(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const assezLong = (description ?? "").trim().length >= LONGUEUR_MIN && (titre ?? "").trim().length > 0;

  async function demander() {
    setChargement(true);
    setErreur("");
    try {
      setConseils(await conseilsIa(inscriptionId, titre.trim(), description.trim()));
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-emeraude/40 bg-emeraude/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles size={17} className="text-emeraude" aria-hidden="true" />
          Améliorer ma description avec l'IA
        </p>
        <Bouton type="button" variante="secondaire" onClick={demander} disabled={!assezLong || chargement}>
          {chargement ? "Analyse..." : conseils ? "Nouveaux conseils" : "Demander des conseils"}
        </Bouton>
      </div>

      {!assezLong && !conseils && (
        <p className="text-xs text-texte-doux">
          Écrivez d'abord un titre et au moins {LONGUEUR_MIN} caractères de description.
        </p>
      )}

      {erreur && (
        <p role="alert" className="text-sm text-alerte">
          {erreur}
        </p>
      )}

      {conseils && !chargement && (
        <>
          <TexteIa texte={conseils} />
          <p className="text-[11px] text-texte-pale">
            Conseils générés par IA à partir des critères du jury. Votre description reste la vôtre : à vous de choisir
            ce que vous gardez.
          </p>
        </>
      )}
    </div>
  );
}