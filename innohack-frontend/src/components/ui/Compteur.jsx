import { useEffect, useRef, useState } from "react";

const format = new Intl.NumberFormat("fr-FR");

/** Affiche un nombre qui defile de 0 a sa valeur quand il apparait a l'ecran. */
export default function Compteur({ valeur, duree = 1600 }) {
  const [affiche, setAffiche] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calme) {
      setAffiche(valeur);
      return;
    }

    let animation;
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (!entree.isIntersecting) return;
        observateur.disconnect();
        const debut = performance.now();
        const pas = (maintenant) => {
          const progression = Math.min(1, (maintenant - debut) / duree);
          const adoucie = 1 - Math.pow(1 - progression, 3);
          setAffiche(Math.round(valeur * adoucie));
          if (progression < 1) animation = requestAnimationFrame(pas);
        };
        animation = requestAnimationFrame(pas);
      },
      { threshold: 0.6 }
    );

    if (ref.current) observateur.observe(ref.current);
    return () => {
      observateur.disconnect();
      cancelAnimationFrame(animation);
    };
  }, [valeur, duree]);

  return (
    <span ref={ref} className="tabular-nums">
      {format.format(affiche)}
    </span>
  );
}