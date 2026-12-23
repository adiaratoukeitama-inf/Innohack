import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Copy, Mail, MailWarning, MessageCircle, Send } from "lucide-react";
import { inviterJuge, listerInvitationsJuges, listerJuges } from "../../api/adminApi";
import { listerHackathons } from "../../api/hackathonApi";
import { erreursChamps, messageErreur } from "../../api/client";
import Bouton, { classesBouton } from "../../components/ui/Bouton";
import BlocSombre from "../../components/ui/BlocSombre";
import Champ from "../../components/ui/Champ";
import Avatar from "../../components/ui/Avatar";
import Chargement from "../../components/ui/Chargement";

const STATUTS_INVITATION = {
  EN_ATTENTE: { libelle: "En attente", classes: "border-[1.5px] border-ciel/50 text-ciel" },
  ACCEPTEE: { libelle: "Acceptée", classes: "bg-emeraude text-nuit" },
  EXPIREE: { libelle: "Expirée", classes: "bg-white/10 text-texte-doux" },
};

function lienWhatsApp(invitation) {
  const texte = `Bonjour ${invitation.prenom}, vous êtes invité(e) à rejoindre le jury InnoHack. Créez votre compte ici : ${invitation.lien}`;
  return `https://wa.me/?text=${encodeURIComponent(texte)}`;
}

export default function GestionJuges() {
  const [hackathons, setHackathons] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [juges, setJuges] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [resultat, setResultat] = useState(null);
  const [copie, setCopie] = useState(null);
  const [erreurServeur, setErreurServeur] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { prenom: "", nom: "", email: "", hackathonId: "" } });

  useEffect(() => {
    Promise.all([listerHackathons(), listerInvitationsJuges(), listerJuges()])
      .then(([h, i, j]) => {
        setHackathons(h.filter((x) => x.statut !== "TERMINE"));
        setInvitations(i);
        setJuges(j);
      })
      .catch((e) => setErreurServeur(messageErreur(e)))
      .finally(() => setChargement(false));
  }, []);

  async function inviter(valeurs) {
    setErreurServeur("");
    setResultat(null);
    try {
      const invitation = await inviterJuge({ ...valeurs, hackathonId: valeurs.hackathonId ? Number(valeurs.hackathonId) : null });
      setResultat(invitation);
      setInvitations((liste) => [invitation, ...liste]);
      reset();
    } catch (erreur) {
      const parChamp = erreursChamps(erreur);
      Object.entries(parChamp).forEach(([champ, message]) => setError(champ, { message }));
      if (Object.keys(parChamp).length === 0) setErreurServeur(messageErreur(erreur));
    }
  }

  async function copier(invitation) {
    await navigator.clipboard.writeText(invitation.lien);
    setCopie(invitation.id);
    setTimeout(() => setCopie(null), 2000);
  }

  if (chargement) return <Chargement />;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Tableau de bord
      </Link>
      <h1 className="titre mt-4 text-3xl font-extrabold">Juges</h1>
      <p className="mt-2 text-texte-doux">Invitez les membres du jury et suivez leurs invitations.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.15fr]">
        <section className="flex flex-col gap-6">
          <form onSubmit={handleSubmit(inviter)} noValidate className="carte flex flex-col gap-5 p-6">
            <h2 className="titre text-sm font-bold">Inviter un juge</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Champ label="Prénom" erreur={errors.prenom?.message} {...register("prenom", { required: "Le prénom est obligatoire" })} />
              <Champ label="Nom" erreur={errors.nom?.message} {...register("nom", { required: "Le nom est obligatoire" })} />
            </div>
            <Champ
              label="Email"
              type="email"
              placeholder="prenom.nom@univ.ma"
              erreur={errors.email?.message}
              {...register("email", {
                required: "L'email est obligatoire",
                pattern: { value: /^\S+@\S+\.\S+$/, message: "Format d'email invalide" },
              })}
            />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="hackathon" className="text-sm font-medium text-texte-doux">
                Jury d'un hackathon (facultatif)
              </label>
              <select
                id="hackathon"
                className="rounded-xl border-[1.5px] border-ligne bg-nuit px-4 py-2.5 text-sm text-texte outline-none focus:border-emeraude focus:ring-2 focus:ring-emeraude/25"
                {...register("hackathonId")}
              >
                <option value="">Aucun pour l'instant</option>
                {hackathons.map((h) => (
                  <option key={h.id} value={h.id} disabled={h.nombreJuges >= 4}>
                    {h.titre} · {h.nombreJuges}/4 juges{h.nombreJuges >= 4 ? " (complet)" : ""}
                  </option>
                ))}
              </select>
            </div>

            {erreurServeur && (
              <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
                {erreurServeur}
              </p>
            )}

            <div>
              <Bouton type="submit" icone={Send} disabled={isSubmitting}>
                {isSubmitting ? "Envoi..." : "Envoyer l'invitation"}
              </Bouton>
            </div>
          </form>

          {resultat && (
            <BlocSombre className="flex flex-col gap-4" role="status">
              <div className="flex items-start gap-3">
                {resultat.emailEnvoye ? (
                  <Mail size={20} className="mt-0.5 shrink-0 text-emeraude" aria-hidden="true" />
                ) : (
                  <MailWarning size={20} className="mt-0.5 shrink-0 text-ciel" aria-hidden="true" />
                )}
                <p className="text-sm">
                  {resultat.emailEnvoye
                    ? `Invitation envoyée par email à ${resultat.email}.`
                    : `L'email n'a pas pu partir. Partagez le lien ci-dessous avec ${resultat.prenom}.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => copier(resultat)} className={classesBouton("principal")}>
                  {copie === resultat.id ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  {copie === resultat.id ? "Lien copié" : "Copier le lien"}
                </button>
                <a href={lienWhatsApp(resultat)} target="_blank" rel="noopener noreferrer" className={classesBouton("secondaire")}>
                  <MessageCircle size={15} aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </BlocSombre>
          )}
        </section>

        <section className="flex flex-col gap-6">
          <div className="carte p-6">
            <h2 className="titre text-sm font-bold">Juges inscrits ({juges.length})</h2>
            {juges.length === 0 ? (
              <p className="mt-3 text-sm text-texte-doux">Aucun juge pour le moment.</p>
            ) : (
              <ul className="mt-3 flex flex-col">
                {juges.map((juge, index) => (
                  <li key={juge.id} className="flex items-center gap-3 border-b border-ligne py-3 last:border-0">
                    <Avatar prenom={juge.prenom} nom={juge.nom} index={index} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        {juge.prenom} {juge.nom}
                      </p>
                      <p className="truncate text-xs text-texte-doux">{juge.email}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="carte p-6">
            <h2 className="titre text-sm font-bold">Invitations</h2>
            {invitations.length === 0 ? (
              <p className="mt-3 text-sm text-texte-doux">Aucune invitation envoyée.</p>
            ) : (
              <ul className="mt-3 flex flex-col">
                {invitations.map((invitation) => {
                  const s = STATUTS_INVITATION[invitation.statut];
                  return (
                    <li key={invitation.id} className="flex flex-wrap items-center gap-3 border-b border-ligne py-3 last:border-0">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">
                          {invitation.prenom} {invitation.nom}
                        </p>
                        <p className="truncate text-xs text-texte-doux">
                          {invitation.email}
                          {invitation.hackathonTitre && ` · ${invitation.hackathonTitre}`}
                        </p>
                      </div>
                      <span className={`titre rounded-full px-2.5 py-0.5 text-[9px] font-bold ${s.classes}`}>{s.libelle}</span>
                      {invitation.statut === "EN_ATTENTE" && (
                        <button
                          onClick={() => copier(invitation)}
                          aria-label={`Copier le lien d'invitation de ${invitation.prenom}`}
                          className="rounded-lg p-1.5 text-texte-doux transition-colors hover:bg-white/5 hover:text-emeraude"
                        >
                          {copie === invitation.id ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}