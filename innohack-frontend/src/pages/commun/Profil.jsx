import { useState } from "react";
import { useForm } from "react-hook-form";
import { Check, KeyRound, UserRound } from "lucide-react";
import { changerMotDePasse, modifierProfil } from "../../api/authApi";
import { erreursChamps, messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import Bouton from "../../components/ui/Bouton";
import Champ from "../../components/ui/Champ";
import Cristal from "../../components/ui/Cristal";
import DecorFond from "../../components/ui/DecorFond";

const LIBELLES_ROLES = {
  ETUDIANT: "Étudiant",
  JUGE: "Membre du jury",
  ADMIN: "Administrateur",
};

function Message({ type, children }) {
  return (
    <p
      role={type === "succes" ? "status" : "alert"}
      className={`rounded-xl px-4 py-3 text-sm ${type === "succes" ? "bg-emeraude/10 text-emeraude" : "bg-alerte/10 text-alerte"}`}
    >
      {children}
    </p>
  );
}

function FormulaireInformations() {
  const { utilisateur, mettreAJourUtilisateur } = useAuth();
  const [succes, setSucces] = useState("");
  const [erreurServeur, setErreurServeur] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: { prenom: utilisateur.prenom, nom: utilisateur.nom } });

  async function envoyer(valeurs) {
    setSucces("");
    setErreurServeur("");
    try {
      const misAJour = await modifierProfil(valeurs);
      mettreAJourUtilisateur({ prenom: misAJour.prenom, nom: misAJour.nom });
      reset({ prenom: misAJour.prenom, nom: misAJour.nom });
      setSucces("Vos informations sont enregistrées.");
    } catch (erreur) {
      const parChamp = erreursChamps(erreur);
      Object.entries(parChamp).forEach(([champ, message]) => setError(champ, { message }));
      if (Object.keys(parChamp).length === 0) setErreurServeur(messageErreur(erreur));
    }
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="carte flex flex-col gap-5 p-6">
      <h2 className="titre flex items-center gap-2 text-sm font-bold">
        <UserRound size={18} className="text-emeraude" aria-hidden="true" />
        Informations
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Champ
          label="Prénom"
          autoComplete="given-name"
          erreur={errors.prenom?.message}
          {...register("prenom", { required: "Le prénom est obligatoire", maxLength: { value: 80, message: "80 caractères maximum" } })}
        />
        <Champ
          label="Nom"
          autoComplete="family-name"
          erreur={errors.nom?.message}
          {...register("nom", { required: "Le nom est obligatoire", maxLength: { value: 80, message: "80 caractères maximum" } })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Champ label="Email" type="email" value={utilisateur.email} readOnly />
        <p className="text-xs text-texte-pale">L'email sert d'identifiant de connexion : il ne peut pas être modifié.</p>
      </div>

      {succes && <Message type="succes">{succes}</Message>}
      {erreurServeur && <Message type="erreur">{erreurServeur}</Message>}

      <div>
        <Bouton type="submit" icone={Check} disabled={!isDirty || isSubmitting}>
          {isSubmitting ? "Enregistrement..." : "Enregistrer"}
        </Bouton>
      </div>
    </form>
  );
}

function FormulaireMotDePasse() {
  const [succes, setSucces] = useState("");
  const [erreurServeur, setErreurServeur] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  async function envoyer({ ancienMotDePasse, nouveauMotDePasse }) {
    setSucces("");
    setErreurServeur("");
    try {
      await changerMotDePasse(ancienMotDePasse, nouveauMotDePasse);
      reset();
      setSucces("Votre mot de passe a été modifié.");
    } catch (erreur) {
      const parChamp = erreursChamps(erreur);
      Object.entries(parChamp).forEach(([champ, message]) => setError(champ, { message }));
      if (Object.keys(parChamp).length === 0) setErreurServeur(messageErreur(erreur));
    }
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="carte flex flex-col gap-5 p-6">
      <h2 className="titre flex items-center gap-2 text-sm font-bold">
        <KeyRound size={18} className="text-emeraude" aria-hidden="true" />
        Mot de passe
      </h2>

      <Champ
        label="Mot de passe actuel"
        type="password"
        autoComplete="current-password"
        erreur={errors.ancienMotDePasse?.message}
        {...register("ancienMotDePasse", { required: "Le mot de passe actuel est obligatoire" })}
      />
      <Champ
        label="Nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        placeholder="8 caractères minimum"
        erreur={errors.nouveauMotDePasse?.message}
        {...register("nouveauMotDePasse", {
          required: "Le nouveau mot de passe est obligatoire",
          minLength: { value: 8, message: "8 caractères minimum" },
        })}
      />
      <Champ
        label="Confirmer le nouveau mot de passe"
        type="password"
        autoComplete="new-password"
        erreur={errors.confirmation?.message}
        {...register("confirmation", {
          required: "Merci de confirmer le mot de passe",
          validate: (valeur, valeurs) => valeur === valeurs.nouveauMotDePasse || "Les mots de passe ne correspondent pas",
        })}
      />

      {succes && <Message type="succes">{succes}</Message>}
      {erreurServeur && <Message type="erreur">{erreurServeur}</Message>}

      <div>
        <Bouton type="submit" variante="contour" icone={KeyRound} disabled={isSubmitting}>
          {isSubmitting ? "Modification..." : "Changer le mot de passe"}
        </Bouton>
      </div>
    </form>
  );
}

export default function Profil() {
  const { utilisateur } = useAuth();

  return (
    <div className="overflow-hidden">
      <section className="relative border-b border-ligne">
        <DecorFond />
        <Cristal forme="hexa" taille={140} rotation={-12} className="absolute right-6 top-8 hidden md:block" />
        <div className="relative mx-auto flex max-w-4xl flex-wrap items-center gap-6 px-6 py-14">
          <span className="titre flex h-24 w-24 animate-apparait items-center justify-center rounded-full bg-emeraude text-3xl font-extrabold text-nuit ring-4 ring-emeraude/25">
            {utilisateur.prenom[0]}
            {utilisateur.nom[0]}
          </span>
          <div className="flex animate-apparait flex-col gap-1.5 [animation-delay:100ms]">
            <span className="titre text-[11px] font-bold text-emeraude">Mon profil</span>
            <h1 className="titre titre-degrade animate-reflet text-3xl font-extrabold">
              {utilisateur.prenom} {utilisateur.nom}
            </h1>
            <p className="text-texte-doux">{utilisateur.email}</p>
            <span className="titre mt-1 self-start rounded-full border-[1.5px] border-ligne-forte px-3 py-1 text-[9px] font-bold">
              {LIBELLES_ROLES[utilisateur.role]}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-4xl items-start gap-6 px-6 lg:grid-cols-2">
        <FormulaireInformations />
        <FormulaireMotDePasse />
      </div>
    </div>
  );
}