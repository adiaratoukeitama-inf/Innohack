import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Camera, Info } from "lucide-react";
import { classementAdmin, definirPhotoEquipe } from "../../api/adminApi";
import { trouverHackathon } from "../../api/hackathonApi";
import { messageErreur } from "../../api/client";
import BadgeStatut from "../../components/ui/BadgeStatut";
import Bouton from "../../components/ui/Bouton";
import Chargement from "../../components/ui/Chargement";

function FormulairePhoto({ ligne, surEnregistrement, surAnnulation }) {
  const [url, setUrl] = useState(ligne.photoEquipeUrl ?? "");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function enregistrer() {
    setEnvoi(true);
    setErreur("");
    const valeur = url.trim() || null;
    try {
      await definirPhotoEquipe(ligne.inscriptionId, valeur);
      surEnregistrement(ligne.inscriptionId, valeur);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 border-t border-ligne bg-nuit/40 px-5 py-4">
      <label htmlFor={`photo-${ligne.inscriptionId}`} className="text-sm text-texte-doux">
        Adresse de la photo de groupe de {ligne.equipeNom} (avec l'accord de l'équipe)
      </label>
      <input
        id={`photo-${ligne.inscriptionId}`}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://images.unsplash.com/..."
        className="rounded-xl border-[1.5px] border-ligne bg-nuit/60 px-4 py-2.5 text-sm text-texte outline-none focus:border-emeraude focus:ring-2 focus:ring-emeraude/25"
      />
      {url.startsWith("http") && <img src={url} alt="Aperçu" className="h-32 w-56 rounded-xl object-cover" />}
      {erreur && <p className="text-sm text-alerte">{erreur}</p>}
      <div className="flex gap-2">
        <Bouton onClick={enregistrer} disabled={envoi}>
          {envoi ? "Enregistrement..." : "Enregistrer"}
        </Bouton>
        <Bouton variante="contour" onClick={surAnnulation}>
          Annuler
        </Bouton>
      </div>
    </div>
  );
}

export default function ClassementProvisoire() {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [classement, setClassement] = useState(null);
  const [erreur, setErreur] = useState("");
  const [enEdition, setEnEdition] = useState(null);

  useEffect(() => {
    Promise.all([trouverHackathon(id), classementAdmin(id)])
      .then(([h, c]) => {
        setHackathon(h);
        setClassement(c);
      })
      .catch((e) => setErreur(messageErreur(e)));
  }, [id]);

  function photoEnregistree(inscriptionId, url) {
    setClassement((lignes) => lignes.map((l) => (l.inscriptionId === inscriptionId ? { ...l, photoEquipeUrl: url } : l)));
    setEnEdition(null);
  }

  if (erreur) return <p className="mx-auto max-w-4xl px-6 py-16 text-alerte">{erreur}</p>;
  if (!classement) return <Chargement />;

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Tableau de bord
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="titre text-3xl font-extrabold">Classement</h1>
        <BadgeStatut statut={hackathon.statut} />
      </div>
      <p className="mt-2 text-texte-doux">{hackathon.titre}</p>

      {hackathon.statut !== "TERMINE" && (
        <p className="mt-6 flex items-start gap-2 rounded-xl bg-ciel/10 px-4 py-3 text-sm text-ciel">
          <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          Classement provisoire, visible seulement par l'administration. Il sera publié à la fin du hackathon.
        </p>
      )}

      {classement.length === 0 ? (
        <p className="carte mt-8 px-6 py-16 text-center text-texte-doux">Aucun projet n'a encore été noté.</p>
      ) : (
        <ul className="carte mt-8 overflow-hidden">
          {classement.map((ligne) => (
            <li key={ligne.soumissionId} className="border-b border-ligne last:border-0">
              <div className="flex items-center gap-4 px-5 py-4">
                <span className={`titre w-8 text-xl font-extrabold ${ligne.rang <= 3 ? "text-emeraude" : "text-texte-pale"}`}>
                  {ligne.rang}
                </span>
                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-nuit-2/60">
                  {ligne.photoEquipeUrl && <img src={ligne.photoEquipeUrl} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-texte">{ligne.projetTitre}</p>
                  <p className="text-sm text-texte-doux">{ligne.equipeNom}</p>
                </div>
                <span className="titre text-sm font-bold tabular-nums">{ligne.moyenne.toFixed(2).replace(".", ",")}</span>
                <button
                  onClick={() => setEnEdition(enEdition === ligne.inscriptionId ? null : ligne.inscriptionId)}
                  aria-label={`Photo de l'équipe ${ligne.equipeNom}`}
                  title="Photo de l'équipe"
                  className="rounded-lg p-2 text-texte-doux transition-colors hover:bg-white/5 hover:text-emeraude"
                >
                  <Camera size={18} aria-hidden="true" />
                </button>
              </div>
              {enEdition === ligne.inscriptionId && (
                <FormulairePhoto ligne={ligne} surEnregistrement={photoEnregistree} surAnnulation={() => setEnEdition(null)} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}