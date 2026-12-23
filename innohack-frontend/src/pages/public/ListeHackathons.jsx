import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { listerHackathons } from "../../api/hackathonApi";
import { messageErreur } from "../../api/client";
import CarteHackathon from "../../components/hackathon/CarteHackathon";
import Chargement from "../../components/ui/Chargement";
import ConcoursExternes from "../../components/externe/ConcoursExternes";

const FILTRES = [
  { valeur: null, libelle: "Tous" },
  { valeur: "OUVERT", libelle: "Inscriptions ouvertes" },
  { valeur: "EN_COURS", libelle: "En cours" },
  { valeur: "TERMINE", libelle: "Terminés" },
];

export default function ListeHackathons() {
  const [parametres, setParametres] = useSearchParams();
  const statut = parametres.get("statut");

  const [hackathons, setHackathons] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;
    setChargement(true);
    setErreur("");

    listerHackathons(statut)
      .then((donnees) => actif && setHackathons(donnees))
      .catch((e) => actif && setErreur(messageErreur(e)))
      .finally(() => actif && setChargement(false));

    return () => {
      actif = false;
    };
  }, [statut]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <p className="titre animate-apparait text-sm font-bold text-emeraude">Les défis</p>
      <h1 className="titre mt-2 animate-apparait text-4xl font-extrabold [animation-delay:100ms] sm:text-5xl">
        Hackathons
      </h1>
      <p className="mt-3 animate-apparait text-texte-doux [animation-delay:200ms]">
        Choisissez un défi, formez votre équipe et lancez-vous.
      </p>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
        {FILTRES.map(({ valeur, libelle }) => {
          const actif = statut === valeur;
          return (
            <button
              key={libelle}
              onClick={() => setParametres(valeur ? { statut: valeur } : {})}
              aria-pressed={actif}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                actif
                  ? "bg-white text-nuit"
                  : "border-[1.5px] border-ligne text-texte-doux hover:border-emeraude hover:text-texte"
              }`}
            >
              {libelle}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {chargement && <Chargement />}

        {!chargement && erreur && (
          <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
            {erreur}
          </p>
        )}

        {!chargement && !erreur && hackathons.length === 0 && (
          <p className="carte px-6 py-16 text-center text-texte-doux">
            Aucun hackathon dans cette catégorie pour le moment.
          </p>
        )}

        {!chargement && !erreur && hackathons.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hackathons.map((hackathon, index) => (
              <motion.div
                key={hackathon.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
              >
                <CarteHackathon hackathon={hackathon} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <ConcoursExternes />
    </div>
  );
}