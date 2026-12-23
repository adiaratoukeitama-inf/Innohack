import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { creerEquipe } from "../../api/equipeApi";
import { messageErreur } from "../../api/client";
import Bouton from "../../components/ui/Bouton";
import Champ from "../../components/ui/Champ";

const MAX_INVITES = 4; // le chef + 4 membres = 5

export default function CreerEquipe() {
  const navigate = useNavigate();
  const [erreurServeur, setErreurServeur] = useState("");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { nom: "", emails: [] } });

  const { fields, append, remove } = useFieldArray({ control, name: "emails" });

  async function envoyer({ nom, emails }) {
    setErreurServeur("");
    try {
      const equipe = await creerEquipe({
        nom,
        emailsMembres: emails.map((e) => e.valeur.trim()).filter(Boolean),
      });
      navigate(`/etudiant/equipes/${equipe.id}`, {
        state: { message: "Votre équipe est créée. Invitez maintenant vos coéquipiers !" },
      });
    } catch (erreur) {
      setErreurServeur(messageErreur(erreur));
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Link to="/etudiant/equipes" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Mes équipes
      </Link>

      <h1 className="titre mt-4 text-3xl font-extrabold">Créer une équipe</h1>
      <p className="mt-2 text-texte-doux">Vous en serez le chef. Une équipe compte de 2 à 5 membres, vous compris.</p>

      <form onSubmit={handleSubmit(envoyer)} noValidate className="carte mt-8 flex flex-col gap-6 p-8">
        <Champ
          label="Nom de l'équipe"
          placeholder="Les Bâtisseurs"
          erreur={errors.nom?.message}
          {...register("nom", {
            required: "Le nom de l'équipe est obligatoire",
            maxLength: { value: 100, message: "100 caractères maximum" },
          })}
        />

        <fieldset className="flex flex-col gap-4 border-t border-ligne pt-6">
          <legend className="sr-only">Membres</legend>
          <div>
            <h2 className="titre text-sm font-bold">Membres (facultatif)</h2>
            <p className="mt-1 text-sm text-texte-doux">
              Ajoutez des coéquipiers déjà inscrits, ou invitez-les plus tard avec un lien.
            </p>
          </div>

          {fields.map((champ, index) => (
            <div key={champ.id} className="flex items-start gap-3">
              <div className="flex-1">
                <Champ
                  label={`Email du membre ${index + 1}`}
                  type="email"
                  placeholder="prenom.nom@etu.univ.ma"
                  erreur={errors.emails?.[index]?.valeur?.message}
                  {...register(`emails.${index}.valeur`, {
                    required: "L'email est obligatoire",
                    pattern: { value: /^\S+@\S+\.\S+$/, message: "Format d'email invalide" },
                  })}
                />
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label={`Retirer le membre ${index + 1}`}
                className="mt-8 rounded-lg p-2 text-texte-doux transition-colors hover:bg-white/5 hover:text-alerte"
              >
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
          ))}

          {fields.length < MAX_INVITES && (
            <div>
              <Bouton type="button" variante="contour" icone={Plus} onClick={() => append({ valeur: "" })}>
                Ajouter un membre par email
              </Bouton>
            </div>
          )}
        </fieldset>

        {erreurServeur && (
          <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
            {erreurServeur}
          </p>
        )}

        <div className="flex flex-wrap gap-3 border-t border-ligne pt-6">
          <Bouton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Création..." : "Créer l'équipe"}
          </Bouton>
          <Link to="/etudiant/equipes" className="inline-flex items-center px-4 text-sm text-texte-doux hover:text-texte">
            Annuler
          </Link>
        </div>
      </form>
    </div>
  );
}