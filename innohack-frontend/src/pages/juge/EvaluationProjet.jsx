import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, ExternalLink, FileText } from "lucide-react";
import { enregistrerNotes, formulaireEvaluation } from "../../api/jugeApi";
import { ouvrirRapport } from "../../api/inscriptionApi";
import { messageErreur } from "../../api/client";
import Bouton, { classesBouton } from "../../components/ui/Bouton";
import Chargement from "../../components/ui/Chargement";
import CarteGithub from "../../components/projet/CarteGithub";
import ResumeIaJuge from "../../components/ia/ResumeIaJuge";

const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** 14.5 -> "14,5" */
function enFrancais(nombre, decimales = 1) {
  return nombre.toFixed(decimales).replace(".", ",");
}

export default function EvaluationProjet() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [evaluation, setEvaluation] = useState(null);
  const [saisies, setSaisies] = useState({});
  const [erreur, setErreur] = useState("");
  const [erreurServeur, setErreurServeur] = useState("");
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    formulaireEvaluation(id)
      .then((e) => {
        setEvaluation(e);
        setSaisies(Object.fromEntries(e.notes.map((n) => [n.critereId, { note: n.note, commentaire: n.commentaire ?? "" }])));
      })
      .catch((e) => setErreur(messageErreur(e)));
  }, [id]);

  if (erreur) return <p className="mx-auto max-w-6xl px-6 py-16 text-alerte">{erreur}</p>;
  if (!evaluation) return <Chargement />;

  const { projet, notes } = evaluation;

  function modifier(critereId, champ, valeur) {
    setSaisies((actuelles) => ({ ...actuelles, [critereId]: { ...actuelles[critereId], [champ]: valeur } }));
    setMessage("");
  }

  // Moyenne ponderee en direct : somme(note x coef) / somme(coef), sur les criteres deja notes
  const notees = notes.filter((n) => saisies[n.critereId]?.note != null);
  const sommeCoefficients = notees.reduce((total, n) => total + n.coefficient, 0);
  const sommePonderee = notees.reduce((total, n) => total + saisies[n.critereId].note * n.coefficient, 0);
  const moyenne = notees.length > 0 ? sommePonderee / sommeCoefficients : null;
  const complet = notees.length === notes.length;

  async function enregistrer() {
    setEnvoi(true);
    setErreurServeur("");
    try {
      const miseAJour = await enregistrerNotes(
        id,
        notes.map((n) => ({
          critereId: n.critereId,
          note: saisies[n.critereId].note,
          commentaire: saisies[n.critereId].commentaire.trim() || null,
        }))
      );
      setEvaluation(miseAJour);
      setMessage("Vos notes sont enregistrées. Vous pourrez les modifier jusqu'à la fin du hackathon.");
    } catch (e) {
      setErreurServeur(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Retour aux projets
      </button>

      <p className="titre mt-4 text-sm font-bold text-emeraude">{projet.hackathonTitre}</p>
      <h1 className="titre titre-degrade mt-2 animate-reflet text-3xl font-extrabold">{projet.titre}</h1>
      <p className="mt-1 text-texte-doux">Équipe {projet.equipeNom}</p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        {/* Le projet */}
        <section className="carte flex flex-col gap-5 p-6">
          <h2 className="titre text-sm font-bold">Le projet</h2>
          <p className="whitespace-pre-line leading-relaxed text-texte-doux">{projet.description}</p>

          <div className="flex flex-wrap gap-2">
            <a href={projet.lienGithub} target="_blank" rel="noopener noreferrer" className={classesBouton("contour")}>
              <ExternalLink size={15} aria-hidden="true" />
              Code sur GitHub
            </a>
            {projet.rapportDisponible && (
              <button onClick={() => ouvrirRapport(projet.id)} className={classesBouton("contour")}>
                <FileText size={15} aria-hidden="true" />
                Lire le rapport
              </button>
            )}
          </div>

          <ResumeIaJuge soumissionId={projet.id} />

          <CarteGithub soumissionId={projet.id} />

          <p className="text-xs text-texte-pale">
            Déposé le {formatDate.format(new Date(projet.dateDepot))}
            {projet.dateModification && ` · modifié le ${formatDate.format(new Date(projet.dateModification))}`}
          </p>
        </section>

        {/* La notation */}
        <section className="flex flex-col gap-5">
          <div className="carte flex flex-col gap-6 p-6">
            <h2 className="titre text-sm font-bold">Votre notation</h2>

            {notes.map((critere) => {
              const saisie = saisies[critere.critereId];
              const note = saisie?.note;
              return (
                <div key={critere.critereId} className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <label htmlFor={`note-${critere.critereId}`} className="font-semibold">
                      {critere.libelle}
                      <span className="ml-2 text-xs font-normal text-texte-doux">coef. {critere.coefficient}</span>
                    </label>
                    <span className={`titre text-2xl font-extrabold tabular-nums ${note == null ? "text-texte-pale" : "text-texte"}`}>
                      {note == null ? "—" : enFrancais(note)}
                      <span className="text-sm font-normal text-texte-doux"> /20</span>
                    </span>
                  </div>

                  <input
                    id={`note-${critere.critereId}`}
                    type="range"
                    min="0"
                    max="20"
                    step="0.5"
                    value={note ?? 10}
                    onChange={(e) => modifier(critere.critereId, "note", Number(e.target.value))}
                    aria-valuetext={note == null ? "pas encore notée" : `${enFrancais(note)} sur 20`}
                    className={`w-full cursor-pointer accent-emeraude ${note == null ? "opacity-40" : ""}`}
                  />

                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={saisie?.commentaire ?? ""}
                    onChange={(e) => modifier(critere.critereId, "commentaire", e.target.value)}
                    placeholder="Commentaire (facultatif)"
                    aria-label={`Commentaire sur le critère ${critere.libelle}`}
                    className="resize-y rounded-xl border-[1.5px] border-ligne bg-nuit/60 px-3 py-2 text-sm text-texte outline-none
                      placeholder:text-texte-pale focus:border-emeraude focus:ring-2 focus:ring-emeraude/25"
                  />
                </div>
              );
            })}
          </div>

          {/* Moyenne en direct */}
          <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-[1.5px] border-emeraude/60 bg-nuit/90 p-6 backdrop-blur-md">
            <div>
              <p className="titre text-[10px] font-bold text-emeraude">Moyenne pondérée</p>
              <p className="titre text-4xl font-extrabold tabular-nums" aria-live="polite">
                {moyenne == null ? "—" : enFrancais(moyenne, 2)}
                <span className="text-lg font-normal text-texte-doux"> /20</span>
              </p>
              {!complet && (
                <p className="mt-1 text-xs text-texte-doux">
                  {notees.length} critère{notees.length > 1 ? "s" : ""} noté{notees.length > 1 ? "s" : ""} sur {notes.length}
                </p>
              )}
            </div>
            <Bouton icone={Check} onClick={enregistrer} disabled={!complet || envoi}>
              {envoi ? "Enregistrement..." : evaluation.complete ? "Mettre à jour" : "Enregistrer"}
            </Bouton>
          </div>

          {message && (
            <p role="status" className="rounded-xl bg-emeraude/10 px-4 py-3 text-sm text-emeraude">
              {message}
            </p>
          )}
          {erreurServeur && (
            <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
              {erreurServeur}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}