import { PARTENAIRES } from "../../data/partenaires";

function Contenu({ partenaire }) {
  return partenaire.logo ? (
    <img src={partenaire.logo} alt={partenaire.nom} className="max-h-10 w-auto opacity-80 grayscale transition group-hover:opacity-100 group-hover:grayscale-0" />
  ) : (
    <span className="titre text-center text-[11px] font-bold leading-snug text-texte-doux transition-colors group-hover:text-texte">
      {partenaire.nom}
    </span>
  );
}

export default function Partenaires() {
  if (PARTENAIRES.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 pt-20" aria-labelledby="titre-partenaires">
      <p className="titre text-center text-sm font-bold text-emeraude">Ils nous soutiennent</p>
      <h2 id="titre-partenaires" className="titre mt-2 text-center text-3xl font-extrabold">
        Partenaires
      </h2>

      <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {PARTENAIRES.map((partenaire) => (
          <li key={partenaire.nom}>
            {partenaire.url ? (
              <a
                href={partenaire.url}
                target="_blank"
                rel="noopener noreferrer"
                className="carte group flex h-24 items-center justify-center px-4 transition-colors duration-200 hover:border-emeraude"
              >
                <Contenu partenaire={partenaire} />
              </a>
            ) : (
              <div className="carte group flex h-24 items-center justify-center px-4 transition-colors duration-200 hover:border-emeraude">
                <Contenu partenaire={partenaire} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}