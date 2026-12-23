import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { resultatsHackathons } from "../../api/hackathonApi";
import { lireDate } from "../../utils/dates";
import { formatMontant } from "../../utils/montants";
import Cristal from "../ui/Cristal";

const MEDAILLES = {
  1: { libelle: "1er", classes: "bg-white text-nuit" },
  2: { libelle: "2e", classes: "bg-ciel text-nuit" },
  3: { libelle: "3e", classes: "bg-menthe text-nuit" },
};
const FORMES = ["tri", "cube", "hexa"];
const formatDate = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

export default function MurLaureats() {
  const [resultats, setResultats] = useState([]);

  useEffect(() => {
    resultatsHackathons()
      .then((liste) => setResultats(liste.filter((r) => r.podium.length > 0).slice(0, 2)))
      .catch(() => {});
  }, []);

  if (resultats.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="titre text-sm font-bold text-emeraude">Ils ont gagné</p>
          <h2 className="titre mt-2 text-3xl font-extrabold">Le mur des lauréats</h2>
        </div>
        <Link to="/resultats" className="text-sm text-ciel hover:underline">
          Tous les résultats ↗
        </Link>
      </div>

      <div className="mt-8 flex flex-col gap-12">
        {resultats.map((resultat) => (
          <div key={resultat.id}>
            <p className="mb-4 text-sm text-texte-doux">
              <span className="titre text-xs font-bold text-texte">{resultat.titre}</span> ·{" "}
              {formatDate.format(lireDate(resultat.dateFin))}
            </p>

            <div className="grid gap-5 sm:grid-cols-3">
              {resultat.podium.map((ligne, index) => {
                const prix = resultat.prix?.find((p) => p.rang === ligne.rang);
                const medaille = MEDAILLES[ligne.rang];
                return (
                  <motion.article
                    key={ligne.soumissionId}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="carte group overflow-hidden transition-colors duration-200 hover:border-emeraude"
                  >
                    <div className="relative h-48 overflow-hidden border-b border-ligne bg-nuit-2/60">
                      {ligne.photoEquipeUrl ? (
                        <img
                          src={ligne.photoEquipeUrl}
                          alt={`L'équipe ${ligne.equipeNom}, lauréate de ${resultat.titre}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center transition-transform duration-500 group-hover:rotate-12">
                          <Cristal forme={FORMES[index % 3]} taille={90} flotte={false} />
                        </div>
                      )}
                      {medaille && (
                        <span className={`titre absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-extrabold ${medaille.classes}`}>
                          {medaille.libelle}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1 p-5">
                      <p className="titre text-[10px] font-bold tracking-widest text-emeraude">
                        {prix?.libelle ?? `${ligne.rang}e place`}
                      </p>
                      <h3 className="titre text-base font-bold">{ligne.projetTitre}</h3>
                      <p className="text-sm text-texte-doux">Équipe {ligne.equipeNom}</p>
                      {prix?.montant != null && (
                        <p className="titre mt-2 text-xl font-extrabold">{formatMontant(prix.montant)}</p>
                      )}
                      {prix?.montant == null && prix?.description && (
                        <p className="mt-2 text-sm text-texte">{prix.description}</p>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}