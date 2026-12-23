import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { mesHackathonsJuge } from "../../api/jugeApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { lireDate } from "../../utils/dates";
import BlocSombre from "../../components/ui/BlocSombre";
import BadgeStatut from "../../components/ui/BadgeStatut";
import BarreProgression from "../../components/ui/BarreProgression";
import LienBouton from "../../components/ui/LienBouton";
import Chargement from "../../components/ui/Chargement";
import Cristal from "../../components/ui/Cristal";

const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" });

export default function TableauBordJuge() {
  const { utilisateur } = useAuth();
  const [hackathons, setHackathons] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    mesHackathonsJuge()
      .then(setHackathons)
      .catch((e) => setErreur(messageErreur(e)));
  }, []);

  if (erreur) return <p className="mx-auto max-w-6xl px-6 py-16 text-alerte">{erreur}</p>;
  if (!hackathons) return <Chargement />;

  // Le hackathon en cours ou il reste le plus de projets a noter
  const aNoter = hackathons
    .filter((h) => h.statut === "EN_COURS" && h.projetsNotes < h.nombreProjets)
    .sort((a, b) => b.nombreProjets - b.projetsNotes - (a.nombreProjets - a.projetsNotes))[0];
  const reste = aNoter ? aNoter.nombreProjets - aNoter.projetsNotes : 0;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="titre animate-apparait text-3xl font-extrabold">Bonjour {utilisateur.prenom}</h1>
      <p className="mt-2 animate-apparait text-texte-doux [animation-delay:80ms]">
        {aNoter ? "Des projets attendent votre regard." : "Merci pour votre engagement dans le jury."}
      </p>

      {/* Prochaine etape */}
      <BlocSombre className="mt-6 flex animate-apparait flex-col gap-5 p-8 [animation-delay:160ms]">
        <Cristal forme="cube" taille={130} rotation={-10} className="absolute -right-4 -top-4 opacity-80" />

        <span className="titre relative text-[11px] font-bold text-emeraude">
          <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emeraude" aria-hidden="true" />
          Prochaine étape
        </span>

        {aNoter && (
          <>
            <div className="relative">
              <h2 className="titre text-2xl font-extrabold">
                {reste} {reste > 1 ? "projets attendent" : "projet attend"} votre note
              </h2>
              <p className="mt-2 text-texte-doux">
                {aNoter.titre} · évaluation jusqu'au {formatDate.format(lireDate(aNoter.dateFin))}
              </p>
            </div>
            <div className="max-w-md">
              <BarreProgression
                valeur={aNoter.projetsNotes}
                total={aNoter.nombreProjets}
                libelle={`${aNoter.projetsNotes} projets notés sur ${aNoter.nombreProjets}`}
              />
              <p className="mt-2 text-xs text-texte-doux">
                {aNoter.projetsNotes} sur {aNoter.nombreProjets} projets notés
              </p>
            </div>
            <div>
              <LienBouton to={`/juge/hackathons/${aNoter.id}?filtre=a-noter`} icone={ArrowRight}>
                Commencer l'évaluation
              </LienBouton>
            </div>
          </>
        )}

        {!aNoter && hackathons.length === 0 && (
          <div className="relative">
            <h2 className="titre text-2xl font-extrabold">Aucun jury pour le moment</h2>
            <p className="mt-2 text-texte-doux">L'administrateur vous ajoutera bientôt au jury d'un hackathon.</p>
          </div>
        )}

        {!aNoter && hackathons.length > 0 && (
          <div className="relative">
            <h2 className="titre text-2xl font-extrabold">Tout est à jour</h2>
            <p className="mt-2 text-texte-doux">
              Vous avez noté tous les projets disponibles. Revenez quand de nouveaux projets seront déposés.
            </p>
          </div>
        )}
      </BlocSombre>

      {/* Mes jurys */}
      {hackathons.length > 0 && (
        <section className="mt-12">
          <h2 className="titre text-xl font-extrabold">Mes jurys</h2>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2">
            {hackathons.map((h, index) => (
              <motion.li
                key={h.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 + index * 0.06 }}
              >
                <Link
                  to={`/juge/hackathons/${h.id}`}
                  className="carte flex h-full flex-col gap-4 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-emeraude
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emeraude"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="titre text-base font-bold">{h.titre}</h3>
                    <ChevronRight size={20} className="mt-0.5 shrink-0 text-texte-pale" aria-hidden="true" />
                  </div>
                  <BadgeStatut statut={h.statut} className="self-start" />
                  <div>
                    <BarreProgression
                      valeur={h.projetsNotes}
                      total={h.nombreProjets}
                      libelle={`${h.projetsNotes} projets notés sur ${h.nombreProjets}`}
                    />
                    <p className="mt-2 text-sm text-texte-doux">
                      {h.nombreProjets === 0
                        ? "Aucun projet déposé pour l'instant"
                        : `${h.projetsNotes} sur ${h.nombreProjets} projets notés`}
                    </p>
                  </div>
                </Link>
              </motion.li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}