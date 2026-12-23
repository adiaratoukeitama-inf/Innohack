import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Upload } from "lucide-react";
import { deposerProjet, maSoumission, mesInscriptions, ouvrirRapport } from "../../api/inscriptionApi";
import { erreursChamps, messageErreur } from "../../api/client";
import { depotOuvert } from "../../utils/etudiant";
import { finDeJournee } from "../../utils/dates";
import Bouton from "../../components/ui/Bouton";
import BlocSombre from "../../components/ui/BlocSombre";
import Champ from "../../components/ui/Champ";
import ZoneTexte from "../../components/ui/ZoneTexte";
import Chargement from "../../components/ui/Chargement";
import CompteARebours from "../../components/hackathon/CompteARebours";
import ConseilsIaEtudiant from "../../components/ia/ConseilsIaEtudiant";

const TAILLE_MAX = 10 * 1024 * 1024; // 10 Mo

export default function DeposerProjet() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [inscription, setInscription] = useState(null);
  const [soumission, setSoumission] = useState(null);
  const [erreurChargement, setErreurChargement] = useState("");
  const [erreurServeur, setErreurServeur] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { titre: "", description: "", lienGithub: "" } });

  const fichierChoisi = watch("rapport")?.[0];
  const titreSaisi = watch("titre");
  const descriptionSaisie = watch("description");

  useEffect(() => {
    mesInscriptions()
      .then(async (liste) => {
        const trouvee = liste.find((i) => String(i.id) === id);
        if (!trouvee) {
          setErreurChargement("Inscription introuvable.");
          return;
        }
        setInscription(trouvee);
        if (trouvee.projetDepose) {
          const existante = await maSoumission(id);
          setSoumission(existante);
          reset({ titre: existante.titre, description: existante.description, lienGithub: existante.lienGithub });
        }
      })
      .catch((e) => setErreurChargement(messageErreur(e)));
  }, [id, reset]);

  async function envoyer({ titre, description, lienGithub, rapport }) {
    setErreurServeur("");
    const formulaire = new FormData();
    formulaire.append("titre", titre);
    formulaire.append("description", description);
    formulaire.append("lienGithub", lienGithub);
    if (rapport?.[0]) formulaire.append("rapport", rapport[0]);

    try {
      await deposerProjet(id, formulaire);
      navigate("/etudiant", {
        state: { message: soumission ? "Votre dépôt a été mis à jour." : "Votre projet est déposé. Bravo !" },
      });
    } catch (erreur) {
      const parChamp = erreursChamps(erreur);
      Object.entries(parChamp).forEach(([champ, message]) => setError(champ, { message }));
      if (Object.keys(parChamp).length === 0) setErreurServeur(messageErreur(erreur));
    }
  }

  if (erreurChargement) return <p className="mx-auto max-w-2xl px-6 py-16 text-texte-doux">{erreurChargement}</p>;
  if (!inscription) return <Chargement />;

  const ouvert = depotOuvert(inscription);

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Link to="/etudiant" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Mon espace
      </Link>

      <h1 className="titre mt-4 text-3xl font-extrabold">{soumission ? "Modifier le dépôt" : "Déposer le projet"}</h1>
      <p className="mt-2 text-texte-doux">
        {inscription.hackathonTitre} · équipe {inscription.equipeNom}
      </p>

      {ouvert && (
        <BlocSombre className="mt-6 flex flex-wrap items-center gap-4 p-5">
          <p className="text-sm text-texte-doux">Fin des dépôts dans</p>
          <CompteARebours date={finDeJournee(inscription.dateLimiteDepot)} />
        </BlocSombre>
      )}

      {!ouvert && (
        <p className="mt-6 rounded-xl bg-white/5 px-4 py-3 text-sm text-texte-doux">
          {inscription.statutHackathon === "OUVERT" ? "Le dépôt ouvrira au début du hackathon." : "La période de dépôt est terminée."}
        </p>
      )}

      <form onSubmit={handleSubmit(envoyer)} noValidate className="carte mt-6 flex flex-col gap-5 p-8">
        <fieldset disabled={!ouvert} className="flex flex-col gap-5 disabled:opacity-60">
          <Champ
            label="Titre du projet"
            placeholder="MedAssist"
            erreur={errors.titre?.message}
            {...register("titre", {
              required: "Le titre est obligatoire",
              maxLength: { value: 150, message: "150 caractères maximum" },
            })}
          />
          <ZoneTexte
            label="Description"
            placeholder="Le problème, votre solution, ce qui la rend utile..."
            erreur={errors.description?.message}
            {...register("description", {
              required: "La description est obligatoire",
              maxLength: { value: 3000, message: "3000 caractères maximum" },
            })}
          />

          {ouvert && <ConseilsIaEtudiant inscriptionId={id} titre={titreSaisi} description={descriptionSaisie} />}

          <Champ
            label="Lien du dépôt GitHub"
            placeholder="https://github.com/votre-equipe/votre-projet"
            erreur={errors.lienGithub?.message}
            {...register("lienGithub", {
              required: "Le lien GitHub est obligatoire",
              pattern: { value: /^https:\/\/github\.com\/.+/, message: "Le lien doit commencer par https://github.com/" },
            })}
          />

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-texte-doux">Rapport (PDF, 10 Mo maximum)</span>

            {soumission?.rapportDisponible && (
              <button
                type="button"
                onClick={() => ouvrirRapport(soumission.id)}
                className="inline-flex items-center gap-1.5 self-start text-sm text-ciel hover:underline"
              >
                <FileText size={16} aria-hidden="true" />
                Voir le rapport actuel
              </button>
            )}

            <label
              className="flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-dashed border-ligne-forte bg-nuit/40 px-4 py-5
                transition-colors hover:border-emeraude has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emeraude/40"
            >
              <Upload size={20} className="shrink-0 text-emeraude" aria-hidden="true" />
              <span className="text-sm">
                {fichierChoisi
                  ? fichierChoisi.name
                  : soumission?.rapportDisponible
                    ? "Choisir un nouveau fichier pour remplacer le rapport"
                    : "Choisir un fichier PDF"}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                {...register("rapport", {
                  validate: (fichiers) => {
                    const fichier = fichiers?.[0];
                    if (!fichier) return true;
                    if (fichier.type !== "application/pdf") return "Le rapport doit être un fichier PDF";
                    if (fichier.size > TAILLE_MAX) return "Le fichier dépasse 10 Mo";
                    return true;
                  },
                })}
              />
            </label>
            {errors.rapport && <p className="text-xs text-alerte">{errors.rapport.message}</p>}
          </div>
        </fieldset>

        {erreurServeur && (
          <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
            {erreurServeur}
          </p>
        )}

        {ouvert && (
          <div className="border-t border-ligne pt-5">
            <Bouton type="submit" icone={Upload} disabled={isSubmitting}>
              {isSubmitting ? "Envoi en cours..." : soumission ? "Mettre à jour le dépôt" : "Déposer le projet"}
            </Bouton>
          </div>
        )}
      </form>
    </div>
  );
}