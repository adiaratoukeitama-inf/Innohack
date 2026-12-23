import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Send, Sparkles, X } from "lucide-react";
import { poserQuestion } from "../../api/assistantApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const SUGGESTIONS = [
  "Quels hackathons sont ouverts ?",
  "Comment former une équipe ?",
  "Combien peut-on gagner ?",
  "Comment déposer mon projet ?",
];

const TAILLE_HISTORIQUE = 10;

/** Rend cliquables les liens internes du type /hackathons/3 dans une reponse. */
function AvecLiens({ texte }) {
  const morceaux = texte.split(/(\/hackathons\/\d+)/g);
  return morceaux.map((morceau, index) =>
    /^\/hackathons\/\d+$/.test(morceau) ? (
      <Link key={index} to={morceau} className="text-ciel underline">
        voir le hackathon
      </Link>
    ) : (
      <span key={index}>{morceau}</span>
    )
  );
}

export default function AssistantIA() {
  const { utilisateur } = useAuth();
  const [ouvert, setOuvert] = useState(false);
  const [messages, setMessages] = useState([]);
  const [texte, setTexte] = useState("");
  const [enAttente, setEnAttente] = useState(false);
  const finRef = useRef(null);
  const champRef = useRef(null);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, enAttente]);

  useEffect(() => {
    if (ouvert) champRef.current?.focus();
  }, [ouvert]);

  async function envoyer(question) {
    const contenu = question.trim();
    if (!contenu || enAttente) return;

    const historique = messages
      .filter((m) => !m.erreur)
      .slice(-TAILLE_HISTORIQUE)
      .map(({ role, contenu: c }) => ({ role, contenu: c }));

    setMessages((actuels) => [...actuels, { role: "utilisateur", contenu }]);
    setTexte("");
    setEnAttente(true);

    try {
      const reponse = await poserQuestion(contenu, historique);
      setMessages((actuels) => [...actuels, { role: "assistant", contenu: reponse }]);
    } catch (e) {
      setMessages((actuels) => [...actuels, { role: "assistant", contenu: messageErreur(e), erreur: true }]);
    } finally {
      setEnAttente(false);
    }
  }

  function soumettre(evenement) {
    evenement.preventDefault();
    envoyer(texte);
  }

  return (
    <>
      {/* Le bouton flottant */}
      <motion.button
        onClick={() => setOuvert((o) => !o)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        aria-expanded={ouvert}
        aria-controls="assistant-ia"
        aria-label={ouvert ? "Fermer l'assistant" : "Ouvrir l'assistant InnoBot"}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emeraude text-nuit
          shadow-[0_0_0_6px_rgb(124_242_154_/_0.15)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emeraude"
      >
        {ouvert ? <X size={24} aria-hidden="true" /> : <Sparkles size={24} aria-hidden="true" />}
      </motion.button>

      {/* La fenetre */}
      <AnimatePresence>
        {ouvert && (
          <motion.section
            id="assistant-ia"
            role="dialog"
            aria-label="Assistant InnoBot"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-5 z-50 flex h-[32rem] max-h-[calc(100vh-8rem)] w-[min(24rem,calc(100vw-2.5rem))]
              flex-col overflow-hidden rounded-2xl border-[1.5px] border-emeraude/50 bg-nuit/95 shadow-2xl backdrop-blur-md"
          >
            <header className="flex items-center gap-3 border-b border-ligne px-5 py-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emeraude/15 text-emeraude">
                <Sparkles size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="titre text-xs font-bold">InnoBot</p>
                <p className="text-xs text-texte-doux">Assistant IA · réponses basées sur InnoHack</p>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
              {messages.length === 0 && (
                <div className="flex flex-col gap-4">
                  <p className="rounded-2xl rounded-bl-sm bg-white/10 px-4 py-3 text-sm">
                    Bonjour{utilisateur ? ` ${utilisateur.prenom}` : ""} ! Je suis InnoBot. Posez-moi vos questions sur
                    les hackathons, les équipes, les dépôts ou les prix.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => envoyer(suggestion)}
                        className="rounded-full border-[1.5px] border-ligne px-3 py-1.5 text-xs text-texte-doux transition-colors
                          hover:border-emeraude hover:text-texte"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <ul className="flex flex-col gap-3">
                {messages.map((message, index) => {
                  const moi = message.role === "utilisateur";
                  return (
                    <li key={index} className={`flex ${moi ? "justify-end" : "justify-start"}`}>
                      <p
                        className={`max-w-[85%] whitespace-pre-line break-words rounded-2xl px-4 py-2.5 text-sm ${
                          moi
                            ? "rounded-br-sm bg-emeraude text-nuit"
                            : message.erreur
                              ? "rounded-bl-sm bg-alerte/10 text-alerte"
                              : "rounded-bl-sm bg-white/10 text-texte"
                        }`}
                      >
                        {moi ? message.contenu : <AvecLiens texte={message.contenu} />}
                      </p>
                    </li>
                  );
                })}

                {enAttente && (
                  <li className="flex justify-start" aria-label="InnoBot réfléchit">
                    <span className="flex gap-1 rounded-2xl rounded-bl-sm bg-white/10 px-4 py-3">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="h-2 w-2 animate-bounce rounded-full bg-emeraude"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </span>
                  </li>
                )}
              </ul>
              <div ref={finRef} />
            </div>

            <form onSubmit={soumettre} className="flex items-end gap-2 border-t border-ligne p-3">
              <label htmlFor="question-ia" className="sr-only">
                Votre question
              </label>
              <input
                id="question-ia"
                ref={champRef}
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                maxLength={1000}
                placeholder="Posez votre question..."
                className="flex-1 rounded-xl border-[1.5px] border-ligne bg-nuit/60 px-4 py-2.5 text-sm text-texte outline-none
                  placeholder:text-texte-pale focus:border-emeraude focus:ring-2 focus:ring-emeraude/25"
              />
              <button
                type="submit"
                disabled={!texte.trim() || enAttente}
                aria-label="Envoyer la question"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emeraude text-nuit transition-all
                  hover:scale-105 hover:bg-menthe disabled:opacity-40"
              >
                <Send size={16} aria-hidden="true" />
              </button>
            </form>

            <p className="px-4 pb-3 text-center text-[10px] text-texte-pale">
              Généré par IA : vérifiez les informations importantes sur la page du hackathon.
            </p>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}