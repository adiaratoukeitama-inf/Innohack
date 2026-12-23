import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import { mesEquipes } from "../../api/equipeApi";
import { mesInscriptions } from "../../api/inscriptionApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { depotOuvert, phaseInscription, prochaineEtape } from "../../utils/etudiant";
import BlocSombre from "../../components/ui/BlocSombre";
import LienBouton from "../../components/ui/LienBouton";
import Avatar from "../../components/ui/Avatar";
import Chargement from "../../components/ui/Chargement";
import Cristal from "../../components/ui/Cristal";
import CompteARebours from "../../components/hackathon/CompteARebours";
import FrisePhases from "../../components/hackathon/FrisePhases";

function etatInscription(inscription) {
  if (inscription.statutInscription === "EN_ATTENTE") return { texte: "En attente de validation", classe: "text-ciel" };
  if (inscription.statutInscription === "REFUSEE") return { texte: "Demande non retenue", classe: "text-texte-pale" };

  const phase = phaseInscription(inscription);
  if (phase === 0) return { texte: "Acceptée · le hackathon n'a pas commencé", classe: "text-texte-doux" };
  if (phase === 1)
    return inscription.projetDepose
      ? { texte: "En cours · projet déposé", classe: "text-emeraude" }
      : { texte: "En cours · projet à déposer", classe: "text-emeraude" };
  if (phase === 2) return { texte: "Évaluation par le jury en cours", classe: "text-texte-doux" };
  return { texte: "Terminé · résultats disponibles", classe: "text-texte-doux" };
}

export default function TableauBordEtudiant() {
  const { utilisateur } = useAuth();
  const location = useLocation();

  const [equipes, setEquipes] = useState(null);
  const [inscriptions, setInscriptions] = useState(null);
  const [erreur, setErreur] = useState("");
  const message = location.state?.message;

  useEffect(() => {
    Promise.all([mesEquipes(), mesInscriptions()])
      .then(([e, i]) => {
        setEquipes(e);
        setInscriptions(i);
      })
      .catch((e) => setErreur(messageErreur(e)));
  }, []);

  if (erreur) return <p className="mx-auto max-w-6xl px-6 py-16 text-alerte">{erreur}</p>;
  if (!equipes || !inscriptions) return <Chargement />;

  const etape = prochaineEtape(equipes, inscriptions, utilisateur.id);
  const equipePrincipale = equipes[0];

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="titre animate-apparait text-3xl font-extrabold">Bonjour {utilisateur.prenom}</h1>
      <p className="mt-2 animate-apparait text-texte-doux [animation-delay:80ms]">
        {etape.titre === "Tout est en ordre" ? "Tout est en ordre aujourd'hui." : "Une chose à faire aujourd'hui."}
      </p>

      {message && (
        <p role="status" className="mt-6 rounded-xl bg-emeraude/10 px-4 py-3 text-sm text-emeraude">
          {message}
        </p>
      )}

      {/* Prochaine etape */}
      <BlocSombre className="mt-6 flex animate-apparait flex-col gap-6 p-8 [animation-delay:160ms]">
        <Cristal forme="tri" taille={130} rotation={14} className="absolute -right-4 -top-4 opacity-80" />

        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="flex max-w-xl flex-col gap-2">
            <span className="titre text-[11px] font-bold text-emeraude">
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emeraude" aria-hidden="true" />
              Prochaine étape
            </span>
            <h2 className="titre text-2xl font-extrabold">{etape.titre}</h2>
            <p className="text-texte-doux">{etape.texte}</p>
          </div>
          {etape.echeance && (
            <div>
              <p className="mb-2 text-sm text-texte-doux">Avant la date limite</p>
              <CompteARebours date={etape.echeance} />
            </div>
          )}
        </div>

        {etape.inscription && <FrisePhases phase={phaseInscription(etape.inscription)} />}

        <div className="relative">
          <LienBouton to={etape.lien} icone={ArrowRight}>
            {etape.action}
          </LienBouton>
        </div>
      </BlocSombre>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        {/* Mon equipe */}
        <section className="carte flex animate-apparait flex-col gap-4 p-6 [animation-delay:260ms]">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="titre text-sm font-bold">{equipePrincipale ? equipePrincipale.nom : "Mon équipe"}</h2>
            {equipePrincipale && (
              <span className="text-sm text-texte-doux">
                {equipePrincipale.nombreMembres} sur {equipePrincipale.maxMembres}
              </span>
            )}
          </div>

          {equipePrincipale ? (
            <>
              <div className="flex -space-x-2">
                {equipePrincipale.membres.map((m, index) => (
                  <Avatar key={m.id} prenom={m.prenom} nom={m.nom} index={index} taille="h-10 w-10" />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link to={`/etudiant/equipes/${equipePrincipale.id}`} className="text-sm text-ciel hover:underline">
                  {equipePrincipale.chefId === utilisateur.id ? "Inviter un membre ↗" : "Voir l'équipe ↗"}
                </Link>
                {equipes.length > 1 && (
                  <Link to="/etudiant/equipes" className="text-sm text-texte-doux hover:text-texte">
                    Toutes mes équipes ({equipes.length})
                  </Link>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-texte-doux">Vous n'avez pas encore d'équipe.</p>
          )}
        </section>

        {/* Mes hackathons */}
        <section className="carte animate-apparait overflow-hidden [animation-delay:340ms]">
          <h2 className="titre px-6 pb-2 pt-5 text-sm font-bold">Mes hackathons</h2>

          {inscriptions.length === 0 && <p className="px-6 pb-5 text-sm text-texte-doux">Aucune inscription pour le moment.</p>}

          <ul>
            {inscriptions.map((inscription) => {
              const lien = depotOuvert(inscription)
                ? `/etudiant/inscriptions/${inscription.id}/depot`
                : `/hackathons/${inscription.hackathonId}`;
              const etat = etatInscription(inscription);
              return (
                <li key={inscription.id} className="border-t border-ligne">
                  <Link to={lien} className="flex items-center gap-3 px-6 py-4 transition-colors hover:bg-white/5">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{inscription.hackathonTitre}</p>
                      <p className={`text-xs ${etat.classe}`}>
                        {inscription.equipeNom} · {etat.texte}
                      </p>
                    </div>
                    <ChevronRight size={18} className="text-texte-pale" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}