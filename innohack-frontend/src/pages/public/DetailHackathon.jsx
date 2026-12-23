import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Users, UserRoundCheck } from "lucide-react";
import { classementHackathon, trouverHackathon } from "../../api/hackathonApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { formatPeriode } from "../../utils/dates";
import { formatMontant } from "../../utils/montants";
import { phaseActuelle, prochaineEcheance } from "../../utils/hackathon";
import BadgeStatut from "../../components/ui/BadgeStatut";
import LienBouton from "../../components/ui/LienBouton";
import Chargement from "../../components/ui/Chargement";
import Cristal from "../../components/ui/Cristal";
import DecorFond from "../../components/ui/DecorFond";
import CompteARebours from "../../components/hackathon/CompteARebours";
import FrisePhases from "../../components/hackathon/FrisePhases";
import Podium from "../../components/hackathon/Podium";

const FORMES_PRIX = ["tri", "cube", "hexa"];

function ActionParticipation({ hackathon, phase }) {
  const { utilisateur } = useAuth();
  const location = useLocation();

  if (phase === 0 && !utilisateur) {
    return (
      <LienBouton to="/connexion" state={{ depuis: location.pathname }} icone={ArrowRight}>
        Se connecter pour participer
      </LienBouton>
    );
  }
  if (phase === 0 && utilisateur?.role === "ETUDIANT") {
    return (
      <LienBouton to={`/etudiant/hackathons/${hackathon.id}/inscription`} icone={ArrowRight}>
        Inscrire mon équipe
      </LienBouton>
    );
  }
  if ((phase === 1 || phase === 2) && (!utilisateur || utilisateur.role === "ETUDIANT")) {
    return (
      <p className="rounded-xl bg-white/5 px-4 py-2.5 text-sm text-texte-doux">
        Les inscriptions sont closes. Les équipes inscrites sont au travail !
      </p>
    );
  }
  if (phase === 3) {
    return (
      <a href="#classement" className="font-medium text-ciel hover:underline">
        Voir le classement ↓
      </a>
    );
  }
  return null;
}

export default function DetailHackathon() {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [classement, setClassement] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;
    setHackathon(null);
    setClassement(null);
    setErreur("");

    trouverHackathon(id)
      .then((h) => {
        if (!actif) return;
        setHackathon(h);
        if (h.statut === "TERMINE") {
          classementHackathon(id)
            .then((c) => actif && setClassement(c))
            .catch(() => {});
        }
      })
      .catch((e) => actif && setErreur(messageErreur(e)));

    return () => {
      actif = false;
    };
  }, [id]);

  if (erreur) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-24 text-center">
        <Cristal forme="cube" taille={90} />
        <h1 className="titre text-2xl font-extrabold">Hackathon introuvable</h1>
        <p className="text-texte-doux">{erreur}</p>
        <LienBouton to="/hackathons" variante="contour">
          Voir tous les hackathons
        </LienBouton>
      </div>
    );
  }

  if (!hackathon) return <Chargement />;

  const phase = phaseActuelle(hackathon);
  const echeance = prochaineEcheance(hackathon);

  return (
    <div className="overflow-hidden">
      {/* ---------- Bandeau ---------- */}
      <section className="relative border-b border-ligne">
        <DecorFond />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div className="flex flex-col items-start gap-4">
            <Link to="/hackathons" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
              <ArrowLeft size={16} aria-hidden="true" />
              Tous les hackathons
            </Link>
            <BadgeStatut statut={hackathon.statut} />
            {hackathon.theme && (
              <span className="titre text-xs font-bold tracking-widest text-emeraude">{hackathon.theme}</span>
            )}
            <h1 className="titre titre-degrade animate-[apparait_700ms_both,reflet_6s_linear_infinite] text-4xl font-extrabold leading-tight sm:text-5xl">
              {hackathon.titre}
            </h1>
            <p className="flex items-center gap-2 text-texte-doux">
              <CalendarDays size={16} aria-hidden="true" />
              {formatPeriode(hackathon.dateDebut, hackathon.dateFin)}
            </p>
            {hackathon.cagnotte > 0 && (
              <p className="titre text-3xl font-extrabold">
                {formatMontant(hackathon.cagnotte)} <span className="text-base font-bold text-emeraude">de prix</span>
              </p>
            )}
            <ActionParticipation hackathon={hackathon} phase={phase} />
          </div>

          <div className="flex flex-col gap-6">
            {hackathon.imageUrl ? (
              <img src={hackathon.imageUrl} alt="" className="h-56 w-full rounded-2xl border border-ligne object-cover" />
            ) : (
              <div className="flex h-56 items-center justify-center">
                <Cristal forme="hexa" taille={190} rotation={-10} />
              </div>
            )}
            {echeance && (
              <div>
                <p className="mb-2 text-sm text-texte-doux">{echeance.libelle}</p>
                <CompteARebours date={echeance.date} />
              </div>
            )}
          </div>
        </div>

        <div className="relative mx-auto max-w-6xl px-6 pb-10">
          <FrisePhases phase={phase} />
        </div>
      </section>

      {/* ---------- Les prix ---------- */}
      {hackathon.prix?.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pt-16">
          <p className="titre text-sm font-bold text-emeraude">À gagner</p>
          <h2 className="titre mt-2 text-3xl font-extrabold">Les prix</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hackathon.prix.map((p, index) => (
              <article key={p.rang} className="carte group flex flex-col gap-2 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-emeraude">
                <div className="mb-2 flex justify-center transition-transform duration-500 group-hover:rotate-12">
                  <Cristal forme={FORMES_PRIX[index % 3]} taille={72} flotte={false} />
                </div>
                <span className="titre text-[11px] font-bold text-texte-doux">{p.libelle}</span>
                <span className="titre text-2xl font-extrabold">
                  {p.montant != null ? formatMontant(p.montant) : "Récompense"}
                </span>
                {p.description && <span className="text-sm text-texte-doux">{p.description}</span>}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Le defi ---------- */}
      <section className="mx-auto grid max-w-6xl gap-8 px-6 pt-16 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="titre text-2xl font-extrabold">Le défi</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-texte-doux">{hackathon.description}</p>
        </div>

        <aside className="flex flex-col gap-5">
          <div className="carte p-6">
            <h2 className="titre text-sm font-bold">Critères d'évaluation</h2>
            <ul className="mt-4 flex flex-col">
              {hackathon.criteres.map((critere) => (
                <li key={critere.id} className="flex justify-between border-b border-ligne py-2.5 text-sm last:border-0">
                  <span>{critere.libelle}</span>
                  <span className="text-texte-doux">coef. {critere.coefficient}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="carte p-5">
              <Users size={18} className="text-emeraude" aria-hidden="true" />
              <p className="titre mt-2 text-3xl font-extrabold">{hackathon.nombreEquipes}</p>
              <p className="text-sm text-texte-doux">Équipes</p>
            </div>
            <div className="carte p-5">
              <UserRoundCheck size={18} className="text-emeraude" aria-hidden="true" />
              <p className="titre mt-2 text-3xl font-extrabold">{hackathon.nombreJuges}</p>
              <p className="text-sm text-texte-doux">Juges</p>
            </div>
          </div>
        </aside>
      </section>

      {/* ---------- Classement ---------- */}
      {classement && classement.length > 0 && (
        <section id="classement" className="mx-auto max-w-6xl scroll-mt-8 px-6 pt-16">
          <p className="titre text-sm font-bold text-emeraude">Résultats</p>
          <h2 className="titre mt-2 text-3xl font-extrabold">Classement</h2>

          <div className="carte mt-8 p-6">
            <Podium lignes={classement.slice(0, 3)} prix={hackathon.prix} />
          </div>

          <ul className="carte mt-5 overflow-hidden">
            {classement.map((ligne) => (
              <li key={ligne.soumissionId} className="flex items-center gap-4 border-b border-ligne px-5 py-4 last:border-0">
                <span className={`titre w-8 text-xl font-extrabold ${ligne.rang <= 3 ? "text-emeraude" : "text-texte-pale"}`}>
                  {ligne.rang}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{ligne.projetTitre}</p>
                  <p className="text-sm text-texte-doux">{ligne.equipeNom}</p>
                </div>
                <span className="titre text-sm font-bold tabular-nums">{ligne.moyenne.toFixed(2).replace(".", ",")} / 20</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}