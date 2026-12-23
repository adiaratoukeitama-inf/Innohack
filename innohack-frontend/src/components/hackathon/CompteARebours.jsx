import { useEffect, useState } from "react";

function decouper(millisecondes) {
  const total = Math.max(0, Math.floor(millisecondes / 1000));
  return {
    jours: Math.floor(total / 86400),
    heures: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    secondes: total % 60,
  };
}

export default function CompteARebours({ date }) {
  const [maintenant, setMaintenant] = useState(() => Date.now());

  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(minuteur);
  }, []);

  const { jours, heures, minutes, secondes } = decouper(date.getTime() - maintenant);
  const blocs = [
    [jours, "jours"],
    [heures, "heures"],
    [minutes, "min"],
    [secondes, "sec"],
  ];

  return (
    <div className="flex gap-2" role="timer" aria-label={`${jours} jours, ${heures} heures et ${minutes} minutes`}>
      {blocs.map(([valeur, unite], index) => {
        const dernier = index === blocs.length - 1;
        return (
          <div
            key={unite}
            className={`min-w-14 rounded-xl border-[1.5px] px-3 py-2 text-center ${dernier ? "border-emeraude" : "border-ligne"}`}
          >
            <div className={`titre text-xl font-bold tabular-nums ${dernier ? "text-emeraude" : "text-texte"}`}>
              {String(valeur).padStart(2, "0")}
            </div>
            <div className="text-[11px] text-texte-doux">{unite}</div>
          </div>
        );
      })}
    </div>
  );
}