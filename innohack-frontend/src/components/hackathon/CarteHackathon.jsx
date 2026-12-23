import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Clock, Users } from "lucide-react";
import BadgeStatut from "../ui/BadgeStatut";
import Cristal from "../ui/Cristal";
import { delaiCarte } from "../../utils/hackathon";
import { formatPeriode } from "../../utils/dates";
import { formatMontant } from "../../utils/montants";

const FORMES = ["hexa", "tri", "cube"];

export default function CarteHackathon({ hackathon }) {
  const { id, titre, theme, imageUrl, statut, dateDebut, dateFin, nombreEquipes, cagnotte } = hackathon;
  const delai = delaiCarte(hackathon);

  return (
    <motion.article whileHover={{ y: -6 }} transition={{ duration: 0.25 }} className="group h-full">
      <Link
        to={`/hackathons/${id}`}
        className="carte flex h-full flex-col overflow-hidden transition-colors duration-200
          hover:border-emeraude focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emeraude"
      >
        {/* Visuel : photo, ou cristal si pas de photo */}
        <div className="relative h-40 overflow-hidden border-b border-ligne bg-nuit-2/60">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
              <Cristal forme={FORMES[id % FORMES.length]} taille={96} flotte={false} />
            </div>
          )}
          <BadgeStatut statut={statut} className="absolute left-4 top-4" />
        </div>

        {/* Informations */}
        <div className="flex flex-1 flex-col gap-2 p-5">
          {theme && <span className="titre text-[10px] font-medium tracking-widest text-emeraude">{theme}</span>}
          <h3 className="titre text-base font-bold leading-snug text-texte">{titre}</h3>
          <p className="text-xs text-texte-doux">{formatPeriode(dateDebut, dateFin)}</p>

          {cagnotte > 0 && (
            <p className="titre mt-1 text-xl font-extrabold text-texte">{formatMontant(cagnotte)}</p>
          )}

          <div className="mt-auto flex flex-wrap gap-2 pt-3">
            {delai && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                  delai.urgent ? "bg-emeraude text-nuit" : "bg-white/10 text-texte-doux"
                }`}
              >
                <Clock size={12} aria-hidden="true" />
                {delai.texte}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs text-texte-doux">
              <Users size={12} aria-hidden="true" />
              {nombreEquipes} {nombreEquipes > 1 ? "équipes" : "équipe"}
            </span>
          </div>
          <span className="mt-2 text-sm text-ciel">Voir le défi ↗</span>
        </div>
      </Link>
    </motion.article>
  );
}