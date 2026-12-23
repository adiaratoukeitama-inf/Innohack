import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, CalendarCheck, Users } from "lucide-react";
import { resultatsHackathons } from "../../api/hackathonApi";
import { messageErreur } from "../../api/client";
import { lireDate } from "../../utils/dates";
import { formatMontant } from "../../utils/montants";
import Chargement from "../../components/ui/Chargement";
import Cristal from "../../components/ui/Cristal";
import DecorFond from "../../components/ui/DecorFond";
import Podium from "../../components/hackathon/Podium";

const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const FORMES = ["tri", "hexa", "cube"];

export default function Resultats() {
  const [resultats, setResultats] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    resultatsHackathons()
      .then(setResultats)
      .catch((e) => setErreur(messageErreur(e)));
  }, []);

  return (
    <div className="overflow-hidden">
      <section className="relative">
        <DecorFond />
        <Cristal forme="tri" taille={150} rotation={10} className="absolute right-6 top-8 hidden md:block" />
        <div className="relative mx-auto max-w-6xl px-6 pb-12 pt-16">
          <p className="titre animate-apparait text-sm font-bold text-emeraude">Palmarès</p>
          <h1 className="titre titre-degrade mt-3 animate-[apparait_700ms_120ms_both,reflet_6s_linear_infinite] text-5xl font-extrabold sm:text-6xl">
            Résultats
          </h1>
          <p className="mt-4 max-w-xl animate-apparait text-texte-doux [animation-delay:250ms]">
            Les projets récompensés par les jurys, hackathon après hackathon. Bravo à toutes les équipes !
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6">
        {!resultats && !erreur && <Chargement />}

        {erreur && (
          <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
            {erreur}
          </p>
        )}

        {resultats?.length === 0 && (
          <p className="carte px-6 py-16 text-center text-texte-doux">
            Aucun hackathon n'est encore terminé. Les premiers résultats apparaîtront ici.
          </p>
        )}

        <div className="flex flex-col gap-8">
          {resultats?.map((resultat, index) => (
            <motion.article
              key={resultat.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="carte grid overflow-hidden lg:grid-cols-[1fr_1.4fr]"
            >
              {/* Le hackathon */}
              <div className="relative flex min-h-60 flex-col justify-end border-b border-ligne lg:border-b-0 lg:border-r">
                {resultat.imageUrl ? (
                  <img src={resultat.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center pb-16">
                    <Cristal forme={FORMES[index % 3]} taille={110} />
                  </div>
                )}
                <div className="relative flex flex-col gap-2 bg-gradient-to-t from-nuit via-nuit/80 to-transparent p-6 pt-16">
                  {resultat.theme && (
                    <span className="titre text-[10px] font-bold tracking-widest text-emeraude">{resultat.theme}</span>
                  )}
                  <h2 className="titre text-xl font-extrabold">{resultat.titre}</h2>
                  <div className="flex flex-wrap gap-4 text-xs text-texte-doux">
                    <span className="flex items-center gap-1.5">
                      <CalendarCheck size={14} aria-hidden="true" />
                      Terminé le {formatDate.format(lireDate(resultat.dateFin))}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users size={14} aria-hidden="true" />
                      {resultat.nombreEquipes} {resultat.nombreEquipes > 1 ? "équipes" : "équipe"}
                    </span>
                  </div>
                  {resultat.cagnotte > 0 && (
                    <span className="titre mt-1 text-lg font-extrabold">{formatMontant(resultat.cagnotte)} distribués</span>
                  )}
                </div>
              </div>

              {/* Le podium */}
              <div className="flex flex-col justify-between gap-6 p-6">
                {resultat.podium.length > 0 ? (
                  <Podium lignes={resultat.podium} prix={resultat.prix} />
                ) : (
                  <p className="py-10 text-center text-sm text-texte-doux">Aucun projet n'a été classé pour ce hackathon.</p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ligne pt-4 text-sm">
                  <span className="text-texte-doux">
                    {resultat.nombreProjetsClasses} {resultat.nombreProjetsClasses > 1 ? "projets classés" : "projet classé"}
                  </span>
                  <Link to={`/hackathons/${resultat.id}#classement`} className="inline-flex items-center gap-1.5 text-ciel hover:underline">
                    Classement complet
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
}