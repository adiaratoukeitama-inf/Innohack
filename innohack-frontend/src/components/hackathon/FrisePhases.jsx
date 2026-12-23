import { PHASES } from "../../utils/hackathon";

export default function FrisePhases({ phase }) {
  return (
    <ol className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {PHASES.map((nom, index) => {
        const actuelle = index === phase;
        const faite = index < phase;
        return (
          <li key={nom} className="flex flex-col gap-2" aria-current={actuelle ? "step" : undefined}>
            <span className="h-1 overflow-hidden rounded-full bg-white/10">
              <span
                className={`block h-full rounded-full bg-emeraude transition-[width] duration-700 ${
                  faite ? "w-full" : actuelle ? "w-1/2" : "w-0"
                }`}
              />
            </span>
            <span className={`text-sm ${actuelle ? "font-semibold text-texte" : faite ? "text-texte-doux" : "text-texte-pale"}`}>
              {nom}
            </span>
            {actuelle && (
              <span className="titre self-start rounded-full bg-emeraude px-2.5 py-0.5 text-[9px] font-bold text-nuit">
                Étape actuelle
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}