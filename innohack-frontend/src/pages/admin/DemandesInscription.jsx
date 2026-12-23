import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, X } from "lucide-react";
import { accepterInscription, demandesInscription, refuserInscription } from "../../api/adminApi";
import { messageErreur } from "../../api/client";
import Bouton from "../../components/ui/Bouton";
import Chargement from "../../components/ui/Chargement";

const ONGLETS = [
  ["EN_ATTENTE", "En attente"],
  ["ACCEPTEE", "Acceptées"],
  ["REFUSEE", "Refusées"],
];

const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default function DemandesInscription() {
  const [parametres, setParametres] = useSearchParams();
  const statut = parametres.get("statut") ?? "EN_ATTENTE";

  const [demandes, setDemandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [refusEnCours, setRefusEnCours] = useState(null);
  const [motif, setMotif] = useState("");

  useEffect(() => {
    let actif = true;
    setChargement(true);
    setErreur("");
    demandesInscription(statut)
      .then((d) => actif && setDemandes(d))
      .catch((e) => actif && setErreur(messageErreur(e)))
      .finally(() => actif && setChargement(false));
    return () => {
      actif = false;
    };
  }, [statut]);

  function retirer(demande, texte) {
    setDemandes((liste) => liste.filter((d) => d.id !== demande.id));
    setMessage(texte);
    setErreur("");
  }

  async function accepter(demande) {
    try {
      await accepterInscription(demande.id);
      retirer(demande, `${demande.equipeNom} participe maintenant à « ${demande.hackathonTitre} ».`);
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }

  async function confirmerRefus(demande) {
    try {
      await refuserInscription(demande.id, motif.trim() || null);
      retirer(demande, `La demande de ${demande.equipeNom} a été refusée.`);
      setRefusEnCours(null);
      setMotif("");
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Tableau de bord
      </Link>

      <h1 className="titre mt-4 text-3xl font-extrabold">Demandes d'inscription</h1>
      <p className="mt-2 text-texte-doux">Validez les équipes qui souhaitent participer.</p>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
        {ONGLETS.map(([valeur, libelle]) => (
          <button
            key={valeur}
            onClick={() => {
              setParametres({ statut: valeur });
              setMessage("");
            }}
            aria-pressed={statut === valeur}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
              statut === valeur ? "bg-white text-nuit" : "border-[1.5px] border-ligne text-texte-doux hover:border-emeraude hover:text-texte"
            }`}
          >
            {libelle}
          </button>
        ))}
      </div>

      {message && (
        <p role="status" className="mt-6 rounded-xl bg-emeraude/10 px-4 py-3 text-sm text-emeraude">
          {message}
        </p>
      )}
      {erreur && (
        <p role="alert" className="mt-6 rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
          {erreur}
        </p>
      )}

      <div className="mt-6">
        {chargement && <Chargement />}

        {!chargement && demandes.length === 0 && (
          <p className="carte px-6 py-16 text-center text-texte-doux">
            {statut === "EN_ATTENTE" ? "Aucune demande en attente. Tout est à jour." : "Aucune demande dans cette catégorie."}
          </p>
        )}

        <ul className="flex flex-col gap-4">
          {demandes.map((demande) => (
            <li key={demande.id} className="carte p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="titre text-base font-bold">{demande.equipeNom}</p>
                  <p className="mt-1 text-sm text-texte-doux">
                    {demande.nombreMembres} membres · pour{" "}
                    <Link to={`/hackathons/${demande.hackathonId}`} className="text-ciel hover:underline">
                      {demande.hackathonTitre}
                    </Link>
                  </p>
                  <p className="mt-1 text-xs text-texte-pale">Demande du {formatDate.format(new Date(demande.dateInscription))}</p>
                  {demande.motifRefus && <p className="mt-2 text-sm text-texte-doux">Motif : « {demande.motifRefus} »</p>}
                </div>

                {statut === "EN_ATTENTE" && refusEnCours !== demande.id && (
                  <div className="flex gap-2">
                    <Bouton variante="secondaire" icone={Check} onClick={() => accepter(demande)}>
                      Accepter
                    </Bouton>
                    <Bouton variante="danger" icone={X} onClick={() => setRefusEnCours(demande.id)}>
                      Refuser
                    </Bouton>
                  </div>
                )}
              </div>

              {refusEnCours === demande.id && (
                <div className="mt-4 flex flex-col gap-3 border-t border-ligne pt-4">
                  <label htmlFor={`motif-${demande.id}`} className="text-sm text-texte-doux">
                    Motif du refus (facultatif, visible par l'équipe)
                  </label>
                  <textarea
                    id={`motif-${demande.id}`}
                    rows={2}
                    maxLength={500}
                    value={motif}
                    onChange={(e) => setMotif(e.target.value)}
                    className="rounded-xl border-[1.5px] border-ligne bg-nuit/60 px-4 py-2.5 text-sm text-texte outline-none
                      focus:border-emeraude focus:ring-2 focus:ring-emeraude/25"
                  />
                  <div className="flex gap-2">
                    <Bouton variante="danger" onClick={() => confirmerRefus(demande)}>
                      Confirmer le refus
                    </Bouton>
                    <Bouton
                      variante="contour"
                      onClick={() => {
                        setRefusEnCours(null);
                        setMotif("");
                      }}
                    >
                      Annuler
                    </Bouton>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}