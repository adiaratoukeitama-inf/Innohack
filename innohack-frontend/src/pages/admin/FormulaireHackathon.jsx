import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUp, Plus, Trash2 } from "lucide-react";
import { creerHackathon, modifierHackathon } from "../../api/adminApi";
import { trouverHackathon } from "../../api/hackathonApi";
import { erreursChamps, messageErreur } from "../../api/client";
import Bouton from "../../components/ui/Bouton";
import Champ from "../../components/ui/Champ";
import ZoneTexte from "../../components/ui/ZoneTexte";
import Chargement from "../../components/ui/Chargement";

const VALEURS_VIDES = {
  titre: "",
  theme: "",
  imageUrl: "",
  description: "",
  dateDebut: "",
  dateLimiteDepot: "",
  dateFin: "",
  criteres: [{ libelle: "", coefficient: 1 }],
  prix: [],
};

function Section({ titre, texte, children }) {
  return (
    <fieldset className="flex flex-col gap-4 border-t border-ligne pt-6">
      <legend className="sr-only">{titre}</legend>
      <div>
        <h2 className="titre text-sm font-bold">{titre}</h2>
        {texte && <p className="mt-1 text-sm text-texte-doux">{texte}</p>}
      </div>
      {children}
    </fieldset>
  );
}

const classeIcone = "rounded-lg p-2 text-texte-doux transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30";

export default function FormulaireHackathon() {
  const { id } = useParams();
  const modeEdition = Boolean(id);
  const navigate = useNavigate();

  const [chargement, setChargement] = useState(modeEdition);
  const [erreurServeur, setErreurServeur] = useState("");

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: VALEURS_VIDES });

  const { fields, append, remove } = useFieldArray({ control, name: "criteres" });
  const { fields: champsPrix, append: ajouterPrix, remove: retirerPrix, move: deplacerPrix } = useFieldArray({
    control,
    name: "prix",
  });

  const imageUrl = watch("imageUrl");

  useEffect(() => {
    if (!modeEdition) return;
    trouverHackathon(id)
      .then((h) =>
        reset({
          titre: h.titre,
          theme: h.theme ?? "",
          imageUrl: h.imageUrl ?? "",
          description: h.description,
          dateDebut: h.dateDebut,
          dateLimiteDepot: h.dateLimiteDepot,
          dateFin: h.dateFin,
          criteres: h.criteres.map(({ libelle, coefficient }) => ({ libelle, coefficient })),
          prix: (h.prix ?? []).map(({ libelle, montant, description }) => ({
            libelle,
            montant: montant ?? "",
            description: description ?? "",
          })),
        })
      )
      .catch((e) => setErreurServeur(messageErreur(e)))
      .finally(() => setChargement(false));
  }, [id, modeEdition, reset]);

  async function envoyer(valeurs) {
    setErreurServeur("");
    const donnees = {
      ...valeurs,
      theme: valeurs.theme.trim() || null,
      imageUrl: valeurs.imageUrl.trim() || null,
      prix: valeurs.prix.map((p) => ({
        libelle: p.libelle.trim(),
        montant: p.montant === "" || p.montant == null || Number.isNaN(p.montant) ? null : Number(p.montant),
        description: p.description?.trim() || null,
      })),
    };

    try {
      if (modeEdition) await modifierHackathon(id, donnees);
      else await creerHackathon(donnees);
      navigate("/admin/hackathons", {
        state: { message: modeEdition ? "Le hackathon a été modifié." : "Le hackathon a été créé." },
      });
    } catch (erreur) {
      const parChamp = erreursChamps(erreur);
      Object.entries(parChamp).forEach(([champ, message]) => setError(champ.replace(/\[(\d+)\]/g, ".$1"), { message }));
      if (Object.keys(parChamp).length === 0) setErreurServeur(messageErreur(erreur));
    }
  }

  if (chargement) return <Chargement />;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link to="/admin/hackathons" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Retour aux hackathons
      </Link>

      <h1 className="titre mt-4 text-3xl font-extrabold">{modeEdition ? "Modifier le hackathon" : "Nouveau hackathon"}</h1>

      <form onSubmit={handleSubmit(envoyer)} noValidate className="carte mt-8 flex flex-col gap-6 p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <Champ
            label="Titre"
            erreur={errors.titre?.message}
            {...register("titre", { required: "Le titre est obligatoire", maxLength: { value: 150, message: "150 caractères maximum" } })}
          />
          <Champ label="Thème (facultatif)" placeholder="Santé numérique" {...register("theme")} />
        </div>

        <ZoneTexte
          label="Description du défi"
          erreur={errors.description?.message}
          {...register("description", {
            required: "La description est obligatoire",
            maxLength: { value: 3000, message: "3000 caractères maximum" },
          })}
        />

        <div className="flex flex-col gap-3">
          <Champ
            label="Image de fond (facultatif)"
            placeholder="https://images.unsplash.com/..."
            erreur={errors.imageUrl?.message}
            {...register("imageUrl", {
              pattern: { value: /^(https?:\/\/.+)?$/, message: "L'adresse doit commencer par http:// ou https://" },
            })}
          />
          {imageUrl?.startsWith("http") && (
            <img src={imageUrl} alt="Aperçu de l'image de fond" className="h-40 w-full rounded-xl border border-ligne object-cover" />
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Champ label="Date de début" type="date" erreur={errors.dateDebut?.message} {...register("dateDebut", { required: "Obligatoire" })} />
          <Champ
            label="Limite de dépôt"
            type="date"
            erreur={errors.dateLimiteDepot?.message}
            {...register("dateLimiteDepot", {
              required: "Obligatoire",
              validate: (v, vals) => !vals.dateDebut || v >= vals.dateDebut || "Doit être après la date de début",
            })}
          />
          <Champ
            label="Date de fin"
            type="date"
            erreur={errors.dateFin?.message}
            {...register("dateFin", {
              required: "Obligatoire",
              validate: (v, vals) => !vals.dateLimiteDepot || v >= vals.dateLimiteDepot || "Doit être après la limite de dépôt",
            })}
          />
        </div>
        <p className="-mt-3 text-xs text-texte-pale">Les inscriptions sont ouvertes jusqu'à la date de début.</p>

        {/* Criteres */}
        <Section titre="Critères d'évaluation" texte="Le jury notera chaque critère sur 20.">
          {fields.map((champ, index) => (
            <div key={champ.id} className="flex items-start gap-3">
              <div className="flex-1">
                <Champ
                  label={`Critère ${index + 1}`}
                  placeholder="Innovation"
                  erreur={errors.criteres?.[index]?.libelle?.message}
                  {...register(`criteres.${index}.libelle`, { required: "Le libellé est obligatoire" })}
                />
              </div>
              <div className="w-32">
                <Champ
                  label="Coefficient"
                  type="number"
                  step="0.5"
                  min="0.5"
                  erreur={errors.criteres?.[index]?.coefficient?.message}
                  {...register(`criteres.${index}.coefficient`, {
                    valueAsNumber: true,
                    required: "Obligatoire",
                    min: { value: 0.5, message: "Au moins 0,5" },
                  })}
                />
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                disabled={fields.length === 1}
                aria-label={`Retirer le critère ${index + 1}`}
                className={`mt-8 hover:text-alerte ${classeIcone}`}
              >
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
          ))}
          <div>
            <Bouton type="button" variante="contour" icone={Plus} onClick={() => append({ libelle: "", coefficient: 1 })}>
              Ajouter un critère
            </Bouton>
          </div>
        </Section>

        {/* Prix */}
        <Section
          titre="Prix"
          texte="Dans l'ordre : le premier de la liste récompense le 1er du classement. Le montant est facultatif (un prix peut être un stage ou du matériel)."
        >
          {champsPrix.map((champ, index) => (
            <div key={champ.id} className="flex flex-col gap-3 rounded-xl border-[1.5px] border-ligne bg-nuit/30 p-4">
              <div className="flex items-center justify-between">
                <span className="titre text-[11px] font-bold text-emeraude">
                  {index + 1}
                  {index === 0 ? "er" : "e"} prix
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => deplacerPrix(index, index - 1)}
                    disabled={index === 0}
                    aria-label={`Monter le prix ${index + 1}`}
                    className={`hover:text-emeraude ${classeIcone}`}
                  >
                    <ArrowUp size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => retirerPrix(index)}
                    aria-label={`Retirer le prix ${index + 1}`}
                    className={`hover:text-alerte ${classeIcone}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
                <Champ
                  label="Libellé"
                  placeholder="Grand prix"
                  erreur={errors.prix?.[index]?.libelle?.message}
                  {...register(`prix.${index}.libelle`, { required: "Le libellé est obligatoire" })}
                />
                <Champ
                  label="Montant (MAD)"
                  type="number"
                  min="0"
                  step="500"
                  placeholder="10000"
                  erreur={errors.prix?.[index]?.montant?.message}
                  {...register(`prix.${index}.montant`, { valueAsNumber: true, min: { value: 0, message: "Pas de montant négatif" } })}
                />
              </div>
              <Champ label="Description (facultative)" placeholder="Stage de 2 mois chez un partenaire" {...register(`prix.${index}.description`)} />
            </div>
          ))}

          {champsPrix.length < 10 && (
            <div>
              <Bouton
                type="button"
                variante="contour"
                icone={Plus}
                onClick={() =>
                  ajouterPrix({
                    libelle: champsPrix.length === 0 ? "Grand prix" : `${champsPrix.length + 1}e prix`,
                    montant: "",
                    description: "",
                  })
                }
              >
                Ajouter un prix
              </Bouton>
            </div>
          )}
        </Section>

        {erreurServeur && (
          <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
            {erreurServeur}
          </p>
        )}

        <div className="flex flex-wrap gap-3 border-t border-ligne pt-6">
          <Bouton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Enregistrement..." : modeEdition ? "Enregistrer les modifications" : "Créer le hackathon"}
          </Bouton>
          <Link to="/admin/hackathons" className="inline-flex items-center px-4 text-sm text-texte-doux hover:text-texte">
            Annuler
          </Link>
        </div>
      </form>
    </div>
  );
}