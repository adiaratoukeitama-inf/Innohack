import { useEffect, useRef, useState } from "react";
import { MessagesSquare, Send } from "lucide-react";
import useMessagerieJury from "../../hooks/useMessagerieJury";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";

const LONGUEUR_MAX = 1000;
const formatHeure = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });
const formatJourHeure = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function formatDate(texte) {
  const date = new Date(texte);
  return new Date().toDateString() === date.toDateString() ? formatHeure.format(date) : formatJourHeure.format(date);
}

export default function MessagerieJury({ hackathonId }) {
  const { utilisateur } = useAuth();
  const { messages, connecte, erreur, envoyer } = useMessagerieJury(hackathonId);
  const [texte, setTexte] = useState("");
  const finRef = useRef(null);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  function soumettre(evenement) {
    evenement.preventDefault();
    const contenu = texte.trim();
    if (!contenu) return;
    if (envoyer(contenu)) setTexte("");
  }

  function toucheClavier(evenement) {
    if (evenement.key === "Enter" && !evenement.shiftKey) soumettre(evenement);
  }

  return (
    <section className="carte flex h-[32rem] flex-col overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-ligne bg-white/5 px-5 py-4">
        <h2 className="titre flex items-center gap-2 text-xs font-bold">
          <MessagesSquare size={16} className="text-emeraude" aria-hidden="true" />
          Discussion du jury
        </h2>
        <span className="flex items-center gap-1.5 text-xs text-texte-doux" role="status">
          <span className={`h-2 w-2 rounded-full ${connecte ? "bg-emeraude" : "animate-pulse bg-alerte"}`} aria-hidden="true" />
          {connecte ? "En direct" : "Connexion..."}
        </span>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite" aria-label="Messages du jury">
        {erreur && <p className="text-sm text-alerte">{erreur}</p>}

        {!erreur && messages.length === 0 && (
          <p className="mt-10 text-center text-sm text-texte-doux">
            Aucun message pour l'instant. Lancez la discussion avec les autres membres du jury.
          </p>
        )}

        <ul className="flex flex-col gap-3">
          {messages.map((message) => {
            const moi = message.auteurId === utilisateur.id;
            return (
              <li key={message.id} className={`flex items-end gap-2 ${moi ? "flex-row-reverse" : ""}`}>
                {!moi && (
                  <Avatar prenom={message.auteurPrenom} nom={message.auteurNom} index={message.auteurId} taille="h-8 w-8" />
                )}
                <div className={`flex max-w-[80%] flex-col ${moi ? "items-end" : "items-start"}`}>
                  {!moi && (
                    <span className="mb-0.5 text-xs text-texte-doux">
                      {message.auteurPrenom} {message.auteurNom}
                    </span>
                  )}
                  <p
                    className={`whitespace-pre-line break-words rounded-2xl px-4 py-2 text-sm ${
                      moi ? "rounded-br-sm bg-emeraude text-nuit" : "rounded-bl-sm bg-white/10 text-texte"
                    }`}
                  >
                    {message.contenu}
                  </p>
                  <span className="mt-0.5 text-[11px] text-texte-pale">{formatDate(message.dateEnvoi)}</span>
                </div>
              </li>
            );
          })}
        </ul>
        <div ref={finRef} />
      </div>

      <form onSubmit={soumettre} className="flex items-end gap-2 border-t border-ligne p-3">
        <label htmlFor={`message-${hackathonId}`} className="sr-only">
          Votre message
        </label>
        <textarea
          id={`message-${hackathonId}`}
          rows={1}
          maxLength={LONGUEUR_MAX}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          onKeyDown={toucheClavier}
          placeholder={connecte ? "Écrire au jury..." : "Connexion en cours..."}
          disabled={!connecte}
          className="max-h-32 flex-1 resize-none rounded-xl border-[1.5px] border-ligne bg-nuit/60 px-4 py-2.5 text-sm text-texte outline-none
            placeholder:text-texte-pale focus:border-emeraude focus:ring-2 focus:ring-emeraude/25 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!connecte || !texte.trim()}
          aria-label="Envoyer le message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emeraude text-nuit transition-all
            hover:scale-105 hover:bg-menthe disabled:opacity-40"
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}