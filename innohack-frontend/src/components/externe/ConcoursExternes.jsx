import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Clock, ExternalLink, Globe, Trophy, Users } from "lucide-react";
import { concoursExternes } from "../../api/externeApi";

const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" });

/** Traduit le temps restant de Devpost : "23 days left" -> "encore 23 jours". */
function traduire(texte) {
  if (!texte) return null;
  const morceaux = texte.match(/^(about\s+)?(\d+)\s+(hour|day|week|month|year)s?\s+left$/i);
  if (!morceaux) return texte;

  const [, environ, nombre, unite] = morceaux;
  const n = Number(nombre);
  const unites = {
    hour: n > 1 ? "heures" : "heure",
    day: n > 1 ? "jours" : "jour",
    week: n > 1 ? "semaines" : "semaine",
    month: "mois",
    year: n > 1 ? "ans" : "an",
  };
  if (unite.toLowerCase() === "day" && n === 1 && !environ) return "dernier jour";
  return `${environ ? "environ " : "encore "}${n} ${unites[unite.toLowerCase()]}`;
}

function echeance(concours) {
  if (concours.dateLimite) {
    const date = new Date(concours.dateLimite);
    if (!Number.isNaN(date.getTime())) return `Jusqu'au ${formatDate.format(date)}`;
  }
  return traduire(concours.tempsRestant);
}

const COULEURS_SOURCE = {
  Devpost: "bg-white text-nuit",
  Kaggle: "bg-ciel text-nuit",
};

export default function ConcoursExternes() {
  const [concours, setConcours] = useState(null);

  useEffect(() => {
    concoursExternes()
      .then(setConcours)
      .catch(() => setConcours([]));
  }, []);

  if (concours && concours.length === 0) {
    return null;
  }

  return (
    <section className="mt-20" aria-labelledby="titre-ailleurs">
      <p className="titre flex items-center gap-2 text-sm font-bold text-emeraude">
        <Globe size={16} aria-hidden="true" />
        Ailleurs sur le web
      </p>
      <h2 id="titre-ailleurs" className="titre mt-2 text-3xl font-extrabold">
        Concours externes
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-texte-doux">
        Des concours organisés sur d'autres plateformes. Ils ne font pas partie d'InnoHack : l'inscription se fait
        directement sur leur site.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {!concours && [0, 1, 2].map((i) => <div key={i} className="carte h-56 animate-pulse" aria-hidden="true" />)}

        {concours?.map((c, index) => (
          <motion.a
            key={`${c.source}-${c.url}`}
            href={c.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: (index % 3) * 0.06 }}
            className="carte group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-emeraude
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emeraude"
          >
            <div className="relative h-28 overflow-hidden border-b border-ligne bg-nuit-2/60">
              {c.image && (
                <img
                  src={c.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <span
                className={`titre absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  COULEURS_SOURCE[c.source] ?? "bg-white text-nuit"
                }`}
              >
                {c.source}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-2 p-5">
              <h3 className="flex items-start justify-between gap-2 text-base font-semibold leading-tight text-texte">
                <span className="line-clamp-2">{c.titre}</span>
                <ExternalLink size={15} className="mt-1 shrink-0 text-texte-pale group-hover:text-emeraude" aria-hidden="true" />
              </h3>
              {c.organisateur && c.organisateur !== c.source && (
                <p className="line-clamp-1 text-xs text-texte-doux">{c.organisateur}</p>
              )}

              <div className="mt-auto flex flex-wrap gap-2 pt-2 text-xs">
                {c.recompense && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emeraude/15 px-2.5 py-1 text-emeraude">
                    <Trophy size={12} aria-hidden="true" />
                    {c.recompense}
                  </span>
                )}
                {echeance(c) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-texte-doux">
                    <Clock size={12} aria-hidden="true" />
                    {echeance(c)}
                  </span>
                )}
                {c.participants != null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-texte-doux">
                    <Users size={12} aria-hidden="true" />
                    {c.participants}
                  </span>
                )}
              </div>
            </div>
          </motion.a>
        ))}
      </div>

      <p className="mt-4 text-xs text-texte-pale">Sources : Devpost et Kaggle. Liste mise à jour toutes les 6 heures.</p>
    </section>
  );
}