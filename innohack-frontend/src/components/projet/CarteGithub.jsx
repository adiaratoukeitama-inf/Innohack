import { useEffect, useState } from "react";
import { ExternalLink, FolderGit2, GitCommitHorizontal, GitFork, History, Star } from "lucide-react";
import { infosGithub } from "../../api/soumissionApi";

const COULEURS = ["bg-emeraude", "bg-ciel", "bg-menthe", "bg-white/60", "bg-white/30", "bg-white/15"];
const relatif = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

function ilYA(texte) {
  const jours = Math.round((new Date(texte) - new Date()) / 86400000);
  if (Math.abs(jours) < 1) return "aujourd'hui";
  if (Math.abs(jours) < 30) return relatif.format(jours, "day");
  if (Math.abs(jours) < 365) return relatif.format(Math.round(jours / 30), "month");
  return relatif.format(Math.round(jours / 365), "year");
}

function Indicateur({ icone: Icone, valeur, libelle }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-xl bg-white/5 px-3 py-2.5">
      <span className="flex items-center gap-1.5 text-xs text-texte-doux">
        <Icone size={13} aria-hidden="true" />
        {libelle}
      </span>
      <span className="titre text-sm font-bold">{valeur}</span>
    </div>
  );
}

export default function CarteGithub({ soumissionId }) {
  const [infos, setInfos] = useState(null);

  useEffect(() => {
    infosGithub(soumissionId)
      .then(setInfos)
      .catch(() => setInfos({ disponible: false, message: "Informations GitHub indisponibles" }));
  }, [soumissionId]);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border-[1.5px] border-ligne bg-nuit/40 p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <FolderGit2 size={17} className="text-emeraude" aria-hidden="true" />
        Dépôt GitHub
      </h3>

      {!infos && (
        <div className="flex flex-col gap-2" aria-label="Chargement des informations GitHub">
          <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
          <div className="h-12 animate-pulse rounded-xl bg-white/10" />
        </div>
      )}

      {infos && !infos.disponible && <p className="text-sm text-texte-doux">{infos.message}</p>}

      {infos?.disponible && (
        <>
          <div>
            <a href={infos.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-mono text-sm text-ciel hover:underline">
              {infos.nomComplet}
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            {infos.description && <p className="mt-1 text-sm text-texte-doux">{infos.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Indicateur icone={GitCommitHorizontal} libelle="Commits" valeur={infos.commits} />
            <Indicateur icone={History} libelle="Activité" valeur={infos.dernierPush ? ilYA(infos.dernierPush) : "—"} />
            <Indicateur icone={Star} libelle="Étoiles" valeur={infos.etoiles} />
            <Indicateur icone={GitFork} libelle="Forks" valeur={infos.forks} />
          </div>

          {Object.keys(infos.langages).length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex h-2.5 overflow-hidden rounded-full" aria-hidden="true">
                {Object.entries(infos.langages).map(([langage, part], index) => (
                  <div key={langage} className={COULEURS[index % COULEURS.length]} style={{ width: `${part}%` }} />
                ))}
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-texte-doux">
                {Object.entries(infos.langages).map(([langage, part], index) => (
                  <li key={langage} className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${COULEURS[index % COULEURS.length]}`} aria-hidden="true" />
                    {langage} {String(part).replace(".", ",")} %
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[11px] text-texte-pale">Données fournies par l'API GitHub, mises à jour toutes les 15 minutes.</p>
        </>
      )}
    </div>
  );
}