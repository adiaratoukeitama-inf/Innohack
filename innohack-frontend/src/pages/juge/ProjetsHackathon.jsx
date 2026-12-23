import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, ChevronRight, Clock } from "lucide-react";
import { projetsAEvaluer } from "../../api/jugeApi";
import { trouverHackathon } from "../../api/hackathonApi";
import { messageErreur } from "../../api/client";
import Chargement from "../../components/ui/Chargement";
import BarreProgression from "../../components/ui/BarreProgression";
import MessagerieJury from "../../components/juge/MessagerieJury";

const FILTRES = [
  ["tous", "Tous"],
  ["a-noter", "À noter"],
  ["notes", "Notés"],
];

const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default function ProjetsHackathon() {
  const { id } = useParams();
  const [parametres, setParametres] = useSearchParams();
  const filtre = parametres.get("filtre") ?? "tous";

  const [hackathon, setHackathon] = useState(null);
  const [projets, setProjets] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    Promise.all([trouverHackathon(id), projetsAEvaluer(id)])
      .then(([h, p]) => {
        setHackathon(h);
        setProjets(p);
      })
      .catch((e) => setErreur(messageErreur(e)));
  }, [id]);

  if (erreur) return <p className="mx-auto max-w-6xl px-6 py-16 text-alerte">{erreur}</p>;
  if (!projets) return <Chargement />;

  const nombreNotes = projets.filter((p) => p.note).length;
  const affiches = projets.filter((p) => (filtre === "a-noter" ? !p.note : filtre === "notes" ? p.note : true));

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link to="/juge" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Mon espace
      </Link>

      <p className="titre mt-4 text-sm font-bold text-emeraude">Jury</p>
      <h1 className="titre titre-degrade mt-2 animate-reflet text-3xl font-extrabold">{hackathon.titre}</h1>
      <div className="mt-4 max-w-sm">
        <BarreProgression valeur={nombreNotes} total={projets.length} libelle={`${nombreNotes} projets notés sur ${projets.length}`} />
        <p className="mt-2 text-sm text-texte-doux">
          {nombreNotes} sur {projets.length} projets notés
        </p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
        {/* Les projets */}
        <section>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les projets">
            {FILTRES.map(([valeur, libelle]) => (
              <button
                key={valeur}
                onClick={() => setParametres(valeur === "tous" ? {} : { filtre: valeur })}
                aria-pressed={filtre === valeur}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                  filtre === valeur
                    ? "bg-white text-nuit"
                    : "border-[1.5px] border-ligne text-texte-doux hover:border-emeraude hover:text-texte"
                }`}
              >
                {libelle}
              </button>
            ))}
          </div>

          <div className="mt-6">
            {projets.length === 0 && (
              <p className="carte px-6 py-16 text-center text-texte-doux">Aucun projet n'a encore été déposé pour ce hackathon.</p>
            )}

            {projets.length > 0 && affiches.length === 0 && (
              <p className="carte px-6 py-16 text-center text-texte-doux">
                {filtre === "a-noter" ? "Bravo, tous les projets sont notés !" : "Aucun projet noté pour l'instant."}
              </p>
            )}

            <ul className="flex flex-col gap-3">
              {affiches.map((projet) => (
                <li key={projet.soumissionId}>
                  <Link
                    to={`/juge/soumissions/${projet.soumissionId}`}
                    className="carte flex items-center gap-4 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-emeraude
                      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emeraude"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="titre text-sm font-bold">{projet.titre}</p>
                      <p className="mt-1 text-sm text-texte-doux">
                        {projet.equipeNom} · déposé le {formatDate.format(new Date(projet.dateDepot))}
                      </p>
                    </div>
                    {projet.note ? (
                      <span className="titre inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[9px] font-bold text-texte-doux">
                        <Check size={12} aria-hidden="true" />
                        Noté
                      </span>
                    ) : (
                      <span className="titre inline-flex items-center gap-1.5 rounded-full bg-emeraude px-3 py-1 text-[9px] font-bold text-nuit">
                        <Clock size={12} aria-hidden="true" />À noter
                      </span>
                    )}
                    <ChevronRight size={20} className="shrink-0 text-texte-pale" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* La discussion du jury */}
        <div className="lg:sticky lg:top-6">
          <MessagerieJury hackathonId={id} />
        </div>
      </div>
    </div>
  );
}