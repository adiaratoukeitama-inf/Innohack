import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, UserMinus, UserPlus } from "lucide-react";
import { affecterJuge, jugesDuHackathon, listerJuges, retirerJuge } from "../../api/adminApi";
import { trouverHackathon } from "../../api/hackathonApi";
import { messageErreur } from "../../api/client";
import Avatar from "../../components/ui/Avatar";
import BlocSombre from "../../components/ui/BlocSombre";
import Bouton from "../../components/ui/Bouton";
import Chargement from "../../components/ui/Chargement";

const MAX_JUGES = 4;

export default function JuryHackathon() {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [jury, setJury] = useState([]);
  const [tousLesJuges, setTousLesJuges] = useState([]);
  const [choix, setChoix] = useState("");
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([trouverHackathon(id), jugesDuHackathon(id), listerJuges()])
      .then(([h, j, tous]) => {
        setHackathon(h);
        setJury(j);
        setTousLesJuges(tous);
      })
      .catch((e) => setErreur(messageErreur(e)));
  }, [id]);

  async function rechargerJury() {
    setJury(await jugesDuHackathon(id));
  }

  async function ajouter() {
    setErreur("");
    try {
      await affecterJuge(id, Number(choix));
      const juge = tousLesJuges.find((j) => j.id === Number(choix));
      setMessage(`${juge.prenom} ${juge.nom} fait maintenant partie du jury.`);
      setChoix("");
      await rechargerJury();
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }

  async function retirer(juge) {
    if (!window.confirm(`Retirer ${juge.prenom} ${juge.nom} du jury ?`)) return;
    setErreur("");
    try {
      await retirerJuge(id, juge.id);
      setMessage(`${juge.prenom} ${juge.nom} a été retiré(e) du jury.`);
      await rechargerJury();
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }

  if (!hackathon && !erreur) return <Chargement />;

  const complet = jury.length >= MAX_JUGES;
  const disponibles = tousLesJuges.filter((j) => !jury.some((m) => m.id === j.id));
  const places = Array.from({ length: MAX_JUGES }, (_, index) => jury[index] ?? null);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link to="/admin/hackathons" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Hackathons
      </Link>

      <p className="titre mt-4 text-sm font-bold text-emeraude">Jury</p>
      {hackathon && <h1 className="titre titre-degrade mt-2 animate-reflet text-3xl font-extrabold">{hackathon.titre}</h1>}

      {message && (
        <p role="status" className="mt-6 rounded-xl bg-emeraude/10 px-4 py-3 text-sm text-emeraude">
          {message}
        </p>
      )}
      {erreur && (
        <p role="alert" className="mt-6 rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
          {erreur}
        </p>
      )}

      {/* Les 4 places */}
      <BlocSombre className="mt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="titre text-sm font-bold">Composition du jury</h2>
          <span className={`titre text-sm font-bold ${complet ? "text-emeraude" : "text-texte-doux"}`}>
            {jury.length} / {MAX_JUGES}
          </span>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {places.map((juge, index) =>
            juge ? (
              <li key={juge.id} className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                <Avatar prenom={juge.prenom} nom={juge.nom} index={index} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {juge.prenom} {juge.nom}
                  </p>
                  <p className="truncate text-xs text-texte-doux">{juge.email}</p>
                </div>
                <button
                  onClick={() => retirer(juge)}
                  aria-label={`Retirer ${juge.prenom} ${juge.nom} du jury`}
                  className="rounded-lg p-1.5 text-texte-doux transition-colors hover:bg-white/5 hover:text-alerte"
                >
                  <UserMinus size={17} aria-hidden="true" />
                </button>
              </li>
            ) : (
              <li
                key={`libre-${index}`}
                className="flex items-center gap-3 rounded-xl border-[1.5px] border-dashed border-ligne-forte p-3 text-sm text-texte-pale"
              >
                <span className="titre flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-dashed border-ligne-forte text-xs">
                  {index + 1}
                </span>
                Place libre
              </li>
            )
          )}
        </ul>
      </BlocSombre>

      {/* Ajouter */}
      <section className="carte mt-6 p-6">
        <h2 className="titre text-sm font-bold">Ajouter un juge</h2>

        {complet ? (
          <p className="mt-3 text-sm text-texte-doux">Le jury est complet. Retirez un juge pour libérer une place.</p>
        ) : disponibles.length === 0 ? (
          <p className="mt-3 text-sm text-texte-doux">
            Aucun juge disponible.{" "}
            <Link to="/admin/juges" className="text-ciel hover:underline">
              Inviter un nouveau juge
            </Link>
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="flex min-w-60 flex-1 flex-col gap-1.5">
              <label htmlFor="juge" className="text-sm font-medium text-texte-doux">
                Juge
              </label>
              <select
                id="juge"
                value={choix}
                onChange={(e) => setChoix(e.target.value)}
                className="rounded-xl border-[1.5px] border-ligne bg-nuit px-4 py-2.5 text-sm text-texte outline-none focus:border-emeraude focus:ring-2 focus:ring-emeraude/25"
              >
                <option value="">Choisir un juge</option>
                {disponibles.map((juge) => (
                  <option key={juge.id} value={juge.id}>
                    {juge.prenom} {juge.nom} · {juge.email}
                  </option>
                ))}
              </select>
            </div>
            <Bouton icone={UserPlus} onClick={ajouter} disabled={!choix}>
              Ajouter au jury
            </Bouton>
          </div>
        )}

        <p className="mt-4 text-xs text-texte-pale">
          Le juge recherché n'a pas encore de compte ?{" "}
          <Link to="/admin/juges" className="text-ciel hover:underline">
            Envoyez-lui une invitation
          </Link>
          .
        </p>
      </section>
    </div>
  );
}