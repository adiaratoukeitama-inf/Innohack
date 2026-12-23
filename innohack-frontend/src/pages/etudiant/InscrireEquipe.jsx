import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { trouverHackathon } from "../../api/hackathonApi";
import { mesEquipes } from "../../api/equipeApi";
import { inscrireEquipe } from "../../api/inscriptionApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { formatPeriode } from "../../utils/dates";
import { formatMontant } from "../../utils/montants";
import Bouton from "../../components/ui/Bouton";
import LienBouton from "../../components/ui/LienBouton";
import Chargement from "../../components/ui/Chargement";

export default function InscrireEquipe() {
  const { hackathonId } = useParams();
  const { utilisateur } = useAuth();
  const navigate = useNavigate();

  const [hackathon, setHackathon] = useState(null);
  const [equipesChef, setEquipesChef] = useState([]);
  const [choix, setChoix] = useState(null);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    Promise.all([trouverHackathon(hackathonId), mesEquipes()])
      .then(([h, equipes]) => {
        setHackathon(h);
        const miennes = equipes.filter((e) => e.chefId === utilisateur.id);
        setEquipesChef(miennes);
        setChoix(miennes.find((e) => e.nombreMembres >= 2)?.id ?? null);
      })
      .catch((e) => setErreur(messageErreur(e)));
  }, [hackathonId, utilisateur.id]);

  async function inscrire() {
    setEnvoi(true);
    setErreur("");
    try {
      await inscrireEquipe(choix, hackathon.id);
      navigate("/etudiant", {
        state: { message: `Votre demande pour « ${hackathon.titre} » est envoyée. L'administrateur va l'examiner.` },
      });
    } catch (e) {
      setErreur(messageErreur(e));
      setEnvoi(false);
    }
  }

  if (!hackathon && !erreur) return <Chargement />;

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      {hackathon && (
        <Link to={`/hackathons/${hackathon.id}`} className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
          <ArrowLeft size={16} aria-hidden="true" />
          {hackathon.titre}
        </Link>
      )}

      <h1 className="titre mt-4 text-3xl font-extrabold">Inscrire mon équipe</h1>
      {hackathon && (
        <p className="mt-2 text-texte-doux">
          {hackathon.titre} · {formatPeriode(hackathon.dateDebut, hackathon.dateFin)}
          {hackathon.cagnotte > 0 && <span className="text-emeraude"> · {formatMontant(hackathon.cagnotte)} à gagner</span>}
        </p>
      )}

      <div className="carte mt-8 flex flex-col gap-6 p-8">
        {hackathon && hackathon.statut !== "OUVERT" && (
          <p className="text-texte-doux">Les inscriptions à ce hackathon sont fermées.</p>
        )}

        {hackathon?.statut === "OUVERT" && equipesChef.length === 0 && (
          <div className="flex flex-col items-start gap-4">
            <p className="text-texte-doux">Seul un chef d'équipe peut inscrire son équipe. Créez votre équipe pour participer.</p>
            <LienBouton to="/etudiant/equipes/nouvelle" icone={ArrowRight}>
              Créer une équipe
            </LienBouton>
          </div>
        )}

        {hackathon?.statut === "OUVERT" && equipesChef.length > 0 && (
          <>
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">Quelle équipe inscrire ?</legend>
              <div className="flex flex-col gap-3">
                {equipesChef.map((equipe) => {
                  const tropPetite = equipe.nombreMembres < 2;
                  return (
                    <label
                      key={equipe.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border-[1.5px] border-ligne p-4 transition-colors
                        has-[:checked]:border-emeraude has-[:checked]:bg-emeraude/10
                        has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emeraude/40
                        ${tropPetite ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-ligne-forte"}`}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="equipe"
                          value={equipe.id}
                          checked={choix === equipe.id}
                          disabled={tropPetite}
                          onChange={() => setChoix(equipe.id)}
                          className="accent-emeraude"
                        />
                        <span className="font-semibold">{equipe.nom}</span>
                      </span>
                      <span className="text-sm text-texte-doux">
                        {tropPetite ? "Au moins 2 membres requis" : `${equipe.nombreMembres} membres`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {erreur && (
              <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
                {erreur}
              </p>
            )}

            <div>
              <Bouton onClick={inscrire} disabled={!choix || envoi} icone={ArrowRight}>
                {envoi ? "Envoi..." : "Envoyer la demande"}
              </Bouton>
            </div>
          </>
        )}

        {erreur && !hackathon && (
          <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
            {erreur}
          </p>
        )}
      </div>
    </div>
  );
}